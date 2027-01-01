"""Gives every script and stylesheet in index.html and listen.html its own version, taken from what is in the file.
Cuts the big data files into the pieces the game downloads first (split.py). After an update, players download again only the files that changed. Run before every publish. Usage: stamp.py GAME_DIR"""
import sys,re,os,hashlib;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import split,check_chars
check_chars.sync(sys.argv[1])      # only the characters on CHARS_ON (js/chars.js) are shipped: the others come from and go back to the branch characters-archive
check_chars.check(sys.argv[1],True);split.split(sys.argv[1])      # a character whose hit areas are not the soldier's stops the publish here
D=sys.argv[1]+'/'
def tag(m):
    b=open(D+m[2],'rb').read().replace(b'\r\n',b'\n');return f'{m[1]}="{m[2]}?v={hashlib.sha256(b).hexdigest()[:8]}"'
for f in('index.html','listen.html'):
    s=open(D+f,encoding='utf8',newline='').read();n=re.sub(r'(src|href)="((?:js|data|vendor)/[\w./-]+\.js|style\.css)(?:\?v=\w+)?"',tag,s)
    if n!=s:open(D+f,'w',encoding='utf8',newline='').write(n)
    print(f,len(re.findall(r'\?v=[0-9a-f]{8}"',n)),'files stamped')
