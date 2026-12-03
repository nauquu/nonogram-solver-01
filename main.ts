import{existsSync as e,mkdirSync as m,readdirSync as r,readFileSync as f,writeFileSync as w}from'node:fs';
import{join as j}from'node:path';
let P=new Float64Array(97),D=new Float64Array(4753),K=new Uint8Array(4753);
function p(w,L,q,o){let k=q.length,S=L+1,G=-1e18,i,J,t,b,s,a,c;
if(o.fill(0),!k)return;P[0]=0;
for(i=0;i<L;i++)P[i+1]=P[i]+(w[i]-.5);
for(i=0;i<=L;i++)D[i]=0;
for(J=1;J<=k;J++){let n=q[J-1],R=J*S,V=(J-1)*S;D[R]=G;
for(i=1;i<=L;i++){b=D[R+i-1];s=i-n;t=0;
if(s>=0&&(a=J==1?0:s>=1?D[V+s-1]:G)>G/2&&(c=a+(P[i]-P[s]))>b)b=c,t=1;
D[R+i]=b;K[R+i]=t}}
for(i=L,J=k;J>0;)if(K[J*S+i]){let n=q[J-1];for(t=i-n;t<i;t++)o[t]=1;i-=n+1;J--}else i--}
function S(W,H,R,C){let N=W*H,a=new Float64Array(N),b=new Float64Array(N),u=new Uint8Array(N),v=new Uint8Array(N),x=new Float64Array(W+H),y=new Uint8Array(W+H),z,t,r,c,i,s,d,M;
for(z=0;z<6;z++){s=(123456789+z*2654435761)>>>0;
for(i=0;i<N;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;a[i]=s/2**32;s=(Math.imul(s,1664525)+1013904223)>>>0;b[i]=s/2**32}
for(t=0;t<2500;t++){for(r=0;r<H;r++){for(c=0;c<W;c++)x[c]=b[r*W+c];p(x,W,R[r],y);for(c=0;c<W;c++)u[r*W+c]=y[c]}
d=0;
for(c=0;c<W;c++){for(r=0;r<H;r++)x[r]=a[r*W+c];p(x,H,C[c],y);for(r=0;r<H;r++){i=r*W+c;v[i]=y[r];if(v[i]!=u[i])d++}}
if(!d)return u;
for(i=0;i<N;i++){M=.5*(a[i]+b[i]);a[i]+=.7*(u[i]-M);b[i]+=.7*(v[i]-M)}}}
return u}
function Q(t){let L=t.split('\n'),D=L[0].split(' ').map(Number),C=L.slice(1).map(s=>s=='0'?[]:s.split(' ').map(Number));return[D[0],D[1],C.slice(0,D[1]),C.slice(D[1])]}
let I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(let d of r(I)){let z=j(I,d,'puzzle.txt');if(!e(z))continue;
let[W,H,R,C]=Q(f(z,'utf8')),g=S(W,H,R,C),o=[];
for(let y=0;y<H;y++){let s='';for(let x=0;x<W;x++)s+=g[y*W+x]?'#':'.';o.push(s)}
m(j(O,d),{recursive:true});w(j(O,d,'solution.txt'),o.join('\n')+'\n')}
