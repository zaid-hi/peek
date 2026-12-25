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

# ---- M4 family
def m4(s):
    clear();Z=.042
    poly([(-.08,.022),(-.08,.004),(-.062,-.004),(-.048,-.012),(.04,-.012),(.044,-.018),(.112,-.018),(.114,.022)],.027,'dark',.002)
    poly([(.04,.0),(.114,.0),(.117,-.05),(.112,-.054),(.045,-.056),(.04,-.05)],.031,'dark',.0025)
    for x in(.055,.068,.081,.094):
        for k in(1,-1): box(x,x+.004,k*.0155-.0006,k*.0155+.0006,-.046,-.01,'dark',.0004)
    poly([(-.082,.022),(.126,.022),(.126,.06),(.12,.066),(-.082,.066)],.029,'dark',.003)
    box(.018,.078,-.0162,-.0138,.03,.05,'sight',.0005);box(.018,.078,-.0185,-.0155,.023,.029,'steel',.0008)
    cyl(-.03,-.008,.047,.0075,'dark',y=-.0185);poly([(-.012,.05),(.012,.05),(.018,.04),(.014,.032),(-.012,.036)],.006,'dark',.001,-.0165)
    for x,z in((-.066,.012),(.108,.012),(-.03,.004),(.012,.004)): pin(x,z,.0032,.0295,'steel')
    pin(-.018,.006,.0055,.032,'steel');box(-.018,-.004,.0145,.0175,.004,.0085,'steel');box(-.092,-.07,-.021,.021,.055,.064,'steel',.0015)
    box(.03,.042,.013,.0175,.008,.03,'steel',.001)
    grip(0,-.006,'poly');trig()
    cyl(-.225,-.08,Z+.004,.0142,'dark');cyl(-.09,-.081,Z+.004,.018,'steel',n=8)
    poly([(-.262,.066),(-.12,.066),(-.114,.06),(-.114,.034),(-.15,.026),(-.185,.012),(-.232,-.058),(-.262,-.062),(-.268,-.055),(-.268,.06)],.037,'poly',.005)
    poly([(-.247,.022),(-.2,.02),(-.236,-.038),(-.247,-.04)],.0385,'sight',.003);box(-.274,-.266,-.0175,.0175,-.058,.063,'rub',.0025)
    if s:
        cyl(.127,.318,Z,.0268,'poly',r2=.0245,n=28,bev=.002)
        for i in range(11): cyl(.142+i*.0155,.148+i*.0155,Z,.0278-.0001*i*2,'poly',n=28,bev=.001)
        cyl(.122,.131,Z,.029,'dark');rail(-.076,.118,.065,'dark')
        box(-.066,-.054,-.012,.012,.072,.08,'dark',.001)
        for k in(1,-1): poly([(-.066,.078),(-.05,.078),(-.053,.103),(-.063,.103)],.004,'dark',.001,k*.0085)
        pin(-.058,.095,.0052,.006,'dark')
    else:
        box(.128,.326,-.0205,.0205,Z-.0225,Z+.0225,'dark',.004);rail(-.076,.325,.065,'dark');rail(.132,.322,Z-.0295,'dark')
        for k in(1,-1):
            srail(.132,.322,k,.0205,Z,'dark')
        box(-.062,-.036,-.013,.013,.072,.082,'dark',.001);poly([(-.06,.08),(-.04,.08),(-.044,.106),(-.056,.106)],.014,'dark',.0015);pin(-.05,.098,.0032,.0145,'sight')
        for x in(.15,.29): box(x,x+.004,-.021,.021,Z-.023,Z+.023,'steel',.0005)
    poly([(.326,.03),(.36,.03),(.357,.062),(.35,.1),(.34,.1),(.334,.062)],.013,'steel',.002)
    for k in(1,-1): poly([(.338,.096),(.352,.096),(.35,.116),(.341,.116)],.0025,'dark',.0007,k*.0068)
    post(.345,0,.096,.111,.0012,'sight')
    cyl(.31,.44,Z,.0078,'steel');cyl(.3,.31,Z,.024,'steel',n=28)
    if s:
        cyl(.41,.425,Z,.0135,'steel');cyl(.42,.6,Z,.0182,'poly',n=28,bev=.0025)
        for x in(.44,.452,.572): cyl(x,x+.004,Z,.0187,'dark',n=28)
        cyl(.599,.602,Z,.0065,'sight')
    else:
        cyl(.435,.478,Z,.0112,'dark');cyl(.476,.4785,Z,.0052,'sight')
        for a in range(5): 
            t=a/5*TAU;box(.446,.468,math.cos(t)*.0106-.0016,math.cos(t)*.0106+.0016,Z+math.sin(t)*.0106-.0016,Z+math.sin(t)*.0106+.0016,'sight',.0003)
    body=join('body')
    L=.135 if not s else .115
    poly([(.052,-.03),(.106,-.03),(.108,-.075),(.114,-.03-L*.85),(.121,-.035-L),(.068,-.05-L),(.061,-.03-L*.85),(.054,-.08)],.022,'mag',.002)
    for i in range(3): poly([(.066+i*.014,-.06),(.07+i*.014,-.06),(.0755+i*.015,-.03-L*.95),(.0715+i*.015,-.03-L*.95)],.0235,'mag',.0005)
    poly([(.064,-.044-L),(.124,-.028-L),(.1255,-.034-L),(.066,-.052-L)],.026,'mag',.0015);join('mag');save('m4s' if s else 'm4')
TAU=math.tau
# ---- AWP
def awp():
    clear();Z=.042
    poly([(-.31,.03),(-.312,-.105),(-.27,-.108),(-.2,-.083),(-.13,-.074),(-.098,-.116),(-.052,-.118),(-.036,-.075),(-.02,-.034),(.05,-.034),(.075,-.044),(.12,-.044),(.14,-.034),(.36,-.024),(.385,-.012),(.39,.02),(.38,.026),(-.06,.026),(-.085,.012),(-.115,.012),(-.14,.034)],.045,'grn',.008)
    poly([(-.165,.0),(-.09,-.012),(-.075,-.045),(-.1,-.058),(-.15,-.045),(-.175,-.022)],.0462,'sight',.004)
    box(-.33,-.311,-.021,.021,-.104,.034,'rub',.004);poly([(-.295,.03),(-.155,.034),(-.16,.05),(-.18,.058),(-.28,.056),(-.295,.05)],.034,'grn',.007)
    for x,z in((-.24,-.03),(-.02,-.012),(.06,-.018),(.12,-.018),(.2,-.004),(.3,.002)): pin(x,z,.0042,.0465,'steel')
    poly([(-.075,.022),(.21,.022),(.21,.052),(.2,.06),(-.07,.06),(-.075,.05)],.034,'dark',.004);box(.035,.13,-.0178,-.0145,.034,.055,'sight',.001)
    cyl(.205,.25,Z,.0165,'dark');cyl(.25,.76,Z,.0135,'dark',r2=.0105,n=24)
    for i in range(6):
        t=i/6*TAU;box(.27,.6,math.cos(t)*.0122-.0009,math.cos(t)*.0122+.0009,Z+math.sin(t)*.0122-.0009,Z+math.sin(t)*.0122+.0009,'sight',.0003)
    box(.755,.835,-.0175,.0175,Z-.0135,Z+.0135,'dark',.005)
    for x in(.768,.79,.812): box(x,x+.011,-.0182,.0182,Z-.007,Z+.007,'sight',.001)
    cyl(.834,.8365,Z,.006,'sight')
    trig(x=.0,z=-.032);poly([(.066,-.03),(.128,-.03),(.13,-.078),(.068,-.082)],.03,'dark',.003)
    # scope
    S=.108;cyl(-.055,.2,S,.0152,'dark',n=28);cyl(.19,.215,S,.0152,'dark',r2=.0275,n=28);cyl(.213,.285,S,.0282,'dark',n=32,bev=.0015);cyl(-.075,-.05,S,.0215,'dark',r2=.0155,n=28);cyl(-.125,-.073,S,.0222,'dark',n=32,bev=.0015);cyl(-.118,-.098,S,.0232,'rub',n=32)
    cyl(.284,.2874,S,.0243,'glass',n=32,bev=.0008);cyl(-.1278,-.124,S,.0183,'glass',n=32,bev=.0008)
    post(.075,0,S+.012,S+.036,.0115,'dark');post(.075,0,S+.034,S+.04,.0128,'steel');pin(.075,S,.0105,.058,'dark')
    for x in(.0,.14): box(x,x+.022,-.017,.017,.058,S-.006,'dark',.003);cyl(x-.001,x+.023,S,.0188,'dark',n=8)
    # folded bipod
    for k in(1,-1): cyl(.24,.43,-.028,.0052,'steel',y=k*.017);cyl(.425,.44,-.028,.008,'rub',y=k*.017)
    box(.225,.25,-.024,.024,-.038,-.014,'dark',.002);join('body')
    cyl(-.07,.03,Z,.0088,'steel');poly([(-.052,.05),(-.04,.05),(-.036,.036),(-.05,.036)],.012,'steel',.001,-.02)
    bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.0048,depth=.052,location=(-.05,-.042,.03),rotation=(math.radians(68),0,0));fin(bpy.context.object,'steel',.0008)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18,ring_count=12,radius=.0105,location=(-.05,-.067,.02));fin(bpy.context.object,'dark',0);join('slide');save('awp')
# ---- MP9
def mp9():
    clear()
    poly([(-.075,.012),(-.06,.0),(.165,.0),(.182,.012),(.184,.05),(.176,.058),(-.07,.058),(-.078,.05)],.037,'poly',.004)
    poly([(-.06,.008),(.15,.008),(.165,.02),(-.06,.02)],.0385,'poly',.002);rail(-.05,.16,.057,'dark')
    box(.05,.11,-.0195,-.017,.03,.05,'sight',.0008);cyl(.182,.222,.034,.0095,'dark');cyl(.2215,.2225,.034,.0048,'sight');cyl(.18,.19,.034,.0145,'steel')
    poly([(.112,.002),(.156,.002),(.152,-.02),(.146,-.072),(.138,-.08),(.118,-.08),(.112,-.07),(.114,-.02)],.029,'poly',.006)
    grip(0,.004,'poly',.032);trig(z=.0,g='poly')
    for k in(1,-1): box(-.255,-.074,k*.016-.002,k*.016+.002,.03,.043,'steel',.001);pin(-.062,.036,.0065,.0385,'steel')
    poly([(-.262,.046),(-.25,.046),(-.25,-.045),(-.262,-.05),(-.27,-.045),(-.27,.04)],.034,'poly',.004)
    box(-.044,-.03,-.012,.012,.064,.082,'dark',.001);pin(-.037,.076,.003,.0125,'sight');poly([(.148,.063),(.16,.063),(.157,.084),(.151,.084)],.005,'dark',.0008)
    for k in(1,-1): poly([(.146,.063),(.162,.063),(.159,.086),(.149,.086)],.0025,'dark',.0007,k*.009)
    box(-.03,.0,-.0192,.0192,.028,.034,'steel',.0008);join('body')
    poly([(-.052,-.06),(-.018,-.06),(-.036,-.15),(-.045,-.186),(-.078,-.178),(-.07,-.14)],.021,'mag',.002);poly([(-.047,-.184),(-.08,-.176),(-.082,-.184),(-.048,-.193)],.025,'mag',.0015);join('mag');save('mp9')
# ---- P90
def p90():
    clear()
    poly([(-.265,.03),(-.272,.018),(-.27,-.062),(-.255,-.074),(-.19,-.078),(-.11,-.072),(-.082,-.056),(-.07,-.03),(-.046,-.03),(-.04,-.06),(-.034,-.088),(-.012,-.096),(.014,-.088),(.02,-.064),(.012,-.04),(.014,-.032),(.07,-.032),(.082,-.05),(.09,-.076),(.112,-.082),(.13,-.07),(.138,-.03),(.15,-.012),(.15,.022),(.14,.032)],.05,'poly',.009)
    poly([(-.262,.026),(.142,.026),(.15,.036),(.142,.044),(-.255,.044),(-.264,.036)],.044,'dark',.003);box(-.279,-.268,-.024,.024,-.066,.03,'rub',.004)
    poly([(-.04,-.026),(-.03,-.026),(-.034,-.04),(-.03,-.052),(-.036,-.053),(-.043,-.04)],.008,'steel',.001);poly([(-.225,-.05),(-.15,-.052),(-.15,-.03),(-.225,-.026)],.0515,'sight',.002)
    cyl(.148,.205,.012,.0098,'dark');cyl(.166,.196,.012,.0125,'steel');cyl(.2045,.206,.012,.0045,'sight')
    for k in(1,-1): box(-.02,.105,k*.0225-.0025,k*.0225+.0025,.04,.074,'dark',.002);rail(-.01,.095,.036,'dark',w=.01,y=k*.026)
    box(-.03,.115,-.013,.013,.07,.082,'dark',.003);cyl(.005,.075,.094,.0165,'dark',n=26,bev=.0015);cyl(.074,.0767,.094,.0135,'glass',n=26,bev=.0006);cyl(.0033,.006,.094,.0135,'glass',n=26,bev=.0006);box(.0,.08,-.012,.012,.078,.09,'dark',.002)
    pin(.045,.012,.007,.052,'steel');join('body')
    box(-.25,.09,-.0185,.0185,.044,.066,'amb',.004);
    for i in range(24): cyl(-.236+i*.0128,-.2285+i*.0128,.055,.0026,'brass',y=0,n=8,bev=0)
    box(.082,.1,-.019,.019,.043,.067,'mag',.003);join('mag');save('p90')
# ---- pistols: k = glock, usp, deagle
def pistol(k):
    clear();D=k=='deagle';U=k=='usp';w=.031 if D else .026;L=.168 if D else .132;top=.056 if D else .046;fm='chrome' if D else 'poly';sm='chrome' if D else 'dark'
    poly([(-.052,.004),(-.046,-.004),(-.006,-.004),(.0,-.002),(L-.012,-.002),(L-.004,.004),(L-.004,.019),(-.056,.019)],w-.001,fm,.002)
    poly([(-.056,.012),(-.066,.01),(-.066,.004),(-.05,-.012),(-.02,-.004)],w*.7,fm,.0025)
    gz=.116 if D else .102;poly([(-.05,.004),(-.006,.004),(-.012,-.03),(-.022,-.07),(-.028,-gz),(-.076,-gz+.006),(-.072,-.07),(-.058,-.03)],w+.002,'rub' if D or U else 'poly',.006)
    for i in range(9):
        u=.028+i*.0075
        for s in(1,-1): box(-.057-u*.16,-.019-u*.16+.004,s*(w/2+.001)-.0005,s*(w/2+.001)+.0005,-u-.0032,-u,'rub' if D or U else 'poly',.0003)
    trig(z=-.001,g=fm,m='steel');box(.02,.026,w/2-.001,w/2+.0015,.008,.0125,'steel',.0006);box(-.03,-.008,w/2-.001,w/2+.002,.008,.013,'steel',.0008)
    rail(.07,.115,-.0092,fm,w=.018) if not D else None
    if U: cyl(L-.004,.15,.033,.0085,'steel');cyl(.146,.318,.033,.0155,'dark',n=28,bev=.002);cyl(.3175,.319,.033,.0055,'sight');cyl(.15,.156,.033,.016,'steel',n=28);cyl(.302,.308,.033,.0159,'steel',n=28)
    else: cyl(L-.02,L+.001,.034 if not D else .04,.0078 if not D else .0105,'steel');cyl(L+.0005,L+.0016,.034 if not D else .04,.0052 if not D else .0068,'sight')
    if D or U: poly([(-.062,.02),(-.052,.02),(-.056,.036),(-.066,.044),(-.071,.04),(-.064,.03)],.007,'steel',.001)
    join('frame')
    if D:
        poly([(-.058,.0195),(.075,.0195),(.075,.054),(.07,.057),(-.052,.057),(-.058,.05)],w,sm,.003);poly([(.077,.0195),(L,.0195),(L,.042),(L-.006,.0585),(.077,.0585)],w*.86,sm,.005);poly([(.082,.057),(L-.004,.057),(L-.007,.062),(.082,.062)],.011,sm,.001)
    else: poly([(-.056,.0195),(L,.0195),(L,.04),(L-.004,top),(-.052,top),(-.056,.042)],w,sm,.003 if k=='glock' else .0045)
    box(.028,.06,-w/2-.0006,-.004,.031 if not D else .038,top+.0008,'sight',.0008);box(.029,.059,-w/2+.0012,.002,.034,top-.0006 if not D else top-.001,'steel',.001)
    for i in range(7): 
        x=-.05+i*.0052
        for s in(1,-1): box(x,x+.0024,s*w/2-.0007,s*w/2+.0007,.0225,top-.006,'sight',.0002)
    if not D and not U:
        for i in range(4):
            for s in(1,-1): box(.104+i*.0052,.1064+i*.0052,s*w/2-.0007,s*w/2+.0007,.0225,top-.006,'sight',.0002)
    h=.0075 if not U else .009;t=top if not D else .057
    for s in(1,-1): box(-.05,-.043,s*.0062-.003,s*.0062+.003,t,t+h,'sight',.0006);box(-.0505,-.0495,s*.0062-.0012,s*.0062+.0012,t+h*.45,t+h*.45+.0024,'dot',0)
    x=L-.012;z=t if not D else .062;box(x,x+.006,-.0018,.0018,z,z+h-(.005 if D else 0),'sight',.0005);box(x-.0004,x+.0002,-.0012,.0012,z+(h*.45 if not D else .0002),z+(h*.45+.0024 if not D else .0022),'dot',0);join('slide')
    poly([(-.049,-.05),(-.016,-.05),(-.03,-gz-.002),(-.07,-gz+.004)],w*.72,'mag',.0015);poly([(-.026,-gz-.001),(-.077,-gz+.005),(-.078,-gz-.003),(-.027,-gz-.0095)],w,'mag',.002);join('mag');save(k)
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
def ak():
    clear();Z=.026;T=.0286
    # receiver: folded sheet, open lip along the top
    poly([(-.092,.022),(-.092,-.010),(-.086,-.0165),(.052,-.0165),(.056,-.0195),(.138,-.0195),(.142,-.0165),(.168,-.0165),(.172,-.012),(.172,.022)],T,'steel',.0018)
    for k in(1,-1): box(-.09,.155,k*T/2-.0004,k*T/2+.0011,.0188,.0228,'steel',.0006)
    # trunnion, its rivets, and the pressed guide over the magazine
    for x,z in((.151,.013),(.163,.013),(.151,-.009),(.163,-.009),(-.082,.012),(-.082,-.006),(.049,-.011),(.049,.004)):rivet(x,z)
    for k in(1,-1):
        poly([(.066,-.013),(.066,.0),(.07,.0045),(.118,.0045),(.122,.0),(.122,-.013),(.118,-.0165),(.07,-.0165)],.0016,'steel',.0008,k*(T/2+.0002));poly([(.071,-.0105),(.071,-.001),(.074,.001),(.114,.001),(.117,-.001),(.117,-.0105),(.114,-.013),(.074,-.013)],.0012,'dark',.0005,k*(T/2+.0009))
    for x,z,r in((.006,.002,.0036),(.028,.004,.0036),(-.018,.006,.0042)):pin(x,z,r,T+.0022,'dark');pin(x,z,r*.45,T+.003,'sight')
    # side plate for optics, left
    poly([(-.066,.0135),(-.066,.002),(-.058,-.0055),(.002,-.0055),(.008,.0),(.008,.0135)],.0032,'dark',.0009,T/2+.0014);poly([(-.062,.0125),(.004,.0125),(.004,.0072),(-.062,.0072)],.0042,'dark',.0011,T/2+.0046)
    for x in(-.054,-.026,.0):rivet(x,-.0005,.0023,T/2+.003,(1,))
    # selector, right: long stamped arm with a finger tab
    poly([(-.022,.010),(-.014,.014),(.055,.0195),(.079,.0195),(.083,.0165),(.083,.0125),(.058,.0125),(-.012,.002),(-.02,.003)],.0016,'dark',.0005,-T/2-.0016);box(.074,.083,-T/2-.0085,-T/2-.0015,.0125,.0155,'dark',.0006)
    # dust cover: low arch, three shallow pressed ribs, step at the front, cut away over the port on the right
    W=.0306;z0=.0215;zt=.0478
    def ring(x,g,cut):return(x,[(y*(1+g*1.6) if abs(y)>.003 else y,z+(g*.028 if z>z0+.004 else 0)) for y,z in arch(W,z0,zt,16)] if not cut else [(max(y,-.0098) if z<.0405 else y,max(z,.0405) if y<-.0098 else z) for y,z in arch(W,z0,zt,16)])
    xs=[(-.0955,-.10),(-.0945,-.045),(-.092,-.012),(-.088,0)]
    for c in(-.062,-.036,-.010,.016):xs+=[(c-.0062,0),(c-.0044,.03),(c+.0044,.03),(c+.0062,0)]
    xs+=[(.0305,0)];loft([ring(x,g,0) for x,g in xs],'dark',0,True,32)
    loft([ring(x,g,1) for x,g in((.0305,0),(.06,0),(.0618,.0),(.112,0),(.1185,0))],'dark',0,True,32);loft([ring(x,g,0) for x,g in((.1185,0),(.139,0),(.1405,.03),(.1545,.03),(.156,0))],'dark',0,True,32)
    box(-.101,-.094,-.0052,.0052,.031,.0405,'steel',.0012)
    # rear sight block and leaf
    poly([(.153,.018),(.153,.047),(.158,.052),(.176,.054),(.21,.0475),(.226,.0425),(.226,.012),(.168,.012)],.0252,'steel',.0022)
    poly([(.160,.0528),(.212,.0486),(.213,.0512),(.160,.0566)],.0125,'dark',.0007);box(.186,.193,-.0095,.0095,.0505,.0555,'dark',.0012)
    for k in(1,-1):poly([(.1575,.0535),(.1625,.0535),(.1625,.0618),(.1575,.0618)],.0046,'dark',.0006,k*.0040)
    poly([(.1575,.0535),(.1625,.0535),(.1625,.0572),(.1575,.0572)],.006,'dark',.0004);cyl(.150,.158,.0375,.0052,'steel',y=.0135,n=14);box(.150,.156,.012,.0235,.036,.039,'steel',.0008)
    # wood: lower guard with palm swells, upper guard over the gas tube
    lo=[(.2265,.030,-.0075),(.229,.0335,-.0098),(.25,.0355,-.0112),(.285,.0378,-.0122),(.325,.0365,-.0118),(.36,.033,-.0102),(.3705,.0305,-.0088)]
    loft([(x,oval(w,b,.0305,24,3)) for x,w,b in lo],'wood',0,True,50)
    loft([(x,oval(w,.0345,t,22,2.5)) for x,w,t in((.2285,.026,.0545),(.231,.0288,.0578),(.262,.0298,.0592),(.33,.0282,.0582),(.352,.0262,.0565),(.3545,.0235,.0545))],'wood',0,True,50)
    for x in(.25,.268,.286):
        for k in(1,-1):poly([(x,.0312),(x+.011,.0312),(x+.011,.0342),(x,.0342)],.002,'sight',.0004,k*.0128)
    poly([(.3705,-.0098),(.379,-.0098),(.379,.0365),(.3705,.0365)],.0325,'steel',.0025);poly([(.3545,.0355),(.362,.0355),(.362,.057),(.3545,.057)],.0272,'steel',.0028);box(.362,.368,.0145,.018,.02,.034,'steel',.0008)
    # barrel, gas block, front sight, slant brake, cleaning rod
    cyl(.2,.592,Z,.0077,'steel');cyl(.35,.432,.0478,.0074,'steel');cyl(.374,.41,.0478,.0081,'steel')
    poly([(.418,.0165),(.446,.0165),(.449,.03),(.444,.0535),(.436,.0572),(.418,.0572),(.414,.05),(.414,.022)],.0172,'steel',.0024);cyl(.41,.418,.0478,.0102,'steel');poly([(.434,.012),(.446,.012),(.446,.018),(.434,.018)],.008,'steel',.001)
    poly([(.516,.0155),(.549,.0155),(.549,.0365),(.543,.0385),(.540,.052),(.524,.052),(.520,.0385),(.516,.0365)],.0158,'steel',.0018);cyl(.548,.557,Z,.0098,'steel')
    for k in(1,-1):poly([(.5245,.05),(.5395,.05),(.5375,.0745),(.5345,.0785),(.5290,.0785),(.5265,.0745)],.0026,'steel',.0008,k*.0082)
    post(.532,0,.05,.0728,.00145,'dark');cyl(.592,.615,Z,.0108,'dark',n=22);cyl(.588,.593,Z,.0118,'steel',n=22);cyl(.6145,.6158,Z-.0008,.0052,'sight');cyl(.36,.578,.0118,.0024,'steel',n=8)
    # trigger, guard, grip, stock
    poly([(-.012,-.0165),(.064,-.0165),(.064,-.0205),(.0575,-.024),(.0555,-.0385),(.0505,-.0435),(.004,-.0435),(-.012,-.032),(-.012,-.0275),(.006,-.0395),(.048,-.0395),(.0515,-.0365),(.0525,-.0195),(-.012,-.0195)],.0105,'steel',.0009)
    poly([(.058,-.0195),(.0645,-.0195),(.0665,-.037),(.0625,-.041),(.0585,-.036)],.013,'steel',.0011)
    poly([(.013,-.0165),(.023,-.0165),(.0205,-.025),(.0245,-.0335),(.0205,-.0365),(.0135,-.0295)],.0072,'steel',.0012)
    gr=[(0,.0245,-.0035,-.0415),(.02,.0262,-.0115,-.0475),(.045,.0282,-.0185,-.0565),(.07,.0290,-.0255,-.0655),(.088,.0290,-.0315,-.0725),(.0935,.026,-.0345,-.0715)]
    v=[(d,w,a,b) for d,w,a,b in gr];o=loft([(d,[(y,x) for y,x in oval(w,b,a,20,3.2)]) for d,w,a,b in v],'wood',0,True,50)
    for q in o.data.vertices:q.co=(q.co.z,q.co.y,-.0165-q.co.x)
    poly([(-.092,.0215),(-.092,-.0125),(-.108,-.0155),(-.108,.0225)],.0292,'steel',.0014);cyl(-.1005,-.0995,.004,.003,'dark',y=0)
    st=[(-.104,.0268,.0195,-.0125),(-.125,.0278,.0165,-.0165),(-.16,.0302,.0125,-.0275),(-.22,.0345,.0085,-.0525),(-.29,.0378,.0052,-.0795),(-.324,.0385,.0035,-.0925)]
    loft([(x,oval(w,b,t,22,3.4)) for x,w,t,b in st],'wood',0,True,50);loft([(-.324,oval(.0375,-.092,.003,22,3.4)),(-.3275,oval(.037,-.0915,.0025,22,3.4))],'steel',0,True,40)
    join('body')
    # bolt carrier and handle, seen through the port and pulled by the left hand
    box(.0315,.158,-.0118,.004,.0235,.0392,'steel',.0028);cyl(.032,.118,.0322,.0072,'steel',y=-.0072,n=18)
    o=loft([(t,[(a*math.cos(k)*(1.0+.25*(i>4)),a*math.sin(k)) for k in[2*math.pi*j/12 for j in range(12)]]) for i,(t,a) in enumerate([(0,.0046),(.008,.0042),(.018,.004),(.026,.0043),(.0335,.0054),(.0385,.0053),(.0415,.0032)])],'steel',0,True,50)
    for q in o.data.vertices:
        x,y,z=q.co;q.co=(.121+y+x*.18,-.011-x,.0315+z+x*x*4.2)
    join('slide')
    # magazine: curved, ribbed, with the floor plate
    R=.235;cx,cz=.0955+R,-.006;pts=[]
    def mp(u,h):a=math.pi+u;return(cx+(R+h)*math.cos(a),cz+(R+h)*math.sin(a))
    n=14;U=.80;fr=[mp(U*i/n,-.0285) for i in range(n+1)];bk=[mp(U*i/n,.0285) for i in range(n+1)];poly(fr+bk[::-1],.0232,'mag',.0024)
    for h in(-.0172,.0004,.0180):
        a=[mp(.10+(U-.17)*i/n,h-.0036) for i in range(n+1)];b=[mp(.10+(U-.17)*i/n,h+.0036) for i in range(n+1)]
        for k in(1,-1):poly(a+b[::-1],.0022,'mag',.0009,k*.0118)
    poly([mp(U-.012,-.031),mp(U-.012,.031),mp(U+.02,.031),mp(U+.02,-.031)],.0262,'mag',.0014);poly([mp(.02,.028),mp(.075,.028),mp(.075,.0325),mp(.02,.0325)],.017,'mag',.001)
    join('mag');save('ak')
A=sys.argv[sys.argv.index('--')+2:] or['m4','m4s','awp','mp9','p90','glock','usp','deagle','ak']
for n in A:{'m4':lambda:m4(0),'m4s':lambda:m4(1),'awp':awp,'mp9':mp9,'p90':p90,'ak':ak}.get(n,lambda:pistol(n))()
