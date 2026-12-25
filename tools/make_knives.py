"""Models the three light-effect knives. blender -b -P make_knives.py -- OUT_DIR [names] [--shot]
Every point is (forward, up) in millimetres with a sideways thickness, the same frame js/knife.js uses. Mesh names are group_material:
A = the part that stays in the hand, bl = blade group of the butterfly, B = its loose handle, S = floating pieces."""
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
    sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.05,.055,.07,1)
    for loc,e,sz,c in(((.35,.1,.3),5,.25,(1,.95,.9)),((.25,-.35,-.05),3,.12,(.6,.75,1)),((-.2,.3,.25),4,.2,(1,.7,.8)),((.3,0,-.4),2,.3,(1,1,1))):
        l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=sz;l.color=c;o=bpy.data.objects.new('l',l);o.location=loc;o.rotation_euler=(V((0,0,.03))-V(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
    c=bpy.data.objects.new('c',bpy.data.cameras.new('c'));bpy.context.collection.objects.link(c);sc.camera=c;c.data.type='ORTHO'
    for o in objs:o.hide_render=o.name[0]=='S'
    zs=[(o.matrix_world@v.co).z for o in objs if o.name[0]!='S' for v in o.data.vertices];z=(max(zs)+min(zs))/2;c.data.ortho_scale=(max(zs)-min(zs))*1.06;sc.render.resolution_x=520;sc.render.resolution_y=1000
    for i,d in enumerate(((1,0,0),(.75,-.55,.25))):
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
LOOK.update({'plate':((.28,.30,.34),.8,.38),'dark':((.03,.034,.04),.6,.4),'steel':((.5,.53,.57),1,.26),'hot':((1,.32,.02),0,.4,9),'screen':((.02,.01,0),0,.1,1),'rubber':((.015,.015,.017),0,.7),'ceramic':((.86,.87,.9),.1,.2),'redge':((1,.03,.08),0,.3,8),'black':((.02,.02,.024),.4,.3),'accent':((.8,.02,.06),.6,.25),'obsidian':((.012,.012,.016),.2,.06),'magma':((1,.28,.02),0,.4,9),'cord':((.10,.045,.03),0,.75),'stone':((.12,.11,.11),0,.8),'jade':((.02,.55,.32),.5,.16),'silver':((.75,.78,.8),1,.2),'fila':((.2,1,.6),0,.4,10)})
D={'mon':monarch,'sha':shard,'wyr':wyrm,'ovr':overclock,'red':redline,'fau':faultline,'hel':helix}
for n in[a for a in AR[1:] if a[0]!='-'] or D:clear();D[n]();finish(n)
