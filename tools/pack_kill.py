"""The kill sound: a tight punch with a glass bell that climbs with every kill in a row (kill sound B, picked by the owner). Own synthesis plus CC0 recordings.
python tools/pack_kill.py SRC DATA   SRC: the downloaded recordings, as for pack_snd.py. Writes killb1-5 and killh1-5 into DATA/snd.js, takes out the older note and noteh."""
import sys,os,re,base64,subprocess,tempfile;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pack_snd as P,numpy as np,soundfile as sf
from pack_snd import *
P.SRC=sys.argv[1];R=np.random.default_rng(3)
st=lambda x:np.stack([x,x],1) if x.ndim==1 else x
def add(L):
    n=max(ms(d)+len(x) for x,_,d in L);o=np.zeros((n,2))
    for x,g,d in L:o[ms(d):ms(d)+len(x)]+=st(x)*g
    return o
def room(x,wet,t=.9,bright=6000,pre=12):
    x=st(x);n=int(SR*t*1.4);k=np.arange(n)/SR;ir=lp(hp(R.standard_normal((n,2))*np.exp(-k*6.9/t)[:,None],180),bright);ir/=np.sqrt((ir**2).sum(0));w=ss.fftconvolve(np.pad(x,((0,n),(0,0))),ir,axes=0)[:len(x)+n];return add([(x,1,0),(w,wet,pre)])
hz=lambda s,b=587.33:b*2**(s/12)
def tone(f,n,a=2,tau=200,h=(1,),det=0,bend=0):
    t=np.arange(ms(n))/SR;y=0
    for d in((-det,det) if det else (0,)):
        p=2*np.pi*np.cumsum(f*2**(d/1200)*(1+bend*np.exp(-t*60)))/SR;y=y+sum(k*np.sin(p*(i+1)+i)*np.exp(-t*1000*i*.35/tau) for i,k in enumerate(h))
    return fade(y*np.exp(-t*1000/tau)*np.clip(t*1000/a,0,1),.2,30)
def bell(f,tau,n):   # soft mallet with a glassy top: FM that dies fast, over a pure tone
    t=np.arange(ms(n))/SR;e=np.exp(-t*1000/tau);return fade((np.sin(2*np.pi*f*t+1.6*np.exp(-t*1000/45)*np.sin(2*np.pi*f*3.5*t))+.45*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.16*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*24))*e*np.clip(t*1500,0,1),.2,40)
M1='imp/x/qubodupImpact/qubodupImpactMeat01.flac'
slam=lambda r=1:raw('mw/x/metal_slam_01.ogg',.04,.3,r);bone=lambda r=1:raw('bfh/x/bfh1_wood_breaking_02.ogg',.03,.075,r);meat=lambda r=1:raw(M1,.075,.24,r);ham=lambda r=1:hp(raw('mw/x/hammer_02.ogg',.004,.12,r),1800)
OUT={}
def put(n,x,db,top=.9):x=hp(st(x),42);x=fade(st(x),.05,30);x/=abs(x).max();g=min(top,10**((db-loud(x,150))/20));OUT[n]=x*g
STEP=[0,2,4,7,12]
for k in range(5):
  for h in(0,1):
    s=STEP[k];hd='h' if h else 'b'
    # B: tight punch, then a glass bell on the same instant that climbs. A headshot answers with a quick second note a fifth up
    f=hz(s);L=[(np.tanh(2*thump(220,60,170,20,1.2)),.85,0),(bone(.95),.45,0),(ham(1),.3+.25*h,0),(bell(f,300,900),.62,4),(bell(f/2,220,500),.3,4)]
    if h:L.append((bell(hz(s+7),380,1100),.55,78))
    if k==4:L+=[(bell(hz(12+q),420,1300),.5,150+75*i) for i,q in enumerate([4,7,12])]+[(np.tanh(2*thump(110,40,520,60,1)),.6,300)]
    put(f'kill{hd}{k+1}',room(add(L),.35,1.1,9000),-11.5+k*.25)

import imageio_ffmpeg;FF=imageio_ffmpeg.get_ffmpeg_exe();F=sys.argv[2]+'/snd.js';s=open(F,encoding='utf8').read();cr='\r\n' in s;s=s.replace('\r\n','\n')
for k in('note','noteh',*OUT):s=re.sub(r"ASSETS\['"+k+r"\.snd'\]=\"[^\"]*\";\n",'',s)
with tempfile.TemporaryDirectory()as D:
    for k,x in OUT.items():
        a=abs(x).max(1);x=x[:np.nonzero(a>.0012)[0][-1]+1];x=fade(x,.05,60);w=D+'/'+k+'.wav';sf.write(w,x,SR,'PCM_16')
        d=subprocess.run([FF,'-v','error','-i',w,'-c:a','libopus','-b:a','80k','-vbr','on','-application','audio','-frame_duration','20','-map_metadata','-1','-f','ogg','-'],capture_output=True,check=True).stdout
        print(k,round(len(x)/SR,2),'s',len(d)//1024,'KB');s+=f"ASSETS['{k}.snd']=\"{base64.b64encode(d).decode()}\";\n"
open(F,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s)
