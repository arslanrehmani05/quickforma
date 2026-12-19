// Random-input oracle check (see README.md in this folder): 50/30/20 budget, curved grade (square root method),
// roommate rent split (default bathroom flags), chi-square goodness of fit (statistic, df, p-value).
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function open(p,id){await p.goto(BASE+'/tools/'+id,{waitUntil:'load'});await p.waitForTimeout(1200)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(Math.abs(x)-Math.abs(v))<=Math.max(tol,Math.abs(v)*2e-4));
// regularized upper incomplete gamma Q(a,x) for the chi-square p-value
function lgamma(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=z,x=z,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const k of c)s+=k/++y;return -t+Math.log(2.5066282746310005*s/x)}
function Q(a,x){if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=0;n<500;n++){ap++;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-14)break}return 1-sum*Math.exp(-x+a*Math.log(x)-lgamma(a))}
 let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break}return Math.exp(-x+a*Math.log(x)-lgamma(a))*h}
const TESTS={
 'budget-50-30-20-calculator':{kinds:'nnnn',inputs:()=>{const inc=rnd(20,150)*100;return[inc,rnd(30,70)*inc/100|0,rnd(10,40)*inc/100|0,rnd(0,30)*inc/100|0]},oracle:([i,n,w,s])=>[i*.5,i*.3,i*.2,+(n/i*100).toFixed(1),+(w/i*100).toFixed(1),+(s/i*100).toFixed(1)],tol:0.051},
 'curved-grade-calculator':{kinds:'ns',inputs:()=>[rnd(1,100),'sqrt'],oracle:([r])=>[10*Math.sqrt(r)],tol:0.051,onlyFirst:true},
 'roommate-rent-split-calculator':{kinds:'ntntnt',inputs:()=>[rnd(900,5000),'a',rnd(80,300),'b',rnd(80,300),'c',rnd(80,300)],oracle:([R,,a,,b,,c])=>{const w=[a*1.15,b,c],S=w.reduce((x,y)=>x+y,0);return w.map(x=>R*x/S)},tol:0.011},
 'chi-square-calculator':{kinds:'tnntnntnntnn',inputs:()=>{const v=[];for(let i=0;i<4;i++)v.push('c',rnd(5,60),rnd(10,40));return v},oracle:(v)=>{const o=[v[1],v[4],v[7],v[10]],e=[v[2],v[5],v[8],v[11]];const x=o.reduce((s,k,i)=>s+(k-e[i])**2/e[i],0);return[x,3,Q(1.5,x/2)]},tol:0.0011}
};
(async()=>{const b=await chromium.launch({executablePath:exe});const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
for(const [id,T] of Object.entries(TESTS)){if(process.argv[2]&&!process.argv[2].split(',').includes(id))continue;await open(p,id);let bad=0,d=[];const N=25;
 for(let t=0;t<N;t++){const vals=T.inputs();
  const fields=p.locator('main input:visible:not([type=checkbox]):not([type=radio]), main select:visible');
  const all=await fields.evaluateAll(es=>es.map(e=>e.tagName==='SELECT'?'s':e.type==='number'?'n':'t'));
  for(let i=0;i<vals.length&&i<all.length;i++){if(all[i]==='n'&&typeof vals[i]==='number')await fields.nth(i).fill(String(vals[i]))}
  await p.waitForTimeout(150);const arr=await nums(p);const want=T.oracle(vals);
  const miss=want.filter(w=>!has(arr,w,T.tol||0.011));if(miss.length){bad++;if(d.length<2)d.push(`in ${JSON.stringify(vals)} want ${want.map(x=>+x.toFixed(4))} missing ${miss.map(x=>+x.toFixed(4))}`)}}
 console.log(id.padEnd(34),`trials ${N}, mismatches ${bad}`,d.join(' | '))}
console.log('errors',errs);await b.close();})();
