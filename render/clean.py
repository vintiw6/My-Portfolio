# Clean up render noise using the colour and surface-direction guides, then save each light as an image.
import numpy as np,json,sys
import os
os.chdir(os.path.dirname(os.path.abspath(__file__)));D='out'
from PIL import Image
JB=sys.argv.pop(1);m=json.load(open(f'{D}/{JB}.json'));w,h=m['w'],m['h'];L=lambda n:np.nan_to_num(np.fromfile(f'{D}/{JB}.{n}',np.float32).reshape(h,w,3)[::-1]).copy()
A=np.clip(L('albedo'),0,1);N=L('normal');A=np.maximum(A,.012)
def sh(a,dy,dx):
    p=np.pad(a,((abs(dy),)*2,(abs(dx),)*2,(0,0)),'edge');return p[abs(dy)+dy:abs(dy)+dy+h,abs(dx)+dx:abs(dx)+dx+w]
def clean(x):
    # fireflies: limit each pixel by its neighbours
    nb=np.stack([sh(x,a,b).max(2) for a in(-1,0,1) for b in(-1,0,1) if a or b]);cap=np.sort(nb,0)[5]*1.4+4e-4
    v=x.max(2);x=x*np.minimum(1,cap/np.maximum(v,1e-6))[...,None]
    y=x/A
    def smooth(y,s,ref,k_l):
        acc=np.zeros_like(y);W=np.zeros((h,w,1),np.float32)
        for a in(-2,-1,0,1,2):
            for b in(-2,-1,0,1,2):
                k=[.375,.25,.0625][abs(a)]*[.375,.25,.0625][abs(b)]
                e=((sh(N,a*s,b*s)-N)**2).sum(2,keepdims=True)*60+((sh(A,a*s,b*s)-A)**2).sum(2,keepdims=True)*(260/s)
                if ref is not None:e=e+(sh(ref,a*s,b*s)-ref)**2*k_l
                wt=k*np.exp(-e);acc+=wt*sh(y,a*s,b*s);W+=wt
        return acc/W
    # Judge brightness on a smoothed copy, so speckles are not mistaken for detail.
    g=smooth(smooth(y,1,None,0),2,None,0);ref=np.log(g.mean(2,keepdims=True)+4e-3)
    for s in(1,2,4,8,16):y=smooth(y,s,ref,5)
    return y*A
for a in sys.argv[1:]:
    n,e=a.split(':');x=clean(L('rgb'))*float(e);x=x/(1+x)          # soft highlight roll-off, undone in the page
    x=np.clip(x,0,1)**(1/2.2)*255+np.random.default_rng(1).random((h,w,1))-.5
    Image.fromarray(np.clip(x,0,255).astype(np.uint8)).save(f'{D}/{JB}.webp',quality=97,method=6);print(n,x.mean())
