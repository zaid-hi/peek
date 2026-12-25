"""Rebuilds data/surf.js: keeps the surfaces still in use and adds new ones from Poly Haven 1k jpgs. Usage: pack_surf.py JPG_DIR DATA_DIR"""
import sys,re,io,base64
from PIL import Image
R,D=sys.argv[1]+'/',sys.argv[2]+'/'
s=open(D+'surf.js',encoding='utf8').read();old=dict(re.findall(r"ASSETS\['([^']+)'\]=\"([^\"]*)\"",s))
keep=['concrete_wall_008','concrete_pavers_02','box_profile_metal_sheet','painted_metal_shutter','rosewood_veneer1'];out={k:v for k,v in old.items() if k[:-2] in keep or k=='hangar_concrete_floor_a'}
def webp(f,size,q):
    b=io.BytesIO();Image.open(R+f+'.jpg').convert('RGB').resize((size,size),Image.LANCZOS).save(b,'WEBP',quality=q,method=6);return base64.b64encode(b.getvalue()).decode()
# colour size and quality, bumps size and quality
for n,a,b,c,d in[('plastered_wall',512,72,1024,70),('damaged_plaster',1024,72,1024,70),('rock_tile_floor',1024,74,1024,72),('asphalt_04',1024,70,512,72),('weathered_brown_planks',1024,72,512,76),('clay_roof_tiles_02',512,74,512,76)]:
    out[n+'_d']=webp(n+'_d',a,b);out[n+'_n']=webp(n+'_n',c,d)
open(D+'surf.js','w',encoding='utf8',newline='\n').write('window.ASSETS=window.ASSETS||{};\n'+''.join(f"ASSETS['{k}']=\"{v}\";\n" for k,v in out.items()))
print(sum(map(len,out.values()))*3//4000,'KB',{k:len(v)*3//4000 for k,v in out.items() if k not in old})
