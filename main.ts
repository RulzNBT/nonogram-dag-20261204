import{readdirSync,readFileSync,mkdirSync,writeFileSync}from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
// Suffix feasibility DAG; union every reachable accepting edge to project a line.
function project(a,c){
 let n=a.length,k=c.length,z=new Int16Array(n+1),u=new Int16Array(n+1),r=new Int16Array(k+1),m=new Int8Array((n+1)*(k+1));m.fill(-1);
 for(let j=k-1;j>=0;j--)r[j]=r[j+1]+c[j]+(j<k-1?1:0);
 for(let i=0;i<n;i++)u[i+1]=u[i]+(a[i]===2);
 for(let i=0;i<n;i++)z[i+1]=z[i]+(a[i]===1);
 function f(p,j){
  if(p>n)return 0;
  let q=p*(k+1)+j;if(m[q]>=0)return m[q];
  if(j===k)return m[q]=z[n]===z[p]?1:0;
  if(n-p<r[j])return m[q]=0;
  let e=p+c[j],v=0;
  if(p<n&&a[p]!==1)v=f(p+1,j);
  if(e<=n&&u[e]===u[p]&&(e===n||a[e]!==1))v|=f(e<n?e+1:e,j+1);
  return m[q]=v;
 }
 if(!f(0,0))return null;
 let s=new Uint8Array(n),d=new Int16Array(n+1),seen=new Uint8Array(m.length);
 function walk(p,j){
  let q=p*(k+1)+j;if(seen[q])return;seen[q]=1;
  if(j===k){for(let x=p;x<n;x++)s[x]|=1;return;}
  if(p<n&&a[p]!==1&&f(p+1,j)){s[p]|=1;walk(p+1,j);}
  let e=p+c[j],t=e<n?e+1:e;
  if(e<=n&&u[e]===u[p]&&(e===n||a[e]!==1)&&f(t,j+1)){
   d[p]++;d[e]--;if(e<n)s[e]|=1;walk(t,j+1);
  }
 }
 walk(0,0);for(let i=0,v=0;i<n;i++){v+=d[i];if(v)s[i]|=2;}return s;
}
for(const id of readdirSync(I).sort()){
 let t=readFileSync(`${I}/${id}/puzzle.txt`,'utf8').trim().split('\n'),[w,h]=t.shift().split(' ').map(Number),c=t.map(x=>x==='0'?[]:x.split(' ').map(Number));
 let lines=Array.from({length:w+h},(_,i)=>Array.from({length:i<h?w:h},(_,j)=>i<h?i*w+j:j*w+i-h)),uses=Array.from({length:w*h},(_,i)=>[Math.floor(i/w),h+i%w]),work=0,best=new Uint8Array(w*h),known=0;
 function search(g,queue){
  let dirty=new Uint8Array(w+h);for(let i of queue)dirty[i]=1;
  for(let q=0;q<queue.length;q++){
   if(++work>120000)return null;
   let l=queue[q];dirty[l]=0;let ix=lines[l],s=project(ix.map(i=>g[i]),c[l]);if(!s)return null;
   for(let j=0;j<ix.length;j++)if(!g[ix[j]]&&s[j]!==3){g[ix[j]]=s[j]===1?2:1;for(let v of uses[ix[j]])if(v!==l&&!dirty[v]){dirty[v]=1;queue.push(v);}}
  }
  let count=0,p=-1,score=-1;
  for(let i=0;i<g.length;i++)if(g[i])count++;
  if(count>known){known=count;best=g.slice();}if(count===g.length)return g;
  for(let i=0;i<g.length;i++)if(!g[i]){let v=0;for(let l of uses[i])for(let j of lines[l])v+=!!g[j];if(v>score){score=v;p=i;}}
  for(let v of[2,1]){let b=g.slice();b[p]=v;let r=search(b,uses[p].slice());if(r)return r;if(work>120000)break;}return null;
 }
 let g=search(new Uint8Array(w*h),Array.from({length:w+h},(_,i)=>i))||best;
 mkdirSync(`${O}/${id}`,{recursive:true});writeFileSync(`${O}/${id}/solution.txt`,Array.from({length:h},(_,y)=>Array.from(g.slice(y*w,(y+1)*w),x=>x===1?'#':'.').join('')).join('\n')+'\n');
}
