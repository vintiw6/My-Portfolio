# Copy finished renders into the site, plus the positions and the still / share pictures.
import json,sys,os,shutil,numpy as np
from PIL import Image
src,site='out','..';os.chdir(os.path.dirname(os.path.abspath(__file__)))
m=json.load(open(src+'/meta.json'));V={j['name'][5:]:j['view'] for j in json.load(open('jobs.json')) if 'view' in j}
G=dict(lamp=3.4,crt=3.2,news=3.2,ball=3.2,charts=2.4,medals=2.6) # same numbers as GAIN in scene.ts
rd=lambda o:json.loads(json.dumps(o),parse_float=lambda x:round(float(x),5))
json.dump(rd({'screen':m['screen'],'lampY':m['lampY'],'boxes':m['boxes'],'near':V}),open(site+'/src/components/room/layout.json','w',newline='\n'),indent=2)
out=site+'/public/room/';acc=0
for n in G:
    f=f'{src}/{n}.webp'
    shutil.copy(f,out+n+'.webp')
    x=(np.asarray(Image.open(f).convert('RGB').resize((1600,900)))/255.)**2.2;acc=acc+np.minimum(x,.97)/(1-np.minimum(x,.97))*G[n]*{'lamp':.8,'crt':1}.get(n,.25)
for n in V:
    if os.path.exists(f'{src}/near-{n}.webp'):shutil.copy(f'{src}/near-{n}.webp',out+f'near-{n}.webp')
c=acc*(2.51*acc+.03)/(acc*(2.43*acc+.59)+.14);im=Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8))
im.save(out+'still.webp',quality=80);im.resize((1200,675)).crop((0,22,1200,652)).save(out+'share.jpg',quality=86)
print(sum(os.path.getsize(out+f) for f in os.listdir(out))//1024,'KB')
