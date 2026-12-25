# Street fittings for the houses: air-con unit, power box, wall lamp, clay pot (Poly Haven, CC0) and a plant made here.
# Thins them out, puts all their pictures on one sheet and writes data/kit.js.  Run: blender -b -P tools/make_kit.py -- FOLDER_OF_POLYHAVEN_MODELS .
import bpy,sys,glob,base64,zlib,json,math,random,tempfile,os,numpy as np
from mathutils import Matrix,Vector
P,R=sys.argv[sys.argv.index('--')+1:][:2];N=1024;T=504
SW=[(.19,.20,.20),(.93,.86,.68),(.10,.19,.06),(.16,.26,.08),(.24,.33,.12),(.55,.05,.06),(.10,.065,.04),(.30,.24,.12)]  # flat colours along the top edge
def img(f,g=False):
    im=bpy.data.images.load(f);im.colorspace_settings.name='Non-Color';im.scale(T,T);a=np.array(im.pixels[:],np.float32).reshape(T,T,4)[:,:,:3];return a
D=np.zeros((N,N,3),np.float32);M=np.zeros((N,N,3),np.float32);M[:]=(.5,.5,1);D[:]=.3
def tile(i,d,n):
    x,y=(i%2)*T,(i//2)*T;D[y:y+T,x:x+T]=d;M[y:y+T,x:x+T]=n
for i,c in enumerate(SW):D[1010:1024,i*64:i*64+64]=np.array(c)**(1/2.2)
sw=lambda i:((i*64+32)/N,1017/N)
out={}
def take(name,sel,tl,tris,mat,flat={}):
    """join the picked meshes, thin to tris, lay their picture coordinates onto tile tl; faces with a material in flat get one plain colour"""
    p=[];n=[];u=[];tot=sum(len(o.data.loop_triangles) or len(o.data.polygons)*2 for o in sel)
    for o in sel:
        md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,tris/tot);md.use_collapse_triangulate=True
        m=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();m.calc_loop_triangles();W=mat@o.matrix_world;Q=W.to_3x3().inverted().transposed();uv=m.uv_layers[0].data;cn=m.corner_normals
        for t in m.loop_triangles:
            s=flat.get(m.materials[t.material_index].name.split('.')[0])
            for l,v in zip(t.loops,t.vertices):
                c=W@m.vertices[v].co;q=(Q@Vector(cn[l].vector)).normalized();p.append((c.x,c.z,-c.y));n.append((q.x,q.z,-q.y));a=uv[l].uv
                u.append(sw(s) if s is not None else ((tl%2*T+2+min(max(a[0],0),1)*(T-4))/N,(tl//2*T+2+min(max(a[1],0),1)*(T-4))/N))
    out[name]=(p,n,u);print('KIT',name,len(p)//3,np.min(p,0).round(2),np.max(p,0).round(2))
def load(n):
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.gltf(filepath=glob.glob(f'{P}/{n}/*.gltf')[0]);return[o for o in bpy.data.objects if o.type=='MESH']
tx=lambda n,k:img(f'{P}/{n}/textures/{k}_1k.jpg')
o=[x for x in load('exterior_aircon_unit') if x.name=='exterior_aircon_unit'];take('ac',o,0,1300,Matrix.Translation((.5,0,0)),{'exterior_aircon_unit_02':0});tile(0,tx('exterior_aircon_unit','exterior_aircon_unit_01_diff'),tx('exterior_aircon_unit','exterior_aircon_unit_01_nor_gl'))
o=load('power_box_01');take('box',o,1,700,Matrix());tile(1,tx('power_box_01','power_box_01_diff'),tx('power_box_01','power_box_01_nor_gl'))
o=load('industrial_wall_lamp');take('lamp',o,2,800,Matrix(),{'industrial_wall_lamp_glass':1});tile(2,tx('industrial_wall_lamp','industrial_wall_lamp_diff'),tx('industrial_wall_lamp','industrial_wall_lamp_nor_gl'))
o=load('planter_pot_clay');take('pot',o,3,260,Matrix());tile(3,tx('planter_pot_clay','planter_pot_clay_diff'),tx('planter_pot_clay','planter_pot_clay_nor_gl'))
random.seed(4)
for name,cnt,hh,fl in(('bush',120,.34,0),('flower',95,.24,22)):
    p=[];n=[];u=[]
    for i in range(cnt+fl):
        a=random.uniform(0,6.283);h=random.random();el=random.uniform(.1,1.3);r=random.uniform(.02,.17)*(1.15-.5*h);c=Vector((math.cos(a)*r,.2+h*hh,math.sin(a)*r));d=Vector((math.cos(a)*math.cos(el),math.sin(el)*.8+.05,math.sin(a)*math.cos(el))).normalized()
        L=random.uniform(.06,.11) if i<cnt else .035;w=L*(.36 if i<cnt else .8)
        if i>=cnt:c=Vector((math.cos(a)*r*1.05,.2+hh*random.uniform(.7,1.12),math.sin(a)*r*1.05))
        s=d.cross(Vector((0,1,0))).normalized();up=s.cross(d).normalized();e=c+d*L-Vector((0,L*.25,0));m1=c+d*L*.5+s*w*.5-up*w*.18;m2=c+d*L*.5-s*w*.5-up*w*.18;mid=c+d*L*.5+up*.004
        q=sw(5 if i>=cnt else random.choice((2,3,3,4)));nn=(up+(c-Vector((0,.25,0)))*3+Vector((0,.3,0))).normalized()
        for tri in((c,m1,mid),(mid,m1,e),(c,mid,m2),(mid,e,m2)):
            for v in tri:p.append(v[:]);n.append(nn[:]);u.append(q)
    out[name]=(p,n,u);print('KIT',name,len(p)//3)
raw=b'';J={}
for k,(p,n,u) in out.items():
    A=np.concatenate([np.round(np.array(p)*8000).astype('<i2').view('<i2'),np.round(np.array(n)*30000).astype('<i2'),np.round(np.array(u)*32767).astype('<i2')],1);U,inv=np.unique(A,axis=0,return_inverse=True);inv=inv.ravel()
    J[k]=[len(U),len(inv)];raw+=U.T.astype('<i2').tobytes()+inv.astype('<u2').tobytes()
z=zlib.compressobj(9,zlib.DEFLATED,-15);d=z.compress(raw)+z.flush();b=lambda x:base64.b64encode(x).decode()
def webp(a,q):
    im=bpy.data.images.new('o',N,N);im.colorspace_settings.name='Non-Color';im.pixels=np.concatenate([a,np.ones((N,N,1),np.float32)],2).ravel().tolist();f=os.path.join(tempfile.gettempdir(),f'kit{q}.webp');im.filepath_raw=f;im.file_format='WEBP'
    im.save(quality=q);return open(f,'rb').read()
wd,wn=webp(D,80),webp(M,72)
open(R+'/data/kit.js','w').write(f"// Street fittings, made by tools/make_kit.py\nwindow.ASSETS=window.ASSETS||{{}};const KITM={json.dumps(J,separators=(',',':'))},KITZ=\"{b(d)}\";\nASSETS['kit_d']=\"{b(wd)}\";\nASSETS['kit_n']=\"{b(wn)}\";\n");print('KIT bytes',len(d),len(wd),len(wn))
