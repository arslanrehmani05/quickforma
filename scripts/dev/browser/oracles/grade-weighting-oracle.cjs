// Random-input oracle check (see README.md in this folder). Fills the live tool pages with random inputs and compares what
// the page shows with an independent calculation. Needs playwright-core installed outside the repo and a served build.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const STD={'A+':4.0,'A':4.0,'A-':3.7,'B+':3.3,'B':3.0,'B-':2.7,'C+':2.3,'C':2.0,'C-':1.7,'D+':1.3,'D':1.0,'D-':0.7,'F':0.0};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
async function open(p,id){try{await p.goto(BASE+'/tools/'+id,{waitUntil:'networkidle',timeout:15000})}catch(e){}await p.waitForTimeout(500)}
const shownNums=async(p)=>{const t=await p.locator('main').innerText();return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(x-v)<=tol);
(async()=>{const b=await chromium.launch({executablePath:exe});const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
const report=(id,t,bad,d)=>console.log(id.padEnd(32),`trials ${t}, mismatches ${bad}`,d.join(' | '));
// ---- weighted category tools: inputs are [weight, score] pairs per row (number inputs only)
for(const [id,addRe,dec] of [['weighted-grade-calculator',/Add Category/i,1],['middle-school-grade-calculator',/Add Category/i,1]]){
 await open(p,id);let bad=0,d=[];const T=25;
 for(let t=0;t<T;t++){
  const rows0=await p.locator('main input[type=number]:visible').count()/2;const target=rnd(2,6);
  for(let k=rows0;k<target;k++)await p.getByRole('button',{name:addRe}).first().click();
  const nums=p.locator('main input[type=number]:visible');const n=await nums.count()/2;
  const sumW=100;let ws=[];let left=100;for(let i=0;i<n;i++){const w=i===n-1?left:rnd(5,Math.max(5,left-5*(n-i-1)));ws.push(w);left-=w}
  if(Math.random()<0.3)ws=ws.map(w=>w+rnd(0,10));// sometimes weights do not sum to 100
  let num=0,den=0;
  for(let i=0;i<n;i++){const s=rnd(40,100);await nums.nth(2*i).fill(String(ws[i]));await nums.nth(2*i+1).fill(String(s));num+=ws[i]*s;den+=ws[i]}
  await p.waitForTimeout(100);const want=num/den;const arr=await shownNums(p);
  if(!has(arr,want,0.051)){bad++;if(d.length<2)d.push(`n=${n} w=${ws} want ${want.toFixed(2)}`)}}
 report(id,T,bad,d)}
// ---- transfer credit: rows of credits and GPA
{const id='transfer-credit-gpa-calculator';await open(p,id);let bad=0,d=[];const T=25;
 for(let t=0;t<T;t++){const rows0=await p.locator('main input[type=number]:visible').count()/2;const target=rnd(2,5);
  for(let k=rows0;k<target;k++)await p.getByRole('button',{name:/Add College/i}).first().click();
  const nums=p.locator('main input[type=number]:visible');const n=await nums.count()/2;let q=0,c=0;
  // order within a row: figure out which is credits and which is gpa via aria-label
  const labs=await nums.evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')||''));
  for(let i=0;i<n;i++){const ci=labs.findIndex((l,idx)=>idx>=2*i&&idx<2*i+2&&/credit/i.test(l)),gi=2*i+(ci===2*i?1:0);const cr=rnd(1,40),g=(rnd(20,40)/10);await nums.nth(ci).fill(String(cr));await nums.nth(gi).fill(g.toFixed(1));q+=cr*g;c+=cr}
  await p.waitForTimeout(100);const want=q/c;const arr=await shownNums(p);
  if(!has(arr,want,0.0051)){bad++;if(d.length<2)d.push(`n=${n} want ${want.toFixed(3)} shown ${arr.slice(0,8)}`)}}
 report(id,T,bad,d)}
// ---- high school GPA: unweighted = mean base, weighted adds +1 AP/IB, +0.5 Honors
{const id='high-school-gpa-calculator';await open(p,id);let bad=0,d=[];const T=25;
 for(let t=0;t<T;t++){const rows0=await p.locator('main select:visible').count()/2;const target=rnd(3,7);
  for(let k=rows0;k<target;k++)await p.getByRole('button',{name:/Add Course/i}).first().click();
  const sels=p.locator('main select:visible');const n=await sels.count()/2;let u=0,w=0;
  const labs=await sels.evaluateAll(es=>es.map(e=>e.getAttribute('aria-label')||''));
  for(let i=0;i<n;i++){const gi=labs.findIndex((l,idx)=>idx>=2*i&&idx<2*i+2&&/grade/i.test(l)),li=gi===2*i?2*i+1:2*i;
   const gopts=await sels.nth(gi).locator('option').allInnerTexts();const gk=gopts.filter(o=>STD[o.trim()]!==undefined);const g=gk[rnd(0,gk.length-1)].trim();
   await sels.nth(gi).selectOption({label:gopts.find(o=>o.trim()===g)});
   const lopts=await sels.nth(li).locator('option').allInnerTexts();const lv=lopts[rnd(0,lopts.length-1)];await sels.nth(li).selectOption({label:lv});
   const boost=/AP|IB/i.test(lv)?1:/Honors/i.test(lv)?0.5:0;u+=STD[g];w+=STD[g]+boost}
  await p.waitForTimeout(100);const arr=await shownNums(p);const wu=u/n,ww=w/n;
  if(!(has(arr,wu,0.0051)&&has(arr,ww,0.0051))){bad++;if(d.length<2)d.push(`n=${n} unweighted ${wu.toFixed(3)} weighted ${ww.toFixed(3)} shown ${arr.slice(0,8)}`)}}
 report(id,T,bad,d)}
console.log('errors',errs);await b.close();})();
