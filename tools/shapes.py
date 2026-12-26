"""More shapes for the detailed guns (awp.py, deagle.py), on top of the ones in make_guns.py, and the baked shadow picture."""
from mathutils import Vector,Matrix
def mesh(v,f,m,bev=0,sm=True):
    me=bpy.data.meshes.new('q');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('q',me);bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o;bpy.ops.object.select_all(action='DESELECT');o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT');return fin(o,m,bev)
def lathe(P,z,m,y=0,n=40,bev=.0006,wob=None,open0=False):
    """turns a list of (x, radius) round the line at height z. wob(angle, i): extra radius"""
    v=[];f=[]
    for i,(x,r) in enumerate(P):
        for k in range(n):
            a=k/n*TAU;q=r+(wob(a,i) if wob else 0);v.append((x,y+math.cos(a)*q,z+math.sin(a)*q))
    for i in range(len(P)-1):
        for k in range(n):f.append((i*n+k,i*n+(k+1)%n,(i+1)*n+(k+1)%n,(i+1)*n+k))
    if not open0:f.append(list(range(n)))
    f.append([(len(P)-1)*n+k for k in range(n)]);return mesh(v,f,m,bev)
def knurl(x0,x1,z,r,m,n=30,d=.0009,y=0): return lathe([(x0,r-d),(x0+.0008,r),(x1-.0008,r),(x1,r-d)],z,m,y,n*2,0,lambda a,i:(-d if round(a/TAU*n*2)%2 else 0))
def ext(P,x0,x1,m,bev=.001):
    """a cross-section of (y, z) pushed along x"""
    n=len(P);v=[(x0,y,z) for y,z in P]+[(x1,y,z) for y,z in P];return mesh(v,[list(range(n)),list(range(n,2*n))]+[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)],m,bev)
def rod(a,b,r,m,r2=None,n=14,bev=.0005):
    a,b=Vector(a),Vector(b);d=b-a;bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2,rotation=d.to_track_quat('Z','Y').to_euler());return fin(bpy.context.object,m,bev)
def ball(p,r,m,n=22):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n,ring_count=n*2//3,radius=r,location=p);return fin(bpy.context.object,m,0)
def cutter(o,k):
    """takes the shape k out of o, before its edges are rounded"""
    parts.remove(k);k.modifiers.clear();k.hide_render=True;b=o.modifiers.new('c','BOOLEAN');b.operation='DIFFERENCE';b.object=k;b.solver='EXACT';o.modifiers.move(len(o.modifiers)-1,0);CUT.append(k)
CUT=[]
fin0=fin
def fin(o,m,bev,seg=2):
    """tiny parts get one cut edge instead of two, holes none: half the triangles, looks the same"""
    return fin0(o,m,0 if m=='sight' else bev,1 if bev<.0012 else seg)
def spring(a,b,r,w,turns,m,n=10,k=5):
    a,b=Vector(a),Vector(b);d=(b-a);q=d.to_track_quat('Z','Y');N=turns*n;v=[];f=[]
    for i in range(N+1):
        t=i/n*TAU;c=Vector((math.cos(t)*r,math.sin(t)*r,d.length*i/N));e=Vector((math.cos(t),math.sin(t),0))
        for j in range(k):s=j/k*TAU;v.append(a+q@(c+e*math.cos(s)*w+Vector((0,0,math.sin(s)*w))))
    for i in range(N):
        for j in range(k):f.append((i*k+j,i*k+(j+1)%k,(i+1)*k+(j+1)%k,(i+1)*k+j))
    return mesh(v,f,m,0)
def text(s,x,z,h,side,y,m='mark',mid=False):
    """flat letters on the left (side 1) or right (-1) face, just off the surface"""
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=h*1.38;c.resolution_u=0;c.align_x='CENTER' if mid else 'LEFT';o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o)
    o.matrix_world=Matrix.Translation((x,side*y,z))@Matrix(((-side,0,0,0),(0,0,-side,0),(0,1,0,0),(0,0,0,1)))
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.data.materials.clear();return fin(o,m,0)
def hexbolt(x,z,w,r=.0056):
    """a socket bolt in its own steel cup, on both sides"""
    for s in(1,-1):
        pin(x,z,r,.0016,'dark',y=s*(w/2),n=20);pin(x,z,r*.72,.0016,'steel',y=s*(w/2+.0005),n=18);pin(x,z,r*.36,.0008,'sight',y=s*(w/2+.0011),n=6)
def arc(cx,cz,rx,rz,a0,a1,n): return [(cx+math.cos(a0+(a1-a0)*i/n)*rx,cz+math.sin(a0+(a1-a0)*i/n)*rz) for i in range(n+1)]
def ao(name,L,N=1024,gap=.0012,solo=False):
    """soft contact shadows: every part gets its own place on one picture"""
    O_=[bpy.data.objects[n] for n in L];bpy.ops.object.select_all(action='DESELECT')
    for o in O_:o.select_set(True)
    bpy.context.view_layer.objects.active=O_[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=gap,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    im=bpy.data.images.new('ao',N,N,alpha=False,float_buffer=False);im.colorspace_settings.name='Non-Color'
    for m in mats.values():
        m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=48
    if not s.world:s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=.035;s.render.bake.margin=5
    for i,o in enumerate(O_):
        for q in O_:q.hide_render=solo and q!=o# solo: parts that slide apart cast no shadow on each other
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;s.render.bake.use_clear=i==0;bpy.ops.object.bake(type='AO')
    im.filepath_raw=O+name+'_ao.png';im.file_format='PNG';im.save()
    for o in O_:o.hide_render=False
def shot(V=None):
    """a quick look: --shot"""
    C={'grn':(.07,.085,.04),'dark':(.02,.02,.021),'steel':(.12,.12,.12),'rub':(.008,.008,.009),'poly':(.012,.012,.013),'mag':(.025,.026,.028),'sight':(.003,.003,.003),'mark':(.6,.6,.58),'lens':(.02,.01,.05),'lensf':(.05,.02,.01),'red':(.5,.01,.01),'chrome':(.33,.335,.34),'dot':(.3,1,.4)}
    for n,m in mats.items():
        b=n.replace('_e','');N_=m.node_tree.nodes;p=N_['Principled BSDF'];c=C.get(b,(.05,)*3);k=1.7 if n.endswith('_e') else 1;p.inputs['Base Color'].default_value=(*[x*k for x in c],1);p.inputs['Metallic'].default_value=.7 if b in('dark','steel','mag','chrome') else 0;p.inputs['Roughness'].default_value=.42 if b!='lens' else .05
        t=next(q for q in N_ if q.type=='TEX_IMAGE');mx=N_.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.8;mx.inputs[6].default_value=(*[x*k for x in c],1);m.node_tree.links.new(t.outputs[0],mx.inputs[7]);m.node_tree.links.new(mx.outputs[2],p.inputs['Base Color'])
    s=bpy.context.scene;s.cycles.samples=24;s.cycles.use_denoising=True;w=s.world;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.68,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
    l=bpy.data.lights.new('l','SUN');l.energy=4;l.angle=.1;lo=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(lo);cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);s.camera=co;s.render.resolution_x=1500;s.view_settings.view_transform='Standard'
    for n,p,t,ln,h in V or(('left',(.25,1.6,.12),(.25,0,.0),50,620),('right',(.25,-1.6,.12),(.25,0,.0),50,620),('rear',(-.42,.20,.27),(.12,0,.05),38,900),('scope',(-.13,.32,.26),(.07,0,.085),50,900),('port',(-.05,-.42,.22),(.06,0,.05),48,900),('front',(1.02,.26,.15),(.62,0,.02),42,900)):
        lo.rotation_euler=(math.radians(-38 if p[1]>0 else 38),math.radians(18),0);cam.lens=ln;cam.clip_start=.01;co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.render.resolution_y=h;s.render.filepath=O+'shot_'+n+'.png';bpy.ops.render.render(write_still=True)
