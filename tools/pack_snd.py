"""Builds data/snd.js: every recorded sound in the game, cut, layered, levelled, encoded (Ogg Opus) and wrapped as base64.
Usage: pack_snd.py SRC_DIR DATA_DIR [WAV_DIR]      needs numpy, scipy, soundfile, imageio-ffmpeg
SRC_DIR holds the unpacked downloads below, one folder each. All of them are CC0 (public domain) on their OpenGameArt page, checked 25-12-2026.
 ffl   https://opengameart.org/content/the-free-firearm-sound-library       Prepared SFX Library.7z (Ben Jaszczak, Brian Nelson, Kevin Heras, Matthew Nanney)
 rel   https://opengameart.org/content/gun-reload-sounds                    three wav files (airsoft guns)
 mw    https://opengameart.org/content/100-cc0-metal-and-wood-sfx           100-CC0-wood-metal-SFX.zip
 rpg   https://opengameart.org/content/80-cc0-rpg-sfx                       80-CC0-RPG-SFX_0.zip
 sfx   https://opengameart.org/content/100-cc0-sfx                          100-CC0-SFX_0.zip
 bfh   https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx      sfx_breaking_and_falling.zip
 imp   https://opengameart.org/content/impact                               qubodupImpact.7z
 hit   https://opengameart.org/content/37-hitspunches                       independent_nu_ljudbank-hits_and_punches.7z
 steps https://opengameart.org/content/different-steps-on-wood-stone-leaves-gravel-and-mud
 x1    glass_breaking.wav from /content/glass-break, flame_0.ogg from /content/catching-fire, ignition.flac from /content/flare-ignition
 fire  fire-1.wav from /content/fire-crackling
"""
import sys,os,glob,base64,subprocess,tempfile,functools
from math import gcd
import numpy as np,soundfile as sf
from scipy import signal as ss
SR=48000;rng=np.random.default_rng(7);ms=lambda t:int(t*SR/1000)
@functools.lru_cache(None)
def load(f):
    h=glob.glob(SRC+'/'+glob.escape(f).replace('[*]','*'))or glob.glob(SRC+'/'+f.split('/')[0]+'/**/'+glob.escape(f.split('/')[-1]),recursive=True)
    if not h:raise SystemExit('missing '+f)
    x,sr=sf.read(h[0],always_2d=True);x=x[:,:2]
    if sr!=SR:g=gcd(SR,sr);x=ss.resample_poly(x,SR//g,sr//g,axis=0)
    return x
mono=lambda x:x.mean(1) if x.ndim>1 else x
def fade(x,i=.3,o=8):
    x=x.copy();a,b=min(ms(i),len(x)//2),min(ms(o),len(x)//2);w=(lambda v:v[:,None]) if x.ndim>1 else (lambda v:v)
    if a:x[:a]*=w(np.linspace(0,1,a))
    if b:x[-b:]*=w(np.linspace(1,0,b)**2)
    return x
# a piece of a recording: starts where the sound really starts, near second t
def cut(f,t,n,rate=1,st=False,th=.12,pre=.6):
    x=load(f);i=max(0,int((t-.03)*SR));y=x[i:i+ms(n*rate+60)];e=abs(mono(y));k=int(np.argmax(e[:ms(90)]>th*e[:ms(90)].max()));y=y[max(0,k-ms(pre)):][:ms(n*rate)]
    y=y if st else mono(y)
    if rate!=1:y=ss.resample(y,int(len(y)/rate),axis=0)
    y=fade(y,min(.5,pre));return y/abs(y).max()
def raw(f,a,b,rate=1,i=1,o=10):
    y=mono(load(f)[int(a*SR):int(b*SR)])
    if rate!=1:y=ss.resample(y,int(len(y)/rate))
    y=fade(y,i,o);return y/abs(y).max()
hp=lambda x,f,n=2:ss.sosfilt(ss.butter(n,f,'hp',fs=SR,output='sos'),x,axis=0)
lp=lambda x,f,n=2:ss.sosfilt(ss.butter(n,f,'lp',fs=SR,output='sos'),x,axis=0)
def pk(x,f,db,q=.9):
    A=10**(db/40);w=2*np.pi*f/SR;a=np.sin(w)/2/q;c=np.cos(w);b=np.array([1+a*A,-2*c,1-a*A]);d=np.array([1+a/A,-2*c,1-a/A]);return ss.lfilter(b/d[0],d/d[0],x,axis=0)
# full level for `hold` ms, then dies away; tau = ms to fall to a third
def dec(x,hold,tau):
    t=np.arange(len(x))/SR*1000;e=np.where(t<hold,1,np.exp(-(t-hold)/tau));return x*(e[:,None] if x.ndim>1 else e)
def thump(f0,f1,n,drop=22,cl=0):
    t=np.arange(ms(n))/SR;f=f1+(f0-f1)*np.exp(-t*1000/drop);p=2*np.pi*np.cumsum(f)/SR;y=np.sin(p+.5)*np.exp(-t*1000/(n/3.6));return fade(np.tanh(y*(1+cl))/np.tanh(1+cl),.4,12)
def mix(*L):
    n=max(ms(d)+len(x) for x,_,d in L);o=np.zeros(n)
    for x,g,d in L:o[ms(d):ms(d)+len(x)]+=x*g
    return o
# loudness the way ears weigh it (ITU K filter), over the loudest 100 ms
_K1=([1.53512485958697,-2.69169618940638,1.19839281085285],[1,-1.69065929318241,.73248077421585]);_K2=([1,-2,1],[1,-1.99004745483398,.99007225036621])
def loud(x,w=100):
    y=ss.lfilter(*_K2,ss.lfilter(*_K1,mono(x)));y=np.pad(y,(0,ms(w)));c=np.cumsum(np.r_[0,y**2]);n=ms(w);return 10*np.log10((c[n:]-c[:-n]).max()/n+1e-12)
# push into soft clipping until it is as loud as asked, without the peak passing `top`
def level(x,db,top=.93,most=9):
    x=x/abs(x).max();y=x*top
    if loud(y)>=db:return y*10**((db-loud(y))/20)
    a,b=.05,most
    for _ in range(18):
        g=(a+b)/2;y=np.tanh(g*x)/np.tanh(g)*top
        if loud(y)<db:a=g
        else:b=g
    if loud(y)<db-.4:print('   short of target by %.1f'%(db-loud(y)))
    return y
# a gun is its recordings squeezed until the body is as solid as the crack, with the low thump and the action laid beside them.
# Squeezing them apart keeps the thump from swallowing the crack. hi = extra brightness in dB
def gun(rec,g,low,act,hi=0):
    x=mix(*rec);x=x/abs(x).max()
    # a real shot is over in 20 ms close up. Halve how fast it dies (in dB) so the recording, not the thump, carries the next 100 ms
    n=ms(6);e=np.sqrt(np.convolve(x**2,np.ones(n)/n)[:len(x)]);e/=e.max();x=x*(e+.02)**-.52;x[:ms(1.5)]*=np.linspace(.6,1,ms(1.5));x=x/np.percentile(abs(x[:ms(20)]),97);x=np.tanh(g*.6*x)
    if hi:x=pk(x,6000,hi,.5)
    return mix((x/abs(x).max(),1,0),*low,*act)
# snap: the first few ms of a close shot, bright part only, laid on top after the squeeze so nothing dulls it. crackle: the same shot's grit for the next 60 ms
def snap(f,t,r=1,lo=2300,n=9,tau=5):return hp(dec(cut(f,t,n+tau*6,r),n,tau),lo)
def crackle(f,t,r=1,tau=22):x=hp(cut(f,t,150,r),1500);k=ms(5);e=np.sqrt(np.convolve(x**2,np.ones(k)/k)[:len(x)]);x=x*(e/e.max()+.03)**-.6;return dec(np.tanh(2*x/abs(x).max()),4,tau)
OUT={}
def put(n,x,db=None,top=.93,kbps=96):
    x=fade(x,.05,6);x=level(x,db,top) if db is not None else x;OUT[n]=(x,kbps)

F='ffl/x/Prepared SFX Library/'
AK,AR,MOS,ARI,SPR,TIK=F+'AK-47/C_28P.wav',F+'AR-15/D_32P.wav',F+'Mosin Nagant/M_21P.wav',F+'Arisaka/E_25P.wav',F+'1917/B_24P.wav',F+'Tikka/W_29P.wav'
C45,W9,B38,S38,SG,K9,PP,BLK,W94=F+'1911/A_42P.wav',F+'Walther PPQ/X_39P.wav',F+'Bersa/F_47P.wav',F+'Smith & Wesson 642/V_27P.wav',F+'CD/H_21P.wav',F+'Carl Gustav M45/G_31P.wav',F+'PPSh/P_30P.wav',F+'Savage 10 .300 Blackout/T_27P.wav',F+'Model 1894/L_23P.wav'
RA,RP,RS='rel/assaultriflereload1_0.wav','rel/gunreload1.wav','rel/shotguncock_0.wav'
T=lambda n:f'mw/x/tools_{n:02d}.ogg'
def guns():
    act=lambda r=1:hp(raw(RA,1.268,1.40,r),900)                       # bolt slamming home
    sl=lambda r=1:hp(raw(RP,1.283,1.39,r),1100)                       # pistol slide
    # the first echo of the same shot recorded further off, moved in close behind the crack: it fills the gap where only the thump was left
    ec=lambda f,t,tau,g,d=14:(fade(dec(raw(f,t+.075,t+.075+tau*4/1000),0,tau),9,20),g,d)
    # AK: dry, hard, mid-heavy. Thump and crack land together
    for i,(t,r,d) in enumerate([(.61,1,1),(3.25,.985,1.06),(6.02,1.02,.95),(9.15,1.005,1)]):
        b=cut(AK,t,260,r);b=pk(pk(pk(b,260,4),1700,4,.8),420,2)
        put(f'ak{i+1}',gun(((dec(b,14,48*d),1,0),(hp(cut(SPR,[1.3,6.73][i%2],40,1.05),1800),.5,0),),4,((thump(205,72,95,14,1.5),0.27*d,1),),(ec(F+'AK-47/C_31P.wav',[.35,4.42][i%2],42*d,.65),(act([1,.95,1.05,.98][i]),.16,44),(snap(SPR,[1.3,6.73][i%2],1.05),.75,0),(crackle(AK,t,r),.34,3),),4),-9)
    # M4A4: brighter, tighter, less weight
    for i,(t,r,d) in enumerate([(.7,1.04,1),(5.65,1.02,1.05),(.7,1.09,.93),(5.65,1.075,1)]):
        b=cut(AR,t,220,r);b=hp(pk(pk(b,3600,5,.7),330,-2),95)
        put(f'm4{i+1}',gun(((dec(b,10,36*d),1,0),(hp(cut(PP,[.96,4.38,8.24,.96][i],30,1.1),2500),.5,0),),4,((thump(210,75,95,12,1),0.20,1),),(ec(F+'AR-15/D_24P.wav',[.55,3.91][i%2],28*d,.5,11),(act([1.18,1.12,1.22,1.15][i]),.15,38),),3),-10.8)
    # suppressed: no crack, a soft punch of air, then the action is what you hear
    for i,(t,r) in enumerate([(.95,1),(4.96,.96),(.95,1.05)]):
        b=fade(lp(pk(cut(BLK,t,150,r),500,3),3400),1.2);a=fade(lp(hp(cut(AR,[.7,5.65,.7][i],60,1.1),500),5200),.8)
        put(f'm4s{i+1}',gun(((dec(b,6,24),1,0),(dec(a,2,13),.55,0),),2.2,((thump(150,62,90,14),0.28,0),),((act([1.1,1.05,1.16][i]),.34,24),(hp(raw(T(8),.018,.09,1.25),1500),.13,52),),2),-16.4,.8)
        p=fade(lp(pk(cut(W9,[1.41,6.44,1.41][i],120,r*1.05),900,3),4200),1);q=fade(hp(raw('sfx/x/metal_11.ogg',.066,.16,r*1.1),900),.3)
        put(f'usp{i+1}',gun(((dec(p,4,17),1,0),),2.2,((thump(185,80,70,10),0.25,0),),((sl([1.12,1.06,1.18][i]),.36,20),(q,.16,46),),2),-17.4,.8)
    # AWP: a cannon. Two big rifles and a shotgun stacked, over a long low drop
    for i,(t,u,r) in enumerate([(.58,.52,.94),(5.67,4.03,.92),(.58,4.03,.97)]):
        b=hp(pk(cut(TIK,t,620,r),200,3),55);c=cut(ARI,u,300,.9);s=cut(SG,[.46,3.08,.46][i],220,.8)
        put(f'awp{i+1}',gun(((dec(b,40,150),1,0),(dec(c,25,70),.8,2),(dec(s,30,55),.6,0),(hp(cut(SPR,1.3,60,.95),2200),.6,0),),5,((thump(170,54,210,24,1),0.27,1),),(ec(F+'Tikka/W_24P.wav',[.76,5.38][i%2],95,.62,20),(snap(SPR,[1.3,6.73,1.3][i],.95,1700,14,9),1.0,0),(crackle(TIK,t,r,60),.5,4),),6),-6)
    # Scout: sharp and thin beside the AWP
    for i,(t,r) in enumerate([(1.3,1.08),(6.73,1.05),(1.3,1.13)]):
        b=hp(pk(pk(cut(SPR,t,340,r),3000,5,.8),200,-2),85);c=hp(cut(ARI,[.52,4.03,4.03][i],90,1.1),700)
        put(f'scout{i+1}',gun(((dec(b,14,62),1,0),(dec(c,5,20),.6,0),),4,((thump(200,60,150,16,1),0.21,1),),(ec(F+'Arisaka/E_18P.wav',[.38,4.49][i%2],55,.4),),4),-9.4)
    # small guns
    for i,(t,r) in enumerate([(.31,1.15),(3.5,1.12),(6.73,1.19),(.31,1.21)]):
        b=hp(pk(cut(K9,t,130,r),2600,3),150);put(f'mp9{i+1}',gun(((dec(b,6,24),1,0),),3,((thump(230,95,60,9),0.20,0),),((act(1.35+.04*i),.16,26),),1),-13.2)
    for i,(t,r) in enumerate([(.96,1.12),(4.38,1.16),(8.24,1.1),(.96,1.19)]):
        b=hp(pk(pk(cut(PP,t,120,r),5000,3),900,-2),190);put(f'p90{i+1}',gun(((dec(b,5,20),1,0),),3,((thump(270,120,50,8),0.16,0),),((hp(raw('sfx/x/switch_01.ogg',.024,.08,1.1+.05*i),700),.2,24),),1),-13.8)
    for i,(t,r) in enumerate([(1.41,1.03),(6.44,1),(10.66,1.06)]):
        b=pk(hp(cut(W9,t,150,r),130),3300,2);put(f'glock{i+1}',gun(((dec(b,8,30),1,0),),3.2,((thump(240,85,80,10,.5),0.25,0),),(ec(F+'Bersa/F_41P.wav',[.43,4.8][i%2],20,.25,9),(sl(1.15+.05*i),.2,32),),1),-12.2)
    for i,(t,r) in enumerate([(.33,.98),(4.41,.95),(.33,1.02)]):
        b=pk(pk(cut(B38,t,170,r),750,4),2400,2);put(f'p250{i+1}',gun(((dec(b,9,36),1,0),(hp(cut(C45,[.94,5.0,5.0][i],50,1.1),900),.5,0),),3.2,((thump(215,70,100,12,1),0.28,0),),(ec(F+'Bersa/F_41P.wav',[4.8,.43][i%2],26,.32,10),(sl(1+.05*i),.18,36),),3),-11.2)
    # Deagle: .45, a .38 revolver, a big rifle and a shotgun as one shot, slow heavy drop, long tail
    for i,(t,u,r) in enumerate([(.94,.57,.9),(5.0,4.12,.88),(.94,4.12,.93)]):
        b=hp(pk(pk(cut(C45,t,420,r),220,4),1300,3),50);c=cut(W94,u,320,.93);s=cut(SG,[.46,3.08,3.08][i],180,.86)
        put(f'deagle{i+1}',gun(((dec(b,24,80),1,0),(dec(c,18,75),.75,0),(dec(s,18,40),.5,0),(hp(cut(SPR,[1.3,6.73,1.3][i],50),2300),.62,0),),5,((thump(200,66,150,18,1),0.26,1),),(ec(F+'1911/A_34P.wav',[1.54,6.66][i%2],75,.55,18),(sl(.82+.03*i),.24,58),(snap(SPR,[1.3,6.73,1.3][i],1,1900,12,7),.9,0),(crackle(C45,t,r,38),.42,3),),6),-7.2)
def tails():
    # what comes back from the walls: the same guns recorded further away, without the shot itself. Stereo
    def tl(n,f,t,n1,rate,h,l,tau,db,k=60):
        y=cut(f,t,n1,rate,True)[ms(k*.5):];y=lp(hp(y,h),l);y=fade(dec(y,0,tau),k*.5,120);y/=abs(y).max();y=np.tanh(1.6*y)/np.tanh(1.6);y*=10**((db-loud(y,200))/20);p=abs(y).max();OUT[n]=(y*min(1,.8/p),80)
    tl('t_awp',F+'Tikka/W_24P.wav',.76,1900,.88,45,5200,520,-15,40);tl('t_big',F+'1911/A_34P.wav',1.54,1300,.88,70,5600,330,-17.5)
    tl('t_scout',F+'Arisaka/E_18P.wav',.38,1300,1,90,7000,320,-18.5);tl('t_ak',F+'AK-47/C_31P.wav',.35,900,.97,80,4600,190,-20.5);tl('t_m4',F+'AR-15/D_24P.wav',3.91,800,1.05,140,6500,170,-22)
    tl('t_small',F+'Bersa/F_41P.wav',.43,700,1.05,150,6000,150,-23.5)
def parts():
    c=lambda n,x,db,top=.7:put(n,x,db,top,72)
    c('magout',mix((raw(RA,.225,.36,1),1,0),(raw('rpg/x/lock_02.ogg',.05,.13,.8),.5,18),(hp(raw('mw/x/tools_02.ogg',.11,.2,.8),1200),.16,40)),-22)
    c('magin',mix((raw(RA,1.03,1.115,.94),.8,0),(raw('mw/x/metal_close_01.ogg',.075,.3,1.1),.8,58),(raw(RA,1.195,1.25),.7,62),(thump(170,85,70,9),.5,58)),-19)
    c('slideback',mix((raw(RP,.1,.27,1.05),.8,0),(raw(RS,.092,.165,1.1),.9,26)),-21)
    c('sliderel',mix((raw(RP,1.283,1.44,1),1,0),(raw('sfx/x/switch_02.ogg',.038,.12),.5,1),(thump(200,95,50,8),.35,0)),-18.5)
    c('charge',mix((raw('rpg/x/metal_03.ogg',.12,.2,.8),.25,0),(raw(RS,.045,.17,.9),1,14)),-19.5)
    c('boltup',mix((raw('mw/x/tools_07.ogg',.005,.05,.8),.35,0),(raw('rpg/x/lock_02.ogg',.05,.17,.75),1,24)),-20.5)
    c('boltback',mix((raw('rpg/x/metal_03.ogg',.1,.21,.7),.3,0),(raw(RS,.1,.2,.78),1,28)),-19.5)
    c('boltfwd',mix((raw('rpg/x/metal_03.ogg',.12,.2,.85),.25,0),(raw(RS,.225,.4,.78),1,26),(thump(150,80,70,9),.35,26)),-19)
    c('boltdown',mix((raw('sfx/x/switch_02.ogg',.036,.12,.8),1,12),(raw('mw/x/metal_open_01.ogg',.18,.32,1.1),.5,0)),-20)
    for i,(a,b) in enumerate([(.08,.3),(.24,.46)]):c(f'cloth{i+1}',fade(lp(hp(raw('sfx/x/paper_02.ogg',a,b,.8),250),3200),40,90),-29,.4)
    c('spin',fade(mix((raw('mw/x/tools_01.ogg',.05,.14,1.1),.3,0),(raw('mw/x/tools_01.ogg',.05,.14,1.2),.25,95),(raw('sfx/x/paper_02.ogg',.1,.4,1.1),.6,10)),20,60),-27,.5)
    c('tap',mix((raw('sfx/x/switch_01.ogg',.024,.1,.85),1,0),(raw('mw/x/metal_hit_01.ogg',.018,.09,.9),.25,2)),-23)
    c('grab',mix((lp(raw('bfh/x/bfh1_hit_08.ogg',.005,.09,1.1),2600),1,0),(lp(raw('sfx/x/paper_02.ogg',.2,.32,.9),3000),.4,4)),-24)
    c('dry',mix((raw('rpg/x/lock_01.ogg',.045,.12,1.15),1,0),(raw('sfx/x/switch_01.ogg',.024,.07,1.1),.7,2)),-20.5)
    # knives
    for i,r in enumerate([1,1.09,.94]):
        c(f'kflip{i+1}',mix((hp(raw('x1/ignition.flac',.0,.01),900),0,0),(raw('mw/x/tools_11.ogg',.005,.06,1.15*r),.55,0),(raw('sfx/x/metal_11.ogg',.066,.17,1.2*r),.8,3)),-22,.6)
        c(f'ksnap{i+1}',mix((raw('mw/x/metal_hit_05.ogg',.012,.2,1.05*r),.8,0),(raw('rpg/x/lock_02.ogg',.053,.13,1.1*r),.9,0),(ring([3950*r,6120*r,8700*r],[90,60,35],[1,.6,.3],240),.16,1)),-19.5,.75)
        c(f'kcatch{i+1}',mix((lp(raw('bfh/x/bfh1_hit_08.ogg',.005,.09,1.2*r),3000),1,0),(raw('mw/x/metal_hit_04.ogg',.02,.1,1.2*r),.28,3)),-21,.7)
    c('kdraw',mix((raw('rpg/x/blade_01.ogg',.012,.24,.92),1,0),(ring([3950,6120],[170,110],[1,.5],380),.1,85)),-22.5,.6)
def ring(f,tau,a,n):
    t=np.arange(ms(n))/SR;return fade(sum(k*np.sin(2*np.pi*q*t+j)*np.exp(-t*1000/d) for j,(q,d,k) in enumerate(zip(f,tau,a))),.2,20)
def body():
    M1,M2='imp/x/qubodupImpact/qubodupImpactMeat01.flac','imp/x/qubodupImpact/qubodupImpactMeat02.flac'
    # helmet: a hard bright plate being struck, tuned by hand, over a real hammer blow. Lives at 2 to 7 kHz where the guns leave room
    for i,r in enumerate([1,1.035,.97]):
        d=ring([1890*r,2840*r,4130*r,5560*r,7350*r],[75,110,80,45,25],[.55,1,.75,.45,.3],420)
        put(f'dink{i+1}',mix((d,1,0),(hp(raw('mw/x/hammer_02.ogg',.004,.09,r),1500),.8,0),(raw('mw/x/metal_hit_05.ogg',.012,.12,.9*r),.5,0),(thump(260,110,60,8),.45,0)),-10.8,.9)
        # bare head: bone crack first, wet after
        put(f'crack{i+1}',mix((raw('bfh/x/bfh1_wood_breaking_02.ogg',.03,.075,.85*r),1,0),(raw('bfh/x/bfh1_rock_hit_01.ogg',0,.05,.8*r),.7,0),(raw(M1,.075,.24,.95*r),.75,16),(lp(raw('rpg/x/creature_slime_04.ogg',.12,.3,1.1*r),6000),.4,28),(thump(200,75,90,12,1),.42,0)),-11.2,.9)
        # body: dull and low, no metal in it
        put(f'thud{i+1}',mix((lp(raw(f'hit/x/hits/hit{[34,14,10][i]}.mp3.flac',[.085,.13,.05][i],[.25,.3,.2][i],1.15*r),2800),.95,0),(lp(raw(M2,.0,.07,r),3000),.5,0),(hp(raw(M1,.075,.14,1.25*r),1500),1.5,0),(hp(raw('bfh/x/bfh1_wood_breaking_02.ogg',.03,.06,1.1*r),2200),.8,0),(thump(185,80,70,11,1),.42,0)),-11.8,.9)
        put(f'cut{i+1}',mix((raw(M2,.0,.2,1.05*r),1,8),(hp(raw('rpg/x/blade_02.ogg',.02,.14,1.1*r),1200),.4,0),(thump(150,58,90,14),.6,4)),-14,.85)
        put(f'clang{i+1}',mix((raw(f'mw/x/metal_hit_0{[5,2,4][i]}.ogg',[.012,.004,.02][i],.3,r),1,0),(raw('bfh/x/bfh1_rock_hit_01.ogg',0,.08,r),.6,0)),-16,.8)
        put(f'wall{i+1}',mix((raw(f'bfh/x/bfh1_rock_{["hit_01","falling_08","falling_04"][i]}.ogg',.0,[.1,.12,.16][i],r),1,0),(hp(raw('bfh/x/bfh1_rock_falling_06.ogg',.0,.2,1.1*r),2000),.3,12),(lp(raw('bfh/x/bfh1_hit_08.ogg',.005,.09,1.1*r),2200),.8,0),(thump(260,110,45,8),.45,0)),-14,.85,72)
    # kill: one deep closing hit. The note above it is a separate sound so it can climb with the streak
    put('kill',mix((thump(180,56,340,34,1),.6,0),(lp(raw('hit/x/hits/hit19.mp3.flac',.07,.4,1.1),2600),.7,0),(raw('mw/x/metal_slam_01.ogg',.04,.3,.9),.8,0)),-10.5,.9)
    put('note',mix((ring([587,1174,1761,2990],[190,140,80,35],[1,.55,.28,.16],600),1,0),(raw('sfx/x/switch_02.ogg',.038,.1,1.1),.25,0)),-19,.6)
    put('noteh',mix((ring([587,1174,1761,2350,3520,4990],[260,240,190,150,90,50],[.8,.7,.5,.45,.3,.2],800),1,0),(hp(raw('mw/x/hammer_02.ogg',.004,.12),2000),.35,0)),-16.5,.7)
    put('hurt',mix((lp(raw('hit/x/hits/hit23.mp3.flac',.14,.36,1),1400),1,0),(thump(140,55,150,16,1),.6,0)),-12.5,.85)
    # feet: one real heel on stone, with different grit each time
    G=[(.04,.13),(.17,.27),(.27,.36),(.38,.48)]
    for i,(a,b) in enumerate(G):put(f'step{i+1}',mix((raw('steps/x/stone01.ogg',.046,.2,[1,.93,1.06,.97][i],.3,60),1,0),(hp(raw('steps/x/gravel.ogg',a,b,1,3,30),700),[.3,.36,.26,.33][i],7),(thump(150,75,50,8),.25,0)),-19,.7,72)
    put('land',mix((raw('steps/x/stone01.ogg',.046,.24,.72,.3,60),1,0),(raw('steps/x/gravel.ogg',.15,.42,.9,3,60),.32,10),(thump(130,52,110,14,1),.55,0),(lp(raw('sfx/x/paper_02.ogg',.2,.4,.8),2200),.18,30)),-16,.8,72)
def fire():
    c=lambda n,x,db,top=.85:put(n,x,db,top,80)
    c('pin',mix((raw('rpg/x/lock_01.ogg',.045,.12,1.3),.8,0),(raw('mw/x/tools_08.ogg',.018,.12,1.5),.5,95),(fade(raw('x1/ignition.flac',.15,.8,1.3),40,220),.55,120)),-22,.5)
    c('glass',mix((raw('x1/glass_breaking.wav',.035,1.2),1,0),(raw('bfh/x/bfh1_glass_breaking_04.ogg',.035,.7),.6,0),(raw('bfh/x/bfh1_glass_breaking_03.ogg',.0,.6,1.05),.5,35),(thump(160,60,90,14),.4,0)),-14)
    c('whoomp',mix((fade(lp(raw('x1/flame_0.ogg',.03,.44,.62),2500),20,260),1,0),(thump(85,38,480,90,1),.8,20),(fade(lp(raw('x1/ignition.flac',.25,.95,.8),5000),60,350),.4,20)),-12)
    c('throw',fade(lp(hp(raw('x1/ignition.flac',.2,.8,1.6),350),2600),130,220)*np.interp(np.arange(ms(375)),[0,ms(150),ms(375)],[.3,1,.1]),-24,.5)
    # burning: 2.4 s that runs into itself without a seam. 0.2 s of the loop is repeated on both sides, so the player can loop well inside the file
    x=mono(load('fire/fire-1.wav'));n,o=ms(2400),ms(350);y=x[ms(20):ms(20)+n+o].copy();w=np.linspace(0,1,o);y[:o]=y[:o]*np.sqrt(w)+y[n:n+o]*np.sqrt(1-w);y=y[:n]
    roar=lp(hp(np.tile(rng.standard_normal(n),3),55),420)[n:2*n];t=np.arange(n)/n*2*np.pi;roar*=1+.35*np.sin(5*t)+.25*np.sin(11*t+1);y=y/abs(y).max()+.3*roar/roar.std()/3
    y=np.r_[y[-ms(200):],y,y[:ms(200)]];OUT['burn']=(np.tanh(y*1.5)*.6*10**((-21-loud(np.tanh(y*1.5)*.6,400))/20),80)
    t=np.arange(ms(420))/SR;c('sizzle',fade(hp(rng.standard_normal(len(t)),2600)*(.35+.65*(lp(rng.standard_normal(len(t)),45)>0))*np.exp(-t*6),6,120),-23,.5)
if __name__=='__main__':
    SRC,DATA=sys.argv[1],sys.argv[2];WAV=sys.argv[3] if len(sys.argv)>3 else None
    import imageio_ffmpeg;FF=imageio_ffmpeg.get_ffmpeg_exe()
    for f in(guns,tails,parts,body,fire):f()
    from concurrent.futures import ThreadPoolExecutor
    with tempfile.TemporaryDirectory()as D:
        def enc(k):
            x,b=OUT[k];w=f'{WAV or D}/{k}.wav';sf.write(w,x,SR,'PCM_16');ch=2 if x.ndim>1 else 1
            return k,subprocess.run([FF,'-v','error','-i',w,'-c:a','libopus','-b:a',f'{b*ch}k','-vbr','on','-application','audio','-frame_duration','20','-map_metadata','-1','-f','ogg','-'],capture_output=True,check=True).stdout
        if WAV:os.makedirs(WAV,exist_ok=True)
        with ThreadPoolExecutor(4)as p:R=list(p.map(enc,OUT))
    s='window.ASSETS=window.ASSETS||{};\n'+''.join(f"ASSETS['{k}.snd']=\"{base64.b64encode(v).decode()}\";\n" for k,v in R)
    open(DATA+'/snd.js','w',newline='\n').write(s);print(len(R),'sounds',len(s)//1024,'KB')
