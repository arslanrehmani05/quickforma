// Random-input oracle check (see README.md in this folder): lease vs buy, equipment lease, commercial (NNN) lease and real estate IRR.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function open(p,id){await p.goto(BASE+'/tools/'+id,{waitUntil:'load'});await p.waitForTimeout(1200)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(Math.abs(x)-Math.abs(v))<=Math.max(tol,Math.abs(v)*2e-4));
const rf=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
const TESTS={
 'lease-vs-buy-calculator':{inputs:()=>[rnd(300,2000)*1000,rnd(10,40),rf(3,9,1),rnd(2,12)*1000,rnd(10,30),rnd(6,30)*1000,rf(0,6,1),rf(5,12,1)],oracle:([price,dp,rate,rent,term,ti,app,disc])=>{const d=price*dp/100,P=price-d,i=rate/1200,n=term*12,m=P*i*Math.pow(1+i,n)/(Math.pow(1+i,n)-1),r=disc/100;let nb=d,nl=0;for(let t=1;t<=10;t++){nb+=(m*12+ti)/Math.pow(1+r,t);nl+=rent*12/Math.pow(1+r,t)}const net=Math.max(0,nb-price*Math.pow(1+app/100,10)/Math.pow(1+r,10)*.5);return[net,nl,Math.abs(m+ti/12-rent)]},tol:1.01},
 'equipment-lease-calculator':{inputs:()=>[rnd(10,300)*1000,[24,36,48,60][rnd(0,3)],rf(0.015,0.045,4)],oracle:([c,t,l])=>{const m=c*l;return[m,m*t,Math.max(0,m*t+1-c)]},tol:0.011},
 'commercial-real-estate-lease-calculator':{inputs:()=>['s',rnd(8,60)*100,rf(12,60,1),rf(2,9,1),rf(1,6,1),rf(0.5,3,1)],oracle:([,sf,b,c,t,i])=>[sf*(b+c+t+i)/12,sf*(b+c+t+i),sf*b/12,sf*(c+t+i)/12],tol:0.51},
 'real-estate-irr-calculator':{inputs:()=>{const e=rnd(50,400)*1000;return[e,...Array.from({length:4},()=>Math.round(e*rf(0.04,0.12,2))),Math.round(e*rf(1.2,2.2,2))]},oracle:([e,...cf])=>{const npv=x=>cf.reduce((s,c,k)=>s+c/Math.pow(1+x,k+1),-e);let lo=-0.9,hi=5;for(let k=0;k<200;k++){const m=(lo+hi)/2;npv(m)>0?lo=m:hi=m}const T=cf.reduce((a,b)=>a+b,0);return[(lo+hi)/2*100,T-e,T,T/e]},tol:0.051}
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
