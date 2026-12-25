"""Wraps the modelled guns as base64 JS. Usage: pack_guns.py GLB_DIR DATA_DIR"""
import sys,base64
R,D=sys.argv[1]+'/',sys.argv[2]+'/'
open(D+'guns.js','w').write('window.ASSETS=window.ASSETS||{};\n'+''.join(f"ASSETS['{g}.glb']=\"{base64.b64encode(open(R+g+'.glb','rb').read()).decode()}\";\n" for g in ['ak','m4','m4s','awp','mp9','p90','glock','usp','deagle']))
