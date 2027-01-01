"""Packs the characters of js/chars.js into the pieces the game downloads: data/p/c_<key>.js, one per body, fetched only when somebody in a match uses it.
Every body is fitted onto the soldier's joints here, so all of them have the soldier's hit areas: the whole body is scaled until its head joint is as high
as the soldier's, then each main joint is moved onto the soldier's, parents first. The skin follows its joints. A body that does not land on them is not written.
The model is packed like the soldier's (squeeze.py), the pictures as webp. Hair is marked cut-out and glass see-through from what is in the picture,
and such a part gets two pictures: its colour (_d) and how much of it is there (_o).

Usage: python3 -I tools/pack_chars.py GAME_DIR SOURCES [key ...]        (no key: every character that has no piece yet; `all`: every one again)
 SOURCES is a folder of your own outside the game: SOURCES/<Name>/ with <Name>.fbx (or an already converted <Name>.glb) and the colour pictures
 <material>_color.tga or .png, plus <prefix>_body_normal. What is missing is fetched from the Microsoft Rocketbox library (MIT). Big pictures are
 kept there as 1024 px PNG and the originals deleted (KEEP=1 keeps them).
 FBX2GLTF=path of the FBX2glTF program, needed for .fbx. Needs Pillow and numpy."""
import sys,os,re,json,base64,io,struct,subprocess,glob,math,zlib,urllib.request
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image
import check_chars as C
LIB='https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/master/Assets/Avatars/'
TREE='https://api.github.com/repos/microsoft/Microsoft-Rocketbox/git/trees/master?recursive=1'
MAX=690_000      # bytes a piece may weigh on the wire (it is sent gzipped)
def get(url,to):
    r=urllib.request.Request(url,headers={'User-Agent':'pack-chars'})
    with urllib.request.urlopen(r,timeout=300) as f:b=f.read()
    os.makedirs(os.path.dirname(to),exist_ok=True);open(to+'.part','wb').write(b);os.replace(to+'.part',to);return to
_tree=None
def library(S):
    """the library's list of files, fetched once"""
    global _tree
    if _tree is None:
        f=S+'/tree/tree.json'
        if not os.path.exists(f):get(TREE,f)
        _tree=[t['path'][len('Assets/Avatars/'):] for t in json.load(open(f))['tree'] if t['type']=='blob' and t['path'].startswith('Assets/Avatars/')]
    return _tree
def squeezer(D):
    """the game's own squeeze(), without the part of that file that rewrites data/*.js"""
    s=open(D+'/tools/squeeze.py',encoding='utf8').read();ns={};exec(s[:s.index("for f in('models'")],ns);return ns['squeeze']
def picture(S,c,stem):
    """a colour or relief picture of this body as an image, or None. stem: f010_body_color. Fetches it if the library has it"""
    name=c['src'].split('/')[-1];d=f'{S}/{name}'
    f=sorted(glob.glob(f'{d}/{stem}*.png'))+sorted(glob.glob(f'{d}/{stem}*.tga'))
    if not f:
        hit=sorted(p for p in library(S) if p.startswith(f"{c['src']}/Textures/{stem}") and p.endswith('.tga') and re.fullmatch(r'(_[a-z0-9]+)?\.tga',p.split(stem)[-1]))
        if not hit:return None
        f=[get(LIB+hit[0],f'{d}/{os.path.basename(hit[0])}')];print('   fetched',os.path.basename(hit[0]))
    im=Image.open(f[0]);im.load()
    if f[0].endswith('.tga') and not os.environ.get('KEEP'):
        # keep a small exact copy, drop the 12 MB original
        if max(im.size)>1024:im=im.resize((1024,1024*im.height//im.width),Image.LANCZOS)
        im.save(f[0][:-4]+'.png',optimize=False);os.remove(f[0])
    return im
def webp(im,size,q=82):
    im=im.convert('RGB')
    if im.width!=size:im=im.resize((size,size*im.height//im.width),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6);return b.getvalue()
def spread(im):
    """a picture with see-through in it as two: its colour, spread into the places where nothing is (or the rim of every hair would be drawn dark), and how much is there, in grey"""
    import numpy as np
    a=np.asarray(im.convert('RGBA')).astype(np.float64);w=a[...,3]/255;c=a[...,:3]*w[...,None];L=[(c,w)]
    while min(L[-1][1].shape)>1:
        c,w=L[-1];h,v=c.shape[0]//2,c.shape[1]//2;L.append((c[:h*2,:v*2].reshape(h,2,v,2,3).sum((1,3)),w[:h*2,:v*2].reshape(h,2,v,2).sum((1,3))))
    fill=None
    for c,w in reversed(L):
        col=c/np.maximum(w,1e-6)[...,None]
        if fill is not None:
            up=np.repeat(np.repeat(fill,2,0),2,1);up=np.pad(up,((0,col.shape[0]-up.shape[0]),(0,col.shape[1]-up.shape[1]),(0,0)),'edge');t=np.clip(w*(3 if c is L[0][0] else 1),0,1)[...,None];col=col*t+up*(1-t)
        fill=col
    return Image.fromarray(np.clip(fill+.5,0,255).astype(np.uint8),'RGB'),im.getchannel('A')
def see_through(im):
    """'' solid, 'MASK' cut-out like hair (nearly all of it fully there or fully gone), 'BLEND' see-through like glass"""
    if im.mode!='RGBA':return ''
    h=im.getchannel('A').histogram();n=sum(h)
    if sum(h[250:])>n*.995:return ''
    gone=sum(h[:8]);some=sum(h[8:]);mid=sum(h[40:216])      # hair measures .15 to .4, a visor .97
    # a visor that fills only half its picture: nothing of it is cut away, as hair always is
    return 'BLEND' if mid>some*.6 or gone<n*.02 and mid>n*.2 else 'MASK'
def model(D,S,c):
    """the body as the converter gives it: description and data"""
    name=c['src'].split('/')[-1];d=f'{S}/{name}';g=f'{d}/{name}.glb'
    if not os.path.exists(g):
        fbx=f'{d}/{name}.fbx'
        if not os.path.exists(fbx):get(f"{LIB}{c['src']}/Export/{name}.fbx",fbx);print('   fetched',name+'.fbx')
        exe=os.environ.get('FBX2GLTF')
        if not exe or not os.path.exists(exe):raise SystemExit('set FBX2GLTF to the FBX2glTF program (github.com/facebookincubator/FBX2glTF)')
        subprocess.run([exe,'--binary','--input',fbx,'--output',g[:-4]],check=True,capture_output=True)
    b=open(g,'rb').read();n=struct.unpack('<I',b[12:16])[0];return json.loads(b[20:20+n]),bytearray(b[28+n:])
def tidy(j,B,drop):
    """leaves out what the game does not use: vertex colours, the pictures the converter refers to, animations, and the parts in drop. Materials get the part as their name"""
    T={5120:1,5121:1,5122:2,5123:2,5125:4,5126:4};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
    def blank(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);L=a['count']*N[a['type']]*T[a['componentType']];B[o:o+L]=bytes(L)      # zeros pack to nothing
    pre=re.match(r'[a-z]+\d+_',j['materials'][0]['name'])[0]
    for m in j['materials']:
        if not m['name'].startswith(pre):raise SystemExit(f"material {m['name']} does not start with {pre}")
        part=re.sub(r'^[A-Z]_','',m['name'][len(pre):]);m.clear();m['name']=part      # the chef's face is f110_A_head, its picture f110_head_color_a
    for m in j['meshes']:
        keep=[]
        for p in m['primitives']:
            for k in [k for k in p['attributes'] if k.startswith('COLOR') or k[-2:] in('_1','_2','_3') and k[:-2] in('JOINTS','WEIGHTS','TEXCOORD')]:blank(p['attributes'].pop(k))
            if j['materials'][p['material']]['name'] in drop:
                for i in [p['indices'],*p['attributes'].values()]:blank(i)
            else:keep.append(p)
        m['primitives']=keep
    # skin tied to a bone the game never moves (the root, its footsteps) would stay behind in the middle of the arena: it goes with the hips instead
    par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])}
    def under(i,top):
        while i!=top and i in par:i=par[i]
        return i==top
    for n in j['nodes']:
        if 'mesh' not in n or 'skin' not in n:continue
        J=j['skins'][n['skin']]['joints'];pel=[x for x in J if C.key(j['nodes'][x].get('name',''))=='Pelvis'][0];to=J.index(pel);still={q for q,x in enumerate(J) if not under(x,pel)}
        for p in j['meshes'][n['mesh']]['primitives']:
            a=j['accessors'][p['attributes']['JOINTS_0']];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0);f={5121:'<B',5123:'<H'}[a['componentType']];z=struct.calcsize(f)
            for e in range(a['count']*4):
                if struct.unpack_from(f,B,o+e*z)[0] in still:struct.pack_into(f,B,o+e*z,to)
    for k in('images','textures','samplers','animations'):j.pop(k,None)
    return pre
def fit(j,ref,sol):
    """moves the body onto the soldier's joints. Returns how much the whole body was scaled, and the furthest a joint was moved after that, in metres"""
    _,sc,_=C.hangs(sol)
    for n in j['nodes']:
        if 'matrix' in n:raise SystemExit('a node with a matrix: convert with FBX2glTF')
        if 'rotation' in n:q=n['rotation'];l=math.sqrt(sum(x*x for x in q));n['rotation']=[x/l for x in q]
        # a bone is stretched exactly as the soldier's is (a tenth of a millionth, rounding from where it was made), anything else not at all
        k=C.key(n.get('name',''));s=n.get('scale',[1,1,1])
        if max(abs(x-1) for x in s)>1e-4:raise SystemExit(f"{n.get('name')} is scaled {s}")
        n['scale']=sc.get(k,[1,1,1]) if k else [1,1,1]
    roots=j['scenes'][j.get('scene',0)]['nodes']
    if len(roots)!=1:raise SystemExit('more than one root')
    J=C.joints(j);k=ref['Head'][1]/J['Head'][1];r=j['nodes'][roots[0]];r['scale']=[x*k for x in r.get('scale',[1,1,1])];r['translation']=[x*k for x in r.get('translation',[0,0,0])]
    J=C.joints(j);far=max(math.dist(J[n],ref[n]) for n in ref if C.MAIN.match(n) and n in J)
    def f(i,n,P):
        b=C.key(n.get('name',''))
        if C.MAIN.match(b) and b in ref:I=C.inv(P);p=ref[b];n['translation']=[I[a][0]*p[0]+I[a][1]*p[1]+I[a][2]*p[2]+I[a][3] for a in range(3)]
    C.walk(j,f);return k,far
def glb(j,B):
    s=json.dumps(j,separators=(',',':')).encode();s+=b' '*(-len(s)%4);B=bytes(B)+b'\0'*(-len(B)%4)
    return b'glTF'+struct.pack('<III',2,28+len(s)+len(B),len(s))+b'JSON'+s+struct.pack('<I',len(B))+b'BIN\0'+B
def pack(D,S,c,squeeze,ref):
    k=c['k'];print(f"{k}  ({c['src']})");j,B=model(D,S,c);pre=tidy(j,B,(c.get('drop') or '').split())
    parts=[];tri=0
    for m in j['meshes']:
        for p in m['primitives']:
            n=j['materials'][p['material']]['name'];tri+=j['accessors'][p['indices']]['count']//3
            if n not in parts:parts.append(n)
    if len(j['skins'])!=1:raise SystemExit('one skeleton expected')
    sol=C.soldier_model(D);scale,far=fit(j,ref,sol);(d,w),miss=C.off(C.joints(j),ref);bad=C.shape(j,sol)
    if miss or d>C.TOL or bad:print(f'   NOT PACKED: {miss or bad or f"joint {w} is {d} m off"}');return None
    pics={};kinds={}
    for p in parts:
        im=picture(S,c,f'{pre}{p}_color')
        if im is None:print(f'   NOT PACKED: no colour picture for {p}');return None
        a=see_through(im) if p not in('body','head') else ''
        if a:kinds[p]=a
        pics[p]=(spread(im) if a else im,a)
    for m in j['materials']:
        if m['name'] in kinds:m['alphaMode']=kinds[m['name']];m['doubleSided']=True
    A={f'ch_{k}.glb':squeeze(glb(j,B))};nm=picture(S,c,f'{pre}body_normal')
    # body and face at 1024, the rest at 512. If the piece comes out too heavy the relief goes down first, then the rest
    for big,small,relief,q in((1024,512,1024,82),(1024,512,512,82),(1024,512,512,74),(1024,512,0,72),(768,384,0,70)):
        T={}
        for p,(im,a) in pics.items():
            z=min((im[0] if a else im).width,big if p in('body','head') else small)
            if a:T[f'ch_{k}_{p}_d']=webp(im[0],z,q);T[f'ch_{k}_{p}_o']=webp(im[1],z,q)
            else:T[f'ch_{k}_{p}_d']=webp(im,z,q)
        if nm is not None and relief and 'body' in parts:T[f'ch_{k}_body_n']=webp(nm,relief,q)
        s=f"ASSETS['#c_{k}']=1;\n"+''.join(f"ASSETS['{n}']=\"{base64.b64encode(v).decode()}\";\n" for n,v in {**A,**T}.items());z=len(zlib.compress(s.encode(),6))
        if z<=MAX:break
    else:print(f'   NOT PACKED: {z//1000} KB, over {MAX//1000}');return None
    open(f'{D}/data/p/c_{k}.js','w',encoding='utf8',newline='\n').write(s)
    r={'k':k,'parts':parts,'see':kinds,'tris':tri,'scaled':round(scale,4),'moved_mm':round(far*1000,1),'joints_mm':d*1000,'kb':round(z/1000),'model_kb':round(len(A[f'ch_{k}.glb'])/1000),'pics':[big,small,relief,q]}
    print(f"   {tri} triangles, parts {' '.join(parts)}{' see-through: '+json.dumps(kinds) if kinds else ''}; scaled x{scale:.4f}, joints moved up to {far*1000:.1f} mm; {r['kb']} KB on the wire (pictures {big}/{small}, relief {relief}, q{q})");return r
if __name__=='__main__':
    D,S=sys.argv[1],sys.argv[2];want=sys.argv[3:];T=C.table(D);ref=C.soldier(D);squeeze=squeezer(D);os.makedirs(D+'/data/p',exist_ok=True);out=[];failed=[]
    for f in glob.glob(D+'/data/p/c_*.js'):
        if not any(c['k']==os.path.basename(f)[2:-3] and not c.get('off') for c in T):os.remove(f);print('removed',f)
    for c in T:
        if c['k']=='soldier' or c.get('off'):continue
        if want and want!=['all'] and c['k'] not in want:continue
        if not want and os.path.exists(f"{D}/data/p/c_{c['k']}.js"):continue
        try:r=pack(D,S,c,squeeze,ref)
        except Exception as e:print('   NOT PACKED:',repr(e));r=None
        (out if r else failed).append(r or c['k'])
    if out:
        f=S+'/packed.json';old=json.load(open(f)) if os.path.exists(f) else {};old.update({r['k']:r for r in out});json.dump(old,open(f,'w'),indent=1)
    print(len(out),'packed.',('NOT packed: '+' '.join(failed)) if failed else '')
