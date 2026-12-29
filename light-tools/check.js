const {S,PLAN}=require('./export.js');const {a,b,c,d}=ERF3555.SURVEY;
// 1. inside the erf
const poly=[a,b,c,d];const inside=(x,z)=>poly.every((p,i)=>{const q=poly[(i+1)%4];return (q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])>=-1e-6});
let out={},maxY=0;for(const k in S.buckets){const P=S.buckets[k].pos;for(let i=0;i<P.length;i+=3){if(!inside(P[i],P[i+2])&&!(P[i]>15.8&&P[i]<20.6&&P[i+2]<-2.4&&P[i+2]>-4.6))(out[k]=out[k]||[]).push([P[i],P[i+1],P[i+2]]);maxY=Math.max(maxY,P[i+1])}}
console.log('outside erf:',Object.entries(out).map(([k,v])=>k+' '+v.length+' e.g. '+v[0].map(x=>x.toFixed(2))).join(' | ')||'none','max height',maxY.toFixed(2));
// 2. can a person walk from the street into every room (same collision code as the page)
const src=require('fs').readFileSync(require('path').join(__dirname,'../app.js'),'utf8'),pick=(s,e)=>src.slice(src.indexOf(s),src.indexOf(e));
const {hit,ground,free}=new Function('S',pick('const RAD','    function step')+'return {hit,ground,free}')(S);
const g=.05,seen=new Set(),key=(i,j,y)=>i+','+j+','+(y>2.2?1:y>.4?2:0);const q=[[Math.round(19/g),Math.round(8.8/g),0]];seen.add(key(...q[0]));
const byKey=new Map();while(q.length){const [i,j,y]=q.pop();byKey.set(key(i,j,y),y);for(const [e,f] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=(i+e)*g,z=(j+f)*g;if(x<-3||x>24||z<-1||z>22)continue;const h=ground(x,z,y);if(!free(x,z)||hit(x,z,h))continue;const k=key(i+e,j+f,h);if(!seen.has(k)){seen.add(k);q.push([i+e,j+f,h])}}}
for(const r of S.rooms){let n=0,t=0;for(const R of r.rects)for(let x=R[0]+.05;x<R[2];x+=g)for(let z=R[1]+.05;z<R[3];z+=g){t++;if(seen.has(key(Math.round(x/g),Math.round(z/g),r.lv?3.15:.15)))n++}
 const y=r.y||(r.lv?3.15:.15),bad=hit(r.at[0],r.at[1],y)||!seen.has(key(Math.round(r.at[0]/g),Math.round(r.at[1]/g),y));console.log((r.unit+' '+r.name).padEnd(26),(n/t*100).toFixed(0)+'% walkable',bad?'START BLOCKED':'')}
for(const [n,x,z,y] of [['balcony A',2.6,5.5,3.13],['balcony B',2.6,17,3.13],['roof terrace',9.5,9.6,3.45],['roof fire',7.4,11.2,3.45],['roof braai',13.8,10.8,3.45],['terrace A',2.6,5,.13],['terrace B',2.6,16,.13],['lawn',9,1.5,.05],['beach',-2,10.8,0],['braai',5.0,1.5,.13],['table A',2.5,2.6,.13],['kitchen door A',7.1,2.7,.13],['bin A',16.8,.8,.07],['unit A front door',13.8,5.7,.13],['beach opening A',.9,5.4,.13],['beach opening B',.9,11.65,.13],['north gate',15.75,.15,.07],['north strip',15.7,-.6,0]])console.log(n,seen.has(key(Math.round(x/g),Math.round(z/g),y)));
// 3. overlaps between furniture
const L=S.items.filter(t=>t.name!=='Toilet'||1).map(t=>{const C=Math.abs(Math.cos(t.a)),s=Math.abs(Math.sin(t.a)),w=t.w*C+t.d*s,D=t.w*s+t.d*C;return{n:t.name,y:t.y,x0:t.x-w/2,x1:t.x+w/2,z0:t.z-D/2,z1:t.z+D/2}});
for(let i=0;i<L.length;i++)for(let j=0;j<i;j++){const A=L[i],B=L[j];if(Math.abs(A.y-B.y)>.5||[A.n,B.n].sort().join()==='Dining chair,Round table')continue;const ox=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0),oz=Math.min(A.z1,B.z1)-Math.max(A.z0,B.z0);if(ox>.06&&oz>.06)console.log('overlap',A.n,B.n,ox.toFixed(2),oz.toFixed(2))}
for(const t of L)for(const w of S.plan[t.y>2.2?1:0].walls){const ox=Math.min(t.x1,w[2])-Math.max(t.x0,w[0]),oz=Math.min(t.z1,w[3])-Math.max(t.z0,w[1]);if(ox>.04&&oz>.04)console.log('in wall',t.n,w.map(v=>+v.toFixed(2)).join(),ox.toFixed(2),oz.toFixed(2))}
for(const u of ['A','B','S'])console.log(u,'bedrooms',S.rooms.filter(r=>r.unit===u&&/edroom/.test(r.name)).length,'m2 inside',S.rooms.filter(r=>r.unit===u&&!r.out&&!/arage/.test(r.name)).reduce((s,r)=>s+r.area,0).toFixed(1));
