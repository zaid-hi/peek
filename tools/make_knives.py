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
            q=(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j);s=j if j<m-1 else 2*m-2-j;(G if s==glow[1] and ST[i][3]>.5 and ST[i+1][3]>.5 else f).append(q)
    f+=[tuple(range(n))[::-1],tuple(range((len(R)-1)*n,len(R)*n))];add(mesh(v,f),key,ang);add(mesh(v,G),glow[0],ang)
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
        o=smooth(q([(-5.6,4,1),(-2,7.5),(3.5,6.5),(6.8,1),(6.2,-14),(7.9,-32),(6.4,-52),(8.2,-74),(6.2,-93),(8.6,-107),(13,-121,1),(5.8,-117.5),(1.5,-126,1),(-3,-117),(-5.6,-108,1)]),4)
        if s<0:o=o[::-1]
        H=[];cells=[(-16,3.0,8.2,.05),(-35.5,3.7,8.6,-.05),(-55,3.0,8.4,.05),(-75.5,3.8,9.2,-.04),(-96,3.0,8.4,.06)]
        for u,w,l,r in cells:H.append(drop(p[0]+s*.6,p[1]+u,w,l,-s*r))
        both(g+'_pearl',o,2.5,5.5,.75,H,2)
        # rose gold liner that shows as a rim round every cell and along the outside
        lin=smooth(q([(-5.2,3),(3.4,5.4),(7.6,0),(7.1,-14),(8.8,-32),(7.3,-52),(9.1,-74),(7.1,-93),(9.4,-106),(13.6,-121.6,1),(5.8,-118.6),(1.5,-126.8,1),(-3.6,-117.5),(-5.2,-108)]),4);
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
    ST=[];L=118;y0=57;N=54
    for i in range(N+1):
        u=i/N;y=y0+u*L;sp=-13.4+2.0*math.sin(min(1,u/.5)*PI)+max(0,(u-.52)/.48)**1.75*21.5
        ed=13.6-2.7*math.sin(min(1,u/.42)*PI)+1.6*math.sin(max(0,min(1,(u-.36)/.5))*PI)-max(0,(u-.72)/.28)**2.1*6.0
        if i==N:sp=ed-.25
        ST.append(((sp,y+(u>.5)*0),(ed,y+max(0,(u-.6)/.4)**2*2.0),1-.6*u**3,ease((u-.13)/.06)*ease((.80-u)/.12)))
    o=blade('bl_monblade',ST,[(0,.5,0),(.035,.96,0),(.13,1,0),(.155,1,.36),(.225,1,.36),(.25,1,0),(.50,1,0),(.525,.94,0),(.985,.09,0),(1,.02,0)],3.6)
    W=[(-1.2,83,3.1,10,-.16),(3.6,88.5,2.0,7.5,-.62),(.6,104,2.4,8.6,-.20),(2.2,121,1.9,7.4,-.24)]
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
        w=[(s*10,60),(s*20.5,57),(s*25,47),(s*30.5,56),(s*31,72),(s*26.5,93),(s*24,75),(s*18,67.5),(s*9,66)];w=w if s>0 else w[::-1]
        plate('A_night',w,-3.4,3.4,1.2,(),1);i=[(s*20,62.5),(s*26.2,55),(s*28.4,70),(s*26.6,82),(s*24.8,70)];both('A_ice',i if s>0 else i[::-1],3.2,3.9,.3,(),1)
        gem('A_crystal',(0,s*15.5,68),3.2,8,17,5,7+s,ax=(0,s*.22,1),flat=.6)
    gem('A_crystal',(0,0,-66),5.2,9,10,6,5,flat=.8)
    # blade: one long faceted crystal, seven rings of uneven facets
    rn=random.Random(11);R=[];lv=[(57,6.5,3.6,0),(66,12.6,5.2,0),(82,14.8,5.6,.5),(104,13.0,5.0,-.5),(126,11.6,4.2,.7),(146,8.4,3.2,-.2),(162,4.6,1.9,.4),(176,.25,.12,.9)]
    for k,(u,w,h,o) in enumerate(lv):
        e=rn.uniform(-1.4,1.4) if 0<k<7 else 0;c=rn.uniform(-2.6,2.6) if 0<k<7 else 0;sk=(1,-1)[k%2]*2.4 if 0<k<7 else 0
        R.append([(0,o+w,u+sk),(h*.62,o+w*.52+e,u-sk*.4),(h,o+c,u+sk*.8),(h*.6,o-w*.56+e,u-sk*.5),(0,o-w,u-sk),(-h*.6,o-w*.5-e,u+sk*.4),(-h,o-c,u-sk*.7),(-h*.62,o+w*.5-e,u+sk*.3)])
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
    def hs(i):return P[0][i][0],P[0][i][1],P[1][i][1],P[2][i][1]
    for i in range(len(P[0])):
        u,a,b,w=hs(i);RR.append([(w*math.copysign(abs(math.sin(t))**.8,math.sin(t)),(a+b)/2+(b-a)/2*math.copysign(abs(math.cos(t))**.85,math.cos(t)),u) for t in[2*PI*k/28 for k in range(28)]])
    loft('A_leather',RR,60)
    # overlapping scales on both flanks, bigger towards the head
    for s in(1,-1):
        for r in range(15):
            u=28-r*5.05;i=min(len(P[0])-1,max(0,round((33-u)/79*(len(P[0])-1))));_,a,b,w=hs(i);c=(a+b)/2;h=(b-a)/2;z=.8+r*.022
            for k in range(-2,3):
                t=(k+(r%2)*.5-.25)*.40
                if abs(t)>.86:continue
                f=c+h*math.sin(t*1.15);x=w*max(.1,math.cos(t*1.15))**.8;ny=math.sin(t)*.8;W=3.4*z;Lh=4.6*z
                q=[(0,Lh*.72),(W*.62,Lh*.42),(W*.66,-Lh*.1),(0,-Lh*.95),(-W*.66,-Lh*.1),(-W*.62,Lh*.42)];vv=[]
                for (df,du),e in zip(q,(.0,.25,.7,1.15,.7,.25)):vv.append((s*(x+e-abs(df)*.10-ny*df*.35*(1 if s else 1)),f+df,u+du))
                m0=(s*(x+1.35),f,u-Lh*.12);base=[(s*(x-1.4),p[1],p[2]) for p in vv];vs=vv+[m0]+base;fs=[(i,(i+1)%6,6) for i in range(6)]+[(i,7+i,7+(i+1)%6,(i+1)%6) for i in range(6)]
                add(mesh(vs,fs),'A_scale',26)
    # spine ridge down the back of the handle
    for i in range(7):
        u=24-i*10.4;j=min(len(P[0])-1,round((33-u)/79*(len(P[0])-1)));a=hs(j)[1];h=2.4+i*.28;tube('A_horn',[(0,a+1.6,u+2.4),(0,a-h*.75,u+1.6),(0,a-h*1.35,u+4.2)],[2.2,1.35,.12],7,squash=.75)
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
    # fire in the throat
    loft('A_ember',[ring(-56,-7.6,14.5,6.6),ring(-62,-7.4,15.2,5.2),ring(-67,-7,15.4,2.9),ring(-69,-6,14.6,1.2)],60)
    # blade: a claw with a glowing channel and flame-shaped back near the mouth
    ST=[];N=60
    for i in range(N+1):
        u=i/N;an=u*1.52;Rr=72;cx=Rr-9.5;cy=-56;c,s=math.cos(an),math.sin(an);wd=(24.5+3.2*math.sin(min(1,u*2.2)*PI))*(1-u**1.95)+.2;o=(cx-c*Rr,cy-s*Rr);k=0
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
    sc=bpy.context.scene;sc.cycles.samples=40;sc.cycles.use_denoising=True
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
D={'mon':monarch,'sha':shard,'wyr':wyrm}
for n in[a for a in AR[1:] if a[0]!='-'] or D:clear();D[n]();finish(n)
