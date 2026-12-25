# Builds the first-person glove and sleeve (left hand; the game mirrors it for the right one) and writes data/hand.js.
# Run: blender -b -P tools/make_hands.py -- .
# Shapes are blended solids sampled on a grid, turned into a mesh, thinned out, then given exact normals, creases and bone weights.
# Frame, in mm: z along the fingers, y from first finger to little finger, x out of the palm. Wrist at 0.
import bpy,sys,base64,zlib,json,numpy as np
from pathlib import Path
R=Path(sys.argv[sys.argv.index('--')+1]);A=lambda *v:np.array(v,float)
SP=[-.15,-.035,.075,.2]                                   # how far each finger is spread while the mesh is made
MCP=[A(-1,-31,90),A(-4,-10.5,95),A(-3.5,10.5,90),A(0,30,80)];LEN=[(41,25,21),(45,28,22),(42,26,22),(32,20,20)]
RAD=[(11.6,10.4,9.4,8.4),(11.8,10.6,9.6,8.6),(11.4,10.2,9.2,8.3),(10.4,9.2,8.3,7.6)]
J=[]
for f in range(4):
    d=A(0,np.sin(SP[f]),np.cos(SP[f]));p=[MCP[f]]
    for l in LEN[f]:p.append(p[-1]+d*l)
    J.append(p)
TH=[A(7,-19,20),A(19,-40,51),A(27,-52.5,78),A(32,-59,99)];TR=(15,11.8,10.4,8.4)
FD=A(24.4,41.8,-262.4);FL=np.linalg.norm(FD);FD=FD/FL;FX=np.cross(A(0,1,0),FD);FX/=np.linalg.norm(FX);FY=np.cross(FD,FX)
def cap(P,a,b,ra,rb):
    ab=b-a;t=np.clip((P-a)@ab/(ab@ab),0,1);return np.linalg.norm(P-a-t[:,None]*ab,axis=1)-(ra+(rb-ra)*t)
def ell(P,c,r,ax=None):
    q=(P-c)@ax.T if ax is not None else P-c;r=np.array(r,float);k0=np.linalg.norm(q/r,axis=1);k1=np.linalg.norm(q/(r*r),axis=1);return k0*(k0-1)/np.maximum(k1,1e-9)
def su(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def fore(P):
    q=P-A(0,0,-6);t=q@FD;return t,q@FX,q@FY
def noise(u,v,s):
    r=np.random.RandomState(s);o=0
    for i in range(5):
        a,b=r.uniform(-1,1,2);n=1+i*.7;o=o+np.sin(u*np.round(n+a)+v*(.035+.02*i)*(1 if b>0 else -1)*(1.4+a)+r.uniform(0,6.3))/(1+i*.5)
    return o/2.3
def parts(P):
    # fingers
    fs=[]
    for f in range(4):
        d=np.full(len(P),1e3)
        for j in range(3):d=np.minimum(d,cap(P,J[f][j],J[f][j+1]-(J[f][3]-J[f][2])/LEN[f][2]*(RAD[f][3] if j==2 else 0),RAD[f][j],RAD[f][j+1]))
        # cloth bunches on the inside of each joint and stretches over the back
        dr=(J[f][3]-J[f][0]);dr/=np.linalg.norm(dr);z=(P-J[f][0])@dr
        for j in(1,2):
            zz=z-sum(LEN[f][:j]);d=d+.55*np.exp(-(zz/7)**2)*np.cos(zz*1.5)*np.clip(.35+(P[:,0]-J[f][0][0])/12,0,1)
        # flat pad on the back of the first and second bones
        for j,w in((0,(4.2,7.6,13)),(1,(3.4,6.6,8.5))):
            c=(J[f][j]*.42+J[f][j+1]*.58)+A(-RAD[f][j]*.82,0,0);sn,cs=np.sin(SP[f]),np.cos(SP[f]);pad=ell(P,c,w,np.array([[1,0,0],[0,cs,-sn],[0,sn,cs]]));d=su(d,pad,1.6)
        fs.append(d)
    fing=fs[0]
    for d in fs[1:]:fing=su(fing,d,1.4)
    # palm
    pm=None
    for f in range(4):
        b=A(-1,(-13,-5,5,13)[f],6);d=cap(P,b,MCP[f],15.5,RAD[f][0]+.9);pm=d if pm is None else su(pm,d,9)
    pm=su(pm,cap(P,A(9,-15,20),A(13,-27,55),14.5,11.5),12);pm=su(pm,cap(P,A(6,14,18),A(3,25,62),14.5,11.5),12)
    pm=pm+1.8*np.exp(-(((P[:,1]-1)/17)**2+((P[:,2]-52)/22)**2))*np.clip(P[:,0]/10,0,1)
    body=su(pm,fing,5)
    th=np.minimum(np.minimum(cap(P,TH[0],TH[1],TR[0],TR[1]),cap(P,TH[1],TH[2],TR[1],TR[2])),cap(P,TH[2],TH[3]-(TH[3]-TH[2])/26*8,TR[2],TR[3]))
    td=(TH[2]-TH[1]);td/=np.linalg.norm(td);zz=(P-TH[2])@td;th=th+.55*np.exp(-(zz/7)**2)*np.cos(zz*1.5)*.6
    body=su(body,th,9)
    # hard guard over the knuckles, four humps in one moulding
    g=None
    for f in range(4):
        d=ell(P,MCP[f]+A(-10.6,0,-3),(6.6,10.8,15));g=d if g is None else su(g,d,3)
    # wrist, cuff and strap
    t,x,y=fore(P);an=np.arctan2(y,x);rr=np.hypot(x/.86,y)
    wr=np.maximum(rr-(24.5+t*.05),np.abs(t-16)-26);body=su(body,wr,16)
    cu=np.maximum(rr-(28.2+.05*t+.5*np.cos(t*1.1)*(np.abs(t-26)>13)),np.abs(t-27)-25)*.9
    st=np.maximum(np.abs(rr-29.4)-2.6,np.abs(t-24)-10.5);tab=np.maximum(np.maximum(np.abs(rr-32.2)-1.4,np.abs(t-24)-9),np.abs(np.mod(an-2.6+np.pi,2*np.pi)-np.pi)*30-19)
    # sleeve: cloth that hangs, twists and gathers towards the hand
    R0=35+13*np.clip(t/230,0,1)**.8;gath=np.exp(-np.clip(t-44,0,None)/70)
    fold=noise(an,t,3)*2.5+noise(an*1.,t*2.3+9,5)*1.6*(.35+gath)+1.5*gath*np.sin(t*.33+1.5*np.sin(an+.6)+.8*np.sin(2*an))
    hem=np.exp(-((t-48)/4.5)**2)
    sl=np.maximum(np.hypot(x/.94,y)-(R0+fold*(1-hem)*np.clip((t-46)/14,0,1)-1.4*np.exp(-((t-54.5)/1.6)**2)+hem*.8),np.maximum(43.5-t,t-FL))*.8
    el=np.linalg.norm(P-(A(0,0,-6)+FD*FL),axis=1)-(48+fold*.8);sl=np.where(t>FL-60,su(sl,el*.8,8),sl)
    return[body,g,cu,st,tab,sl]
def sdf(P):
    o=np.empty(len(P))
    for i in range(0,len(P),200000):
        b,g,c,s,t,l=parts(P[i:i+200000]);o[i:i+200000]=np.minimum(np.minimum(su(su(b,g,1.2),c,2),np.minimum(s,t)),l)
    return o
# surface nets
h=1.7;lo=A(-60,-90,-330);hi=A(90,110,195);n=((hi-lo)/h).astype(int)
G=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3);V=sdf(G).reshape(n);G=None
s=V<0;cx=np.zeros(n-1,int);c8=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
sl=lambda c:tuple(slice(c[i],n[i]-1+c[i]) for i in range(3))
for c in c8:cx+=s[sl(c)]
act=(cx>0)&(cx<8);idx=-np.ones(n-1,int);idx[act]=np.arange(act.sum());acc=np.zeros((act.sum(),3));cnt=np.zeros(act.sum())
for a in c8:
    for ax in range(3):
        if a[ax]:continue
        b=list(a);b[ax]=1;va,vb=V[sl(a)][act],V[sl(b)][act];x=(va<0)!=(vb<0);t=np.where(x,va/np.where(x,va-vb,1),0);p=np.tile(np.array(a,float),(len(va),1));p[:,ax]+=t;acc[x]+=p[x];cnt+=x
verts=(np.argwhere(act)+acc/cnt[:,None])*h+lo;F=[]
for ax in range(3):
    u,v=(ax+1)%3,(ax+2)%3;S0=[slice(1,n[i]-1) for i in range(3)];S0[ax]=slice(0,n[ax]-1);S1=list(S0);S1[ax]=slice(1,n[ax]);a,b=s[tuple(S0)],s[tuple(S1)];off=np.array([S0[i].start for i in range(3)])
    for sg in(0,1):
        q=np.argwhere((a&~b) if sg else (~a&b))+off;m=lambda du,dv:idx[tuple((q-np.eye(3,dtype=int)[u]*du-np.eye(3,dtype=int)[v]*dv).T)]
        k=np.stack([m(1,1),m(0,1),m(0,0),m(1,0)],1);F.append(k if sg else k[:,::-1])
F=np.concatenate(F);print('net',len(verts),len(F),(F<0).sum())
me=bpy.data.meshes.new('h');me.from_pydata(verts.tolist(),[],F.tolist());ob=bpy.data.objects.new('h',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
md=ob.modifiers.new('d','DECIMATE');md.ratio=11500/(2*len(F));md.use_collapse_triangulate=True
m2=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();m2.calc_loop_triangles();P=np.array([v.co[:] for v in m2.vertices]);T=np.array([t.vertices[:] for t in m2.loop_triangles])
def grad(P,e=.9):
    g=np.stack([sdf(P+np.eye(3)[i]*e)-sdf(P-np.eye(3)[i]*e) for i in range(3)],1);return g/np.maximum(np.linalg.norm(g,axis=1),1e-9)[:,None]
N=grad(P);P=P-N*np.clip(sdf(P),-1,1)[:,None];N=grad(P)
ao=np.zeros(len(P));w=0
for d in(3,7,14,24):k=1/d**.6;ao+=k*np.clip(sdf(P+N*d)/d,0,1);w+=k
ao/=w
# what each spot is made of: 0 cloth, 1 leather, 2 hard rubber, 3 strap, 4 sleeve
b,g,c,st,tb,sv=parts(P);reg=np.argmin(np.stack([b,g,c,st,tb,sv]),0);mat=np.choose(reg,[0,2,0,3,3,4]);t,_,_=fore(P)
NS=grad(P,9);lw=np.clip(.5+(NS[:,0]+.12)*1.6,0,1);lw=np.minimum(lw,np.clip(.5+(P[:,2]-6)/14,0,1));lw=np.where(mat==0,lw,0)
for f in range(4):
    for j,wd in((0,(4.2,7.6,13)),(1,(3.4,6.6,8.5))):
        cc=J[f][j]*.42+J[f][j+1]*.58+A(-RAD[f][j]*.82,0,0);lw=np.where((N[:,0]<-.2)&(mat==0),np.maximum(lw,np.clip(.5+(1.05-np.linalg.norm((P-cc)/np.array(wd)/1.1,axis=1))*1.5,0,1)),lw)
# bones: 0 hand, 1 forearm, 2.. fingers three each, 14.. thumb
W=np.zeros((len(P),17));sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
df=np.stack([np.minimum.reduce([cap(P,J[f][j],J[f][j+1],RAD[f][j],RAD[f][j+1]) for j in range(3)]) for f in range(4)]);who=np.argmin(df,0)
hd=np.ones(len(P))
for f in range(4):
    m=who==f;dr=J[f][3]-J[f][0];dr/=np.linalg.norm(dr);z=(P-J[f][0])@dr;a=[sm((z+10)/21),sm((z-LEN[f][0]+10)/20),sm((z-LEN[f][0]-LEN[f][1]+8)/16)];a[0]=np.where(reg==1,0,a[0])
    for j in range(3):W[m,2+3*f+j]=(a[j]-(a[j+1] if j<2 else 0))[m]
    hd[m]=1-a[0][m]
dt=np.minimum.reduce([cap(P,TH[j],TH[j+1],TR[j],TR[j+1]) for j in range(3)])
rest=np.minimum(df.min(0),np.minimum.reduce([cap(P,A(-1,(-13,-5,5,13)[f],6),MCP[f],15.5,RAD[f][0]) for f in range(4)]))
tw=sm((rest-dt+7)/14)*(P[:,1]<-8)*(reg==0)*(t<8);a=[]
for j in range(3):
    dd=TH[j+1]-TH[j];l=np.linalg.norm(dd);a.append(sm(((P-TH[j])@(dd/l)+(2 if j==0 else 6))/(26 if j==0 else 12)))
W*=(1-tw)[:,None];hd=hd*(1-tw)
for j in range(3):W[:,14+j]=tw*(a[j]-(a[j+1] if j<2 else 0))
hd=hd+tw*(1-a[0]);fw=sm((t+4)/34);W[:,0]=hd*(1-fw);W*=(1-0*fw)[:,None];W[:,1]=fw;W/=W.sum(1)[:,None]
o=np.argsort(-W,1)[:,:4];ww=np.take_along_axis(W,o,1);ww/=ww.sum(1)[:,None];wq=np.round(ww*255).astype(int);wq[:,0]+=255-wq.sum(1)
raw=np.round(P*100).astype('<i2').tobytes()+T.astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()+np.stack([mat*60,np.round(ao*255),np.round(lw*255)],1).astype('u1').tobytes()+o.astype('u1').tobytes()+wq.astype('u1').tobytes()
z=zlib.compressobj(9,zlib.DEFLATED,-15);d=z.compress(raw)+z.flush();r2=lambda v:[round(float(x),2) for x in v]
meta={'n':len(P),'t':len(T),'sp':SP,'j':[[r2(q) for q in f[:3]] for f in J]+[[r2(q) for q in TH[:3]]],'f':r2(A(0,0,-6))}
(R/'data/hand.js').write_text('// First-person glove, made by tools/make_hands.py\nconst HANDM='+json.dumps(meta,separators=(',',':'))+',HANDZ="'+base64.b64encode(d).decode()+'";\n')
print('hand',len(P),len(T),len(raw),len(d))
