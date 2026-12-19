// Random-input oracle check (see README.md in this folder): NPV/IRR, retirement nest egg, semester grade (final exam solver),
// cumulative GPA (default course grades), pass/fail GPA impact (default expected grade B-).
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function open(p,id){await p.goto(BASE+'/tools/'+id,{waitUntil:'load'});await p.waitForTimeout(1200)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(Math.abs(x)-Math.abs(v))<=Math.max(tol,Math.abs(v)*2e-4));
const rf=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
const TESTS={
 'npv-irr-calculator':{inputs:()=>{const o=rnd(50,300)*1000;return[o,rf(4,15,1),...Array.from({length:5},()=>Math.round(o*rf(0.15,0.45,2)))]},oracle:([o,r,...cf])=>{const npv=x=>cf.reduce((s,c,i)=>s+c/Math.pow(1+x,i+1),-o);let lo=-0.9,hi=5;for(let k=0;k<200;k++){const m=(lo+hi)/2;npv(m)>0?lo=m:hi=m}const N=npv(r/100);return[N,(lo+hi)/2*100,(N+o)/o,cf.reduce((a,b)=>a+b,0)]},tol:0.011},
 'retirement-nest-egg-calculator':{inputs:()=>{const a=rnd(25,45);return[a,a+rnd(15,35),rnd(0,200)*1000,rnd(2,30)*100,rf(3,10,1),rf(1,4,1),rf(3,5,1)]},oracle:([a,ra,P,m,r,inf,sw])=>{const i=r/1200,n=(ra-a)*12,g=Math.pow(1+i,n);const F=P*g+m*(g-1)/i;const real=F/Math.pow(1+inf/100,ra-a);return[F,real,F*sw/100/12,F*sw/100/12/Math.pow(1+inf/100,ra-a)]},tol:1.1},
 'semester-grade-calculator':{inputs:()=>{const w=[rnd(10,30),rnd(10,25),rnd(5,20)];const fw=100-w[0]-w[1]-w[2];return[rnd(60,100),w[0],rnd(60,100),w[1],rnd(60,100),w[2],fw,rnd(70,95)]},oracle:([m,mw,h,hw,q,qw,fw,t])=>{const cw=mw+hw+qw;const st=(m*mw+h*hw+q*qw)/cw;return[st,(t-st*cw/100)/(fw/100)]},tol:0.06},
 'cumulative-gpa-calculator':{inputs:()=>['g',0,0,0,0,0,0,0,0,0].map((_,i)=>i===0?rf(2,4,2):i===1?rnd(10,100):i===3||i===6||i===9?rnd(1,5):0),oracle:(v)=>{const g=v[0],c=v[1],cr=[v[3],v[6],v[9]],pts=[4,3.3,3.7];const t=cr.reduce((a,b)=>a+b,0);const q=cr.reduce((s,x,i)=>s+x*pts[i],0);return[(g*c+q)/(c+t),q/t,c+t]},tol:0.0051},
 'pass-fail-gpa-impact-calculator':{inputs:()=>[rf(2,4,2),rnd(15,100),rnd(1,6)],oracle:([g,c,e])=>{const L=(g*c+2.7*e)/(c+e);return[L,L-g]},tol:0.0051}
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
