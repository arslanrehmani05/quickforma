// Random-input oracle check (see README.md in this folder): BRRRR, SKU profitability, honors/AP/IB GPA and medical school (BCPM) GPA,
// using the default course names, types and grades and varying the numbers.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function open(p,id){await p.goto(BASE+'/tools/'+id,{waitUntil:'load'});await p.waitForTimeout(1200)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(Math.abs(x)-Math.abs(v))<=Math.max(tol,Math.abs(v)*2e-4));
const rf=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
const z=n=>Array(n).fill(0);
const TESTS={
 'brrrr-strategy-calculator':{inputs:()=>[rnd(80,300)*1000,rnd(10,80)*1000,rnd(200,500)*1000,rnd(65,80),rnd(1200,3500),rnd(500,2500),rnd(100,900)],oracle:([b,r,arv,l,rent,pi,ox])=>[arv*l/100,rent-pi-ox,(rent-pi-ox)*12,Math.max(0,b+r-arv*l/100)],tol:0.011},
 'sku-profitability-analyzer':{inputs:()=>{const v=z(12);[1,5,9].forEach(i=>{v[i]=rnd(20,900);v[i+1]=rnd(10,120);v[i+2]=rnd(2,9)});return v},oracle:(v)=>{let u=0,rev=0,gp=0;[1,5,9].forEach(i=>{u+=v[i];rev+=v[i]*v[i+1];gp+=v[i]*(v[i+1]-v[i+2])});return[gp,u,rev,gp/rev*100]},tol:0.051},
 'honors-ap-ib-gpa-calculator':{inputs:()=>{const v=z(17);[4,8,12,16].forEach(i=>v[i]=rnd(1,6));return v},oracle:(v)=>{const cr=[v[4],v[8],v[12],v[16]],g=[4,3,4,4],bump=[1,.5,1,0];const t=cr.reduce((a,b)=>a+b,0);return[cr.reduce((s,c,i)=>s+c*g[i],0)/t,cr.reduce((s,c,i)=>s+c*(g[i]+bump[i]),0)/t]},tol:0.0051},
 'medical-school-gpa-calculator':{inputs:()=>{const v=z(24);[3,7,11,15,19,23].forEach(i=>v[i]=rnd(1,6));return v},oracle:(v)=>{const cr=[3,7,11,15,19,23].map(i=>v[i]),g=[4,3.3,3.7,4,4,4];const q=cr.map((c,i)=>c*g[i]);const sum=a=>a.reduce((x,y)=>x+y,0);return[sum(q.slice(0,4))/sum(cr.slice(0,4)),sum(q.slice(4))/sum(cr.slice(4)),sum(q)/sum(cr)]},tol:0.0051}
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
