"""Packs the 3D models in data/models.js and data/guns.js so they download smaller. Run after pack.py or pack_guns.py. Usage: squeeze.py DATA_DIR
Positions and texture coordinates become 16-bit steps between the smallest and largest value, normals 1/1023 steps, everything else is kept exactly.
Each number is stored as the change from the one before, low bytes and high bytes apart, then deflated. glb() in js/core.js rebuilds an ordinary GLB."""
import sys,re,base64,json,zlib,struct
import numpy as np
T={5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4',5126:'<f4'};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
def planes(a,w):
    """a: whole numbers, one column per part. Change from the row before, zigzag, split into w byte planes"""
    a=a.astype(np.int64);d=np.diff(a,axis=0,prepend=0);m=1<<(8*w);d=(d+m//2)%m-m//2;z=np.where(d>=0,d*2,-d*2-1).astype(np.uint64)
    return b''.join(((z[:,c]>>np.uint64(8*b))&np.uint64(255)).astype(np.uint8).tobytes() for c in range(a.shape[1]) for b in range(w))
def squeeze(g):
    n=struct.unpack('<I',g[12:16])[0];j=json.loads(g[20:20+n]);B=g[28+n:];use={}
    for m in j.get('meshes',[]):
        for p in m['primitives']:
            use[p['indices']]='i'
            for k,i in p['attributes'].items():use[i]={'POSITION':'q','TEXCOORD_0':'q','NORMAL':'n'}.get(k,'r')
    Z=[];out=[];seen=set()
    for i,a in enumerate(j['accessors']):
        v=j['bufferViews'][a['bufferView']];t=np.dtype(T[a['componentType']]);c=N[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
        assert v.get('byteStride',c*t.itemsize)==c*t.itemsize and 'sparse' not in a
        if o in seen:continue
        seen.add(o);x=np.frombuffer(B,t,a['count']*c,o).reshape(-1,c);k=use.get(i,'r')
        if t.kind!='f' and k in'qn':k='r'
        if k=='q':
            lo=x.min(0).astype(float);st=(x.max(0)-lo)/65535;st[st==0]=1;Z.append(['q',o,a['count'],c,[float(f) for f in lo],[float(f) for f in st]]);out.append(planes(np.round((x-lo)/st),2))
        elif k=='n':Z.append(['n',o,a['count'],c]);out.append(planes(np.round(x*1023),2))
        elif k=='i':Z.append(['i',o,a['count'],t.itemsize]);out.append(planes(x,4))
        else:
            y=np.frombuffer(B,np.uint8,a['count']*c*t.itemsize,o).reshape(-1,c*t.itemsize);Z.append(['r',o,a['count'],c*t.itemsize]);out.append(y.T.tobytes())
    j['z']=Z;s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4);e=zlib.compressobj(9,zlib.DEFLATED,-15);return e.compress(struct.pack('<I',len(s))+s+b''.join(out))+e.flush()
for f in('models','guns','knives'):
    if not __import__('os').path.exists(f'{sys.argv[1]}/{f}.js'):continue
    p=f'{sys.argv[1]}/{f}.js';s=open(p,encoding='utf8').read()
    def go(m):
        g=base64.b64decode(m[2])
        if g[:4]!=b'glTF':return m[0]
        z=squeeze(g);print(m[1],len(g),'->',len(z));return f"ASSETS['{m[1]}']=\"{base64.b64encode(z).decode()}\""
    open(p,'w',encoding='utf8',newline='\n').write(re.sub(r"ASSETS\['([^']+\.glb)'\]=\"([^\"]*)\"",go,s))
