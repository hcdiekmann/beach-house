#include <bits/stdc++.h>
#include <thread>
#include <atomic>
using namespace std; typedef unsigned u;
struct V{float x,y,z;V operator+(V b)const{return{x+b.x,y+b.y,z+b.z};}V operator-(V b)const{return{x-b.x,y-b.y,z-b.z};}V operator*(float s)const{return{x*s,y*s,z*s};}V operator*(V b)const{return{x*b.x,y*b.y,z*b.z};}};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}V cr(V a,V b){return{a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}V nm(V a){return a*(1/sqrtf(dot(a,a)));}
template<class T>vector<T> rd(const char*n){ifstream f(string("/tmp/w/")+n,ios::binary);vector<char>c((istreambuf_iterator<char>(f)),{});vector<T>v(c.size()/sizeof(T));memcpy(v.data(),c.data(),c.size());return v;}
vector<float>P,N,S,A,L;vector<u>T,M,FL;
struct Tr{V a,e1,e2,n;u m;u v[3];};vector<Tr>tr;struct Nd{V lo,hi;int l,n;};vector<Nd>nd;
void build(int i,int s,int e){V lo{1e9,1e9,1e9},hi{-1e9,-1e9,-1e9},cl=lo,ch=hi;auto g=[](V&l,V&h,V p){l={min(l.x,p.x),min(l.y,p.y),min(l.z,p.z)};h={max(h.x,p.x),max(h.y,p.y),max(h.z,p.z)};};
 for(int k=s;k<e;k++){auto&t=tr[k];g(lo,hi,t.a);g(lo,hi,t.a+t.e1);g(lo,hi,t.a+t.e2);g(cl,ch,t.a+(t.e1+t.e2)*(1/3.f));}nd[i].lo=lo;nd[i].hi=hi;if(e-s<=4){nd[i].l=s;nd[i].n=e-s;return;}
 // binned SAH
 float best=1e30;int ba=-1,bb=0;const int K=16;auto C=[](const V&v,int a){return a==0?v.x:a==1?v.y:v.z;};
 for(int a=0;a<3;a++){float c0=C(cl,a),c1=C(ch,a);if(c1-c0<1e-6)continue;V bl[K],bh[K];int bn[K]={};for(int k=0;k<K;k++){bl[k]={1e9,1e9,1e9};bh[k]={-1e9,-1e9,-1e9};}
  for(int k=s;k<e;k++){auto&t=tr[k];int b=min(K-1,(int)((C(t.a+(t.e1+t.e2)*(1/3.f),a)-c0)/(c1-c0)*K));bn[b]++;g(bl[b],bh[b],t.a);g(bl[b],bh[b],t.a+t.e1);g(bl[b],bh[b],t.a+t.e2);}
  auto ar=[](V l,V h){V d=h-l;return d.x*d.y+d.y*d.z+d.z*d.x;};float ra[K];V l{1e9,1e9,1e9},h{-1e9,-1e9,-1e9};int n=0;for(int k=K-1;k>0;k--){if(bn[k]){g(l,h,bl[k]);g(l,h,bh[k]);n+=bn[k];}ra[k]=n?ar(l,h)*n:0;}
  l={1e9,1e9,1e9};h={-1e9,-1e9,-1e9};n=0;for(int k=0;k<K-1;k++){if(bn[k]){g(l,h,bl[k]);g(l,h,bh[k]);n+=bn[k];}float c=(n?ar(l,h)*n:0)+ra[k+1];if(n&&n<e-s&&c<best){best=c;ba=a;bb=k;}}}
 int m;if(ba<0)m=(s+e)/2;else{float c0=C(cl,ba),c1=C(ch,ba);m=partition(tr.begin()+s,tr.begin()+e,[&](Tr&t){return min(K-1,(int)((C(t.a+(t.e1+t.e2)*(1/3.f),ba)-c0)/(c1-c0)*K))<=bb;})-tr.begin();if(m==s||m==e)m=(s+e)/2;}
 int l=nd.size();nd.push_back({});nd.push_back({});nd[i].l=l;nd[i].n=0;build(l,s,m);build(l+1,m,e);}
struct Hit{float t;int k;float u=0,v=0;};
Hit cast(V o,V d,float tm,bool any){V iv{1/d.x,1/d.y,1/d.z};Hit h{tm,-1};int st[64],sp=0;st[sp++]=0;auto bx=[&](Nd&b){float a=(b.lo.x-o.x)*iv.x,c=(b.hi.x-o.x)*iv.x,t0=min(a,c),t1=max(a,c);a=(b.lo.y-o.y)*iv.y;c=(b.hi.y-o.y)*iv.y;t0=max(t0,min(a,c));t1=min(t1,max(a,c));a=(b.lo.z-o.z)*iv.z;c=(b.hi.z-o.z)*iv.z;t0=max(t0,min(a,c));t1=min(t1,max(a,c));return t1>=max(t0,0.f)&&t0<h.t?t0:1e30f;};
 while(sp){Nd&n=nd[st[--sp]];if(n.n){for(int k=n.l;k<n.l+n.n;k++){auto&t=tr[k];V p=cr(d,t.e2);float D=dot(t.e1,p);if(fabsf(D)<1e-12)continue;D=1/D;V q=o-t.a;float u=dot(q,p)*D;if(u<0||u>1)continue;V r=cr(q,t.e1);float v=dot(d,r)*D;if(v<0||u+v>1)continue;float z=dot(t.e2,r)*D;if(z>1e-4&&z<h.t){h={z,k,u,v};if(any)return h;}}}
  else{float a=bx(nd[n.l]),b=bx(nd[n.l+1]);if(a<b){if(b<1e29)st[sp++]=n.l+1;if(a<1e29)st[sp++]=n.l;}else{if(a<1e29)st[sp++]=n.l;if(b<1e29)st[sp++]=n.l+1;}}}return h;}
// ---------- light split into parts, so the page can put them together for any date and time ----------
// parts: 0-2 sky (with the roof lights), 3-5 lamps, 6-8 mean of all suns in colour, 9.. one value per sun position
const int D=3,H=7,K=D*H,C=9+K;const float decl[D]={-23.44f,0,23.44f},frac[H]={-.95f,-.7f,-.38f,0,.38f,.7f,.95f};V suns[K];const V sunC{4.0f,3.55f,2.85f};
typedef array<float,C> E;
void add(E&a,const E&b,V al){float g=al.y;for(int i=0;i<9;i+=3){a[i]+=b[i]*al.x;a[i+1]+=b[i+1]*al.y;a[i+2]+=b[i+2]*al.z;}for(int i=9;i<C;i++)a[i]+=b[i]*g;}
void sunAdd(E&r,int k,V c){r[9+k]+=c.y;r[6]+=c.x/K;r[7]+=c.y/K;r[8]+=c.z/K;}
E sky(V d){E r{};float y=max(0.f,d.y),h=(1-y)*(1-y)*(1-y);V z{.38f,.55f,.85f},w{.95f,.93f,.88f},s=(z*(1-h)+w*h)*.95f;r[0]=s.x;r[1]=s.y;r[2]=s.z;for(int k=0;k<K;k++){float c=max(0.f,dot(d,suns[k])),c2=c*c,g=.5f*c2*c2*c2*c2+.35f*c2;sunAdd(r,k,V{1.f,.82f,.6f}*g);}return r;}
void lampsAt(E&r,V p,V n){for(size_t i=0;i<L.size();i+=7){V l{L[i],L[i+1],L[i+2]};V d=l-p;float q=dot(d,d);if(q>49)continue;float s=sqrtf(q);d=d*(1/s);float k=dot(n,d);if(k<=0)continue;if(cast(p,d,s-.02f,true).k>=0)continue;float w=1-q/49;float f=k*w*w/max(q,.04f);int o=L[i+6]>0?0:3;r[o]+=L[i+3]*f;r[o+1]+=L[i+4]*f;r[o+2]+=L[i+5]*f;}}
E sunsAt(V p,V n){E r{};for(int k=0;k<K;k++){float c=dot(n,suns[k]);if(c>0&&cast(p,suns[k],1e4,true).k<0)sunAdd(r,k,sunC*c);}return r;}
int main(int c,char**v){int spp=atoi(v[1]);P=rd<float>("pos");N=rd<float>("nor");S=rd<float>("smp");A=rd<float>("alb");L=rd<float>("lamps");T=rd<u>("tri");M=rd<u>("mat");FL=rd<u>("flag");u nv=rd<u>("n")[0];
 double la=-22.678*M_PI/180;for(int a=0;a<D;a++)for(int b=0;b<H;b++){double dc=decl[a]*M_PI/180,ha=acos(-tan(la)*tan(dc))*frac[b],se=sin(la)*sin(dc)+cos(la)*cos(dc)*cos(ha),ce=sqrt(1-se*se),az=atan2(-sin(ha)*cos(dc),sin(dc)*cos(la)-cos(dc)*sin(la)*cos(ha));suns[a*H+b]={float(sin(az)*ce),float(se),float(-cos(az)*ce)};}
 auto g=[&](vector<float>&a,u i){return V{a[i*3],a[i*3+1],a[i*3+2]};};
 for(size_t i=0;i<M.size();i++){if(FL[M[i]]==2)continue;V a=g(P,T[i*3]),b=g(P,T[i*3+1]),d=g(P,T[i*3+2]);V n=cr(b-a,d-a);float l=sqrtf(dot(n,n));if(l<1e-10)continue;tr.push_back({a,b-a,d-a,n*(1/l),M[i],{T[i*3],T[i*3+1],T[i*3+2]}});}
 nd.reserve(tr.size()*2);nd.push_back({});build(0,0,tr.size());fprintf(stderr,"tris %zu verts %u\n",tr.size(),nv);
 auto par=[&](u n,function<void(u)>f){atomic<u>nx{0};vector<thread>t;for(int w=0;w<4;w++)t.emplace_back([&]{for(;;){u s=nx.fetch_add(256);if(s>=n)return;for(u i=s;i<min(n,s+256);i++)f(i);}});for(auto&x:t)x.join();};
 // sunlight on the ground around the house, looked up instead of traced again for every ray
 const int GX=140,GZ=140;vector<E>gd(GX*GZ);par(GX*GZ,[&](u i){gd[i]=sunsAt({-25+(i%GX)*.5f,.0f,-25+(i/GX)*.5f},{0,1,0});});
 auto outside=[&](V p,V n){E e{};if(n.y>.5f){int x=lrintf((p.x+25)*2),z=lrintf((p.z+25)*2);if(x>=0&&z>=0&&x<GX&&z<GZ)e=gd[z*GX+x];else for(int k=0;k<K;k++)sunAdd(e,k,sunC*suns[k].y);}else for(int k=0;k<K;k++)sunAdd(e,k,sunC*max(0.f,dot(n,suns[k])));float s=n.y>.5f?1.f:.5f;e[0]+=.5f*s;e[1]+=.55f*s;e[2]+=.6f*s;return e;};
 vector<E>dir(nv),tot(nv),off(nv);vector<char>ok(nv,1),isF(nv,0);for(size_t i=0;i<M.size();i++)if(FL[M[i]]==1)for(int a=0;a<3;a++)if(T[i*3+a]<nv)isF[T[i*3+a]]=1;
 vector<vector<u>>ad(nv);for(size_t i=0;i<T.size();i+=3)if(T[i]<nv)for(int a=0;a<3;a++)for(int b=0;b<3;b++)if(a!=b)ad[T[i+a]].push_back(T[i+b]);
 auto fill=[&](vector<E>&o){vector<char>k(ok);const V one{1,1,1};for(int it=0;it<40;it++){vector<u>dn;for(u i=0;i<nv;i++)if(!k[i]){E s{};int n=0;for(u j:ad[i])if(k[j]){add(s,o[j],one);n++;}if(n){for(float&x:s)x/=n;o[i]=s;dn.push_back(i);}}if(dn.empty())break;for(u i:dn)k[i]=1;}
  // faces wholly buried in another solid still show as hairlines at joints: give them the light of the nearest open sample
  unordered_map<long long,vector<u>>gr;auto key=[](int x,int y,int z){return ((long long)(x+500)<<40)|((long long)(y+500)<<20)|(z+500);};auto c=[&](u i,int a){return (int)floorf(P[i*3+a]*4);};
  for(u i=0;i<nv;i++)if(ok[i])gr[key(c(i,0),c(i,1),c(i,2))].push_back(i);
  for(u i=0;i<nv;i++)if(!k[i]){float b=1e9;E v{};for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){auto it=gr.find(key(c(i,0)+x,c(i,1)+y,c(i,2)+z));if(it==gr.end())continue;for(u j:it->second){V d=g(P,i)-g(P,j);float q=dot(d,d);if(q<b){b=q;v=o[j];}}}o[i]=v;}};
 int sp[4]={24,48,96,spp};
 for(int pass=0;pass<4;pass++){vector<E>prev=tot;auto t0=chrono::steady_clock::now();
  par(nv,[&](u i){V o=g(S,i),n=nm(g(N,i));const V one{1,1,1},half{.5f,.5f,.5f};if(pass==0){E s=sunsAt(o,n),l{};lampsAt(l,o,n);if(isF[i]){V o2=o-n*.024f,n2=n*-1;E s2=sunsAt(o2,n2),t{};lampsAt(l,o2,n2);add(t,s,half);add(t,s2,half);add(t,l,half);dir[i]=t;for(int k=6;k<C;k++)off[i][k]=t[k]-s[k];for(int k=0;k<6;k++)off[i][k]=t[k];}else{dir[i]=s;add(dir[i],l,one);off[i]=l;}}
   if(!ok[i])return;mt19937 r(i*7919+pass);auto U=[&]{return (r()>>8)*(1.f/16777216);};float r1=U(),r2=U();V t=nm(fabsf(n.x)>.5f?cr(n,{0,1,0}):cr(n,{1,0,0})),bt=cr(n,t);E sum{};int bad=0,Q=isF[i]?min(sp[pass],64):sp[pass];
   for(int k=0;k<Q;k++){float a=fmodf(r1+k*0.7548776662f,1.f),q=fmodf(r2+k*0.5698402910f,1.f),ph=6.2831853f*a,rr=sqrtf(q);V d=nm(t*(rr*cosf(ph))+bt*(rr*sinf(ph))+n*sqrtf(max(1e-4f,1-q)));V oo=o;if(isF[i]&&(k&1)){d=d*-1;oo=o-n*.024f;}Hit h=cast(oo,d,1e4,false);
    if(h.k<0){if(d.y>0)add(sum,sky(d),one);else{sum[0]+=.35f;sum[1]+=.4f;sum[2]+=.42f;}continue;}auto&f=tr[h.k];bool back=dot(f.n,d)>0;if(back&&FL[f.m]!=1){bad++;continue;}
    V al{A[f.m*3],A[f.m*3+1],A[f.m*3+2]};if(f.v[0]<nv){add(sum,prev[f.v[0]],al*(1-h.u-h.v));add(sum,prev[f.v[1]],al*h.u);add(sum,prev[f.v[2]],al*h.v);}else add(sum,outside(o+d*h.t,back?f.n*-1:f.n),al);}
   if(pass==0)ok[i]=bad<Q*.2f;float w=1.f/max(1,Q-bad);tot[i]=dir[i];add(tot[i],sum,{w,w,w});if(pass==3)add(off[i],sum,{w,w,w});});
  fill(tot);fprintf(stderr,"pass %d %.0fs\n",pass,chrono::duration<float>(chrono::steady_clock::now()-t0).count());}
 fill(off);for(auto&e:off)for(float&x:e)x=max(0.f,x);ofstream("/tmp/w/parts",ios::binary).write((char*)off.data(),off.size()*sizeof(E));}
