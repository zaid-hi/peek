"""Shrinks textures to webp and wraps every asset as base64 JS so the game opens by double-click. Usage: pack.py RAW_DIR DATA_DIR"""
import sys,base64,io,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
R,D=sys.argv[1]+'/',sys.argv[2]+'/'
def webp(f,s,q=80,crop=None):
    im=Image.open(R+f).convert('RGB')
    if crop:im=im.crop((0,0,im.width,int(im.height*crop)))
    im=im.resize(s if isinstance(s,tuple) else (s,s*im.height//im.width),Image.LANCZOS);b=io.BytesIO();im.save(b,'WEBP',quality=q,method=4);return b.getvalue()
raw=lambda f:open(R+f,'rb').read()
J={'surf':{},'models':{},'sky':{}}
for t in ['blue_plaster_weathered','red_plaster_weathered','concrete_wall_008','worn_plaster_wall','yellow_plaster','concrete_pavers_02','hangar_concrete_floor','box_profile_metal_sheet','painted_metal_shutter','rosewood_veneer1','wood_plank_wall']:
    J['surf'][t+'_d']=(f'tx/{t}_d.jpg',1024,80);J['surf'][t+'_n']=(f'tx/{t}_n.jpg',1024,80);J['surf'][t+'_a']=(f'tx/{t}_a.jpg',512,75)
M=J['models']
for g in ['service_pistol','bolt_action_rifle_7_62','rifle','soldier','wooden_military_crate','Barrel_01','concrete_road_barrier_02']:M[g+'.glb']=f'out/{g}.glb'
p='ph/service_pistol/textures/service_pistol_';b='ph/bolt_action_rifle_7_62/textures/bolt_action_rifle_7_62_'
for k,n in(('diff','d'),('nor_gl','n'),('arm','a')):
    M['pistol_'+n]=(p+k+'_1k.jpg',1024,82);M['bolt_'+n]=(b+k+'_1k.jpg',1024,82);M['boltx_'+n]=(b+'accesories_'+k+'_1k.jpg',512,80)
    M['mcrate_'+n]=(f'ph/wooden_military_crate/textures/wooden_military_crate_{k}_1k.jpg',1024,78);M['barrel_'+n]=(f'ph/Barrel_01/textures/Barrel_01_explosive_{k}_1k.jpg',512,80);M['barrier_'+n]=(f'ph/concrete_road_barrier_02/textures/concrete_road_barrier_02_{k}_1k.jpg',1024,78)
for n,f,s in[('body_d','body_color_acu',1024),('body_n','body_normal',1024),('equip_d','equipment_color_acu',512),('equip_n','equipment_normal',512),('head_d','head_color',512),('helmet_d','helmet_color_acu',512),('helmet_n','helmet_normal',512)]:M['sol_'+n]=(f'sol/sm005_{f}.tga',s,82)
J['sky']={'sky0':('tx/kloofendal_48d_partly_cloudy_puresky.jpg',(4096,1100),84,.537),'sky1':('tx/qwantani_late_afternoon_puresky.jpg',(4096,1100),84,.537)}
def one(v):return raw(v) if isinstance(v,str) else webp(*v)
with ThreadPoolExecutor(8) as ex:
    for n,d in J.items():
        r=list(ex.map(one,d.values()));open(D+n+'.js','w').write('window.ASSETS=window.ASSETS||{};\n'+''.join(f"ASSETS['{k}']=\"{base64.b64encode(x).decode()}\";\n" for k,x in zip(d,r)))
