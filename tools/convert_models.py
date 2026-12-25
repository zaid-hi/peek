import bpy,sys,math,os,mathutils
from mathutils import Vector
R=sys.argv[sys.argv.index('--')+1]+'/raw/';O=R+'out/';os.makedirs(O,exist_ok=True)
def clear(): bpy.ops.wm.read_factory_settings(use_empty=True)
def exp(n,**k): bpy.ops.export_scene.gltf(filepath=O+n,export_format='GLB',export_image_format='NONE',export_animations=False,export_yup=True,**k)
# soldier
clear();bpy.ops.import_scene.fbx(filepath=R+'sol/Military_Male_04.fbx')
for o in bpy.data.objects: print('OBJ',o.name,o.type,o.dimensions[:],len(o.data.polygons) if o.type=='MESH' else '',[m.name for m in o.data.materials] if o.type=='MESH' else '')
for a in bpy.data.objects:
    if a.type=='ARMATURE': print('BONES',[b.name for b in a.data.bones])
exp('soldier.glb')
# scans
for m in ['service_pistol','bolt_action_rifle_7_62','wooden_crate_02','wooden_military_crate','Barrel_01','concrete_road_barrier_02','cardboard_box_01']:
    clear();bpy.ops.import_scene.gltf(filepath=R+f'ph/{m}/{m}.gltf')
    for o in bpy.data.objects:
        if o.type=='MESH':
            bb=[o.matrix_world@Vector(c) for c in o.bound_box];print('PH',m,o.name,len(o.data.polygons),[round(min(b[i] for b in bb),3) for i in range(3)],[round(max(b[i] for b in bb),3) for i in range(3)],[x.name for x in o.data.materials],o.parent and o.parent.name)
    exp(m+'.glb')
# automatic rifle. x forward, z up, y side; origin at the grip/trigger
clear();mats={}
for n in ['steel','dark','wood','mag','sight']: mats[n]=bpy.data.materials.new(n)
parts=[]
def fin(ob,mat,bev,seg=3):
    ob.data.materials.append(mats[mat])
    if bev: 
        b=ob.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(35);b.harden_normals=False
    for p in ob.data.polygons:p.use_smooth=True
    w=ob.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=True;parts.append(ob);return ob
def poly(name,pts,t,mat,bev=.0015,y=0,taper=None):
    me=bpy.data.meshes.new(name);n=len(pts);v=[(x,y-t/2,z) for x,z in pts]+[(x,y+t/2,z) for x,z in pts]
    area=sum(pts[i][0]*pts[(i+1)%n][1]-pts[(i+1)%n][0]*pts[i][1] for i in range(n))
    f=[list(range(n)),list(range(2*n-1,n-1,-1))]+[[(i+1)%n,i,i+n,(i+1)%n+n] for i in range(n)]
    if area<0:f=[q[::-1] for q in f]
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    return fin(o,mat,bev)
def cyl(name,x0,x1,z,r,mat,y=0,r2=None,n=20,bev=.0008):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r2 or r,depth=x1-x0,location=((x0+x1)/2,y,z),rotation=(0,math.pi/2,0));o=bpy.context.object;o.name=name;return fin(o,mat,bev,2)
def box(name,x0,x1,y0,y1,z0,z1,mat,bev=.001):
    o=poly(name,[(x0,z0),(x1,z0),(x1,z1),(x0,z1)],y1-y0,mat,bev,(y0+y1)/2);return o
# receiver with a step in front of the magazine
poly('recv',[(-.085,-.004),(-.075,-.012),(.14,-.012),(.155,-.004),(.2,-.002),(.2,.042),(-.085,.042)],.034,'steel',.002)
for s in(1,-1):
    poly('dimple',[(.085,.006),(.115,.006),(.115,.02),(.085,.02)],.001,'dark',.0004,s*.0172)
    for x,z in[(-.06,.004),(-.045,.03),(.015,.002),(.05,.004),(.15,.01),(.17,.03),(.185,.008)]:
        bpy.ops.mesh.primitive_cylinder_add(vertices=12,radius=.0034,depth=.0022,location=(x,s*.0178,z),rotation=(math.pi/2,0,0));fin(bpy.context.object,'dark',.0005,2)
# rounded top cover
def arch(name,x0,x1,z0,w,h,mat,n=14,ribs=()):
    pr=[(math.cos(a)*w/2,z0+math.sin(a)*h) for a in[math.pi*i/n for i in range(n+1)]];me=bpy.data.meshes.new(name)
    v=[(x,y,z) for x in(x0,x1) for y,z in pr];m=n+1;f=[[i,i+m,i+m+1,i+1] for i in range(n)]+[list(range(m)),list(range(2*m-1,m-1,-1)),[0,n,n+m,m]]
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    import bmesh;b=bmesh.new();b.from_mesh(me);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free();return fin(o,mat,.0015)
arch('cover',-.083,.125,.042,.034,.026,'dark')
for x in(-.05,-.028,-.006,.016,.038): arch('rib',x,x+.007,.042,.0365,.0275,'dark')
box('port',.03,.115,-.0178,-.0155,.036,.05,'sight',.0005)
cyl('chargerod',.095,.103,.046,.005,'steel',y=-.022);bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.0048,depth=.032,location=(.105,-.03,.047),rotation=(math.pi/2,0,0));fin(bpy.context.object,'steel',.0015)
poly('selector',[(-.03,.026),(-.022,.034),(.075,.03),(.085,.02),(.075,.022),(-.02,.022)],.003,'dark',.0008,-.0192)
# rear sight block, gas tube, barrel, furniture
poly('rsb',[(.125,.036),(.2,.036),(.2,.058),(.19,.066),(.15,.07),(.125,.066)],.028,'steel',.002)
poly('leaf',[(.128,.07),(.175,.068),(.128,.082)],.012,'dark',.0008)
for s in(1,-1): box('notch',.127,.131,s*.0045-.002,s*.0045+.002,.08,.089,'dark',.0004)
poly('hglow',[(.2,.0),(.225,-.012),(.31,-.008),(.345,.002),(.345,.03),(.2,.03)],.042,'wood',.009)
arch('hgup',.212,.335,.04,.034,.03,'wood')
box('hgcap',.343,.352,-.02,.02,-.001,.05,'steel',.003)
cyl('barrel',.19,.56,.022,.0082,'steel');cyl('gastube',.335,.4,.05,.0085,'steel')
poly('gasblock',[(.385,.008),(.425,.012),(.425,.03),(.4,.06),(.385,.062)],.022,'steel',.003)
cyl('rod',.35,.56,.006,.0028,'steel')
poly('fsb',[(.5,.01),(.528,.01),(.526,.036),(.52,.082),(.508,.082),(.503,.036)],.016,'steel',.0025);cyl('fcollar',.496,.53,.022,.0125,'steel')
for s in(1,-1): poly('ear',[(.507,.078),(.521,.078),(.519,.1),(.509,.1)],.0025,'dark',.0008,s*.0085)
bpy.ops.mesh.primitive_cylinder_add(vertices=10,radius=.0012,depth=.02,location=(.514,0,.088));fin(bpy.context.object,'sight',0)
cyl('brake',.555,.61,.022,.0115,'dark',r2=.0125)
for x in(.572,.588): box('slot',x,x+.007,-.0132,.0132,.026,.036,'sight',.0008)
# stock, grip, trigger
poly('stock',[(-.08,.036),(-.08,-.004),(-.13,-.016),(-.31,-.082),(-.325,-.078),(-.322,.03),(-.2,.032)],.036,'wood',.009)
poly('butt',[(-.322,.031),(-.327,-.079),(-.334,-.078),(-.33,.031)],.037,'steel',.002)
poly('grip',[(-.05,-.01),(-.012,-.01),(-.018,-.03),(-.034,-.098),(-.07,-.094),(-.066,-.07)],.027,'wood',.007)
poly('guard',[(-.008,-.012),(.052,-.012),(.052,-.04),(.044,-.046),(0,-.046),(-.012,-.036),(-.014,-.03),(-.008,-.032),(.002,-.042),(.042,-.042),(.047,-.037),(.047,-.015),(-.008,-.015)],.011,'dark',.0008)
poly('trigger',[(.016,-.012),(.026,-.012),(.022,-.024),(.026,-.036),(.021,-.038),(.015,-.026)],.007,'steel',.001)
body=list(parts);parts=[]
# curved magazine as its own object so it can drop out
C=(.30,-.02);pf=[];pb=[]
for i in range(11):
    a=math.radians(182+i*4.6);
    for l,r in((pf,.185),(pb,.247)):l.append((C[0]+.02+math.cos(a)*r,C[1]+.01+math.sin(a)*r))
poly('magb',pf+pb[::-1],.024,'mag',.003)
for r0,r1 in((.2,.206),(.215,.221),(.23,.236)):
    q=[(C[0]+.02+math.cos(math.radians(188+i*4.2))*r0,C[1]+.01+math.sin(math.radians(188+i*4.2))*r0) for i in range(9)]+[(C[0]+.02+math.cos(math.radians(188+i*4.2))*r1,C[1]+.01+math.sin(math.radians(188+i*4.2))*r1) for i in range(8,-1,-1)];poly('mr',q,.027,'mag',.001)
mag=parts
def join(l,n):
    bpy.ops.object.select_all(action='DESELECT');dg=bpy.context.evaluated_depsgraph_get()
    for o in l:
        o.select_set(True);bpy.context.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH');bpy.context.view_layer.objects.active=l[0];bpy.ops.object.join();o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);o.name=n
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.cube_project(cube_size=.35,scale_to_bounds=False,correct_aspect=False);bpy.ops.object.mode_set(mode='OBJECT');print('AK',n,len(o.data.polygons));return o
join(body,'body');join(mag,'mag');exp('rifle.glb')
