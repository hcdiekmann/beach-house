const fs=require('fs'),D=require('path').join(__dirname,'../');global.THREE=require('three');
global.makeBuilder=require(D+'builder.js');Object.assign(global,require(D+'house.js'));
global.ERF3555=eval(fs.readFileSync(D+'site-data.js','utf8')+';ERF3555');
// load as one script, like the page does
const src=['builder.js','house.js','cars.js','interior.js','garden.js','scene.js'].map(f=>fs.readFileSync(D+f,'utf8').replace(/^if \(typeof module.*$/m,'')).join('\n');
const {S,ALBEDO,TWO_SIDED,PLAN}=new Function('THREE','ERF3555',src+';return {S:buildAll(THREE),ALBEDO,TWO_SIDED,PLAN}')(THREE,ERF3555);
module.exports={S,PLAN};
if(require.main===module){
 const F=[],I=[];let nv=0,nt=0;const pos=[],nor=[],smp=[],tri=[],mat=[],alb=[],flag=[];let mi=0;const names=[];
 for(const k in S.buckets){const b=S.buckets[k];if(!(k in ALBEDO))throw k;for(let i=0;i<b.pos.length;i++){pos.push(b.pos[i]);nor.push(b.nor[i]);smp.push(b.smp[i]);if(!isFinite(b.pos[i])||!isFinite(b.nor[i]))throw 'nan '+k;}
  const a=ALBEDO[k];for(let i=0;i<b.idx.length;i+=3){tri.push(b.idx[i]+nv,b.idx[i+1]+nv,b.idx[i+2]+nv);mat.push(mi);}
  alb.push(...(a||[0,0,0]));flag.push(a?(TWO_SIDED.includes(k)?1:0):2);names.push([k,b.pos.length/3]);nv+=b.pos.length/3;mi++;}
 // context proxies: 3 extra materials
 const add=(m,q)=>{const s=pos.length/3;q.forEach(p=>{pos.push(...p);nor.push(0,1,0);smp.push(0,-999,0)});tri.push(s,s+1,s+2,s,s+2,s+3);mat.push(m)
  ;mat.push(m)};
 alb.push(.42,.35,.26, .6,.57,.5);flag.push(1,1);const Y=-0.03;add(mi,[[-6,Y,60],[60,Y,60],[60,Y,-40],[-6,Y,-40]]);add(mi,[[-82,-4,60],[-6,Y,60],[-6,Y,-40],[-82,-4,-40]]);
 const bx=(x0,z0,x1,z1,h)=>{add(mi+1,[[x0,0,z0],[x1,0,z0],[x1,h,z0],[x0,h,z0]]);add(mi+1,[[x0,0,z1],[x1,0,z1],[x1,h,z1],[x0,h,z1]]);add(mi+1,[[x0,0,z0],[x0,0,z1],[x0,h,z1],[x0,h,z0]]);add(mi+1,[[x1,0,z0],[x1,0,z1],[x1,h,z1],[x1,h,z0]]);add(mi+1,[[x0,h,z0],[x1,h,z0],[x1,h,z1],[x0,h,z1]])};
 bx(2,-17.7,18,-5.8,3.1);bx(1.3,26,20.1,40,6.3);
 const w=(f,A,T)=>fs.writeFileSync('/tmp/w/'+f,Buffer.from(new T(A).buffer));
 w('pos',pos,Float32Array);w('nor',nor,Float32Array);w('smp',smp,Float32Array);w('tri',tri,Uint32Array);w('mat',mat,Uint32Array);w('alb',alb,Float32Array);w('flag',flag,Uint32Array);
 w('lamps',S.lamps.flatMap(l=>[...l.p,...l.c,l.day?1:0]),Float32Array);w('n',[nv],Uint32Array);
 console.log(nv,tri.length/3,S.lamps.length,names.sort((a,b)=>b[1]-a[1]).slice(0,14).join(' '));
}
