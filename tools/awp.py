"""The AWP, run by make_guns.py, whose shapes it uses. Own model after photos of the real rifle family; the markings are the game's own.
Three parts: body, slide (the bolt) and mag. One picture of soft contact shadows for all three is baked next to it as awp_ao.png."""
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
def awp2():
    clear();CUT.clear();Z=.042;S=.108;D=math.radians;W=.046
    # ---- stock: one moulded shape with a real thumb hole
    st=poly([(-.288,.031),(-.288,-.094),(-.248,-.094),(-.240,-.088),(-.234,-.073),(-.226,-.069),(-.176,-.068),(-.160,-.074),(-.136,-.098),(-.122,-.112),(-.108,-.119),(-.062,-.123),(-.050,-.119),(-.044,-.108),(-.036,-.080),(-.026,-.052),(-.018,-.040),(-.006,-.034),
        (.052,-.034),(.060,-.045),(.072,-.049),(.132,-.049),(.146,-.045),(.176,-.034),(.215,-.030),(.372,-.026),(.390,-.020),(.397,-.010),(.397,.016),(.390,.025),(.0,.026),(-.075,.026),(-.088,.023),(-.176,.023),(-.190,.031)],W,'grn',.0075)
    st.modifiers['b'].segments=3
    cutter(st,poly(arc(-.117,-.036,.029,.030,0,TAU*.96,24),.09,'grn',0))
    # long shallow panels, raised a little, as moulded into the real one
    for s in(1,-1):
        poly([(.168,-.020),(.182,-.0235),(.340,-.0205),(.352,-.014),(.352,.008),(.344,.0135),(.176,.0135),(.168,.007)],.0014,'grn',.0006,s*(W/2+.0002))
        poly([(-.272,-.018),(-.266,-.024),(-.200,-.024),(-.194,-.018),(-.194,-.008),(-.200,-.002),(-.266,-.002),(-.272,-.008)],.0014,'grn',.0006,s*(W/2+.0002))
        # the raised line over the magazine
        poly([(.050,-.034),(.062,-.027),(.138,-.027),(.160,-.018),(.160,-.0205),(.139,-.0295),(.063,-.0295),(.052,-.036)],.0014,'grn',.0005,s*(W/2+.0002))
        # grip: fine ribs where the palm sits
        for i in range(9): poly([(-.082-i*.0016,-.066-i*.0052),(-.049-i*.0009,-.066-i*.0052),(-.0494-i*.0009,-.0685-i*.0052),(-.0826-i*.0016,-.0685-i*.0052)],.0010,'grn',.0004,s*(W/2+.0002))
        pin(.383,-.002,.0052,.0014,'steel',y=s*(W/2+.0002),n=20);pin(.383,-.002,.0036,.0018,'sight',y=s*(W/2+.0002),n=18)
    for x,z in((-.216,.014),(-.262,-.078),(-.092,.012),(-.030,.0),(-.076,-.108),(.030,-.014),(.150,-.032),(.262,.0),(.363,-.006)): hexbolt(x,z,W)
    # the seam where the two halves meet
    box(-.186,-.080,-.0004,.0004,.0228,.0234,'sight',0);box(.215,.388,-.0004,.0004,.0247,.0255,'sight',0);box(.18,.37,-.0004,.0004,-.0335,-.024,'sight',0)
    # butt: spacers and a ribbed rubber pad, cheek rest on two posts
    box(-.294,-.287,-.0215,.0215,-.096,.033,'dark',.0012);box(-.300,-.294,-.0225,.0225,-.099,.036,'poly',.0012)
    poly([(-.300,.038),(-.300,-.102),(-.322,-.104),(-.328,-.098),(-.3235,-.060),(-.322,-.030),(-.325,.010),(-.330,.034),(-.325,.041)],.044,'rub',.005)
    for i in range(12): box(-.3215,-.303,-.0226,.0226,-.092+i*.0105,-.0885+i*.0105,'rub',.0005)
    for x in(-.268,-.212): post(x,0,.028,.044,.0042,'steel');pin(x,.0335,.0028,.012,'dark')
    poly([(-.286,.041),(-.190,.041),(-.184,.046),(-.190,.0535),(-.206,.0575),(-.272,.0585),(-.286,.053)],.036,'poly',.006)
    # ---- receiver: flat sides, bevelled top, loading port open on the right
    R=[(-.0165,.022),(-.0165,.050),(-.0115,.0605),(.0115,.0605),(.0165,.050),(.0165,.022)]
    rc=ext(R,-.070,.214,'dark',.0012);cutter(rc,box(.030,.128,-.03,-.0035,.0345,.0625,'dark',0));cutter(rc,cyl(-.09,.17,Z,.0098,'dark',n=28,bev=0))
    ext([(-.0185,.0215),(-.0185,.0262),(.0185,.0262),(.0185,.0215)],-.074,.222,'dark',.0008)
    ext([(-.0125,.024),(-.0125,.0545),(-.0085,.0585),(.0085,.0585),(.0125,.0545),(.0125,.024)],.2135,.226,'dark',.0015)
    # left side: bolt release, gas hole, marking
    poly([(-.052,.034),(-.022,.034),(-.018,.038),(-.022,.042),(-.052,.0425),(-.056,.038)],.0030,'steel',.0008,.0172);pin(-.024,.038,.0024,.0052,'dark',y=.0172)
    for x,z in((.196,.032),(.178,.032),(-.064,.031)): pin(x,z,.0026,.0345,'steel',n=16);pin(x,z,.0012,.0350,'sight',n=6)
    pin(.012,.040,.0030,.0336,'sight',y=.0004,n=16)
    text('PEEK ARMS  1V1-L',.170,.0395,.0050,1,.01668);text('.338  No 0001',.100-.008,.0310,.0036,1,.01668);text('PEEK ARMS',.140,.0300,.0036,-1,.01668)
    # ---- barrel: heavy, six flutes, brake with three open slots a side
    cyl(.2135,.262,Z,.0168,'dark',n=36,bev=.0012);lathe([(.260,.0160),(.275,.0146),(.300,.0141)],Z,'dark',bev=0)
    P=[(.298,.0141,0),(.306,.0140,0),(.324,.0139,1),(.690,.0121,1),(.708,.0120,0),(.752,.0118,0)]
    lathe([(x,r) for x,r,_ in P],Z,'dark',n=60,bev=0,wob=lambda a,i:-.0030*P[i][2]*max(0,math.cos(a*6))**.7)
    lathe([(.744,.0118),(.7455,.0150),(.757,.0150),(.7585,.0136),(.762,.0136)],Z,'steel',n=36)
    for i in range(10): t=i/10*TAU;box(.7472,.7555,math.cos(t)*.0150-.0007,math.cos(t)*.0150+.0007,Z+math.sin(t)*.0150-.0007,Z+math.sin(t)*.0150+.0007,'sight',0)
    mb=lathe([(.760,.0150),(.763,.0172),(.832,.0172),(.836,.0156)],Z,'dark',n=40,bev=.0008)
    for x in(.771,.791,.811): cutter(mb,poly([(x+.004,Z+.0088),(x+.0155,Z+.0088),(x+.0115,Z-.0088),(x,Z-.0088)],.06,'dark',0))
    cutter(mb,cyl(.765,.85,Z,.0070,'dark',n=20,bev=0))
    cyl(.757,.767,Z,.0100,'sight',bev=0)
    # ---- trigger and its guard, moulded with the stock
    poly([(-.014,-.032),(.060,-.032),(.0605,-.052),(.054,-.0665),(.046,-.0705),(.010,-.0705),(-.004,-.066),(-.022,-.052),(-.0195,-.0485),(-.003,-.0615),(.011,-.0660),(.045,-.0660),(.0508,-.0635),(.0555,-.0515),(.0555,-.036),(-.014,-.036)],.018,'grn',.0018)
    poly([(.012,-.032),(.024,-.032),(.0225,-.040),(.0185,-.047),(.0185,-.054),(.0220,-.0605),(.0185,-.0615),(.0130,-.0555),(.0120,-.046)],.0085,'steel',.0014)
    poly([(.0575,-.046),(.0635,-.046),(.0640,-.060),(.0600,-.0635)],.012,'dark',.0012)
    # ---- rail and one-piece scope mount
    rail(-.066,.208,.0600,'dark')
    ext([(-.0135,.0660),(-.0135,.0755),(-.0105,.0785),(.0105,.0785),(.0135,.0755),(.0135,.0660)],-.012,.160,'dark',.0010)
    for x in(.040,.073,.106):
        for s in(1,-1): poly([(x,.0755),(x+.022,.0755),(x+.019,.0692),(x+.003,.0692)],.0010,'sight',.0002,s*.0133)
    for x in(.004,.140): pin(x,.0715,.0042,.0310,'steel',n=6);pin(x,.0715,.0018,.0322,'sight',n=6)
    for x in(.002,.124):
        ext([(-.0125,.0770),(-.0165,.0950),(-.0185,S),(.0185,S),(.0165,.0950),(.0125,.0770)],x,x+.022,'dark',.0012)
        lathe([(x,.0186),(x+.0008,.0196),(x+.0212,.0196),(x+.022,.0186)],S,'dark',n=40,bev=0)
        for s in(1,-1):
            box(x+.0002,x+.0218,s*.0205-.0028,s*.0205+.0028,S-.0062,S+.0062,'dark',.0010);box(x+.0004,x+.0216,s*.0207-.0028,s*.0207+.0028,S-.0004,S+.0004,'sight',0)
            for u in(.0055,.0165): post(x+u,s*.0207,S+.0052,S+.0072,.0021,'steel');pin(x+u,S-.0034,.0016,.0012,'sight',y=s*.0234,n=6)
    # ---- scope
    lathe([(-.056,.0150),(.215,.0150)],S,'dark',n=40,bev=0)
    lathe([(.158,.0149),(.166,.0158),(.206,.0186),(.248,.0262),(.258,.0280),(.262,.0286),(.264,.0278),(.2655,.0286),(.312,.0289),(.316,.0284),(.316,.0262),(.311,.0256),(.292,.0246)],S,'dark',n=48,bev=0)
    cyl(.291,.293,S,.0250,'sight',n=40,bev=0);lathe([(.2935,.0247),(.2965,.0190),(.2985,.0100),(.2992,.0015)],S,'lensf',n=40,bev=0,open0=True)
    lathe([(-.140,.0196),(-.140,.0222),(-.1375,.0231),(-.128,.0231),(-.1265,.0224),(-.1245,.0224),(-.1225,.0229),(-.092,.0226),(-.086,.0212),(-.082,.0196)],S,'dark',n=48,bev=0,open0=True)
    lathe([(-.140,.0196),(-.1395,.0190),(-.126,.0178),(-.1255,.0020)],S,'sight',n=48,bev=0,open0=True)
    lathe([(-.1256,.0186),(-.1272,.0135),(-.1281,.0070),(-.1284,.0010)],S,'lens',n=48,bev=0,open0=True)
    knurl(-.0815,-.0665,S,.0218,'dark',36,.0010);lathe([(-.0668,.0212),(-.060,.0205),(-.052,.0152)],S,'dark',bev=0)
    rod((-.074,.0205,S+.006),(-.074,.0268,S+.009),.0030,'dark',.0022)
    # turret block and three dials with ticks you can read
    lathe([(.046,.0150),(.052,.0182),(.096,.0182),(.102,.0150)],S,'dark',bev=.0008);box(.056,.092,-.0192,.0192,S-.0135,S+.0135,'dark',.0040)
    def dial(axis,sg,r,h0,h1,ticks):
        n0=len(parts);lathe([(h0-.004,r*.84),(h0,r*.86),(h0+.0008,r),(h0+(h1-h0)*.46,r),(h0+(h1-h0)*.50,r*.95)],0,'dark',bev=0);knurl(h0+(h1-h0)*.50,h1-.0012,0,r*1.02,'dark',26,.0009);lathe([(h1-.0014,r*.97),(h1,r*.86)],0,'dark',bev=0);cyl(h1-.0002,h1+.0004,0,r*.30,'steel',bev=0)
        for i in range(ticks):
            t=i/ticks*TAU;l=.0036 if i%5==0 else .0020;o=box(h0+.0014,h0+.0014+l,-.00028,.00028,-.0001,.0001,'mark',0);o.matrix_world=Matrix.Rotation(t,4,'X')@Matrix.Translation((0,0,r+.0001))@o.matrix_world
        M=Matrix.Translation((.074,0,S))@(Matrix.Rotation(-math.pi/2,4,'Y') if axis=='z' else Matrix.Rotation(sg*math.pi/2,4,'Z'))
        for o in parts[n0:]:o.matrix_world=M@o.matrix_world
    dial('z',1,.0128,.0185,.0400,40);dial('y',1,.0120,.0200,.0330,40);dial('y',-1,.0120,.0200,.0330,40)
    # ---- bipod, folded forward under the barrel
    box(.376,.404,-.0165,.0165,-.040,-.022,'dark',.0025);pin(.392,-.033,.0062,.0480,'steel',n=18);pin(.392,-.033,.0026,.0492,'sight',n=6)
    for k in(1,-1):
        y=k*.0225;box(.384,.412,y-.0055,y+.0055,-.0405,-.0265,'dark',.0018);rod((.408,y,-.034),(.500,y*1.12,-.026),.0052,'dark',n=16);rod((.496,y*1.12,-.0263),(.508,y*1.13,-.0253),.0068,'steel',n=16);rod((.505,y*1.13,-.0256),(.572,y*1.2,-.0198),.0036,'steel',n=14)
        rod((.566,y*1.2,-.0203),(.588,y*1.22,-.0184),.0066,'rub',.0074,n=14);spring((.414,y*.72,-.0255),(.486,y*.80,-.0195),.0026,.00055,12,'steel',7,4);ball((.500,y*1.12+k*.0062,-.0258),.0026,'steel',8)
    join('body')
    # ---- bolt: body with a worn shine, shroud, safety, handle
    cyl(-.074,.150,Z,.0088,'steel',n=28);cyl(.146,.156,Z,.0074,'sight');poly([(.036,.0455),(.120,.0455),(.120,.0490),(.036,.0490)],.0022,'dark',.0004,-.0072)
    lathe([(-.106,.0068),(-.1045,.0100),(-.100,.0118),(-.082,.0136),(-.071,.0136),(-.0705,.0120)],Z,'dark',n=36,bev=0);cyl(-.1085,-.104,Z,.0046,'steel',n=18);cyl(-.1090,-.1083,Z,.0026,'red',n=14,bev=0)
    knurl(-.0800,-.0745,Z,.0140,'dark',24,.0007);poly([(-.096,.052),(-.086,.053),(-.083,.060),(-.087,.0625),(-.097,.0595)],.0050,'steel',.0010,.004)
    cyl(-.060,-.040,Z,.0118,'steel',n=28,bev=.0012);rod((-.050,-.006,.0400),(-.0500,-.0290,.0338),.0058,'steel',.0046,16);rod((-.050,-.0275,.0342),(-.0500,-.0640,.0222),.0046,'steel',.0038,16)
    ball((-.050,-.071,.0200),.0112,'dark',28);rod((-.050,-.0585,.0240),(-.050,-.0640,.0222),.0060,'dark',.0070,20);join('slide')
    # ---- magazine
    poly([(.066,-.030),(.1305,-.030),(.1335,-.0855),(.0705,-.0905)],.0290,'mag',.0022);poly([(.0690,-.0885),(.1345,-.0835),(.1348,-.0885),(.0692,-.0940)],.0315,'dark',.0014)
    for s in(1,-1):
        for x in(.079,.1185): poly([(x,-.050),(x+.0034,-.050),(x+.0058,-.0835),(x+.0024,-.0838)],.0012,'mag',.0004,s*.0146)
        poly([(.090,-.056),(.110,-.056),(.1115,-.074),(.0915,-.0755)],.0010,'mag',.0004,s*.0146)
    join('mag')
    for k in CUT: bpy.data.objects.remove(k,do_unlink=True)
    ao('awp',('body','slide','mag'));save('awp');print('TRIS',sum(len(p.vertices)-2 for n in('body','slide','mag') for p in bpy.data.objects[n].data.polygons))
def ao(name,L,N=1024):
    """soft contact shadows: every part gets its own place on one picture"""
    O_=[bpy.data.objects[n] for n in L];bpy.ops.object.select_all(action='DESELECT')
    for o in O_:o.select_set(True)
    bpy.context.view_layer.objects.active=O_[0];bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0012,area_weight=0,correct_aspect=True,scale_to_bounds=False);bpy.ops.object.mode_set(mode='OBJECT')
    im=bpy.data.images.new('ao',N,N,alpha=False,float_buffer=False);im.colorspace_settings.name='Non-Color'
    for m in mats.values():
        m.use_nodes=True;t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=im;m.node_tree.nodes.active=t
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=48
    if not s.world:s.world=bpy.data.worlds.new('w')
    s.world.light_settings.distance=.035;s.render.bake.margin=5
    for i,o in enumerate(O_):
        bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o;s.render.bake.use_clear=i==0;bpy.ops.object.bake(type='AO')
    im.filepath_raw=O+name+'_ao.png';im.file_format='PNG';im.save()
def shot(im):
    """a quick look: --shot"""
    C={'grn':(.07,.085,.04),'dark':(.02,.02,.021),'steel':(.12,.12,.12),'rub':(.008,.008,.009),'poly':(.012,.012,.013),'mag':(.025,.026,.028),'sight':(.003,.003,.003),'mark':(.6,.6,.58),'lens':(.02,.01,.05),'lensf':(.05,.02,.01),'red':(.5,.01,.01)}
    for n,m in mats.items():
        b=n.replace('_e','');N_=m.node_tree.nodes;p=N_['Principled BSDF'];c=C.get(b,(.05,)*3);k=1.7 if n.endswith('_e') else 1;p.inputs['Base Color'].default_value=(*[x*k for x in c],1);p.inputs['Metallic'].default_value=.7 if b in('dark','steel','mag') else 0;p.inputs['Roughness'].default_value=.42 if b!='lens' else .05
        t=next(q for q in N_ if q.type=='TEX_IMAGE');mx=N_.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.8;mx.inputs[6].default_value=(*[x*k for x in c],1);m.node_tree.links.new(t.outputs[0],mx.inputs[7]);m.node_tree.links.new(mx.outputs[2],p.inputs['Base Color'])
    s=bpy.context.scene;s.cycles.samples=24;s.cycles.use_denoising=True;w=s.world;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.55,.6,.68,1);w.node_tree.nodes['Background'].inputs[1].default_value=.9
    l=bpy.data.lights.new('l','SUN');l.energy=4;l.angle=.1;lo=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(lo);cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);s.camera=co;s.render.resolution_x=1500;s.view_settings.view_transform='Standard'
    for n,p,t,ln,h in(('left',(.25,1.6,.12),(.25,0,.0),50,620),('right',(.25,-1.6,.12),(.25,0,.0),50,620),('rear',(-.42,.20,.27),(.12,0,.05),38,900),('scope',(-.13,.32,.26),(.07,0,.085),50,900),('port',(-.05,-.42,.22),(.06,0,.05),48,900),('front',(1.02,.26,.15),(.62,0,.02),42,900)):
        lo.rotation_euler=(math.radians(-38 if p[1]>0 else 38),math.radians(18),0);cam.lens=ln;cam.clip_start=.01;co.location=p;co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();s.render.resolution_y=h;s.render.filepath=O+'shot_'+n+'.png';bpy.ops.render.render(write_still=True)
awp2()
fin=fin0
if '--shot' in sys.argv: shot(None)
