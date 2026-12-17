// Random-input oracle check (see README.md in this folder). Fills the live tool pages with random inputs and compares what
// the page shows with an independent calculation. Needs playwright-core installed outside the repo and a served build.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), rf=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
async function open(p,id){try{await p.goto(BASE+'/tools/'+id,{waitUntil:'networkidle',timeout:15000})}catch(e){}await p.waitForTimeout(400)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?/g)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(Math.abs(x)-Math.abs(v))<=Math.max(tol,Math.abs(v)*2e-4));
const pmt=(P,apr,n)=>{const r=apr/1200;return r===0?P/n:P*r/(1-Math.pow(1+r,-n))};
const TESTS={
 'car-loan-payment-calculator':{inputs:()=>[rnd(15,60)*1000,rnd(0,5)*1000,rf(0,9,1),rnd(0,8)*1000,0,rf(2,12,1),[36,48,60,72][rnd(0,3)]],oracle:([P,dn,tx,tv,ow,apr,n])=>{const fin=P+(P-tv)*tx/100-dn-tv+ow;const m=pmt(fin,apr,n);return[fin,m,m*n-fin]}},
 'compound-interest-calculator':{inputs:()=>[rnd(1,50)*1000,rf(1,12,1),rnd(1,30),'-',rnd(0,5)*100,'-','-',0],oracle:([P,r,y,,C])=>{const i=r/1200,n=12*y,g=Math.pow(1+i,n);return[P*g+C*((g-1)/i)]},tol:0.02,skipSel:true},
 'net-worth-calculator':{inputs:()=>Array.from({length:9},()=>rnd(0,40)*1000),oracle:(v)=>{const A=v.slice(0,5).reduce((a,b)=>a+b,0),L=v.slice(5).reduce((a,b)=>a+b,0);return[A,L,A-L]}},
 'dropshipping-profit-margin-calculator':{inputs:()=>[rf(25,120,2),rf(4,30,2),rf(1,8,2),rf(5,30,2)],oracle:([p,c,s,a])=>{const fee=p*0.029+0.3;const prof=p-c-s-a-fee;return[prof,prof/p*100]},tol:0.011},
 're-stocking-fee-calculator':{inputs:()=>[rnd(30,400),rnd(5,25),rf(3,20,2),rf(2,12,2)],oracle:([p,f,s,i])=>{const fee=p*f/100;return[fee,p-fee,fee-(s+i)]},tol:0.011},
 'order-cancellation-rate-calculator':{inputs:()=>{const T=rnd(1000,9000);return[T,rnd(20,150),rnd(5,120),rnd(5,200),2.5,0.3]},oracle:([T,aov,s,b])=>[s/T*100,(s+b)/T*100,(s+b)*aov],tol:0.011},
 'cpm-ad-cost-calculator':{inputs:()=>[rnd(100,9000),rnd(20,900)*1000],oracle:([c,i])=>[c/i*1000],tol:0.011},
 'product-bundle-pricing-calculator':{inputs:()=>{const m=[rnd(20,90),rnd(10,60),rnd(10,60)];return['t',m[0],rnd(5,15),'t',m[1],rnd(3,9),'t',m[2],rnd(3,9),rnd(5,30)]},oracle:([,m1,c1,,m2,c2,,m3,c3,d])=>{const b=(m1+m2+m3)*(1-d/100);return[b,b-(c1+c2+c3),(b-(c1+c2+c3))/b*100]},tol:0.011},
 'warehouse-bin-utilization-calculator':{inputs:()=>[rnd(20,40),rnd(14,30),rnd(10,24),rnd(200,2000),rnd(4,9),rnd(3,8),rnd(3,7),rnd(2,10)],oracle:([L,W,H,bins,l,w,h,n])=>{const u=n*l*w*h/(L*W*H)*100;return[u,100-u]},tol:0.06},
 'manufacturing-overhead-allocation':{inputs:()=>['s',rnd(100,900)*1000,rnd(2,20)*1000,rnd(500,5000),rnd(500,5000),rnd(10,200)],oracle:([,pool,hours,mat,lab,jh])=>{const rate=pool/hours;const oh=rate*jh;return[rate,oh,mat+lab+oh]},tol:0.011},
 'aspect-ratio-calculator':{inputs:()=>[rnd(4,25)*80,rnd(3,16)*60,rnd(2,20)*80],oracle:([w,h,nw])=>[Math.round(nw*h/w)],tol:0.51}
};
(async()=>{const b=await chromium.launch({executablePath:exe});const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
for(const [id,T] of Object.entries(TESTS)){if(process.argv[2]&&!process.argv[2].split(',').includes(id))continue;await open(p,id);let bad=0,d=[];const N=20;
 for(let t=0;t<N;t++){const vals=T.inputs();
  const fields=p.locator('main input:visible:not([type=checkbox]):not([type=radio]), main select:visible');const nf=await fields.count();let ni=0;
  // map: numbers fill number inputs in order; 's' skips a select; 't' fills a text input (leave) ; '-' skips a select
  const all=await fields.evaluateAll(es=>es.map(e=>e.tagName==='SELECT'?'s':e.type==='number'?'n':'t'));
  for(let i=0;i<vals.length&&i<all.length;i++){const kind=all[i];const v=vals[i];if(kind==='n'&&typeof v==='number')await fields.nth(i).fill(String(v))}
  await p.waitForTimeout(120);const arr=await nums(p);const want=T.oracle(vals);const tol=Math.max(T.tol||0.006,0.051);
  const miss=want.filter(w=>!has(arr,w,tol));if(miss.length){bad++;if(d.length<2)d.push(`in ${JSON.stringify(vals)} want ${want.map(x=>+x.toFixed(3))} missing ${miss.map(x=>+x.toFixed(3))}`)}}
 console.log(id.padEnd(38),`trials ${N}, mismatches ${bad}`,d.join(' | '))}
console.log('errors',errs);await b.close();})();
