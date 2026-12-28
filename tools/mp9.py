"""The MP9, run by make_guns.py with shapes.py. Own model after photos of the real one; the markings are the game's own.
Three parts: body, ch (cocking handle, on top at the back) and mag, and one baked shadow picture, mp9_ao.png."""
def band(P,w,t,m,sq=4,n=10,close=False):
    """a rounded strap bent along the points (x, z). w: across the gun, t: thick. A point may carry its own thickness"""
    v=[];f=[];N=len(P)
    for i,p in enumerate(P):
        a=P[(i-1)%N] if close or i else p;b=P[(i+1)%N] if close or i<N-1 else p;dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz);nx,nz=-dz/l,dx/l;h=p[2] if len(p)>2 else t
        for k in range(n):
            c,s=math.cos(TAU*(k+.5)/n),math.sin(TAU*(k+.5)/n);u=h/2*math.copysign(abs(s)**(2/sq),s);v.append((p[0]+nx*u,w/2*math.copysign(abs(c)**(2/sq),c),p[1]+nz*u))
    for i in range(N if close else N-1):
        for k in range(n):j=(i+1)%N;f.append((i*n+k,i*n+(k+1)%n,j*n+(k+1)%n,j*n+k))
    if not close:f+=[list(range(n)),[(N-1)*n+k for k in range(n)]]
    o=mesh(v,f,m,0);e=o.modifiers.new('e','EDGE_SPLIT');e.split_angle=math.radians(50);o.modifiers.move(len(o.modifiers)-1,0);return o
def grooved(S,z0,m,d0,d1,step,dep,n=28,sq=3):
    """a grip with ribs across its front and back only, the sides stay smooth. S: (down, width, front, back)"""
    def at(d):
        for a,b in zip(S,S[1:]):
            if d<=b[0]:t=(d-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);return[a[i]+(b[i]-a[i])*t for i in(1,2,3)]
        return S[-1][1:]
    D=[(s[0],0) for s in S if s[0]<d0-.001 or s[0]>d1+.001];x=d0
    while x<d1-step*.5:D+=[(x+u*step,v) for u,v in((0,0),(.12,1),(.38,1),(.5,0))];x+=step
    R=[]
    for d,k in sorted(D):
        w,a,b=at(d);c=(a+b)/2;R.append((d,[(y,x-math.copysign(min(1,max(0,abs(x-c)/((a-b)/2)-.42)*4)*dep*k,x-c)) for y,x in oval(w,b,a,n,sq)]))
    o=loft(R,m,0,True,34)
    for q in o.data.vertices:q.co=(q.co.z,q.co.y,z0-q.co.x)
    return o
def mp92():
    clear();CUT.clear();Z=.034;H=.0205;U=.0186
    # ---- lower frame: moulded plastic, round underneath, the nose cut at a slant
    def low(x,b,w,k=1):return(x,sym([(-w*.50,b),(-w*.80,b+.0022*k),(-w*.96,b+.0068*k),(-w,b+.0120*k),(-w,.0276),(-w+.0012,.0296),(-w+.0040,.0303)]))
    lo=loft([low(-.1385,.0120,.0170,.7),low(-.1365,.0075,.0190,.9),low(-.1300,.0045,H),low(-.0900,.0022,H),low(-.0560,-.0010,H),low(.0060,-.0022,H),low(.0580,-.0026,H),low(.1050,-.0010,.0202),low(.1440,.0020,.0190),low(.1475,.0036,.0176,.9)],'poly',0,True,30)
    # ---- upper: straight sides that round over into the rail
    def upp(x,t,w,c=.0095):return(x,sym([(-w,.0290),(-w,.0440),(-w+.0008,.0475),(-w+.0030,t-.0032),(-w+.0056,t-.0010),(-c,t)]))
    up=loft([upp(-.1330,.0535,.0160,.0080),upp(-.1310,.0550,.0174,.0085),upp(-.0980,.0552,U),upp(-.0900,.0580,U),upp(.0900,.0580,U),upp(.1240,.0560,.0180),upp(.1430,.0500,.0168),upp(.1462,.0480,.0154,.0085)],'dark',0,True,30)
    for o in(lo,up):
        for v in o.data.vertices:
            if v.co.x>.10:v.co.x-=max(0,v.co.z-.004)*.42*min(1,(v.co.x-.10)/.04)
    # long steps along the front, each starting a little further on
    cutall(lo,[box(.0560+i*.0095,.20,s*.0215-.0021,s*.0215+.0021,.0080+i*.0048,.0094+i*.0048,'sight',0) for i in range(5) for s in(1,-1)])
    cutall(up,[box(.0720+i*.0090,.20,s*.0197-.0021,s*.0197+.0021,.0335+i*.0048,.0349+i*.0048,'sight',0) for i in range(3) for s in(1,-1)])
    # port on the right in a scooped hollow, the bright bolt in it
    cutter(up,poly([(-.0660,.0600),(-.0560,.0405),(-.0480,.0350),(.0060,.0350),(.0130,.0405),(.0180,.0600)],.0060,'dark',0,-.0190));cutter(up,box(-.0470,.0040,-.0300,-.0100,.0375,.0515,'sight',0))
    box(-.0455,.0025,-.0150,-.0080,.0385,.0505,'chrome',.0012);pin(-.0060,.0445,.0042,.0006,'sight',y=-.0151,n=18);pin(-.0390,.0405,.0012,.0006,'sight',y=-.0151,n=8);box(-.0260,-.0254,-.0153,-.0149,.0390,.0500,'sight',0)
    rail2(-.0860,.1130,.0572,'dark')
    # ---- left: sunk name plate, bolt catch in its frame, a ribbed patch. Pins, selector and marks on both sides
    poly([(.0300,.0335),(.0660,.0335),(.0660,.0440),(.0300,.0440)],.0012,'dark',.0005,U);text('PEEK MP9',.0635,.0362,.0052,1,U+.00075,'mark')
    for i in range(9):box(-.0560+i*.0052,-.0532+i*.0052,U-.0004,U+.0007,.0345,.0425,'dark',.0003)
    text('9x19  1V1 209',-.0640,.0205,.0036,1,H+.00015,'mark');text('MP9',-.0960,.0205,.0046,-1,H+.00015,'mark')
    poly([(-.0170,.0150),(.0200,.0150),(.0215,.0170),(.0215,.0275),(-.0170,.0275)],.0028,'poly',.0010,H);poly([(-.0110,.0170),(.0150,.0170),(.0150,.0255),(-.0110,.0255)],.0014,'dark',.0006,H+.0016)
    for i in range(4):box(-.0085+i*.0060,-.0065+i*.0060,H+.0020,H+.0027,.0180,.0245,'sight',0)
    pin(-.0260,.0245,.0030,.0022,'steel',y=H,n=18)
    for s in(1,-1):
        for x,z,r in((-.0680,.0140,.0044),(-.1060,.0180,.0040)):pin(x,z,r,.0012,'dark',y=s*H,n=20);pin(x,z,r*.6,.0018,'steel',y=s*H,n=14)
        pin(-.0040,.0080,.0052,.0032,'dark',y=s*H,n=24);poly([(-.0070,.0112),(-.0010,.0118),(.0110,.0112),(.0128,.0086),(.0100,.0068),(-.0010,.0034)],.0026,'dark',.0010,s*(H+.0012))
        pin(-.0170,.0110,.0012,.0008,'mark',y=s*(H-.0001),n=10);pin(-.0170,.0062,.0012,.0008,'red',y=s*(H-.0004),n=10)
        box(-.1220,-.0960,s*U-.0004,s*U+.0004,.0370,.0420,'dark',.0002)
        # sling slot in the front
        poly([(.0900,.0120),(.0930,.0090),(.0960,.0120),(.0960,.0240),(.0930,.0270),(.0900,.0240)],.0014,'dark',.0006,s*H);box(.0920,.0940,s*(H+.0007)-.0004,s*(H+.0007)+.0004,.0125,.0235,'sight',0)
    # ---- trigger guard: one bent strap, running into the grip and the front
    A=lambda cx,cz,r,a0,a1,n:arc(cx,cz,r,r,math.radians(a0),math.radians(a1),n)
    band([(-.0080,-.0215,.0060),(.0000,-.0222,.0044)]+[(.0140,-.0226),(.0300,-.0224)]+A(.0330,-.0110,.0114,275,322,5)+[(.0490,-.0110,.0044),(.0555,-.0040,.0070),(.0620,.0030,.0090)],.0135,.0038,'poly')
    trigger(.0200,.0010,'dark',.0200,.0074,.0060,.02)
    # ---- grip: swells into the palm, ribs front and back. Magazine catch
    grooved([(0,.0330,.0060,-.0560),(.0180,.0326,-.0010,-.0540),(.0320,.0322,-.0050,-.0535),(.0480,.0330,-.0085,-.0565),(.0680,.0338,-.0110,-.0610),(.0880,.0342,-.0100,-.0625),(.1080,.0346,-.0085,-.0625),(.1130,.0346,-.0085,-.0625),(.1145,.0320,-.0095,-.0612)],.0120,'poly',.0360,.1020,.0052,.0016)
    band([(-.0600,-.0080,.0040),(-.0560,-.0030,.0060),(-.0480,.0010,.0080)],.0230,.005,'poly')
    for s in(1,-1):poly([(-.0230,-.0155),(-.0110,-.0155),(-.0070,-.0110),(-.0050,-.0165),(-.0090,-.0195),(-.0230,-.0195)],.0028,'dark',.0009,s*.0160)
    # ---- front grip: narrow neck, wide foot, and the hook in front of it that keeps the hand back
    grooved([(0,.0300,.1200,.0740),(.0100,.0276,.1150,.0800),(.0220,.0268,.1135,.0815),(.0450,.0280,.1140,.0800),(.0700,.0296,.1145,.0790),(.0900,.0300,.1140,.0785),(.0930,.0296,.1130,.0790),(.0950,.0260,.1100,.0820)],.0070,'poly',.0340,.0850,.0060,.0013)
    pin(.0965,-.0780,.0022,.0300,'dark',n=12)
    band([(.1330,.0100,.0100),(.1420,.0030,.0070),(.1470,-.0070,.0052),(.1500,-.0140,.0044),(.1510,-.0160,.0030)],.0190,.005,'poly')
    # ---- barrel: collar with three lugs and an open muzzle
    ba=lathe([(.1180,.0128),(.1440,.0128),(.1450,.0112),(.1500,.0112),(.1508,.0126),(.1550,.0126),(.1558,.0112),(.1660,.0112),(.1668,.0122),(.1712,.0122),(.1720,.0114)],Z,'dark',n=36,bev=0);cutter(ba,cyl(.1600,.1800,Z,.0080,'sight',n=24,bev=0))
    for i in range(3):a=TAU*(i+.25)/3;rod((.1575,math.cos(a)*.0118,Z+math.sin(a)*.0118),(.1640,math.cos(a)*.0118,Z+math.sin(a)*.0118),.0028,'dark',n=8,bev=0)
    # ---- stock, open: hinge, a channelled arm, a stepped shoe
    box(-.1430,-.1330,-.0150,.0150,.0080,.0290,'dark',.0030);pin(-.1420,.0180,.0046,.0330,'steel',n=18)
    band([(-.1370,.0315,.0024),(-.1450,.0325,.0024),(-.1470,.0290,.0024),(-.1420,.0270,.0024)],.0200,.0024,'steel',n=8)
    ar=ext(oval(.0170,.0080,.0280,24,5),-.2790,-.1390,'poly',0);cutall(ar,[box(-.2650,-.1560,s*.0085-.0018,s*.0085+.0018,z,z+.0040,'sight',0) for s in(1,-1) for z in(.0115,.0203)])
    band([(-.2550,.0190,.0120),(-.2710,.0170,.0200),(-.2800,.0060,.0240),(-.2840,-.0100,.0230),(-.2860,-.0350,.0210),(-.2880,-.0600,.0200),(-.2890,-.0700,.0170),(-.2890,-.0740,.0100)],.0290,.02,'poly',n=16)
    for i in range(9):box(-.2995-.0004*i,-.2920,-.0125,.0125,-.0600+i*.0078,-.0555+i*.0078,'rub',.0012)
    pin(-.2820,.0060,.0040,.0300,'dark',n=16)
    # ---- low sights: a drum and notch behind, a post between ears in front
    x=-.0760;poly([(x-.0120,.0620),(x+.0110,.0620),(x+.0090,.0665),(x+.0010,.0770),(x-.0030,.0770),(x-.0075,.0690),(x-.0115,.0665)],.0190,'dark',.0012);
    for s in(1,-1):pin(x-.0010,.0668,.0040,.0022,'steel',y=s*.0098,n=18);box(x-.0032,x-.0028,s*.0050-.0008,s*.0050+.0008,.0745,.0761,'mark',0)
    box(x-.0034,x+.0014,-.0014,.0014,.0745,.0773,'sight',0)
    x=.1020;box(x-.0080,x+.0080,-.0100,.0100,.0620,.0672,'dark',.0012);post(x,0,.0660,.0770,.0013,'dark');pin(x-.0010,.0762,.0008,.0010,'dot',n=8)
    for s in(1,-1):band([(x,.0660,.0110),(x,.0740,.0085),(x,.0782,.0050)],.0022,.005,'dark',n=8);parts[-1].location.y=s*.0082
    join('body')
    # ---- cocking handle: a ribbed block on top of the back end, on a flat steel rod
    box(-.1290,-.0880,-.0048,.0048,.0555,.0590,'steel',.0008);poly([(-.1340,.0565),(-.1330,.0660),(-.1290,.0680),(-.1090,.0680),(-.1060,.0660),(-.1060,.0565)],.0250,'dark',.0022)
    for i in range(6):
        for s in(1,-1):box(-.1300+i*.0036,-.1282+i*.0036,s*.0120-.0010,s*.0120+.0010,.0580,.0665,'dark',.0003)
    join('ch')
    # ---- magazine: smoky plastic, straight, the rounds show through. Heavy rubber foot
    ext([(y,x) for y,x in oval(.0230,-.0510,-.0140,20,6)],.0350,.1580,'smk',0)
    q=parts[-1]
    for v in q.data.vertices:v.co=(v.co.z,v.co.y,.0120-v.co.x)
    box(-.0495,-.0470,-.0080,.0080,-.1440,-.0200,'dark',.0004)
    fo=poly([(-.0540,-.1440),(-.0110,-.1440),(-.0100,-.1560),(-.0120,-.1610),(-.0530,-.1610),(-.0550,-.1560)],.0270,'poly',.0036);fo.modifiers['b'].segments=3
    for i in range(16):
        y=.0036 if i%2 else -.0036;z=-.0260-i*.0073;rod((-.0465,y,z-.0030),(-.0280,y,z),.0045,'rnd',n=12,bev=0);rod((-.0280,y,z),(-.0175,y,z+.0018),.0044,'tip',.0018,n=12,bev=0)
    for s in(1,-1):
        for u in(-.1000,-.1140,-.1280):poly([(-.0465,u),(-.0205,u+.0042),(-.0205,u+.0050),(-.0465,u+.0008)],.0006,'dark',0,s*.0114)
        box(-.0335,-.0325,s*.0114-.0003,s*.0114+.0003,-.1400,-.1000,'dark',0)
    join('mag');done('mp9',('body','ch','mag'))
mp92()
if '--shot' in sys.argv: shot((('left',(-.06,1.15,.06),(-.07,0,-.04),50,700),('right',(-.07,-1.15,.06),(-.08,0,-.04),50,700),('rear',(-.46,.22,.26),(-.02,0,.01),42,900),('port',(-.18,-.40,.20),(.0,0,.01),42,900),('front',(.47,.26,.15),(.0,0,0),42,900),('mid',(.0,.42,.14),(.0,0,0),42,900)))
