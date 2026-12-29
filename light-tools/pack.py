# Turns the output of bake.cpp (/tmp/w/parts) into ../light.js: 28 byte planes, each stored as differences from vertex to vertex, then deflated.
# Planes: sky r g b, lamps, strongest sun, sun colour r/g and b/g, then the 21 sun positions as a share of the strongest one.
import numpy as np, base64, json, os, zlib
K=21; p=np.nan_to_num(np.fromfile('/tmp/w/parts',np.float32).reshape(-1,9+K)); n=len(p)
root=lambda x,m,s=255: np.round(np.clip(x/m,0,1)**(1/3)*s).astype(np.uint8)
s=p[:,9:]; q=np.ceil(np.clip(s.max(1)/16,0,1)**(1/3)*255).astype(np.uint8); pk=(q/255.)**3*16; g=p[:,7]
ratio=np.round(np.sqrt(np.clip(s/np.maximum(pk[:,None],1e-6),0,1))*63).astype(np.uint8)
ch=np.stack([p[:,6]/np.maximum(g,1e-6),p[:,8]/np.maximum(g,1e-6)],1).clip(0,3); ch[g<1e-6]=1
l=p[:,3:6]; tint=l[l.max(1)>.05]; tint=(tint/tint.max(1)[:,None]).mean(0)
planes=np.concatenate([root(p[:,:3],8),root(l.max(1),8)[:,None],q[:,None],np.round(ch/3*127).astype(np.uint8),ratio],1).T
d=np.diff(planes,axis=1,prepend=0).astype(np.uint8); z=zlib.compressobj(9,zlib.DEFLATED,15); blob=z.compress(d.tobytes())+z.flush()
out=os.path.dirname(os.path.abspath(__file__))+'/../light.js'
open(out,'w').write('/* Precalculated light per vertex, split into sky, lamps and sunlight for 21 sun positions. Rebuild whenever the geometry changes. */\nconst LIGHT = '+json.dumps(dict(n=n,lamp=[round(float(x),4) for x in tint],data=base64.b64encode(blob).decode()))+';\n')
print('vertices',n,'MB',round(os.path.getsize(out)/1e6,1))
