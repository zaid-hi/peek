"""Footsteps and landings for every kind of floor: wood, metal, tile, grit (asphalt, roofing felt) and snow. Plain concrete keeps step1-4 from pack_snd.py.
python tools/pack_steps.py SRC DATA [WAV_DIR]   SRC: the downloaded recordings, as for pack_snd.py, plus two more, both CC0 on their page, checked 01-01-2027:
 snow   https://opengameart.org/content/42-snow-and-gravel-footsteps   corsica_s-walking_in_snow.7z (Corsica_S)
 snow2  https://opengameart.org/content/walking-on-snow-sound          SnowWalk.zip (IgnasD)
Names: step + w m t g s + 1-4. Every floor is equally loud on purpose: where you walk changes the sound, not how far it carries."""
import sys,os,re,base64,subprocess,tempfile;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import pack_snd as P
from pack_snd import *
P.SRC=sys.argv[1];OUT={};DB=-19
def put(n,x):
    x=level(fade(hp(x,45),.3,40),DB,.75);OUT[n]=x
V=[1,.94,1.06,.975];G=[(.04,.13),(.17,.27),(.27,.36),(.38,.48)]
heel=lambda r,n=.2:raw('steps/x/stone01.ogg',.046,n,r,.3,60)
grit=lambda i,r=1:hp(raw('steps/x/gravel.ogg',*G[i],r,3,30),700)
S='snow/x/Corsica_S-Walking_in_Snow/Corsica_S-Walking_on_snow_covered_gravel_and_ice_%02d.flac'
for i,r in enumerate(V):
    # boards over a hollow box: a low knock you can hear the size of, the heel on top, a little creak on two of them
    put(f'stepw{i+1}',mix((lp(raw('mw/x/wood_hit_0%d.ogg'%[8,5,8,7][i],[.025,.05,.025,.005][i],[.16,.19,.16,.14][i],[.82,.62,.9,.5][i],.5,60),3200),1,0),(lp(raw('steps/x/wood0%d.ogg'%[1,2,3,1][i],.02,.2,r,1,50),900),.2,0),(ring([236*r,402*r,655*r],[38,30,20],[.8,1,.5],150),.5,0),(hp(heel(r*.9),500),.5,0),(thump(165*r,92,110,14),.2,0),(hp(raw('mw/x/wood_squeak_02.ogg',.12,.24,.8*r,8,50),900),[.05,0,.07,0][i],45)))
    # sheet steel: a dull boom, the plate ringing for a moment, the heel
    put(f'stepm{i+1}',mix((lp(raw('mw/x/metal_slam_01.ogg',.055,.27,[1.25,1.16,1.34,1.2][i],.5,90),1500),.75,0),(ring([318*r,521*r,864*r,1390*r,2170*r],[95,80,60,42,26],[.7,1,.7,.5,.3],260),.34,1),(hp(heel(r*1.05),600),.5,0),(hp(raw('mw/x/metal_hit_03.ogg',.035,.2,1.05*r,.3,60),900),.28,1)))
    # glazed tile: a hard bright click, almost no grit
    put(f'stept{i+1}',mix((heel(r*1.14),1,0),(hp(raw('bfh/x/bfh1_rock_hit_01.ogg',0,.06,.9*r,.3,25),1400),.5,0),(ring([1480*r,2390*r,3610*r],[16,12,8],[1,.7,.4],70),.16,0),(hp(heel(r*1.3,.13),1500),.3,62)))
    # asphalt and roofing felt: softer heel, stones turning under it
    put(f'stepg{i+1}',mix((lp(heel(r*.9),1900),.8,0),(grit(i,.9),.62,4),(grit((i+2)%4,1.05),.4,58),(thump(150,80,50,8),.14,0)))
    # snow: packed down over a quarter of a second, no heel at all
    a=raw(S%[5,9,11,13][i],[.03,.03,.04,.05][i],[.29,.29,.3,.3][i],[1.04,1,1.05,.98][i],4,70);b=hp(raw('snow2/x/SnowWalk/SnowWalk%s.ogg'%['','2','','2'][i],.05+.04*(i//2),.27+.04*(i//2),[.85,.9,.95,.8][i],8,80),1200)
    put(f'steps{i+1}',mix((a,1,0),(b,.34,6),(lp(thump(120,70,70,12),300),.22,4)))
import imageio_ffmpeg;FF=imageio_ffmpeg.get_ffmpeg_exe();F=sys.argv[2]+'/snd.js';s=open(F,encoding='utf8',newline='').read();cr='\r\n' in s;s=s.replace('\r\n','\n');W=sys.argv[3] if len(sys.argv)>3 else None
s=re.sub(r"ASSETS\['step[wmtgs]\d\.snd'\]=\"[^\"]*\";\n",'',s);tot=0
with tempfile.TemporaryDirectory()as D:
    for k,x in OUT.items():
        w=f'{W or D}/{k}.wav';sf.write(w,x,SR,'PCM_16')
        d=subprocess.run([FF,'-v','error','-i',w,'-c:a','libopus','-b:a','72k','-vbr','on','-application','audio','-frame_duration','20','-map_metadata','-1','-f','ogg','-'],capture_output=True,check=True).stdout
        S_=abs(np.fft.rfft(x))**2;q=np.cumsum(S_)/S_.sum();f=np.fft.rfftfreq(len(x),1/SR);e=np.cumsum(x**2)/np.sum(x**2)
        print(k,len(x)*1000//SR,'ms',len(d),'B  loud %.1f (small speakers %.1f) peak %.2f  f25/50/75'%(loud(x),loud(hp(x,300,4)),abs(x).max()),*[int(f[np.searchsorted(q,c)]) for c in(.25,.5,.75)],' 90%% of it within %d ms'%(np.searchsorted(e,.9)*1000/SR))
        tot+=len(d);s+=f"ASSETS['{k}.snd']=\"{base64.b64encode(d).decode()}\";\n"
open(F,'w',encoding='utf8',newline='').write(s.replace('\n','\r\n') if cr else s);print(len(OUT),'sounds',tot//1024,'KB')
