"""Models the extra guns from scratch. blender -b -P make_guns.py -- OUT_DIR. x forward, z up, right side is -y, origin at the trigger."""
import bpy,sys,math,os
O=sys.argv[sys.argv.index('--')+1]+'/';os.makedirs(O,exist_ok=True)
parts=[];mats={}
def clear():
    global parts,mats
    bpy.ops.wm.read_factory_settings(use_empty=True);parts=[];mats={}
def mat(n):
    if n not in mats: mats[n]=bpy.data.materials.new(n)
    return mats[n]
def fin(o,m,bev,seg=2):
    o.data.materials.append(mat(m));o.data.materials.append(mat(m+'_e'))
    for p in o.data.polygons:p.use_smooth=True
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(35);b.material=1
    w=o.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True;parts.append(o);return o
def poly(pts,t,m,bev=.0015,y=0):
    n=len(pts);v=[(x,y-t/2,z) for x,z in pts]+[(x,y+t/2,z) for x,z in pts];a=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
    f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[(i+1)%n,i,i+n,(i+1)%n+n] for i in range(n)]
    if a<0:f=[q[::-1] for q in f]
    me=bpy.data.meshes.new('p');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);return fin(o,m,bev)
def cyl(x0,x1,z,r,m,y=0,r2=None,n=20,bev=.0008):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=x1-x0,location=((x0+x1)/2,y,z),rotation=(0,math.pi/2,0));return fin(bpy.context.object,m,bev)
def pin(x,z,r,w,m,y=0,n=12): 
    bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=w,location=(x,y,z),rotation=(math.pi/2,0,0));return fin(bpy.context.object,m,min(r,w)*.2)
def post(x,y,z0,z1,r,m): 
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=r,depth=z1-z0,location=(x,y,(z0+z1)/2));return fin(bpy.context.object,m,r*.15)
def box(x0,x1,y0,y1,z0,z1,m,bev=.0008): return poly([(x0,z0),(x1,z0),(x1,z1),(x0,z1)],y1-y0,m,bev,(y0+y1)/2)
def rail(x0,x1,z,m,w=.021,y=0):
    box(x0,x1,y-w*.38,y+w*.38,z,z+.004,m,.0004);x=x0+.002
    while x<x1-.005: box(x,x+.0052,y-w/2,y+w/2,z+.003,z+.0072,m,.0006);x+=.0101
def srail(x0,x1,s,y,z,m):
    x=x0+.002
    while x<x1-.005: box(x,x+.0052,min(s*y,s*(y+.0045)),max(s*y,s*(y+.0045)),z-.009,z+.009,m,.0006);x+=.0101
def trig(m='steel',x=0,z=-.012,g='dark'):
    poly([(x-.01,z),(x+.052,z),(x+.052,z-.026),(x+.045,z-.033),(x+.004,z-.033),(x-.012,z-.024),(x-.012,z-.018),(x-.006,z-.02),(x+.006,z-.029),(x+.043,z-.029),(x+.048,z-.024),(x+.048,z-.003),(x-.01,z-.003)],.011,g,.0008)
    poly([(x+.016,z),(x+.025,z),(x+.021,z-.011),(x+.024,z-.022),(x+.019,z-.024),(x+.014,z-.012)],.007,m,.001)
def grip(x=0,z=-.008,m='poly',w=.028):
    poly([(x-.05,z),(x-.008,z),(x-.014,z-.02),(x-.018,z-.032),(x-.036,z-.094),(x-.044,z-.099),(x-.074,z-.092),(x-.076,z-.086),(x-.058,z-.034)],w,m,.006)
    for i in range(6):
        u=.03+i*.009;cx=x-.043-(u-.03)*.33;
        for s in(1,-1): box(cx-.013,cx+.013,s*(w/2)-.0006,s*(w/2)+.0006,z-u-.0035,z-u,m,.0004)
def join(name):
    global parts
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH');bpy.context.view_layer.objects.active=parts[0]
    if len(parts)>1:bpy.ops.object.join()
    o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=name;bpy.ops.object.material_slot_remove_unused()
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.cube_project(cube_size=.3,scale_to_bounds=False,correct_aspect=False);bpy.ops.object.mode_set(mode='OBJECT');parts=[];return len(o.data.polygons)
def save(n): 
    bpy.ops.export_scene.gltf(filepath=O+n+'.glb',export_format='GLB',export_image_format='NONE',export_animations=False,export_yup=True);print('GUN',n,os.path.getsize(O+n+'.glb')//1024,'KB')

TAU=math.tau
# ---- AWP
def detailed(n):
    """guns with a file of their own"""
    D=os.path.dirname(os.path.abspath(__file__));f0=fin
    for f in('shapes',n): exec(compile(open(D+'/'+f+'.py',encoding='utf8').read(),f+'.py','exec'),globals())
    globals()['fin']=f0
# ---- AK-47. A pressed-steel receiver, so the panels, rivets and rolled edges matter most: this is the gun people look at longest
def loft(secs,m,bev=0,close=True,crease=40):
    """secs: [(x,[(y,z)...])], every ring with the same number of points, joined one after another"""
    n=len(secs[0][1]);v=[(x,y,z) for x,r in secs for y,z in r];f=[]
    for i in range(len(secs)-1):
        for j in range(n if close else n-1):a,b=i*n+j,i*n+(j+1)%n;f.append((a,b,b+n,a+n))
    f+=[list(range(n))[::-1],[len(v)-n+j for j in range(n)]];me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.update();me.validate()
    o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');o.select_set(False)
    e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=math.radians(crease);return fin(o,m,bev)
def arch(w,z0,z1,n=12,a0=0,a1=180,sq=2.6):
    """half-round cover outline: right foot, over the top, left foot"""
    r=[]
    for i in range(n+1):
        a=math.radians(a0+(a1-a0)*i/n);c,s=math.cos(a),math.sin(a);r.append((-w/2*math.copysign(abs(c)**(2/sq),c),z0+(z1-z0)*abs(s)**(2/sq)))
    return r
def oval(w,z0,z1,n=20,sq=3):
    c=(z0+z1)/2;h=(z1-z0)/2;return[(w/2*math.copysign(abs(math.cos(t))**(2/sq),math.cos(t)),c+h*math.copysign(abs(math.sin(t))**(2/sq),math.sin(t))) for t in[2*math.pi*i/n for i in range(n)]]
def rivet(x,z,r=.0026,t=.0144,sides=(1,-1)):
    for s in sides:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10,ring_count=6,radius=r,location=(x,s*t,z),scale=(1,.42,1));fin(bpy.context.object,'steel',0)
A=[a for a in sys.argv[sys.argv.index('--')+2:] if a!='--shot'] or['m4','m4s','awp','scout','mp9','p90','glock','usp','p250','deagle','ak']
for n in A: SIL=n=='m4s';detailed('m4' if SIL else n)
