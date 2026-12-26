"""Models the light-effect knives. blender -b -P make_knives.py -- OUT_DIR [names] [--shot] [--back]
Every point is (forward, up) in millimetres with a sideways thickness, the same frame js/knife.js uses. Mesh names are group_material:
A = the part that stays in the hand, bl = blade group of the butterfly, B = its loose handle, F = a folding blade, S = floating pieces."""
import bpy,bmesh,sys,math,os,random
from mathutils import Vector as V
AR=sys.argv[sys.argv.index('--')+1:];O=AR[0]+'/';SHOT='--shot'in AR;os.makedirs(O,exist_ok=True)
parts={};PI=math.pi
def clear():
    global parts
    bpy.ops.wm.read_factory_settings(use_empty=True);parts={}
def lerp(a,b,t):return a+(b-a)*t
def ease(t):t=max(0,min(1,t));return t*t*(3-2*t)
def add(me,key,ang=32,bev=0,seg=2,flat=False):
    """me is in (sideways, forward, up) millimetres"""
    o=bpy.data.objects.new(key,me);bpy.context.collection.objects.link(o)
    bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.004);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(28)
    parts.setdefault(key,[]).append((o,ang,flat));return o
def mesh(v,f):me=bpy.data.meshes.new('m');me.from_pydata([tuple(p) for p in v],[],f);me.update();return me
def smooth(P,n=8,closed=True):
    """Catmull-Rom through the points. A point with a third value 1 is a hard corner"""
    out=[];N=len(P)
    for i in range(N if closed else N-1):
        a,b=P[i],P[(i+1)%N];p=P[i-1] if closed or i else a;q=P[(i+2)%N] if closed or i+2<N else b
        ha=len(a)>2 and a[2];hb=len(b)>2 and b[2]
        for k in range(n):
            t=k/n;m0=[(b[j]-a[j]) if ha else (b[j]-p[j])/2 for j in(0,1)];m1=[(b[j]-a[j]) if hb else (q[j]-a[j])/2 for j in(0,1)]
            if ha and hb and k:break
            out.append(tuple((2*t**3-3*t*t+1)*a[j]+(t**3-2*t*t+t)*m0[j]+(3*t*t-2*t**3)*b[j]+(t**3-t*t)*m1[j] for j in(0,1)))
    if not closed:out.append(tuple(P[-1][:2]))
    return out
def plate(key,out,x0,x1,bev=.5,holes=(),seg=2,ang=32):
    """flat shape with a rounded rim; holes are real holes"""
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=max(.01,(x1-x0)/2-bev);c.bevel_depth=bev;c.bevel_resolution=seg;c.offset=-bev
    for L in(out,*holes):
        s=c.splines.new('POLY');s.points.add(len(L)-1)
        for i,p in enumerate(L):s.points[i].co=(p[0],p[1],0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o)
    for v in me.vertices:f,u,x=v.co;v.co=(x+(x0+x1)/2,f,u)
    return add(me,key,ang)
def both(key,out,a,b,bev=.5,holes=(),seg=2):plate(key,out,a,b,bev,holes,seg);plate(key,out,-b,-a,bev,holes,seg)
def oval(cx,cy,rx,ry,n=20,rot=0):
    r=[];
    for i in range(n):a=2*PI*i/n;x,y=rx*math.cos(a),ry*math.sin(a);r.append((cx+x*math.cos(rot)-y*math.sin(rot),cy+x*math.sin(rot)+y*math.cos(rot)))
    return r
def drop(cx,cy,w,l,rot=0,n=16):
    """teardrop, pointed end up"""
    r=[]
    for i in range(n):a=2*PI*i/n;x=w*math.sin(a)*(math.sin(a/2)**1.3);y=l*math.cos(a);r.append((cx+x*math.cos(rot)-y*math.sin(rot),cy+x*math.sin(rot)+y*math.cos(rot)))
    return r
def loft(key,R,ang=40,flat=False,cap=True,mats=None):
    n=len(R[0]);v=[p for r in R for p in r];f=[];
    for i in range(len(R)-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    if cap:f+=[tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))]
    return add(mesh(v,f),key,ang,flat=flat)
def pin(key,f,u,r,w,n=20,bev=.35):
    R=[];h=w/2
    for x,k in((-h,r-bev),(-h+bev,r),(h-bev,r),(h,r-bev)):R.append([(x,f+k*math.cos(2*PI*i/n),u+k*math.sin(2*PI*i/n)) for i in range(n)])
    return loft(key,R,30)
def tube(key,P,rad,n=10,ang=60,squash=1):
    """a horn or a vein: a round tube through points (x, f, u) with a radius each"""
    R=[];P=[V(p) for p in P];up=V((1,0,.01)).normalized()
    for i,p in enumerate(P):
        t=(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized();a=t.cross(up).normalized();b=t.cross(a);R.append([p+a*rad[i]*math.cos(2*PI*k/n)+b*rad[i]*squash*math.sin(2*PI*k/n) for k in range(n)])
    return loft(key,R,ang)
def blade(key,ST,sec,t,glow=None,ang=24):
    """ST: stations [spine, edge, thickness share, groove share]. sec: [share of the width, thickness share, groove 0/1] from spine to edge"""
    R=[]
    for S in ST:
        a,b,h,g=S;L=[]
        for w,k,d in sec:
            x=t/2*h*(k-d*g);L.append((x,lerp(a[0],b[0],w),lerp(a[1],b[1],w)))
        R.append(L+[(-p[0],p[1],p[2]) for p in L[::-1]])
    if not glow:return loft(key,R,ang)
    n=len(R[0]);v=[p for r in R for p in r];f=[];G=[];m=len(sec)
    for i in range(len(R)-1):
        for j in range(n):
            q=(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j);s=j if j<m-1 else 2*m-2-j;f.append(q)
            if s==glow[1] and ST[i][3]>.5 and ST[i+1][3]>.5:G.append(q)
    f+=[tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))];o=add(mesh(v,f),key,ang);add(mesh([(p[0]+(.07 if p[0]>0 else -.07),p[1],p[2]) for p in v],G),glow[0],ang);return o
def cut(o,out,x=30):
    k=plate('_cut',out,-x,x,.01);parts['_cut'].pop();m=o.modifiers.new('x','BOOLEAN');m.object=k;m.solver='EXACT';bpy.context.view_layer.objects.active=o;o.select_set(True)
    bpy.ops.object.modifier_apply(modifier='x');bpy.data.objects.remove(k);parts.pop('_cut',None)
def gem(key,c,r,h0,h1,n=6,seed=1,ax=(0,0,1),flat=.55,twist=0):
    """a crystal: uneven ring, two points, flat faces"""
    rn=random.Random(seed);z=V(ax).normalized();x=z.cross(V((0,1,.02)) if abs(z.y)<.9 else V((1,0,0))).normalized();y=z.cross(x);c=V(c);v=[c+z*h1];
    for l,k in((h1*.42,.72),(0,1),(-h0*.55,.8)):
        for i in range(n):a=2*PI*(i+rn.uniform(-.16,.16))/n+twist;q=r*k*rn.uniform(.82,1.12);v.append(c+z*(l+rn.uniform(-.06,.06)*(h0+h1))+x*q*math.cos(a)*flat+y*q*math.sin(a))
    v.append(c-z*h0);f=[(0,1+i,1+(i+1)%n) for i in range(n)]
    for k in(0,1):
        for i in range(n):a,b=1+k*n+i,1+k*n+(i+1)%n;f+=[(a,a+n,b+n),(a,b+n,b)]
    e=len(v)-1;f+=[(e,1+2*n+(i+1)%n,1+2*n+i) for i in range(n)];return add(mesh(v,f),key,flat=True)
# ------------------------------------------------------------------ Monarch: butterfly knife with wing-cell cut-outs
def monarch():
    PV=(-6.2,60);PB=(6.2,60)# the two pivots
    for g,p,s in(('A',PV,-1),('B',PB,1)):
        def q(L):return[(p[0]+s*a,p[1]+b,*r) for a,b,*r in L]
        # s*a: away from the other handle. The inner side stays straight so the two close flat
        o=smooth(q([(-5.6,4,1),(-2,7.5),(4,7),(8.2,0),(7.4,-14),(5.6,-36),(4.6,-58),(5.2,-80),(7.2,-98),(10.5,-110),(16,-126,1),(6.6,-119.5),(1.5,-129,1),(-3,-118),(-5.6,-108,1)]),4)
        if s<0:o=o[::-1]
        H=[];cells=[(-24,3.9,14.5,.05),(-56,3.0,12,.0),(-83,2.7,9.2,-.05)]
        for u,w,l,r in cells:H.append(drop(p[0]+s*.6,p[1]+u,w,l,-s*r))
        both(g+'_pearl',o,2.5,5.5,.75,H,2)
        # rose gold liner that shows as a rim round every cell and along the outside
        lin=smooth(q([(-5.2,3),(3.6,6),(9.2,0),(8.4,-14),(6.5,-36),(5.5,-58),(6.1,-80),(8.1,-98),(11.4,-109.5),(16.9,-126.8,1),(6.6,-120.4),(1.5,-130,1),(-3.6,-118.5),(-5.2,-108)]),4);
        if s<0:lin=lin[::-1]
        both(g+'_gold',lin,1.75,2.75,.25,[drop(p[0]+s*.6,p[1]+u,w-.65,l-1.1,-s*r) for u,w,l,r in cells],1)
        # stained glass deep in the cells, split by thin veins
        for u,w,l,r in cells:
            both(g+'_glass',drop(p[0]+s*.6,p[1]+u,w-.5,l-.9,-s*r),1.9,2.3,.05,(),1)
            for k in(1,-1):
                c=(p[0]+s*.6,p[1]+u)
                tube(g+'_gold',[(k*2.6,c[0],c[1]-l*.86),(k*2.75,c[0]+.15*s,c[1]-l*.1),(k*2.6,c[0],c[1]+l*.72)],[.42,.36,.2],4);
                for d in(1,-1):tube(g+'_gold',[(k*2.65,c[0],c[1]-l*.45),(k*2.7,c[0]+d*w*.34,c[1]-l*.12),(k*2.6,c[0]+d*w*.66,c[1]+l*.02)],[.32,.28,.18],4)
        # spacer at the bottom of each handle and the pins
        sp=q([(-4.6,-103,1),(2.4,-103,1),(2.4,-114.5,1),(-3,-114.5,1)]);plate(g+'_gold',sp if s>0 else sp[::-1],-2.4,2.4,.3)
        pin(g+'_gold',p[0]+s*.2,p[1],4.2,12.4,28,.7);pin(g+'_glass',p[0]+s*.2,p[1],2.5,13,22,.8);pin(g+'_gold',p[0]-s*.9,p[1]-109,1.9,12.0,18,.4)
    # latch
    # blade: recurve with a dropped point. f from the back (-13) to the edge
    ST=[];L=130;y0=57;N=56
    for i in range(N+1):
        u=i/N;y=y0+u*L;sp=-13.4+1.6*math.sin(min(1,u/.55)*PI)+(max(0,(u-.58)/.42)**.86)*25.5
        ed=13.2-3.4*math.sin(min(1,u/.46)*PI)+2.6*math.sin(max(0,min(1,(u-.40)/.6))*PI)-max(0,(u-.84)/.16)**2*1.6
        if u>.575 and u<.605:sp-=1.5*(1-abs(u-.59)/.015)
        if i==N:sp=ed-.25
        ST.append(((sp,y+(u>.5)*0),(ed,y+max(0,(u-.6)/.4)**2*2.0),1-.6*u**3,ease((u-.13)/.06)*ease((.56-u)/.06)))
    o=blade('bl_monblade',ST,[(0,.5,0),(.035,.96,0),(.13,1,0),(.155,1,.36),(.225,1,.36),(.25,1,0),(.50,1,0),(.525,.94,0),(.985,.09,0),(1,.02,0)],3.6)
    W=[(-.6,92,3.2,17,-.05),(2.4,121,2.5,11.5,-.10)]
    for f,u,w,l,r in W:cut(o,drop(f,u,w,l,r))
    for f,u,w,l,r in W:plate('bl_glass',drop(f,u,w+.15,l+.2,r),-.75,.75,.1,(),1);plate('bl_gold',drop(f,u,w+.5,l+.75,r),-1.98,1.98,.2,[drop(f,u,w-.12,l-.2,r)],1)
    # tang: gold wing collar where blade meets handles
    for k in(1,-1):
        c=smooth([(-13.6,58),(-12.6,67),(-7,71.5),(0,66.5),(7,71.5),(12.6,67),(13.4,58),(7,54),(0,57.5),(-7,54)],6);plate('bl_gold',c,1.55 if k>0 else -2.25,2.25 if k>0 else -1.55,.28,[oval(-6.2,60,3.4,3.4),oval(6.2,60,3.4,3.4)],1)
# ------------------------------------------------------------------ Shardglass: crystal dagger with a finger ring
def shard():
    # frame: hard angular slab with a six-sided finger hole
    F=[(-11,64),(-4,59),(4,59),(11,64),(21,58),(24,45),(18.5,31),(12,21),(9.2,8),(11.2,-8),(8.6,-27),(11.4,-44),(6,-57),(0,-64),(-6,-57),(-10.4,-44),(-8.4,-26),(-10.6,-6),(-9.4,9),(-12,21),(-18.5,31),(-24,45),(-21,58)][::-1]
    hx=[(12.2*math.cos(PI/2+i*PI/4+PI/8),41+12.2*math.sin(PI/2+i*PI/4+PI/8)) for i in range(8)]
    sl=lambda c,w,h:[(-w,c-h+w),(0,c-h),(w,c-h+w),(w,c+h-w),(0,c+h),(-w,c+h-w)]
    hs=[sl(9,3.1,9.5),sl(-14,3.3,10),sl(-38,3.1,9.5)]
    plate('A_night',F,-2.6,2.6,.8,[hx]+hs,1)
    G=[(-8.6,20),(-6.4,9),(-7.4,-6),(-5.6,-26),(-7.2,-43),(-3.6,-53),(3.6,-53),(8.2,-43),(5.8,-27),(8.2,-8),(6.3,8),(8.6,20)];G2=lambda k:[(a*k,b) for a,b in G]
    both('A_night',G2(1),2.3,5.6,1.3,hs,2)
    # thin steel plates over the slab, a bright rim round the ring
    r2=[(16.2*math.cos(PI/2+i*PI/4+PI/8),41+16.2*math.sin(PI/2+i*PI/4+PI/8)) for i in range(8)];both('A_ice',r2,2.3,3.7,.55,[[(12.4*math.cos(PI/2+i*PI/4+PI/8),41+12.4*math.sin(PI/2+i*PI/4+PI/8)) for i in range(8)]],1)
    for c in(9,-14,-38):
        gem('A_crystal',(0,0,c),2.7,8.4,8.4,6,int(c+60),flat=.95)
    # guard: two horns of dark steel swept towards the point, crystal teeth between
    for s in(1,-1):
        w=[(s*10,60),(s*20.5,57),(s*25,47),(s*30.5,56),(s*31,72),(s*26.5,93),(s*24,75),(s*18,67.5),(s*9,66)];g=1.0 if s>0 else .62;w=[(a if i in(0,1,2,8) else s*20+(a-s*20)*(1.12 if s>0 else .8),b if b<62 else 60+(b-60)*(1.5 if s>0 else g)) for i,(a,b) in enumerate(w)];w=w if s>0 else w[::-1]
        plate('A_night',w,-4.6,4.6,1.7,(),1);i=[(s*20,61.5),(s*26.6,56),(s*(29.4 if s>0 else 27),70 if s>0 else 64),(s*(28 if s>0 else 25.6),92 if s>0 else 70),(s*24.8,72 if s>0 else 64)];both('A_ice',i if s>0 else i[::-1],4.4,5.1,.3,(),1)
        gem('A_crystal',(0,s*15.5,68),3.2,8,17,5,7+s,ax=(0,s*.22,1),flat=.6)
    gem('A_crystal',(0,0,-66),5.2,9,10,6,5,flat=.8)
    # blade: one long faceted crystal, seven rings of uneven facets
    R=[];lv=[(57,7,-7,0,4),(66,13,-13.4,1.6,5.8),(80,15.4,-11.4,-1.2,6.4),(86,10.6,-14.8,.8,6),(112,14.2,-13,-1.4,5.6),(128,12.2,-11.6,1.2,5),(134,11.4,-7.4,.6,4.4),(156,7.4,-7.6,-.5,3.2),(186,.15,-.15,0,.12)]
    for u,a,b,c,h in lv:R.append([(0,a,u),(h*.56,lerp(c,a,.52),u),(h,c,u),(h*.56,lerp(c,b,.52),u),(0,b,u),(-h*.56,lerp(c,b,.52),u),(-h,c,u),(-h*.56,lerp(c,a,.52),u)])
    n=8;v=[p for r in R for p in r];f=[]
    for i in range(len(R)-1):
        for j in range(n):
            a,b,c,d=i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j;f+=[(a,b,c),(a,c,d)] if (i+j)%2 else [(a,b,d),(b,c,d)]
    f+=[tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))];add(mesh(v,f),'A_crystal',flat=True)
    # a glowing seam inside the root, seen between frame and crystal
    plate('A_seam',[(-9,60),(0,56),(9,60),(6,65),(0,62),(-6,65)],-4.1,4.1,.5,(),1)
    # the loose pieces: modelled round the origin, js puts them in orbit
    for i,(a,b) in enumerate(((2.6,7),(1.9,5.4),(2.3,6.2),(1.5,4.4))):gem(f'S{i}_crystal',(0,0,0),a,b*.8,b*1.2,5,30+i,flat=.5)
# ------------------------------------------------------------------ Wyrm: karambit, the blade comes out of a dragon's mouth
def wyrm():
    rn=random.Random(3)
    # ring made of the tail: thickens and thins, with spikes outside
    R=[];n=60;m=12
    for i in range(n):
        a=2*PI*i/n;w=3.0+.55*math.cos(a*9)*(.5)+.7*math.sin(a);R.append([(w*1.05*math.sin(2*PI*k/m),(13.9+w*math.cos(2*PI*k/m))*math.cos(a),44+(13.9+w*math.cos(2*PI*k/m))*math.sin(a)) for k in range(m)])
    v=[p for r in R for p in r];add(mesh(v,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)]),'A_scale',50)
    for i,a in enumerate([.35,.72,1.09,1.46,1.83,2.2,2.57]):
        h=5.6-abs(i-3)*.7;c,s=math.cos(a),math.sin(a);tube('A_horn',[(0,15.5*c,44+15.5*s),(0,(17.5+h*.4)*c-.8*s,44+(17.5+h*.4)*s+.8*c),(0,(17+h)*c-2.6*s,44+(17+h)*s+2.6*c)],[2.3,1.4,.12],8)
    # handle core with finger swells
    H=[(33,-6.5,7.5,4.6),(24,-9,8.6,5.6),(12,-9.8,7.6,6.3),(0,-10.6,9.6,6.6),(-10,-11.8,7.6,6.7),(-20,-12.4,10.4,6.9),(-30,-12.4,8.8,7.2),(-39,-12.6,11,7.8),(-46,-14,14,8.6)]
    P=smooth([(h[0],h[1]) for h in H],5,False),smooth([(h[0],h[2]) for h in H],5,False),smooth([(h[0],h[3]) for h in H],5,False);RR=[]
    def hs(i):b=-4.2*math.sin(PI*i/(len(P[0])-1));return P[0][i][0],P[0][i][1]+b,P[1][i][1]+b,P[2][i][1]
    for i in range(len(P[0])):
        u,a,b,w=hs(i);RR.append([(w*math.copysign(abs(math.sin(t))**.8,math.sin(t)),(a+b)/2+(b-a)/2*math.copysign(abs(math.cos(t))**.85,math.cos(t)),u) for t in[2*PI*k/28 for k in range(28)]])
    loft('A_leather',RR,60)
    # broad plates over the back, each tucked under the one above, ending in a point down the spine
    for r in range(6):
        top=27-r*11.6;pf=[(0,-1.2),(0,.5),(.3,1.5),(.7,2.5),(.94,2.9),(1,2.1),(1,-1.2)];T=17;tm=1.95;G=[]
        for q in range(T):
            t=lerp(-tm,tm,q/(T-1));ln=16.5-4.6*abs(t)+1.4*math.exp(-(t*5)**2)
            for e,l in pf:
                u=top-e*ln;i=min(len(P[0])-1,max(0,(33-u)/79*(len(P[0])-1)));i0=int(i);i1=min(len(P[0])-1,i0+1);_,a,b,w=[lerp(x,y,i-i0) for x,y in zip(hs(i0),hs(i1))];c=(a+b)/2;h=(b-a)/2;l2=l*(1-.35*(abs(t)/tm)**3)+(1.5*math.exp(-(t*4)**2) if l>0 else 0)
                G.append(((w+l2)*math.copysign(abs(math.sin(t))**.8,math.sin(t)),c-(h+l2)*math.copysign(abs(math.cos(t))**.85,math.cos(t)),u))
        m=len(pf);f=[(q*m+k,q*m+(k+1)%m,(q+1)*m+(k+1)%m,(q+1)*m+k) for q in range(T-1) for k in range(m)]+[tuple(range(m))[::-1],tuple(range((T-1)*m,T*m))];add(mesh(G,f),'A_scale',34)
        for k in(1,-1):pin('A_horn',0,0,.01,.01)if 0 else None
    # three raised ribs for the fingers on the leather
    h0=sum(len(L) for L in parts.values());before={k:len(L) for k,L in parts.items()}
    # ---- head. d runs from the neck to the nose (down), f across, x sideways
    def ring(u,f0,f1,w,p=.75,n=26):return[(w*math.copysign(abs(math.sin(t))**p,math.sin(t)),(f0+f1)/2+(f1-f0)/2*math.copysign(abs(math.cos(t))**.85,math.cos(t)),u) for t in[2*PI*k/n for k in range(n)]]
    loft('A_scale',[ring(-40,-13.5,13,8.2),ring(-45,-17,17,9.6),ring(-51,-19.5,20,10.4),ring(-56,-20.5,20.5,9.8),ring(-59.5,-19.5,19,7.6),ring(-61,-17,16.5,4.2)],50)
    # upper jaw: brow, long snout, flared nostrils, hooked tip
    loft('A_scale',[ring(-52,-21,-6,9.2),ring(-58,-21.5,-7,9.0),ring(-64,-19.8,-8,7.4),ring(-71,-17.6,-8.4,6.2),ring(-78,-16.6,-8.4,5.7),ring(-83,-17.4,-8.2,5.9),ring(-87,-16.2,-7.8,4.7),ring(-90,-13.6,-7.2,2.4)],48)
    # lower jaw
    loft('A_scale',[ring(-51,10,21,8.4),ring(-57,12.5,22,7.4),ring(-64,14.8,22,5.8),ring(-71,16,21.4,4.8),ring(-77,16.4,21,4.0),ring(-80.5,17,20,2.0)],48)
    for s in(1,-1):
        # brow, eye, cheek spikes, horns, teeth
        tube('A_horn',[(s*7.2,-20.5,-50),(s*9.8,-18.6,-57),(s*8.6,-17,-64),(s*6,-15.6,-71)],[1.6,2.1,1.5,.5],9)
        me=bpy.data.meshes.new('e');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=14,v_segments=10,radius=2.5);bm.to_mesh(me);bm.free()
        for v in me.vertices:v.co=(v.co.x*.7+s*8.4,v.co.y*.8-13.6,v.co.z*1.25-59.5)
        add(me,'A_eye',80)
        tube('A_horn',smooth3([(s*6.4,-17.5,-47),(s*9.6,-23,-40),(s*11.6,-29,-31),(s*11,-33,-20),(s*8.6,-33.5,-12)],5),[3.5,3.45,3.3,3.2,3.05,2.95,2.8,2.65,2.5,2.35,2.15,1.95,1.75,1.55,1.3,1.1,.85,.6,.4,.25,.1],10)
        tube('A_horn',[(s*7.6,3,-46),(s*11,4,-40.5),(s*13.4,3.4,-33)],[2.7,1.8,.1],8);tube('A_horn',[(s*7.8,12,-48),(s*10.8,14.4,-43),(s*12.4,15,-37)],[2.4,1.5,.1],8);tube('A_horn',[(s*4,20,-52),(s*5.4,24.5,-48),(s*5.6,28,-42)],[2.2,1.4,.1],8)
        tube('A_horn',[(s*3.4,-16.8,-82),(s*4.2,-19.6,-82.5),(s*4,-21.6,-79.5)],[1.7,1.1,.1],8)
        for u,h,r in((-66,3.4,1.1),(-70.5,3,1),(-75,3.2,1),(-79.5,3.8,1.1),(-84,6.4,1.45)):tube('A_bone',[(s*(4.6 if u>-80 else 3.6),-9.6,u),(s*(4.2 if u>-80 else 3.4),-8.4+h*.4,u-.3),(s*3.3,-8.2+h,u+.5)],[r,r*.72,.08],7)
        for u,h,r in((-62,3,1),(-66.5,2.8,.95),(-71,3.2,1),(-75.5,5,1.25)):tube('A_bone',[(s*3.8,17.2,u),(s*3.5,15.6-h*.35,u-.2),(s*3.1,15.6-h,u+.6)],[r,r*.7,.08],7)
    for k,L in parts.items():
        for o,_,_ in L[before.get(k,0):]:
            for v in o.data.vertices:v.co=(v.co.x*.86,v.co.y*.82-.6,v.co.z)
    # fire in the throat
    loft('A_ember',[ring(-59,-9,11,4.6),ring(-64,-8.6,11,3.6),ring(-69,-7.6,9.6,2.6),ring(-72,-6,7,1)],60)
    # blade: a claw with a glowing channel and flame-shaped back near the mouth
    ST=[];N=60
    for i in range(N+1):
        u=i/N;an=u*1.6;Rr=76;cx=Rr-9.5;cy=-56;c,s=math.cos(an),math.sin(an);wd=(18.6+7.4*ease(u/.32))*(1-u**2.05)+.2;o=(cx-c*Rr,cy-s*Rr);k=0
        if .30<u<.62:z=((u-.30)/.08)%1;k=-3.6*(1-abs(u-.46)/.17)*(z**1.6)
        ST.append(((o[0]+c*k,o[1]+s*k),(o[0]+c*wd,o[1]+s*wd),1-.55*u**2.4,ease((u-.2)/.05)*ease((.84-u)/.1)))
    blade('A_wyblade',ST,[(0,.42,0),(.05,.95,0),(.20,1,0),(.225,1,.42),(.315,1,.42),(.34,1,0),(.52,1,0),(.545,.93,0),(.985,.08,0),(1,.02,0)],4.4,('A_ember',3))
def smooth3(P,n):
    out=[]
    for i in range(len(P)-1):
        a,b=V(P[i]),V(P[i+1]);p=V(P[i-1]) if i else a;q=V(P[i+2]) if i+2<len(P) else b
        for k in range(n):t=k/n;out.append(a*(2*t**3-3*t*t+1)+(b-p)/2*(t**3-2*t*t+t)+b*(3*t*t-2*t**3)+(q-a)/2*(t**3-t*t))
    return out+[V(P[-1])]
# ------------------------------------------------------------------
def finish(name):
    bpy.ops.object.select_all(action='DESELECT');objs=[]
    for key,L in parts.items():
        for o,ang,flat in L:
            bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.convert(target='MESH');me=o.data
            for p in me.polygons:p.use_smooth=not flat
            if not flat:me.set_sharp_from_angle(angle=math.radians(ang))
            me.materials.clear();me.materials.append(bpy.data.materials.get(key.split('_')[1]) or bpy.data.materials.new(key.split('_')[1]));o.select_set(False)
        for o,_,_ in L:o.select_set(True)
        bpy.context.view_layer.objects.active=L[0][0]
        if len(L)>1:bpy.ops.object.join()
        o=bpy.context.object;o.name=key
        for v in o.data.vertices:v.co*=.001
        t=o.modifiers.new('t','TRIANGULATE');t.keep_custom_normals=True;bpy.ops.object.modifier_apply(modifier='t');o.data.color_attributes.new('Col','BYTE_COLOR','CORNER');o.select_set(False);objs.append(o)
    # soft dark in the creases, worked out once and kept in the points
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=24;sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=.009;sc.render.bake.target='VERTEX_COLORS'
    fl=[o for o in objs if o.name[0]=='S']
    for o in fl:o.hide_render=True
    for o in objs:
        if o in fl:
            for c in o.data.color_attributes['Col'].data:c.color=(1,1,1,1)
            continue
        bpy.context.view_layer.objects.active=o;o.select_set(True);bpy.ops.object.bake(type='AO');o.select_set(False)
    for o in fl:o.hide_render=False
    if SHOT:shot(name,objs)
    bpy.ops.object.select_all(action='SELECT');bpy.ops.export_scene.gltf(filepath=O+name+'.glb',export_format='GLB',export_image_format='NONE',export_animations=False,export_yup=True,export_texcoords=False,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
    print('GUN',name,sum(len(o.data.polygons) for o in objs),'triangles',os.path.getsize(O+name+'.glb')//1024,'KB',[(o.name,len(o.data.polygons)) for o in objs])
LOOK={'pearl':((.86,.80,.92),.3,.25),'gold':((.95,.55,.36),1,.22),'glass':((.75,.25,1),0,.1,3),'monblade':((.85,.45,.75),1,.2),'night':((.03,.045,.09),.7,.35),'ice':((.55,.75,.9),1,.2),'crystal':((.2,.62,.95),.2,.08,.5),'seam':((.3,.8,1),0,.3,8),'scale':((.10,.035,.03),.75,.34),'horn':((.05,.04,.04),.3,.35),'leather':((.03,.02,.02),0,.6),'eye':((1,.5,.05),0,.2,9),'bone':((.8,.7,.5),0,.35),'ember':((1,.22,.02),0,.4,9),'wyblade':((.45,.05,.03),1,.22)}
def shot(name,objs):
    sc=bpy.context.scene;sc.cycles.samples=20;sc.cycles.use_denoising=True
    for m in bpy.data.materials:
        L=LOOK[m.name];m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*L[0],1);b.inputs['Metallic'].default_value=L[1];b.inputs['Roughness'].default_value=L[2]
        if len(L)>3:b.inputs['Emission Color'].default_value=(*L[0],1);b.inputs['Emission Strength'].default_value=L[3]
        if len(L)>4:b.inputs['Alpha'].default_value=L[4]
    sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.055,.07,1)
    for loc,e,sz,c in(((.35,.1,.3),5,.25,(1,.95,.9)),((.25,-.35,-.05),3,.12,(.6,.75,1)),((-.2,.3,.25),4,.2,(1,.7,.8)),((.3,0,-.4),2,.3,(1,1,1))):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(V((0,0,.03))-V(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));bpy.context.collection.objects.link(c);sc.camera=c;c.data.type='ORTHO'
    for o in objs:o.hide_render=o.name[0]=='S'
    zs=[(o.matrix_world@v.co).z for o in objs if o.name[0]!='S' for v in o.data.vertices];z=(max(zs)+min(zs))/2;c.data.ortho_scale=(max(zs)-min(zs))*1.06;sc.render.resolution_x=520;sc.render.resolution_y=1000
    for i,d in enumerate(((1,0,0),(.75,-.55,.25))+(((-1,0,0),(-.75,.55,.25)) if '--back' in AR else ())):
        d=V(d).normalized();c.location=V((0,0,z))+d*.6;c.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=O+f'{name}_{i}.png';bpy.ops.render.render(write_still=True)
    for o in objs:o.hide_render=False
def sup(u,f0,f1,w,p=.6,n=24):return[(w*math.copysign(abs(math.sin(t))**p,math.sin(t)),(f0+f1)/2+(f1-f0)/2*math.copysign(abs(math.cos(t))**p,math.cos(t)),u) for t in[2*PI*k/n for k in range(n)]]
# ------------------------------------------------------------------ Overclock: armoured cleaver with a hot edge and a screen
def overclock():
    loft('A_rubber',[sup(-60,-10,10,7),sup(-52,-11.5,12,8.2),sup(-30,-10.5,10.6,7.8),sup(-10,-11.4,12.2,8.4),sup(12,-10.6,11,8),sup(34,-11.6,13,8.4),sup(44,-12,13,8.2)],50)
    for i in range(9):
        u=-48+i*9;plate('A_dark',[(9.5,u),(13.6,u+1.2),(13.6,u+4.6),(9.5,u+5.8)],-5.2,5.2,.9,(),1)
    P=[(-12.8,40),(-4,42),(5,36),(5.4,8),(1.4,2),(1.4,-16),(5.4,-22),(5,-46),(0,-55),(-8,-55),(-13.2,-48)][::-1];both('A_plate',P,7.6,10.2,.9,[[(-1.6,30),(1.6,27),(1.6,12),(-1.6,15)][::-1],[(-1.6,-26),(1.6,-29),(1.6,-42),(-1.6,-39)][::-1]],2)
    both('A_hot',[(-5.4,32),(-4,32),(-4,-46),(-5.4,-46)][::-1],10.0,10.5,.15,(),1);both('A_hot',[(-1.4,29.5),(1.4,26.8),(1.4,12.4),(-1.4,15.2)][::-1],8.2,9.2,.2,(),1);both('A_hot',[(-1.4,-26.4),(1.4,-29.2),(1.4,-41.6),(-1.4,-39)][::-1],8.2,9.2,.2,(),1)
    plate('A_dark',[(-11,-56),(11,-56),(14,-62),(11,-73),(-4,-77),(-13,-68)][::-1],-8.4,8.4,1.8,[oval(0,-66,3.2,3.2,14)[::1]],2)
    for u in(38,-51):
        for k in(1,-1):pin('A_steel',-9.6,u,2.1,21.4,6,.4)
    G=[(-24,45),(-20,41.5),(18,41.5),(27,47),(25,53),(16,56),(-21,56),(-26,52)][::-1];plate('A_dark',G,-9.6,9.6,2,(),2);both('A_plate',[(-20,44.5),(14,44.5),(20,48),(14,52.5),(-20,52.5)][::-1],9.2,10.8,.7,(),1);both('A_hot',[(-14,48),(10,48),(11,49.2),(-14,49.2)][::-1],10.5,11.1,.15,(),1)
    ST=[];N=60
    for i in range(N+1):
        u=i/N;y=54+u*156;sp=-20+(1.6 if .06<u<.10 else 0);ed=20.5-2.6*ease((.10-u)/.1)
        if u>.80:sp=-20+(u-.80)/.20*40.3
        ST.append(((min(sp,ed-.1),y),(ed,y),1-.35*max(0,(u-.8)/.2),ease((u-.09)/.03)*ease((.93-u)/.03)))
    o=blade('A_steel',ST,[(0,.55,0),(.05,1,0),(.60,1,0),(.63,.96,0),(.645,.9,.5),(.70,.8,.5),(.715,.78,0),(.985,.09,0),(1,.02,0)],5.6,('A_hot',4),20)
    for i in range(6):cut(o,[(-23,140.5+i*5.2),(-18.4,140.5+i*5.2),(-16.6,142.2+i*5.2),(-18.4,143.9+i*5.2),(-23,143.9+i*5.2)])
    hx=[(-8.6,150),(-1.2,154.2),(-8.6,158.4),(-1.2,145.8),(6.2,150)]
    for f,u in hx:cut(o,[(f+3.4*math.cos(PI/6+k*PI/3),u+3.4*math.sin(PI/6+k*PI/3)) for k in range(6)])
    A=[(-19.4,57),(6,57),(10.6,64),(10.6,82),(4,92),(3,118),(-3,127),(-3,134),(-9,139),(-19.4,139),(-19.4,120),(-16.6,116),(-16.6,100),(-19.4,96)][::-1]
    both('A_plate',A,2.5,4.4,.7,[[(-14.6,126),(-9,126),(-6.4,121),(-6.4,103),(-9,99),(-14.6,99)][::-1]],1);both('A_dark',[(-14.2,125.6),(-9,125.6),(-6.8,121),(-6.8,103),(-9,99.4),(-14.2,99.4)][::-1],2.4,3.2,.15,(),1)
    for k in range(4):both('A_hot',[(-12.8,103+k*5.2),(-8.2,103+k*5.2),(-8.2,105.6+k*5.2),(-12.8,105.6+k*5.2)][::-1],3.0,3.6,.12,(),1)
    both('A_dark',[(-15.8,60),(7,60),(8.6,62),(8.6,81),(7,83),(-15.8,83),(-17,81),(-17,62)][::-1],4.2,6.4,.7,[[(-14.4,63.2),(6,63.2),(6,79.8),(-14.4,79.8)][::-1]],1)
    for k in(1,-1):x=k*5.5;v=[(x,-14.6,63),(x,6.2,63),(x,6.2,80),(x,-14.6,80)];me=mesh(v,[(0,1,2,3) if k>0 else (3,2,1,0)]);o=bpy.data.objects.new('s',me);bpy.context.collection.objects.link(o);parts.setdefault('A_screen',[]).append((o,30,True))
    for f,u in((-16.8,86),(3.4,87.5),(-5,92)):
        pin('A_steel',f,u,1.7,9.4,6,.3)
# ------------------------------------------------------------------ Redline: white kukri with a glowing edge
def redline():
    pts=lambda L:smooth(L,10,False)
    S=pts([(-12.6,52),(-13,74),(-10.6,98),(-4.6,122),(3.6,146),(12.4,168),(21,188),(28.6,206)]);E=pts([(11.4,52),(9.4,74),(11.8,98),(21.8,122),(32.6,146),(37.4,168),(35.6,188),(29,206.5)]);ST=[];n=len(S)-1
    for i in range(n+1):
        u=i/n;ST.append((S[i],E[i],1.02-.6*u**2.6,1))
    o=blade('A_ceramic',ST,[(0,.5,0),(.045,.96,0),(.30,1,0),(.33,.86,0),(.56,.86,0),(.60,.9,0),(.90,.26,0),(.915,.30,0),(1,.02,0)],5.8,('A_redge',7),18)
    c=smooth([(-4.6,72),(-6,86),(-3.4,104),(3.4,121),(4.8,118),(1.8,100),(1.6,84),(0,73)],6)[::-1];cut(o,c)
    k=smooth([(-5.4,70.4),(-7.4,86),(-4.6,105),(3.2,123.6),(6.2,118.8),(3.2,100),(3,84),(1,71.4)],6)[::-1];plate('A_accent',k,-3.1,3.1,.3,[c],1)
    H=[(56,-13.5,12.6,5.4),(46,-12.4,11.6,7.2),(34,-11.4,10.2,8),(18,-11.2,12.2,8.4),(2,-12.2,10,8.3),(-14,-11.8,12,8.6),(-30,-12.4,10.4,8.4),(-44,-13,13.4,8.4),(-56,-13.4,19,8),(-64,-11,24,6.8),(-69,-3,26.6,4)]
    A=smooth([(h[0],h[1]) for h in H],4,False),smooth([(h[0],h[2]) for h in H],4,False),smooth([(h[0],h[3]) for h in H],4,False)
    loft('A_black',[sup(A[0][i][0],A[0][i][1],A[1][i][1],A[2][i][1],.8,30) for i in range(len(A[0]))],50)
    q=smooth([(-15,50,1),(-18.6,55),(-17,61),(-10,59.4),(2,58),(13,60),(22,57),(31,47),(33.6,35,1),(27.6,42.6),(20,47),(12,48.6),(0,48),(-9,48.6)],5)[::-1];plate('A_black',q,-6.8,6.8,2,(),3)
    q=smooth([(-13,53),(-14.6,56.4),(-9,56.2),(2,55),(13,56.6),(21,54),(28,46.6),(20,50.8),(12,52.4),(0,51.6)],5)[::-1];both('A_accent',q,6.5,7.3,.3,(),1)
    for z in(1,-1):
        for r in range(3):tube('A_accent',[(z*(8.15+.25*math.sin(i*1.05)),-6+r*4.4+1.5*math.sin(i*.55+r*.4),40-i*7.6) for i in range(12)],[.1]+[.55]*10+[.1],6)
        tube('A_steel',[(z*7.9,8,-52),(z*7.6,15,-58),(z*5.6,21.4,-63)],[.9,1.1,.2],8)
    pin('A_steel',9,-57,3.4,17.4,24,.6);pin('A_accent',9,-57,1.9,18,20,.4)
# ------------------------------------------------------------------ Faultline: broken black glass over a molten core
def faultline():
    rn=random.Random(8)
    def sp(y):return -14+(max(0,(y-178)/36))*0-1.2*math.sin((y-53)/160*PI)
    def ed(y):return 14.6+1.8*math.sin((y-60)/150*PI) if y<184 else 14.8-(y-184)/30*29
    br=[50,84,110,141,170,214];sh=[0,.42,-.38,.5,-.3,0]
    for b in range(5):
        N=7 if b<4 else 9;R=[]
        for i in range(N+1):
            L=[];t=i/N
            for k,(w,h) in enumerate(((0,.12),(.14,.72),(.40,1),(.70,.80),(.88,.42),(1,.03))):
                f0=lerp(-14,14.6,w);y0=br[b]+(2.1 if b else 0)+sh[b]*f0;y1=br[b+1]-(2.1 if b<4 else 0)+sh[b+1]*f0;y=lerp(y0,y1,t);a,c=sp(y),ed(y);c=max(c,a+.3);e=0
                if 0<i<N:
                    if k==5:e=-2.3*(i%2)*rn.uniform(.5,1.1)
                    if k==0:e=rn.uniform(0,1.3)
                f=lerp(a,c,w)+e;x=3.5*h*(1 if y<184 else max(.12,1-(y-184)/34))*(rn.uniform(.84,1.12) if 0<k<5 else 1);L.append([(x,f,y+(rn.uniform(-1,1) if 0<i<N else 0)),(-x*rn.uniform(.9,1.1),f,y)])
            R.append([p[0] for p in L]+[p[1] for p in L[::-1]])
        n=len(R[0]);v=[p for r in R for p in r];f=[]
        for i in range(N):
            for j in range(n):
                a,b2,c,d=i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j;f+=[(a,b2,c),(a,c,d)] if (i+j)%2 else [(a,b2,d),(b2,c,d)]
        f+=[tuple(range(n))[::-1],tuple(range(N*n,(N+1)*n))];add(mesh(v,f),'A_obsidian',flat=True)
    ST=[((sp(y)+1.6,y),(max(ed(y)-2.6,sp(y)+1.8),y),1 if y<184 else max(.1,1-(y-184)/30),0) for y in[54+i*4.9 for i in range(32)]];blade('A_magma',ST,[(0,.3,0),(.2,.8,0),(.5,1,0),(.8,.6,0),(1,.1,0)],4.7)
    # stone guard, with the ring the finger goes through behind it
    G=[(-20,46),(-10,43),(12,43.6),(23,48),(20,56),(9,55),(-8,57),(-21,55)][::-1];plate('A_stone',G,-8.6,8.6,2.4,(),1,18)
    plate('A_stone',[(-28+(10.6+rn.uniform(-.7,.7))*math.cos(2*PI*i/13),49.5+(10.6+rn.uniform(-.7,.7))*math.sin(2*PI*i/13)) for i in range(13)],-4.4,4.4,1.6,[oval(-28,49.5,6.4,6.4,22)],1,18)
    both('A_magma',[(-16,50),(-6,48),(0,51),(9,48.6),(17,50.4),(9,49.8),(0,52.4),(-6,49.4)][::-1],8.4,8.9,.1,(),1)
    loft('A_dark',[sup(-62,-9.6,9.6,7.4,.9),sup(-20,-10.4,10.8,7.8,.9),sup(20,-10.4,10.6,7.8,.9),sup(45,-10.2,10.4,7.6,.9)],50)
    pt=[];TN=21;K=16
    for i in range(TN*K+1):
        a=2*PI*i/K;u=41-i/K*4.75;g=1+.05*math.sin(i/K*1.1);pt.append((8.5*g*math.sin(a),11.2*g*math.cos(a),u+1.1*math.sin(a*1+.4)))
    tube('A_cord',pt,[2.25]*len(pt),6,80)
    for z in(1,-1):
        for i in range(5):u=32-i*19;tube('A_cord',[(z*8.8,-7,u+7),(z*10.4,-2.5,u+3),(z*11,0,u),(z*10.4,2.5,u-3),(z*8.8,7,u-7)],[1.5,1.9,2,1.9,1.5],7,80)
    gem('A_stone',(0,0,-66),13.4,11,7,8,21,flat=.72);both('A_magma',[(-6,-63),(-1,-66),(3,-63.6),(7,-67),(3,-65),(-1,-67.6)][::-1],8.4,9.6,.1,(),1)
    for i,(a,b) in enumerate(((3.2,5),(2.4,4),(2.8,4.4))):gem(f'S{i}_obsidian',(0,0,0),a,b,b*1.1,5,60+i,flat=.6)
# ------------------------------------------------------------------ Helix: two blades wound round a thread of light
def helix():
    N=64
    for s in(0,1):
        R=[]
        for i in range(N+1):
            u=i/N;a=s*PI+u*2*PI*1.55;r=6.1*(1-u)**.72*ease(u/.05+.35);y=57+u*124;wd=(7.8*(1-u**2.4)+.12)*ease(u/.08+.45);th=(2.5*(1-u**2)+.08);c=V((r*math.cos(a),r*math.sin(a),y));t=V((-math.sin(a),math.cos(a),0));d=V((math.cos(a),math.sin(a),0))
            R.append([c+t*wd,c+t*wd*.4+d*th*.8,c+d*th,c-t*wd*.4+d*th*.8,c-t*wd,c-t*wd*.35-d*th*.62,c-d*th*.8,c+t*wd*.35-d*th*.62])
        loft('A_silver' if s else 'A_jade',R,22)
    tube('A_fila',[(0,0,52+i*4.1) for i in range(29)],[1.7*(1-i/30) for i in range(29)],8)
    m=12;n=56;R=[]
    for i in range(n):
        a=2*PI*i/n;w=2.9+.5*math.cos(a*2);R.append([(w*1.15*math.sin(2*PI*k/m),(14.7+w*math.cos(2*PI*k/m))*math.cos(a),41+(14.7+w*math.cos(2*PI*k/m))*math.sin(a)) for k in range(m)])
    v=[p for r in R for p in r];add(mesh(v,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)]),'A_silver',50)
    both('A_jade',oval(0,41,16.4,16.4,44),2.4,3.7,.4,[oval(0,41,13.4,13.4,40)],1)
    # leaves that rise from the ring and hold the blades
    for k in(1,-1):
        for z in(1,-1):tube('A_silver',smooth3([(z*1.5,k*13,50),(z*5,k*12.6,57),(z*6.8,k*8,65),(z*6.4,k*2.4,74),(z*4.6,-k*2.6,85)],5),[lerp(2.7,.15,(i/20)**1.3) for i in range(21)],9)
        tube('A_silver',smooth3([(0,k*15,48),(0,k*22,53),(0,k*25.4,62),(0,k*23,74)],5),[lerp(3.1,.12,(i/15)**1.2) for i in range(16)],9)
        tube('A_silver',smooth3([(0,k*14.6,32),(0,k*20,27),(0,k*21.4,20)],5),[lerp(2.6,.12,(i/10)**1.2) for i in range(11)],8)
    R=[]
    for i in range(34):
        u=i/33;y=27-u*84;r=7.4+1.5*math.sin(u*PI)**2-1.4*math.sin(u*2*PI)+(1.6*(1-u/.1) if u<.1 else 0);R.append([((r+.62*math.cos(8*(t+u*2.6)))*.86*math.sin(t),(r+.62*math.cos(8*(t+u*2.6)))*1.12*math.cos(t),y) for t in[2*PI*k/48 for k in range(48)]])
    loft('A_dark',R,60)
    for i in range(0,49,24):
        pass
    for s in(0,1):tube('A_silver',[((8.0+1.5*math.sin(u*PI)**2-1.4*math.sin(u*2*PI))*.9*math.sin(s*PI-u*2*PI*2.6*.5),(8.0+1.5*math.sin(u*PI)**2-1.4*math.sin(u*2*PI))*1.15*math.cos(s*PI-u*2*PI*2.6*.5),27-u*84) for u in[i/60 for i in range(61)]],[.95]*61,7)
    for y,r in((26,9.8),(-57,9.2)):loft('A_silver',[sup(y+3*z,-r*k,r*k,r*k*.82,1,28) for z,k in((-1,.86),(-.6,1),(.6,1),(1,.86))],40)
    gem('A_jade',(0,0,-66),6.6,11,7,6,3,flat=.9)
    for k in range(4):a=PI/4+k*PI/2;tube('A_silver',[(7*math.sin(a),7.6*math.cos(a),-58),(7.4*math.sin(a),8*math.cos(a),-66),(3*math.sin(a),3.4*math.cos(a),-75)],[1.7,1.3,.2],8)
# ------------------------------------------------------------------ Eclipse: black kukri, a corona along the edge and an eclipsed sun set in the blade
def eclipse():
    pts=lambda L:smooth(L,8,False)
    S=pts([(-13,52),(-14,74),(-13.4,96),(-7,119),(3.6,142),(14,164),(22.4,187),(27,207)]);E=pts([(12,52),(9.6,70),(13.6,90),(27,112),(40.5,136),(46.5,160),(42,185),(28,208)]);ST=[];n=len(S)-1;T=5.6;hh=lambda u:1.02-.6*u**2.6
    for i in range(n+1):u=i/n;ST.append((S[i],E[i],hh(u),ease((u-.12)/.04)*ease((.99-u)/.03)))
    o=blade('A_umbra',ST,[(0,.5,0),(.035,.95,0),(.07,1,0),(.095,.7,0),(.17,.7,0),(.195,1,0),(.66,1,0),(.69,.93,0),(.91,.24,0),(.95,.15,0),(1,.02,0)],T,('A_corona',8),18)
    # a second thin line of light down the fuller
    for k in(1,-1):P=[(k*(T/2*hh(i/n)*.7+.08),lerp(S[i][0],E[i][0],.1325),lerp(S[i][1],E[i][1],.1325)) for i in range(9,47,2)];tube('A_corona',P,[.1]+[.4]*(len(P)-2)+[.1],4)
    # the notch by the guard, grip cuts on the back, and the hole the sun sits in
    cut(o,oval(11.4,64.5,3.0,3.0,14))
    for j in range(4):u0=59+j*4.4;cut(o,[(-18,u0),(-12.7,u0),(-12.1,u0+1.1),(-12.7,u0+2.2),(-18,u0+2.2)])
    i=35;cf=lerp(S[i][0],E[i][0],.43);cu=lerp(S[i][1],E[i][1],.43);hb=T/2*hh(i/n);cut(o,oval(cf,cu,8.2,8.2,28))
    plate('A_sun',oval(cf,cu,8.6,8.6,24),-1.3,1.3,.2,(),1);plate('A_umbra',oval(cf+1,cu+.8,6.7,6.7,24),-hb-.2,hb+.2,.8,(),2);both('A_aurum',oval(cf,cu,10,10,24),hb-.25,hb+.6,.3,[oval(cf,cu,8.1,8.1,24)],1)
    # guard with the finger ring: a crescent, thick on the outside
    G=smooth([(-20,44),(-10,42.4),(4,43.4),(16,43),(24,47),(27.5,53.5),(20,55.4),(8,54.4),(-6,56),(-18,55.6),(-22,51)],5);plate('A_umbra',G,-7.8,7.8,2.2,(),2)
    both('A_aurum',smooth([(-16,49.6),(-4,48.5),(8,49.4),(22,49.8),(8,51),(-4,50.3)],5),7.4,8.1,.2,(),1)
    plate('A_umbra',oval(-29.4,49.5,11.6,11.3,28),-4.2,4.2,1.5,[oval(-28,49.5,6.5,6.5,22)],2);both('A_aurum',oval(-28,49.5,8.4,8.4,22),3.9,4.5,.15,[oval(-28,49.5,7.4,7.4,22)],1)
    # grip
    H=[(46,-10,10.4,7.2),(36,-10.6,11,7.9),(18,-11,12.4,8.4),(0,-11.4,10.4,8.2),(-18,-11.4,12.2,8.4),(-36,-12,10.6,8.0),(-50,-12.6,13.4,8.0),(-58,-12.6,17,7.2),(-63,-9.5,19,5.2)]
    A=[smooth([(h[0],h[k]) for h in H],4,False) for k in(1,2,3)];m=len(A[0]);loft('A_black',[sup(A[0][i][0],A[0][i][1],A[1][i][1],A[2][i][1],.66,28) for i in range(m)],50)
    def hs(u):
        for i in range(m-1):
            a,b=A[0][i][0],A[0][i+1][0]
            if a>=u>=b:k=(a-u)/((a-b) or 1);return[lerp(A[j][i][1],A[j][i+1][1],k) for j in range(3)]
        return[A[j][-1][1] for j in range(3)]
    def band(key,u,h,k):
        R=[]
        for dz,e in((-h,-.2),(-h*.7,k),(h*.7,k),(h,-.2)):a,b,w=hs(u+dz);R.append(sup(u+dz,a-e,b+e,w+e,.66,28))
        loft(key,R,40)
    band('A_aurum',41.4,2.2,.7);band('A_corona',37.5,.7,.42);band('A_aurum',-45,1.8,.7);band('A_corona',-41.9,.6,.42)
    # gold wire wound both ways down the grip, crossing in diamonds
    for d in(1,-1):
        P=[]
        for i in range(77):
            u=34-i/76*72;t=d*i/76*2*PI*3;a,b,w=hs(u);w+=.12;P.append((w*math.copysign(abs(math.sin(t))**.66,math.sin(t)),(a+b)/2+((b-a)/2+.12)*math.copysign(abs(math.cos(t))**.66,math.cos(t)),u))
        tube('A_aurum',P,[.45]*77,3)
    plate('A_aurum',smooth([(-11,-60),(4,-58.5),(19,-59.5),(23,-66),(15,-73),(0,-74.5),(-10,-69)],3),-5.6,5.6,1.6,(),1);pin('A_sun',6,-66.5,2.7,11.6,20,.2);pin('A_umbra',6.5,-66.2,2.1,12.2,18,.4)
# ------------------------------------------------------------------ Nebula: a hooked claw of dark glass held in a silver spine, stars inside
def nebula():
    N=54;T=3.8;ST=[];RL=[];hh=lambda u:1-.55*u**2.4
    def at(u,k):an=u*1.2;c,s=math.cos(an),math.sin(an);return(92-c*106+c*k,-57-s*106+s*k)
    wd=lambda u:(24.5+4.5*math.sin(min(1,u*2.3)*PI))*(1-u**2.5)+.25
    for i in range(N+1):
        u=i/N;w=wd(u);ST.append((at(u,min(2.4,w*.3)),at(u,w),hh(u),ease((u-.05)/.04)*ease((.975-u)/.04)));RL.append((at(u,-1.1*(1-u**4)),at(u,4.4*(1-u**3)+.35),1-.62*u**2,0))
    o=blade('A_nebula',ST,[(0,.92,0),(.5,1,0),(.62,.97,0),(.925,.2,0),(.965,.13,0),(1,.02,0)],T,('A_starline',3),20)
    blade('A_silver',RL,[(0,.25,0),(.16,.82,0),(.42,1,0),(.8,1,0),(1,.8,0)],5.6,None,24)
    for u0,l in((.2,7),(.36,6),(.52,5)):plate('A_silver',[at(u0-.04,.4),at(u0+.03,.4),at(u0+.095,-l)],-1.5,1.5,.5,(),1)
    # three holes along the back, smaller each time, with a ringed planet in the first
    for j,(u0,r) in enumerate(((.17,4.3),(.3,3.2),(.41,2.3))):
        c=at(u0,wd(u0)*.47);hb=T/2*hh(u0);cut(o,oval(c[0],c[1],r,r,18));both('A_silver',oval(c[0],c[1],r+1.15,r+1.15,18),hb-.2,hb+.5,.25,[oval(c[0],c[1],r-.05,r-.05,18)],1)
        if j<2:
            me=bpy.data.meshes.new('e');bm=bmesh.new();bmesh.ops.create_uvsphere(bm,u_segments=10,v_segments=6,radius=2.3 if j==0 else 1.25);bm.to_mesh(me);bm.free()
            for v in me.vertices:v.co=(v.co.x*.75,v.co.y+c[0],v.co.z+c[1])
            add(me,'A_star',80)
        if j==0:plate('A_starline',oval(c[0],c[1],3.9,1.25,20,.6),-.22,.22,.08,[oval(c[0],c[1],3.1,.75,18,.6)],1)
    # finger ring: six flat faces, a dark band down the ridge, three star points
    m=6;n=40;R=[]
    for i in range(n):a=2*PI*i/n;R.append([(3.1*math.sin(2*PI*k/m+PI/6),(14.7+3.1*math.cos(2*PI*k/m+PI/6))*math.cos(a),47+(14.7+3.1*math.cos(2*PI*k/m+PI/6))*math.sin(a)) for k in range(m)])
    v=[p for r in R for p in r];add(mesh(v,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)]),'A_silver',40)
    both('A_night',oval(0,47,15.9,15.9,40),2.3,3.35,.3,[oval(0,47,13.5,13.5,40)],1)
    def kite(a,r0,r1,w):c,s=math.cos(a),math.sin(a);plate('A_silver',[(c*(r0+2.6)-s*w,47+s*(r0+2.6)+c*w),(c*r0,47+s*r0),(c*(r0+2.6)+s*w,47+s*(r0+2.6)-c*w),(c*r1,47+s*r1)],-1.7,1.7,.8,(),1)
    kite(PI/2,15.4,31.5,3.3);kite(PI/4,15.4,25,2.5);kite(PI*3/4,15.4,25,2.5);pin('A_star',0,65.6,1.5,4.6,12,.3)
    # handle: silver core, dark scales with a constellation let into them
    H=[(-8,33,1),(-10.5,16),(-7.5,-6),(-9,-28),(-15,-48),(-14,-62,1),(2,-60),(14,-58,1),(13,-46),(10,-34),(11.5,-20),(8.5,-6),(11,10),(8.5,24),(8,33,1)]
    plate('A_silver',smooth(H,4),-2.4,2.4,.5,(),1);both('A_night',smooth([(a*.84,b*.84-2,*r) for a,b,*r in H],4),2.3,7.2,1.9,(),2)
    both('A_silver',[(-13.5,-50),(-2,-47),(12.5,-49),(13.5,-61),(-13,-62)],2.3,5.7,.8,(),1);both('A_night',[(-9.5,-53.4),(-2,-51.4),(9,-52.6),(9.4,-57.6),(-9.4,-58.6)],5.4,6.0,.25,(),1)
    C=[(-3.2,20),(2.6,9),(-1.6,-5),(3,-17),(-4.6,-29),(-1,-41),(5.2,-37)]
    for(f,u),r in zip(C,(1.15,.8,1.35,.8,1.05,.75,.9)):pin('A_star',f,u,r,14.9,10,.2)
    for z in(1,-1):tube('A_starline',[(z*7.22,f,u) for f,u in C],[.2]*len(C),4)
# ------------------------------------------------------------------ Volt: a stiletto split down the middle, lightning in the gap. The blade is group F: it folds
def volt():
    N=52;T=3.4;y=lambda u:42+u*127
    def W(u):return lerp(6.3,.22,max(0,(u-.42)/.58)**1.55)
    def gap(u):return min(1.45,W(u)*.42)*ease((u-.11)/.06)*ease((.9-u)/.07)+.02
    for s in(1,-1):
        ST=[((s*W(i/N),y(i/N)),(s*gap(i/N),y(i/N)),1-.55*(i/N)**3,ease((i/N-.14)/.04)*ease((.8-i/N)/.06)) for i in range(N+1)]
        blade('F_brush',ST,[(0,.05,0),(.07,.34,0),(.5,1,0),(.56,1,.55),(.7,1,.55),(.76,1,0),(.96,.92,0),(1,.8,0)],T,('F_volt',3),22)
    plate('F_brush',[(-6.7,41),(6.7,41),(7,55),(4,58.6),(-4,58.6),(-7,55)],-1.78,1.78,.3,(),1)
    us=[.118+i*.774/28 for i in range(29)];plate('F_arc',[(gap(u)*.97,y(u)) for u in us]+[(-gap(u)*.97,y(u)) for u in us[::-1]],-.04,.04,.01,(),1)
    pin('F_volt',0,y(.128),1.15,3.9,12,.25);pin('F_volt',0,y(.872),.72,2.6,10,.2)
    # handle: two brushed liners, bolsters, a dark scale with a lightning bolt cut through to the light under it
    P=[(56,8),(30,8.5),(-6,7.5),(-40,8.5),(-64,10.5)]
    def hw(v):
        for i in range(4):
            if v>=P[i+1][0]:return lerp(P[i+1][1],P[i][1],(v-P[i+1][0])/(P[i][0]-P[i+1][0]))
        return 10.5
    def out(a,b,ins=0,n=8):L=[lerp(a,b,i/n) for i in range(n+1)];return[(hw(v)-ins,v) for v in L]+[(-(hw(v)-ins),v) for v in L[::-1]]
    chev=lambda u,d:[(-4.4,u),(0,u+1.7*d),(4.4,u),(4.4,u+1.3),(0,u+1.3+1.7*d),(-4.4,u+1.3)]
    both('A_brush',out(56,-64),1.9,2.9,.25,(),1);both('A_brush',out(55.4,34.5),2.9,6.9,1.1,[chev(36.6,1),chev(39.6,1)],2);both('A_brush',out(-42.5,-64),2.9,7.1,1.2,[chev(-49.6,-1),chev(-52.6,-1)],2)
    bolt=[(.5,28),(4.2,28),(1.0,6),(3.9,6),(-2.2,-36),(-.6,-4),(-3.6,-4)];both('A_dark',out(33.4,-41.4,.3),2.9,6.5,1.4,[bolt],2)
    both('A_volt',[(-4.4,-37),(5,-37),(5,29),(-4.4,29)],2.95,4.3,.1,(),1);both('A_volt',[(-5,35.8),(5,35.8),(5,43.4),(-5,43.4)],2.95,3.7,.1,(),1);both('A_volt',[(-5,-55),(5,-55),(5,-47.4),(-5,-47.4)],2.95,3.7,.1,(),1)
    plate('A_dark',[(-7.4,-63),(-5.2,-63),(-5.2,38),(-7.4,38)],-1.9,1.9,.1,(),1);plate('A_volt',[(-8.2,-48),(-7.3,-48),(-7.3,28),(-8.2,28)],-.7,.7,.1,(),1)
    for k in(1,-1):
        g=[(4.5,53.6),(14,53.5),(19,57),(15,60.5),(4.5,59.4)];plate('A_brush',[(k*a,b) for a,b in g],2.0,4.7,.9,(),1);plate('A_brush',[(k*a,b) for a,b in g],-4.7,-2.0,.9,(),1);pin('A_volt',k*16.4,57,1.25,9.8,12,.3)
    pin('A_brush',0,47,3.3,15.2,24,.6);pin('A_volt',0,47,1.6,15.8,16,.3);pin('A_dark',0,-58.6,1.7,14.7,6,.3)
# ------------------------------------------------------------------ Koi: flip knife in porcelain and gold, red scales laid over the handle like shingles. The blade is group F: it folds
def koi():
    rn=random.Random(4);N=60;ST=[];RL=[]
    def prof(u):
        c=math.sqrt(max(0,1-(1-u/.1)**2)) if u<.1 else 1;ed=max((8*c if u<.1 else 8+min(1,(u-.1)/.05)*5.5)-29*u**2.9,-19);return min((-8*c if u<.1 else -8)-11*u**2.4+math.sin(u*PI)*2,ed-.3),ed
    for i in range(N+1):
        u=i/N;v=43+u*112;sp,ed=prof(u);ST.append(((min(sp+2.2,ed-.2),v),(ed,v),1-.6*u**3,ease((u-.17)/.05)*ease((.84-u)/.1)));RL.append(((sp-.5*(1-u**3),v),(min(sp+3.2*(1-u**2.5)+.3,ed),v),1-.6*u**2.5,0))
    blade('F_koiblade',ST,[(0,.95,0),(.08,1,0),(.11,1,.42),(.21,1,.42),(.24,1,0),(.52,1,0),(.56,.96,0),(.93,.17,0),(.965,.11,0),(1,.02,0)],3.0,('F_corona',7),20)
    blade('F_aurum',RL,[(0,.3,0),(.2,.85,0),(.5,1,0),(.85,1,0),(1,.86,0)],3.7,None,24);pin('F_aurum',-3,71,2.3,8.6,16,.5);pin('F_koired',-3,71,1.2,9.2,12,.3)
    H=[(-10,58),(1,62),(11,57),(12.5,42),(9.5,24),(11.5,6),(10,-12),(13.5,-34),(11,-50),(1,-58),(-10,-53),(-11.5,-30),(-9.5,-6),(-12.5,18),(-12.5,42)]
    both('A_aurum',smooth(H,4),1.9,3.3,.4,(),1);Q=smooth([(a*.8,b*.86-7) for a,b in H],4);both('A_porcelain',Q,3.3,6.7,1.5,(),2)
    plate('A_aurum',smooth([(-11.6,40),(-6.5,38),(-5.5,-20),(-6,-48),(-10.8,-49.5),(-11.8,-28),(-9.8,-4),(-12.8,18)],4),-1.9,1.9,.15,(),1)
    both('A_aurum',[(-10.1,25.2),(0,21.2),(10.1,25.2),(10.2,27.2),(0,23.2),(-10.2,27.2)],3.3,7.0,1.0,(),1);both('A_koired',[(-10.1,27.5),(0,23.5),(10.1,27.5),(10.2,29.1),(0,25.1),(-10.2,29.1)],3.3,6.9,.8,(),1)
    pin('A_koired',.3,36,4.7,13.9,22,.35);pin('A_aurum',.3,36,5.5,13.5,22,.25)
    pin('A_aurum',0,50,5,13.6,28,.7);pin('A_koired',0,50,2.4,14.4,18,.5)
    # scales: every one a little wedge, low at the top where it goes under the one above
    def pip(p,L):
        c=False
        for i in range(len(L)):
            a,b=L[i],L[i-1]
            if(a[1]>p[1])!=(b[1]>p[1]) and p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0]:c=not c
        return c
    def shingle(key,f,u,r,z,x0=6.5,x1=7.3):
        n=6;P=[(f+r*math.cos(PI+PI*i/n),u+r*math.sin(PI+PI*i/n)) for i in range(n+1)]+[(f+r,u+r*.95),(f-r,u+r*.95)];k=len(P);top=u+r*.95
        v=[(z*lerp(x0,x1,(top-p[1])/(r*1.95)),p[0],p[1]) for p in P]+[(z*(x0-.6),p[0],p[1]) for p in P];add(mesh(v,[tuple(range(k)),tuple(range(k,2*k))[::-1]]+[(i,(i+1)%k,k+(i+1)%k,k+i) for i in range(k)]),key,30)
    Qi=[(a*.8,-6+(b+6)*.92) for a,b in Q];r=2.9;row=0;u=16.6
    while u>-54:
        f=-14.5+(row%2)*r
        while f<14:
            if all(pip(p,Qi) for p in((f-r*.95,u+r*.5),(f+r*.95,u+r*.5),(f,u-r),(f,u+r*.9))):
                w=math.sin(f*.33+u*.13+1.3)+math.sin(u*.23-f*.21+.4)+.5*math.sin(u*.09+2);key='A_koired' if w>.05 else 'A_aurum' if rn.random()<.08 else 'A_porcelain'
                for z in(1,-1):shingle(key,f,u,r,z)
            f+=2*r
        u-=r*1.12;row+=1
    # a tail fin for the butt
    plate('A_aurum',smooth([(-4.5,-50),(4.5,-50),(6,-59),(13.5,-72),(5.5,-67.5),(1,-63.5),(-3.5,-68.5),(-12.5,-73.5),(-7,-60)],5),-1.9,1.9,.6,(),2)
# ------------------------------------------------------------------ Twinclaw: butterfly knife with a karambit's claw and a finger ring at the end of the handle that stays in the hand
def twinclaw():
    PV=(-6.2,60);PB=(6.2,60);c=lambda y:9*(max(0,60-y)/120)**2# both handles bend the way the claw does
    for g,p,s,end in(('A',PV,-1,-55),('B',PB,1,-55.6)):
        def ln(L):return[(p[0]+s*a+c(y),y,*r) for y,a,*r in L]
        def band(i0,o0,y0,y1,n=16):
            """a strip along the handle: i0 inner side, o0 outer side, as distances from its middle line"""
            Y=[lerp(y0,y1,i/n) for i in range(n+1)];r=[(p[0]+s*i0+c(y),y) for y in Y]+[(p[0]+s*(o0(y) if callable(o0) else o0)+c(y),y) for y in Y[::-1]];return r if s<0 else r[::-1]
        wave=lambda y:5.6+1.0*math.sin((58-y)/29*2*PI/1.0) if s>0 else 5.7+.5*math.sin((58-y)/58*2*PI)
        o=band(-5.5,wave,66.5,end)
        if s>0:H=[oval(p[0]+c(y)+.1,y,2.6,5.1,15,.07) for y in(36.3,20.2,4.1,-12.1,-28.3)]+[oval(p[0]+c(y)+d*1.45,y+.13*d,.8,1.1,8) for y in(28.2,12.1,-4.2,-20.3) for d in(1,-1)]
        else:H=[oval(p[0]+c(y),y,1.5,9,14,.02+.0012*(20-y)) for y in(30,2,-26)]
        both(g+'_shellt',o,2.5,5.7,1.0,H,1);both(g+'_venom',band(-4.6,lambda y:wave(y)-.9,64,end+2),2.2,2.55,.05,(),1);both(g+'_dark',band(-5.2,lambda y:wave(y)-.4,65.5,end+1),1.75,2.3,.15,H if s<0 else (),1)
        # raised scales on the plain handle, as on a grip
        if s<0:
            for i in range(9):
                y=44-i*10.4;both(g+'_dark',[(p[0]+c(y)+a,y+b) for a,b in((-4.1,-1.0),(-2.2,-2.2),(-2.2,-.9),(-4.1,.3))],5.4,6.2,.2,(),1);both(g+'_dark',[(p[0]+c(y)+a,y+b) for a,b in((2.2,-2.2),(4.1,-1.0),(4.1,.3),(2.2,-.9))],5.4,6.2,.25,(),1)
        pin(g+'_steel',p[0],p[1],3.7,12.4,22,.7);pin(g+'_acid',p[0],p[1],1.7,13.0,16,.3)
        for y in(end+4.2,end+11.5):pin(g+'_steel',p[0]+c(y)+(0 if s<0 else 1),y,1.6,11.9,10,.3)
        plate(g+'_dark',band(-4.4,4.4,end+13,end+1,4),-2.4,2.4,.3)
    # the ring: faceted, with a lit groove round the outside
    rc=(4.6,-70.4);n=20;R=[]
    for i in range(n):
        a=2*PI*i/n;R.append([(x,rc[0]+r*math.cos(a),rc[1]+r*math.sin(a)) for x,r in((-1.6,11.2),(1.6,11.2),(3.2,12.4),(3.2,14.6),(1.5,16.1),(.8,15.5),(-.8,15.5),(-1.5,16.1),(-3.2,14.6),(-3.2,12.4))])
    m=10;v=[p for r in R for p in r];add(mesh(v,[(i*m+j,i*m+(j+1)%m,((i+1)%n)*m+(j+1)%m,((i+1)%n)*m+j) for i in range(n) for j in range(m)]),'A_dark',20)
    G=[(x,rc[0]+15.75*math.cos(2*PI*i/40),rc[1]+15.75*math.sin(2*PI*i/40)) for i in range(40) for x in(-.75,.75)];add(mesh(G,[(2*i,2*i+1,(2*i+3)%80,(2*i+2)%80) for i in range(40)]),'A_acid',40)
    plate('A_dark',[(-3.6,-50),(7.4,-50),(9.6,-57.4),(4.6,-58.8),(-.6,-57.4)][::-1],-2.4,2.4,.6)
    # the claw. A bent middle line, the width measured square to it: spine on the outside of the bend, edge on the inside
    N=60;R0=134.8;ST=[];t0=-.12;t1=.80
    def fr(u):t=lerp(t0,t1,u);return(R0*(math.cos(t0)-math.cos(t)),57+R0*(math.sin(t)-math.sin(t0))),(math.cos(t),-math.sin(t))
    def at(u,w):(f,y),(a,b)=fr(u);return(f+a*w,y+b*w)
    def wd(u):
        k=(1-u**2.6)**.8 if u<1 else 0;sp=-13.6*k-1.6*math.sin(min(1,u/.7)*PI);ed=12.6*k-2.2*math.sin(min(1,u/.5)*PI)
        return sp,max(ed,sp+.25)
    for i in range(N+1):
        u=i/N;a,b=wd(u);ST.append((at(u,a),at(u,b),1-.62*u**3,ease((u-.17)/.05)*ease((.93-u)/.10)))
    o=blade('bl_clawblade',ST,[(0,.45,0),(.04,.96,0),(.12,1,0),(.30,1,0),(.52,1,0),(.55,.97,.28),(.60,.92,.28),(.63,.88,0),(.985,.09,0),(1,.02,0)],3.8,('bl_acid',5))
    HO=[(.20,-4.6,4.3),(.315,-5.2,3.5),(.415,-5.6,2.8)]
    for i in range(5):# teeth on the spine, smaller towards the point
        u=.115+i*.056;d=2.5-.3*i;w=wd(u)[0];cut(o,[at(u,w-2),at(u,w+d),at(u+.046,w-.2),at(u+.046,w-2)])
    for u,w,r in HO:cut(o,oval(*at(u,w),r,r,20))
    for u,w,r in HO:q=at(u,w);both('bl_acid',oval(*q,r+.75,r+.75,20),1.75,2.02,.08,[oval(*q,r-.05,r-.05,20)],1)
    # collar where claw meets handles, with a tooth on each side
    k=[(-13.8,56),(-17.2,64),(-12.8,66.5),(-13.4,73),(-7,70),(0,73.5),(6.5,70),(12.6,74),(12.4,66),(16.6,62.5),(13.4,55),(6.6,53),(0,56),(-6.6,53)][::-1];both('bl_dark',k,1.6,2.3,.25,[oval(*PV,3.2,3.2),oval(*PB,3.2,3.2)],1)
LOOK.update({'plate':((.28,.30,.34),.8,.38),'dark':((.03,.034,.04),.6,.4),'steel':((.5,.53,.57),1,.26),'hot':((1,.32,.02),0,.4,9),'screen':((.02,.01,0),0,.1,1),'rubber':((.015,.015,.017),0,.7),'ceramic':((.86,.87,.9),.1,.2),'redge':((1,.03,.08),0,.3,8),'black':((.02,.02,.024),.4,.3),'accent':((.8,.02,.06),.6,.25),'obsidian':((.012,.012,.016),.2,.06),'magma':((1,.28,.02),0,.4,9),'cord':((.10,.045,.03),0,.75),'stone':((.12,.11,.11),0,.8),'jade':((.02,.55,.32),.5,.16),'silver':((.75,.78,.8),1,.2),'fila':((.2,1,.6),0,.4,10),
 'umbra':((.012,.012,.02),.9,.16),'corona':((1,.55,.12),0,.3,9),'sun':((1,.7,.25),0,.3,11),'aurum':((.9,.6,.2),1,.24),'nebula':((.05,.04,.3),.3,.06,.5),'star':((.8,.85,1),0,.3,10),'starline':((.5,.6,1),0,.3,5),
 'brush':((.72,.74,.76),1,.3),'volt':((.2,.9,1),0,.3,8),'arc':((1,.9,.2),0,.3,9,.35),'porcelain':((.9,.88,.86),0,.12),'koired':((.85,.1,.02),.1,.18),'koiblade':((.93,.91,.89),.35,.1),
 'acid':((.3,1,.06),0,.3,7),'venom':((.05,.25,.02),0,.15,1.2),'clawblade':((.09,.13,.10),1,.2),'shellt':((.03,.036,.034),.35,.42)})
D={'mon':monarch,'sha':shard,'wyr':wyrm,'ovr':overclock,'red':redline,'fau':faultline,'hel':helix,'ecl':eclipse,'neb':nebula,'vol':volt,'koi':koi,'twi':twinclaw}
for n in[a for a in AR[1:] if a[0]!='-'] or D:clear();D[n]();finish(n)
