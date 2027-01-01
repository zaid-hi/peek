"""Same hit areas for every character. The game builds hit areas from the joints alone (mkCaps in js/body.js), so a body whose joints at rest are the
soldier's has the soldier's hit areas in every pose. This reads the soldier (data/models.js) and every character piece (data/p/c_*.js) and fails
if a joint is anywhere else, if a bone is missing, if the joints hang together differently, or if a part has no picture. stamp.py runs it before every publish.
Only the characters in the game are shipped: those on CHARS_ON in js/chars.js. All the others are kept on the branch characters-archive, and sync() here
(stamp.py runs it first) fetches from there what the line asks for and takes out what it no longer names.
Plain Python, no browser. Usage: check_chars.py GAME_DIR"""
import sys,re,os,json,base64,zlib,struct,glob,subprocess
TOL=1e-9   # metres: a millionth of a millimetre. Only rounding in the last digits of the sums is let through
# the joints the game poses by and measures hit areas from. Everything else hangs on these
MAIN=re.compile(r'^(Pelvis|Spine\d?|Neck|Head|[LR]_(Clavicle|UpperArm|Forearm|Hand|Thigh|Calf|Foot|Finger[0-4]))$')
def key(n):
    """a bone's name as the game knows it"""
    return re.sub(r'^Bip01_?','',re.sub(r'[\[\].:/]','',n.replace(' ','_')))
def mul(a,b):return[[sum(a[i][k]*b[k][j] for k in range(4)) for j in range(4)] for i in range(4)]
def compose(n):
    """a node's own matrix, worked out the way three.js does it"""
    if 'matrix' in n:m=n['matrix'];return[[m[c*4+r] for c in range(4)] for r in range(4)]
    t=n.get('translation',[0,0,0]);x,y,z,w=n.get('rotation',[0,0,0,1]);sx,sy,sz=n.get('scale',[1,1,1])
    x2,y2,z2=x+x,y+y,z+z;xx,xy,xz=x*x2,x*y2,x*z2;yy,yz,zz=y*y2,y*z2,z*z2;wx,wy,wz=w*x2,w*y2,w*z2
    return[[(1-(yy+zz))*sx,(xy-wz)*sy,(xz+wy)*sz,t[0]],[(xy+wz)*sx,(1-(xx+zz))*sy,(yz-wx)*sz,t[1]],[(xz-wy)*sx,(yz+wx)*sy,(1-(xx+yy))*sz,t[2]],[0,0,0,1]]
ID=[[1,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]]
def inv(m):
    """of a matrix that moves, turns and scales"""
    a,b,c=m[0][:3];d,e,f=m[1][:3];g,h,i=m[2][:3];D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g)
    r=[[(e*i-f*h)/D,(c*h-b*i)/D,(b*f-c*e)/D],[(f*g-d*i)/D,(a*i-c*g)/D,(c*d-a*f)/D],[(d*h-e*g)/D,(b*g-a*h)/D,(a*e-b*d)/D]];t=[m[0][3],m[1][3],m[2][3]]
    return[r[k]+[-sum(r[k][q]*t[q] for q in range(3))] for k in range(3)]+[[0,0,0,1]]
def walk(j,f,M=ID):
    """f(index, node, the matrix of its parent) for every node, parents first. f may change the node"""
    def go(i,P):
        n=j['nodes'][i];f(i,n,P);W=mul(P,compose(n))
        for c in n.get('children',[]):go(c,W)
    for r in j['scenes'][j.get('scene',0)]['nodes']:go(r,M)
def joints(j):
    """where every bone is at rest, in metres"""
    J={}
    def f(i,n,P):
        W=mul(P,compose(n));k=key(n.get('name',''))
        if k not in J:J[k]=[W[0][3],W[1][3],W[2][3]]
    walk(j,f);return J
def packed(b64,raw=False):
    """the description inside a model as the game stores it (tools/squeeze.py). raw: and the numbers after it"""
    u=zlib.decompress(base64.b64decode(b64),-15);n=struct.unpack('<I',u[:4])[0];j=json.loads(u[4:4+n]);return(j,u[4+n:]) if raw else j
def stuck(j,R):
    """how many corners of the skin are tied to a bone the game never moves. Only the hips and what hangs on them are posed: the root and its footsteps stay
    in the middle of the arena, and skin tied to them is pulled out into a spike right across it"""
    at={};p=0
    for z in j['z']:
        w=z[2]*(z[3]*2 if z[0] in 'qn' else 4 if z[0]=='i' else z[3]);at[z[1]]=(p,z);p+=w
    par={c:i for i,n in enumerate(j['nodes']) for c in n.get('children',[])};bad=0
    def under(i,top):
        while i!=top and i in par:i=par[i]
        return i==top
    def rows(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];p,z=at[v.get('byteOffset',0)+a.get('byteOffset',0)];return R[p:p+z[2]*z[3]],z[2],z[3]
    for n in j['nodes']:
        if 'mesh' not in n or 'skin' not in n:continue
        J=j['skins'][n['skin']]['joints'];pel=[x for x in J if key(j['nodes'][x].get('name',''))=='Pelvis'][0];still=[q for q,x in enumerate(J) if not under(x,pel)]
        for q in j['meshes'][n['mesh']]['primitives']:
            A=q['attributes'];jb,c,w=rows(A['JOINTS_0']);wb,_,ww=rows(A['WEIGHTS_0']);z=w//4
            for e in range(4):
                lo=jb[e*z*c:(e*z+1)*c];hi=jb[(e*z+1)*c:(e*z+2)*c] if z>1 else bytes(c)
                for s in still:
                    i=lo.find(bytes([s&255]))
                    while i>=0:
                        if hi[i]==s>>8 and struct.unpack('<f',bytes(wb[(e*4+k)*c+i] for k in range(4)))[0]>0:bad+=1
                        i=lo.find(bytes([s&255]),i+1)
    return bad
def assets(path):return dict(re.findall(r"ASSETS\['([^']+)'\]=\"([^\"]*)\"",open(path,encoding='utf8').read()))
def soldier_model(D):return packed(assets(D+'/data/models.js')['soldier.glb'])
def soldier(D):return joints(soldier_model(D))
def table(D):return json.loads(re.search(r'const CHARS=(\[.*?\]);',open(D+'/js/chars.js',encoding='utf8').read(),re.S)[1])
def listed(D):
    """the numbers of the characters in the game: the line CHARS_ON in js/chars.js"""
    return json.loads(re.search(r'const CHARS_ON=(\[[^\]]*\]);',open(D+'/js/chars.js',encoding='utf8').read())[1])
ARCHIVE=('origin/characters-archive','characters-archive')      # where every body and its card picture is kept, in the game or not
def kept(D,path):
    """a file as the archive branch has it, or None when it has none (or this folder is no git checkout)"""
    for ref in ARCHIVE:
        try:r=subprocess.run(['git','-C',D,'show',f'{ref}:./{path}'],capture_output=True)
        except OSError:return None
        if r.returncode==0:return r.stdout
    return None
def same(a,b):return a.replace(b'\r\n',b'\n')==b.replace(b'\r\n',b'\n')
def sync(D):
    """Makes the folder hold the bodies of CHARS_ON and no others. A character on the line whose body (data/p/c_<key>.js) or card picture (data/chars/<key>.webp)
    is not here gets it from the archive branch. One that left the line is taken out, its body only if the archive has the very same one, so that nothing is lost."""
    ON=set(listed(D));got=[];out=[]
    for c in table(D):
        if c['k']=='soldier' or c.get('off'):continue
        for path in(f"data/p/c_{c['k']}.js",f"data/chars/{c['k']}.webp"):
            f=f'{D}/{path}'
            if c['id'] in ON:
                if not os.path.exists(f):
                    b=kept(D,path)
                    if b is not None:open(f,'wb').write(b);got.append(path)
            elif os.path.exists(f):
                b=kept(D,path)
                if b is not None and(path.endswith('.webp') or same(open(f,'rb').read(),b)):os.remove(f);out.append(path)
    if got:print('brought in from the branch characters-archive:',' '.join(got))
    if out:print('taken out, kept on the branch characters-archive:',' '.join(out))
def hangs(j):
    """for every main joint the bone it hangs on; how every bone is stretched; and what sits above the bones and is stretched more one way than another"""
    up={};sc={};skew=[]
    def go(i,par):
        n=j['nodes'][i];k=key(n.get('name',''));s=[float(x) for x in n.get('scale',[1,1,1])]
        if k=='' and max(s)!=min(s):skew.append(n.get('name',''))
        if k and k not in sc:sc[k]=s
        if MAIN.match(k) and k not in up:up[k]=par
        for c in n.get('children',[]):go(c,k)
    for r in j['scenes'][j.get('scene',0)]['nodes']:go(r,'')
    return up,sc,skew
def shape(j,sol):
    """'' if the joints hang together as the soldier's do, else what is different. The same joints at rest, on the same tree, stretched the same, are the same joints in every pose"""
    a,sa,sk=hangs(j);b,sb,_=hangs(sol);d=[f'{k} hangs on {a.get(k)}, the soldier\'s on {b[k]}' for k in b if a.get(k)!=b[k]]
    d+=[f'{k} is stretched {sa[k]}, the soldier\'s {sb[k]}' for k in sb if k in sa and sa[k]!=sb[k]]
    if sk:d.append('stretched unevenly above the bones: '+' '.join(sk))
    return '; '.join(d)
def off(J,ref):
    """how far the worst joint is from the soldier's, and which; and the joints that are missing"""
    worst=(0,'');miss=[k for k in ref if MAIN.match(k) and k not in J]
    for k in ref:
        if MAIN.match(k) and k in J:
            d=max(abs(J[k][q]-ref[k][q]) for q in range(3))
            if d>worst[0]:worst=(d,k)
    return worst,miss
def check(D,quiet=False):
    sol=soldier_model(D);ref=joints(sol);T=table(D);ON=listed(D);bad=[];seen=set();ids=set();n=0;late=[];nopic=[];most=0
    FETCH='Run `git fetch origin characters-archive` and `python tools/stamp.py .` again'
    if len(set(ON))!=len(ON):bad.append('CHARS_ON names a number twice')
    for i in ON:
        if not any(c['id']==i and not c.get('off') for c in T):bad.append(f'CHARS_ON names number {i}, and CHARS has no such character')
    if sum(1 for k in ref if MAIN.match(k))!=30:bad.append('the soldier should have 30 main joints')
    if T[0]['k']!='soldier' or T[0]['id']!=0:bad.append('the soldier has to stay first, with number 0')
    for c in T:
        if c['id'] in ids or c['k'] in seen or not isinstance(c['id'],int) or c['id']<0:bad.append(f"{c['k']}: number {c['id']} or name is used twice")
        ids.add(c['id']);seen.add(c['k'])
        if c.get('off') or c['k']=='soldier':continue
        p=f"{D}/data/p/c_{c['k']}.js"
        if c['id'] not in ON:
            # not in the game: nothing of it may be shipped
            if os.path.exists(p):bad.append(f"{c['k']} is not on CHARS_ON, but its body data/p/c_{c['k']}.js is here and is not the one the branch characters-archive keeps. {FETCH}; if it is a new body, put it on that branch first")
            late.append(c['k']);continue
        if not os.path.exists(p):bad.append(f"{c['k']} is on CHARS_ON, but its body data/p/c_{c['k']}.js is not here. {FETCH}, or pack it with tools/pack_chars.py");continue
        n+=1;A=assets(p);g=f"ch_{c['k']}.glb"
        if not os.path.exists(f"{D}/data/chars/{c['k']}.webp"):nopic.append(c['k'])
        if g not in A:bad.append(f"{c['k']}: no model in its piece");continue
        j,R=packed(A[g],True);(d,k),miss=off(joints(j),ref);most=max(most,d);s=shape(j,sol);st=stuck(j,R)
        if st:bad.append(f"{c['k']}: {st} corners of its skin are tied to a bone the game never moves, and would be pulled across the arena")
        if miss:bad.append(f"{c['k']}: bones missing: {' '.join(miss)}")
        if d>TOL:bad.append(f"{c['k']}: joint {k} is {d*1000:.6f} mm from the soldier's")
        if s:bad.append(f"{c['k']}: {s}")
        for m in j['meshes']:
            for q in m['primitives']:
                t=j['materials'][q['material']]['name']
                if f"ch_{c['k']}_{t}_d" not in A or j['materials'][q['material']].get('alphaMode') and f"ch_{c['k']}_{t}_o" not in A:bad.append(f"{c['k']}: no picture for its {t}")
        if not quiet:print(f"  {c['k']:24} every joint within {d*1000:.12f} mm of the soldier's, piece {os.path.getsize(p)//1000} KB")
    for f in glob.glob(D+'/data/p/c_*.js'):
        k=os.path.basename(f)[2:-3]
        if not any(c['k']==k and not c.get('off') for c in T):bad.append(f"data/p/c_{k}.js belongs to no character in js/chars.js")
    if bad:
        print('CHARACTERS DO NOT MATCH THE SOLDIER:');[print('  '+b) for b in bad];raise SystemExit(1)
    print(f"characters: {n} bodies have the soldier's joints (furthest {most*1000:.12f} mm) and hang together the same way"+(f"; kept on the branch characters-archive, not in the game: {len(late)}" if late else '')+(f"; no menu picture: {' '.join(nopic)}" if nopic else ''))
if __name__=='__main__':check(sys.argv[1])
