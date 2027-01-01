"""Cuts data/models.js, guns.js, knives.js, surf.js, sky.js and snd.js into the pieces the game downloads (data/p) and lists them in data/parts.js, with the characters' pieces (tools/pack_chars.py).
The big files stay the source: the other tools write those. stamp.py runs this, so it only has to be run by hand to look at a change. Usage: split.py GAME_DIR"""
import sys,re,os,hashlib;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
GUNS=['ak','m4','m4s','awp','scout','mp9','p90','usp','glock','p250','deagle']
OWN={'t_ak':'ak','t_m4':'m4','t_awp':'awp','t_scout':'scout','t_big':'deagle'}      # echoes only one gun has
LATE=re.compile(r'kill[bh][2-5]$|(pin|glass|whoomp|throw|burn|sizzle)$')            # second kill onwards, molotov
UNUSED=re.compile(r'box_profile_metal_sheet_|hangar_concrete_floor_')
FINE=re.compile(r'(plastered_wall|damaged_plaster|barrier|mcrate|sol_body|sol_equip|sol_helmet)_n$')      # relief a first visitor can do without for a second
PROP={'wooden_military_crate.glb':'mcrate','Barrel_01.glb':'barrel','concrete_road_barrier_02.glb':'barrier','soldier.glb':'soldier'}
def part(f,k):
    """the piece an asset goes into"""
    if UNUSED.match(k):return None
    if FINE.match(k):return 'fine'
    if k.startswith('rosewood'):return 'g_ak'      # only its stock is wood
    if k in PROP:return PROP[k]
    if k.startswith('sol_'):return 'soldier'
    if f=='fan':
        if k.startswith('paint') or k=='crest.glb':return 'g_awp' if k in ('paint72','paint73') else 'g_ak'
        return 'k_'+k[:3]
    if f=='knives':return 'k_'+k[:-4]
    if f=='guns':return 'g_'+re.sub(r'(\.glb|_ao)$','',k)
    if f=='snd':
        n=k[:-4];g=OWN.get(n) or next((g for g in GUNS if re.fullmatch(g+'[1-4]',n)),None)
        return 'g_'+g if g else 'snd2' if LATE.match(n) else 'snd'
    return k if f=='sky' else re.sub(r'_[dna]$','',k)
def split(D):
    P={}
    for f in('models','guns','knives','fan','surf','sky','snd'):
        for k,v in re.findall(r"ASSETS\['([^']+)'\]=\"([^\"]*)\"",open(f'{D}/data/{f}.js',encoding='utf8').read()):
            p=part(f,k)
            if p:P.setdefault(p,[]).append((k,v))
    os.makedirs(D+'/data/p',exist_ok=True);out=[]
    # the characters (c_...) are written by tools/pack_chars.py, one piece each: they stay as they are and are only listed, and only those in the game (CHARS_ON in js/chars.js)
    import check_chars;T=check_chars.table(D);ON=check_chars.listed(D);game={'c_'+c['k'] for c in T if c['id'] in ON and not c.get('off')}
    chars=sorted(f[:-3] for f in os.listdir(D+'/data/p') if re.fullmatch(r'c_\w+\.js',f));own=[p for p in chars if p in game]
    for f in os.listdir(D+'/data/p'):
        if f.endswith('.js') and f[:-3] not in P and f[:-3] not in chars:os.remove(f'{D}/data/p/{f}')
    for p in sorted(P):
        s=(f"ASSETS['#{p}']=1;\n"+''.join(f"ASSETS['{k}']=\"{v}\";\n" for k,v in P[p])).encode();f=f'{D}/data/p/{p}.js'
        if not os.path.exists(f) or open(f,'rb').read().replace(b'\r\n',b'\n')!=s:open(f,'wb').write(s)
        out.append(f"{p}:['{hashlib.sha256(s).hexdigest()[:8]}',{round(len(s)/1000)},'{' '.join(k for k,_ in P[p])}']")
    for p in own:
        s=open(f'{D}/data/p/{p}.js','rb').read().replace(b'\r\n',b'\n');out.append(f"{p}:['{hashlib.sha256(s).hexdigest()[:8]}',{round(len(s)/1000)},'{' '.join(re.findall(r"ASSETS\['([^'#][^']*)'\]=",s.decode()))}']")
    s=('// made by tools/split.py: the pieces in data/p, each with its version, size in KB and what is inside\nconst PARTS={\n '+',\n '.join(out)+'};\n').encode();f=D+'/data/parts.js'
    if not os.path.exists(f) or open(f,'rb').read().replace(b'\r\n',b'\n')!=s:open(f,'wb').write(s)
    print(len(P),'pieces,',len(own),'characters')
if __name__=='__main__':split(sys.argv[1])
