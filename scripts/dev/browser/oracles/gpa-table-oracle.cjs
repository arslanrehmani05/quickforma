// Random-input oracle check (see README.md in this folder). Fills the live tool pages with random inputs and compares what
// the page shows with an independent calculation. Needs playwright-core installed outside the repo and a served build.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const STD={'A+':4.0,'A':4.0,'A-':3.7,'B+':3.3,'B':3.0,'B-':2.7,'C+':2.3,'C':2.0,'C-':1.7,'D+':1.3,'D':1.0,'D-':0.7,'F':0.0};
const TOOLS=['college-gpa-calculator','graduate-school-gpa-calculator','stem-major-gpa-calculator','business-major-gpa-calculator','law-school-gpa-calculator'];
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
(async()=>{const b=await chromium.launch({executablePath:exe});const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
for(const id of TOOLS){
 try{await p.goto(BASE+'/tools/'+id,{waitUntil:'networkidle',timeout:15000})}catch(e){}await p.waitForTimeout(500);
 let bad=0,trials=0,detail=[];
 for(let t=0;t<25;t++){
  const nrows=await p.evaluate(()=>[...document.querySelectorAll('main select')].filter(e=>e.offsetParent).length);
  // add rows up to a random count 3..6 (or remove none)
  const target=rnd(3,6);
  for(let k=nrows;k<target;k++){await p.getByRole('button',{name:/^\+?\s*Add (Course|Row)/i}).first().click();}
  const rows=await p.evaluate(()=>{const sels=[...document.querySelectorAll('main select')].filter(e=>e.offsetParent);return sels.length});
  const sels=p.locator('main select:visible'),nums=p.locator('main input[type=number]:visible');
  const sum={c:0,q:0};
  for(let i=0;i<rows;i++){
   const opts=await sels.nth(i).locator('option').allInnerTexts();
   const cand=opts.map((o,idx)=>({o,idx,key:o.trim().split(/\s+/)[0],pt:(o.match(/\((\d+(?:\.\d+)?)\)/)||[])[1]})).filter(x=>x.pt!==undefined||STD[x.key]!==undefined);
   const pick=cand[rnd(0,cand.length-1)];await sels.nth(i).selectOption({index:pick.idx});
   const cr=rnd(1,5);await nums.nth(i).fill(String(cr));
   const pts=pick.pt!==undefined?+pick.pt:STD[pick.key];sum.c+=cr;sum.q+=cr*pts;
  }
  await p.waitForTimeout(120);
  const txt=await p.locator('main').innerText();
  const want=sum.q/sum.c;const shown=[...txt.matchAll(/\b\d\.\d{2,3}\b/g)].map(m=>+m[0]);
  const ok=shown.some(v=>Math.abs(v-want)<=0.0051);trials++;if(!ok){bad++;if(detail.length<2)detail.push(`rows ${rows} want ${want.toFixed(3)} shown ${shown.slice(0,6)}`)}
 }
 console.log(id.padEnd(32),`trials ${trials}, mismatches ${bad}`,detail.join(' | '));
}
console.log('errors',errs);await b.close();})();
