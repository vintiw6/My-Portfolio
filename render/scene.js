import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {WebGLPathTracer,PhysicalSpotLight} from 'three-gpu-pathtracer';
let sd=5;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,RR=(a,b)=>a+(b-a)*R();
function tex(w,h,f,k=2){const srgb=true;const c=document.createElement('canvas');c.width=w*k;c.height=h*k;const g=c.getContext('2d');g.scale(k,k);f(g,w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
const M=(o)=>new T.MeshStandardMaterial({roughness:.8,metalness:0,...o});
function build(Lw){sd=5;const PASS=n=>Lw[n]||0;const scene=new T.Scene();
const add=(g,m,x=0,y=0,z=0,p=scene)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const box=(w,h,d,m,x,y,z,p,r=0)=>add(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cyl=(r,h,m,x,y,z,p,r2=r)=>add(new T.CylinderGeometry(r2,r,h,28),m,x,y,z,p);
const mottled=(base,amt,n=9000,s=60)=>tex(1024,1024,(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const r=RR(2,s);const q=g.createRadialGradient(0,0,0,0,0,r);const c=R()<.5?'0,0,0':'255,255,255';q.addColorStop(0,`rgba(${c},${amt*R()})`);q.addColorStop(1,`rgba(${c},0)`);g.save();g.translate(R()*w,R()*h);g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore()}});
// room
const wood=tex(1024,1024,(g,w,h)=>{for(let r=0;r<8;r++){let x=-RR(0,400);while(x<w){const l=RR(300,620),t=RR(.75,1.15);g.fillStyle=`rgb(${74*t|0},${50*t|0},${36*t|0})`;g.fillRect(x,r*128,l,128);for(let i=0;i<60;i++){g.fillStyle=`rgba(20,10,5,${RR(.03,.16)})`;g.fillRect(x+RR(0,l*.6),r*128+R()*128,RR(40,l*.6),RR(1,3))}g.fillStyle='rgba(8,4,2,.9)';g.fillRect(x+l-2,r*128,3,128);x+=l}g.fillRect(0,r*128,w,3)}});
const fl=wood.clone();fl.repeat.set(5,5);fl.needsUpdate=true;
const floor=add(new T.PlaneGeometry(12,12),M({map:fl,roughness:.42}),0,0,1);floor.rotation.x=-Math.PI/2;
const plaster=M({map:mottled('#5d6f68',.035,9000,46),roughness:.92});
const W=.0,bz=-2.0;add(new T.PlaneGeometry(10.4,3.3),plaster,0,1.65,bz);
for(const s of[-1,1]){const w=add(new T.PlaneGeometry(12,3.3),plaster,s*5.2,1.65,1);w.rotation.y=-s*Math.PI/2}
const ce=add(new T.PlaneGeometry(10.4,12),M({color:'#5a5a54'}),0,3.3,1);ce.rotation.x=Math.PI/2;
const trim=M({color:'#2c342f',roughness:.5});box(10.4,.16,.03,trim,0,.08,bz+.015);box(10.4,.05,.05,trim,0,.18,bz+.02);
// dado panelling
for(let i=-6;i<=6;i++)box(.05,.86,.02,trim,i*.8,.6,bz+.01);box(10.4,.06,.04,trim,0,1.05,bz+.02);
// desk
const dw=tex(1024,512,(g,w,h)=>{g.fillStyle='#6d4a30';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()<.6?'30,14,6':'170,120,80'},${RR(.03,.13)})`;const y=R()*h;g.beginPath();g.ellipse(R()*w,y,RR(80,420),RR(.6,2.4),RR(-.01,.01),0,7);g.fill()}});
const dm=M({map:dw,roughness:.38}),dk=M({map:dw,color:'#b9a596',roughness:.5}),brass=M({color:'#a8854a',metalness:1,roughness:.35});
const D=new T.Group();scene.add(D);box(1.85,.045,.82,dm,0,.755,0,D,.012);
for(const s of[-1,1]){box(.46,.62,.72,dk,s*.66,.42,0,D,.008);for(let i=0;i<3;i++){box(.41,.18,.02,dm,s*.66,.22+i*.2,.365,D,.006);box(.1,.012,.02,brass,s*.66,.22+i*.2,.388,D,.004)}box(.5,.1,.74,dk,s*.66,.055,0,D,.006)}
box(.88,.36,.02,dk,0,.55,-.3,D);
// computer
const be=M({color:'#c9bd9c',roughness:.55}),bd=M({color:'#a79c80',roughness:.6}),blk=M({color:'#0d0f0e',roughness:.35});
const C=new T.Group();C.position.set(0,.778,-.12);scene.add(C);
box(.56,.12,.48,be,0,.06,0,C,.012);box(.2,.018,.006,blk,.13,.07,.241,C);box(.05,.02,.01,bd,-.21,.045,.243,C,.004);for(let i=0;i<9;i++)box(.003,.05,.004,blk,-.13+i*.012,.06,.241,C);
cyl(.12,.03,bd,0,.135,0,C);
const cw=.54,ch=.44,sy=.375;
const shape=new T.Shape(),rr=(s,w,h,r)=>{s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)};
rr(shape,cw,ch,.03);const hole=new T.Path();const SW=.42,SH=.315;hole.absellipse;const hs=new T.Shape();rr(hs,SW,SH,.03);hole.setFromPoints(hs.getPoints(8).reverse());shape.holes.push(hole);
const fr=new T.ExtrudeGeometry(shape,{depth:.05,bevelEnabled:true,bevelThickness:.012,bevelSize:.012,bevelSegments:4,curveSegments:8});add(fr,be,0,sy,.13,C);
const back=new T.BoxGeometry(cw,ch,.36,1,1,1);{const p=back.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0){p.setX(i,p.getX(i)*.62);p.setY(i,p.getY(i)*.66)}back.computeVertexNormals()}add(back,be,0,sy,-.045,C);
for(let i=0;i<7;i++)box(.24,.006,.004,blk,0,sy-.206+i*0,.195,C);
box(.012,.012,.01,M({color:'#111',emissive:'#ffb347',emissiveIntensity:PASS('crt')*3}),.23,sy-.19,.2,C);
const sg=new T.PlaneGeometry(SW+.02,SH+.02,24,18);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setZ(i,-(x*x+y*y)*.42)}sg.computeVertexNormals()}
add(sg,new T.MeshStandardMaterial({color:'#08100f',roughness:.12,emissive:'#7fd4ff',emissiveIntensity:PASS('crt')*.05}),0,sy,.17,C);
// keyboard, mouse, mug, papers
const K=new T.Group();K.position.set(0,.79,.24);K.rotation.x=.06;scene.add(K);box(.5,.022,.17,be,0,0,0,K,.008);for(let r=0;r<5;r++)for(let c=0;c<16;c++){if(r==4&&c>3&&c<11)continue;box(.024,.014,.024,c==0||c>13?bd:be,-.225+c*.03,.017,-.06+r*.03,K,.003)}box(.2,.014,.024,be,0,.017,.06,K,.003);
box(.06,.024,.095,be,.36,.79,.24,scene,.011);
const mug=M({color:'#8e2f22',roughness:.25});const mg=add(new T.LatheGeometry([[0,0],[.04,0],[.042,.01],[.042,.095],[.037,.095],[.037,.012],[0,.012]].map(a=>new T.Vector2(...a)),40),mug,-.52,.778,.2);const hd=add(new T.TorusGeometry(.028,.006,10,24),mug,-.566,.828,.2);cyl(.036,.002,M({color:'#1a0d06',roughness:.1}),-.52,.858,.2);
const pw=M({color:'#cfc8b4',roughness:.9});for(let i=0;i<7;i++){const p=box(.21,.0012,.297,pw,.63+RR(-.012,.012),.779+i*.0014,.1+RR(-.01,.01));p.rotation.y=.18+RR(-.09,.09)}
for(let i=0;i<5;i++){const b=box(.24-i*.012,[.035,.028,.045,.03,.022][i],.17,M({color:['#3a4f66','#7a3526','#c2a45c','#2d4a3b','#8f8a80'][i],roughness:.7}),-.68,.778+[.0175,.049,.0855,.123,.149][i],-.12);b.rotation.y=[.1,-.06,.16,0,.22][i]}
// chair, pushed back to one side
{const G=new T.Group();G.position.set(.62,0,.98);G.rotation.y=-.62;scene.add(G);const wm=M({color:'#3a2417',roughness:.4}),lt=M({color:'#4a2318',roughness:.45});
box(.44,.05,.42,wm,0,.44,0,G,.014);box(.4,.05,.38,lt,0,.475,0,G,.022);for(const[x,z]of[[-.19,.18],[.19,.18],[-.19,-.18],[.19,-.18]]){const b=z>0;const l=cyl(.017,b?.92:.44,wm,x,b?.46:.22,z,G,.02);}
for(let i=0;i<2;i++)box(.4,.1,.022,wm,0,.86-i*.17,.18,G,.01);box(.36,.02,.02,wm,0,.2,.18,G);box(.02,.02,.34,wm,.19,.17,0,G);box(.02,.02,.34,wm,-.19,.17,0,G)}
// newspapers
const news=(t,s)=>tex(720,1024,(g,w,h)=>{g.fillStyle='#d8cfb8';g.fillRect(0,0,w,h);g.fillStyle='#1c1a17';g.textAlign='center';g.font='900 92px Georgia';g.fillText(t,w/2,104,660);g.fillRect(30,128,660,4);g.fillRect(30,146,660,2);g.font='900 66px Georgia';g.textAlign='left';s.forEach((l,i)=>g.fillText(l,30,222+i*70,660));const y0=250+s.length*62;g.fillStyle='#6b655a';g.fillRect(30,y0,420,300);g.fillStyle='#37332d';for(let i=0;i<9;i++){g.beginPath();g.arc(60+i*46,y0+210+RR(-20,20),30,0,7);g.fill();g.fillRect(34+i*46,y0+236,54,64)}g.fillStyle='rgba(30,26,22,.62)';for(let c=0;c<3;c++)for(let y=c==2?y0:y0+330;y<h-30;y+=15)g.fillRect(30+c*225,y,RR(150,205),6)});
const nt=[news('THE DAILY',['EIGHT PAPERS,','ONE STORY']),news('Morning Post',['WHO SAID','WHAT, AND HOW']),news('CITY HERALD',['THE SAME DAY','TOLD TWICE'])];
const edge=M({map:tex(256,256,(g,w,h)=>{for(let y=0;y<h;y+=2){const v=RR(120,205)|0;g.fillStyle=`rgb(${v},${v*.95|0},${v*.82|0})`;g.fillRect(0,y,w,2)}}),roughness:.95});
[[-1.72,.28,.58,.2,0],[-2.14,.02,.36,-.25,1],[-1.99,.8,.16,.3,2]].forEach(([x,z,h,a,k])=>{let y=0,i=0;while(y<h){const t=RR(.022,.05);const b=box(.31,t-.003,.42,edge,x+RR(-.012,.012),y+t/2,z+RR(-.012,.012),scene,.008);b.rotation.y=a+RR(-.07,.07);y+=t;i++}const p=add(new T.PlaneGeometry(.306,.416),M({map:nt[k],roughness:.92}),x,y+.001,z);p.rotation.set(-Math.PI/2,0,a)});
{const p=add(new T.PlaneGeometry(.31,.43,1,1),M({map:nt[0],roughness:.92,side:T.DoubleSide}),-1.4,.2,.3);p.rotation.set(-.3,.1,.02);p.position.set(-1.5,.212,.655)}
// football
{const ico=new T.IcosahedronGeometry(1,0).attributes.position,V=[];for(let i=0;i<ico.count;i++){const v=new T.Vector3().fromBufferAttribute(ico,i);if(!V.some(u=>u.distanceTo(v)<.01))V.push(v)}
const F=[];for(let i=0;i<ico.count;i+=3)F.push(new T.Vector3().fromBufferAttribute(ico,i).add(new T.Vector3().fromBufferAttribute(ico,i+1)).add(new T.Vector3().fromBufferAttribute(ico,i+2)).normalize());
const bt=tex(2048,1024,(g,w,h)=>{const im=g.createImageData(w,h),v=new T.Vector3();for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ph=x/w*6.28318,th=y/h*3.14159;v.set(-Math.cos(ph)*Math.sin(th),Math.cos(th),Math.sin(ph)*Math.sin(th));let a=-1,b=-1,pn=0;for(const u of V){const d=u.dot(v)*1.027;if(d>a){b=a;a=d;pn=1}else if(d>b)b=d}for(const u of F){const d=u.dot(v);if(d>a){b=a;a=d;pn=0}else if(d>b)b=d}const seam=a-b<.009;const s=.88+.12*Math.sin(v.x*9+v.y*5)*Math.sin(v.z*8+v.y*4);const c=seam?[38,34,30]:pn?[22,22,24]:[214*s,206*s,188*s];const i=(y*w+x)*4;im.data.set([...c,255],i)}g.putImageData(im,0,0)},1);
const b=add(new T.SphereGeometry(.15,128,80),M({map:bt,roughness:.4}),1.72,.15,.72);b.rotation.set(.35,.2,1.42)}
// framed medals
const LX=1.62,LY=1.78;{const G=new T.Group();G.position.set(LX,LY,bz);scene.add(G);
const FW=1.02,FH=.8,fw=M({map:dw,color:'#8a7466',roughness:.35}),gold=M({color:'#d9a441',metalness:.75,roughness:.32}),gd=M({color:'#a87424',metalness:.75,roughness:.42});
const vel=M({map:tex(512,400,(g,w,h)=>{g.fillStyle='#24493f';g.fillRect(0,0,w,h);for(let i=0;i<26000;i++){g.fillStyle=R()<.5?'rgba(0,0,0,.13)':'rgba(160,210,190,.06)';g.fillRect(R()*w,R()*h,1,1.6)}}),roughness:.98});
add(new T.PlaneGeometry(FW,FH),vel,0,0,.012,G);
for(const y of[-1,1])box(FW+.1,.055,.07,fw,0,y*(FH/2+.02),.035,G,.012);for(const x of[-1,1])box(.055,FH+.09,.07,fw,x*(FW/2+.02),0,.035,G,.012);
for(const y of[-1,1])box(FW-.02,.008,.03,gd,0,y*(FH/2-.012),.03,G,.003);for(const x of[-1,1])box(.008,FH-.02,.03,gd,x*(FW/2-.012),0,.03,G,.003);
const star=new T.Shape();for(let i=0;i<10;i++){const q=i%2?.021:.05,t=Math.PI/2+i*Math.PI/5;star[i?'lineTo':'moveTo'](Math.cos(t)*q,Math.sin(t)*q)}star.closePath();
const sgx=new T.ExtrudeGeometry(star,{depth:.002,bevelEnabled:true,bevelThickness:.007,bevelSize:.006,bevelSegments:3});
[[-.25,['#8e2a22','#efe3c6'],['IIIT NAYA RAIPUR','Research Intern, 2026']],[.25,['#1f3560','#d8a53c'],['CSVTU FORTE','Software Intern, 2025']]].forEach(([mx,rc,tx])=>{
 const my=-.045,rib=M({map:tex(64,256,(g,w,h)=>{g.fillStyle=rc[0];g.fillRect(0,0,w,h);g.fillStyle=rc[1];g.fillRect(26,0,12,h);g.fillRect(4,0,4,h);g.fillRect(56,0,4,h);for(let y=0;y<h;y+=2){g.fillStyle='rgba(0,0,0,.10)';g.fillRect(0,y,w,1)}}),roughness:.75,side:T.DoubleSide});
 // two ribbon tails meeting at the ring
 for(const q of[-1,1]){const g=new T.PlaneGeometry(.062,.29,1,10);const o=add(g,rib,mx+q*.052,my+.255,.03+(q>0?.006:0),G);o.rotation.z=-q*.36}
 box(.2,.03,.016,gd,mx,my+.392,.034,G,.005);
 const ring=add(new T.TorusGeometry(.017,.0045,12,32),gold,mx,my+.118,.042,G);
 const d=add(new T.CylinderGeometry(.103,.103,.014,96),gd,mx,my,.035,G);d.rotation.x=Math.PI/2;
 add(new T.TorusGeometry(.1,.0085,16,96),gold,mx,my,.043,G);add(new T.TorusGeometry(.064,.0028,10,80),gold,mx,my,.043,G);
 add(sgx,gold,mx,my,.043,G);
 for(let i=0;i<26;i++){const t=Math.PI*(-.5)+(i%2?1:-1)*(.22+(i>>1)*.205);const l=add(new T.SphereGeometry(1,14,10),gold,mx+Math.cos(t)*.082,my+Math.sin(t)*.082,.043,G);l.scale.set(.0052,.0125,.004);l.rotation.z=t+(i%2?.5:-.5)}
 const pl=add(new RoundedBoxGeometry(.36,.088,.01,3,.004),gd,mx,-.29,.02,G);
 add(new T.PlaneGeometry(.35,.08),M({map:tex(700,160,(g,w,h)=>{g.fillStyle='#c79b4a';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${R()<.5?'70,40,10':'255,230,170'},.06)`;g.fillRect(0,R()*h,w,1)}g.strokeStyle='#5d3f12';g.lineWidth=3;g.strokeRect(9,9,w-18,h-18);g.fillStyle='#3a2407';g.textAlign='center';g.font='700 50px Georgia';g.fillText(tx[0],w/2,72,640);g.font='36px Georgia';g.fillText(tx[1],w/2,124,640)}),metalness:.25,roughness:.42}),mx,-.29,.0262,G)});
// brass picture light over the frame
const tb=cyl(.017,.5,brass,0,FH/2+.13,.17,G);tb.rotation.z=Math.PI/2;box(.012,.012,.17,brass,0,FH/2+.13,.085,G,.003)}
// pinned charts
const paper=(f)=>tex(600,600,(g,w,h)=>{g.fillStyle='#ddd5c0';g.fillRect(0,0,w,h);g.strokeStyle='rgba(60,80,100,.25)';for(let i=40;i<600;i+=40){g.beginPath();g.moveTo(i,40);g.lineTo(i,560);g.moveTo(40,i);g.lineTo(560,i);g.stroke()}g.strokeStyle='#222';g.lineWidth=5;g.beginPath();g.moveTo(60,50);g.lineTo(60,540);g.lineTo(560,540);g.stroke();f(g)});
const red='#b3301f',ink='#23303c';
const CH=[paper(g=>{for(let i=0;i<60;i++){const x=R();g.fillStyle=i%5?ink:red;g.beginPath();g.arc(90+x*440,500-(x*.6+R()*.38)*420,9,0,7);g.fill()}}),paper(g=>{[.4,.62,.5,.86,.7,.34].forEach((v,i)=>{g.fillStyle=i==3?red:ink;g.fillRect(90+i*76,540-v*440,50,v*440)})}),paper(g=>{for(const[c,a]of[[ink,0],[red,1.4]]){g.strokeStyle=c;g.lineWidth=9;g.beginPath();for(let x=0;x<=460;x+=8)g.lineTo(75+x,300-Math.sin(x*.013+a)*110-x*.2+a*60);g.stroke()}}),paper(g=>{g.clearRect;g.strokeStyle=ink;g.lineWidth=6;g.strokeRect(100,140,420,300);g.beginPath();g.moveTo(310,140);g.lineTo(310,440);g.stroke();g.beginPath();g.arc(310,290,60,0,7);g.stroke();for(let i=0;i<24;i++){g.fillStyle=i%3?ink:red;g.beginPath();g.arc(330+R()*170,160+R()*260,RR(5,15),0,7);g.fill()}})];
const PX=-1.62;[[0,PX-.33,2.02,.03],[1,PX+.16,2.06,-.05],[2,PX+.1,1.55,.04],[3,PX-.37,1.5,-.03]].forEach(([k,x,y,a],i)=>{const p=add(new T.PlaneGeometry(.42,.42),M({map:CH[k],roughness:.95}),x,y,bz+.012+i*.003);p.rotation.set(-.012,0,a);add(new T.SphereGeometry(.012,16,12),M({color:red,roughness:.3}),x,y+.18,bz+.028)});
// pendant
const PZ=.12,PY=2.18;cyl(.006,1.2,blk,0,PY+.62,PZ);const sm=M({color:'#1d2b26',roughness:.35,side:T.DoubleSide});add(new T.LatheGeometry([[.03,.17],[.05,.16],[.07,.12],[.24,0],[.25,-.012]].map(a=>new T.Vector2(...a)),64),sm,0,PY,PZ);add(new T.LatheGeometry([[.04,.15],[.06,.11],[.232,0]].map(a=>new T.Vector2(...a)),64),M({color:'#e8dcc0',side:T.DoubleSide,emissive:'#ffc98a',emissiveIntensity:PASS('lamp')*1.6}),0,PY-.004,PZ);
add(new T.SphereGeometry(.036,24,16),M({color:'#000',emissive:'#ffdca8',emissiveIntensity:PASS('lamp')*14}),0,PY+.03,PZ);
// lights, one set for each render
function spot(c,i,from,to,ang,pen,rad=.05){const l=new PhysicalSpotLight(c,i);l.position.set(...from);l.target.position.set(...to);l.angle=ang;l.penumbra=pen;l.radius=rad;l.decay=2;scene.add(l,l.target)}
if(PASS('lamp'))spot('#ffc488',26*PASS('lamp'),[0,PY-.03,PZ],[0,0,PZ],1.12,.55,.05);
if(PASS('crt')){spot('#8fd2ff',1.5*PASS('crt'),[0,.778+sy,.09],[0,.5,2],1.35,.6,.12);spot('#8fd2ff',.9*PASS('crt'),[0,.9+sy,.16],[0,.75,.32],1.1,.9,.1)}
if(PASS('news'))spot('#ffe0b8',14*PASS('news'),[-1.1,2.5,1.9],[-1.8,.3,.35],.33,.8,.06);
if(PASS('ball'))spot('#ffe0b8',12*PASS('ball'),[1.1,2.4,2.0],[1.72,.12,.72],.27,.8,.05);
if(PASS('charts'))spot('#ffdcae',7*PASS('charts'),[-1.62,2.95,-1.1],[PX-.08,1.55,bz],.62,.8,.05);
if(PASS('medals'))spot('#ffe2b8',6*PASS('medals'),[LX,2.95,-1.0],[LX,LY-.05,bz],.5,.8,.05);
return{scene,SW,SH,sy,bz,PX,LX,LY,PY,PZ}}
const FCAM=()=>{const c=new T.PerspectiveCamera(32,16/9,.1,50);c.position.set(0,1.62,5.5);c.lookAt(0,1.22,0);c.updateMatrixWorld();return c};
const enc=f=>{const u=new Uint8Array(f.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
let r,p;
window.job=async({w,h,spp,ms,lights,view})=>{if(!r){r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});r.toneMapping=T.NoToneMapping;p=new WebGLPathTracer(r);p.renderToCanvas=false;p.dynamicLowRes=false;p.minSamples=0;p.bounces=5;p.filterGlossyFactor=.6;p.tiles.set(3,3);p.textureSize.set(2048,2048);p.renderDelay=0;p.fadeDuration=0;p.rasterizeScene=false}
 r.setSize(w,h,false);const S=build(lights),{scene}=S,cam=FCAM();if(view)cam.setViewOffset(1600,900,view[0]*1600,view[1]*900,(view[2]-view[0])*1600,(view[3]-view[1])*900);cam.updateProjectionMatrix();scene.updateMatrixWorld(true);p.setScene(scene,cam);p.reset();
 const gl=r.getContext(),px=new Uint8Array(4),wait=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);p.renderSample();wait();const t=performance.now();
 while(p.samples<spp&&performance.now()-t<ms){p.renderSample();wait();await new Promise(q=>setTimeout(q,0))}
 const b=new Float32Array(w*h*4);r.readRenderTargetPixels(p.target,0,0,w,h,b);const three=q=>{const c=new Float32Array(w*h*3);for(let i=0;i<w*h;i++)for(let k=0;k<3;k++)c[i*3+k]=q[i*4+k];return enc(c)};
 const out={spp:p.samples,t:performance.now()-t,rgb:three(b)};
 const rt=new T.WebGLRenderTarget(w,h,{type:T.FloatType,samples:4}),g=fn=>{const old=new Map();scene.traverse(o=>{if(o.isMesh){old.set(o,o.material);o.material=fn(o.material)}});scene.background=new T.Color(0);r.setRenderTarget(rt);r.clear();r.render(scene,cam);r.readRenderTargetPixels(rt,0,0,w,h,b);old.forEach((m,o)=>o.material=m);r.setRenderTarget(null);return three(b)};
 out.albedo=g(m=>new T.MeshBasicMaterial({map:m.map,color:m.color,side:m.side}));out.normal=g(m=>new T.MeshNormalMaterial({side:m.side}));rt.dispose();
 const fc=FCAM(),pr=(x,y,z)=>{const v=new T.Vector3(x,y,z).project(fc);return[(v.x+1)/2,(1-v.y)/2]},bx=(a,b)=>{let q=[9,9,-9,-9];for(const x of[a[0],b[0]])for(const y of[a[1],b[1]])for(const z of[a[2],b[2]]){const p=pr(x,y,z);q=[Math.min(q[0],p[0]),Math.min(q[1],p[1]),Math.max(q[2],p[0]),Math.max(q[3],p[1])]}return q};
 const{SW,SH,sy,bz,PX,LX,LY,PY,PZ}=S,zz=.065;out.meta={screen:[...pr(-SW/2,.778+sy+SH/2,zz),...pr(SW/2,.778+sy-SH/2,zz)],lampY:pr(0,PY,PZ)[1],boxes:{news:bx([-2.32,0,.1],[-1.4,.62,.9]),ball:bx([1.56,0,.6],[1.88,.31,.8]),charts:bx([PX-.6,1.28,bz],[PX+.4,2.28,bz]),medals:bx([LX-.57,LY-.46,bz],[LX+.57,LY+.46,bz]),crt:bx([-.28,.77,.1],[.28,1.38,.1])}};
 scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.map&&o.material.map.dispose();o.material.dispose()}});return out};
