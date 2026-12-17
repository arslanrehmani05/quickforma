// Random-input oracle check (see README.md in this folder). Fills the live tool pages with random inputs and compares what
// the page shows with an independent calculation. Needs playwright-core installed outside the repo and a served build.
const { chromium } = require('playwright-core');
const exe = process.env.CHROME_PATH || (process.env.HOME + '/Library/Caches/ms-playwright/chromium-1228/chrome-mac-x64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing');
const BASE = process.env.BASE_URL || 'http://localhost:4329';
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)), rf=(a,b,d=1)=>+(a+Math.random()*(b-a)).toFixed(d);
const erf=x=>{const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y};
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
async function open(p,id){try{await p.goto(BASE+'/tools/'+id,{waitUntil:'networkidle',timeout:15000})}catch(e){}await p.waitForTimeout(400)}
const nums=async p=>{const t=(await p.locator('main').innerText()).replace(/−/g,'-').replace(/(\d),(?=\d{3})/g,'$1');return [...t.matchAll(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)].map(m=>+m[0])};
const has=(arr,v,tol)=>arr.some(x=>Math.abs(x-v)<=Math.max(tol,Math.abs(v)*1e-3));
const TESTS={
 'quadratic-formula-calculator':{inputs:()=>[rnd(1,5)*(Math.random()<.3?-1:1),rnd(-9,9),rnd(-9,9)],oracle:([a,b,c])=>{const D=b*b-4*a*c;if(D>=0)return[(-b+Math.sqrt(D))/(2*a),(-b-Math.sqrt(D))/(2*a)];return[-b/(2*a),Math.sqrt(-D)/(2*a)]}},
 'system-of-equations-solver':{inputs:()=>{let v;do{v=[rnd(-5,5),rnd(-5,5),rnd(-9,9),rnd(-5,5),rnd(-5,5),rnd(-9,9)]}while(v[0]*v[4]-v[3]*v[1]===0);return v},oracle:([a1,b1,c1,a2,b2,c2])=>{const d=a1*b2-a2*b1;return[(c1*b2-c2*b1)/d,(a1*c2-a2*c1)/d]}},
 'matrix-algebra-calculator':{inputs:()=>[rnd(-5,9),rnd(-5,9),rnd(-5,9),rnd(-5,9),rnd(-5,9),rnd(-5,9),rnd(-5,9),rnd(-5,9)],oracle:([a,b,c,d])=>[a*d-b*c]},
 'trigonometry-calculator':{inputs:()=>[rnd(1,89)],oracle:([t])=>{const r=t*Math.PI/180;return[Math.sin(r),Math.cos(r),Math.tan(r)]}},
 'ohms-law-electrical-calculator':{inputs:()=>{const V=rnd(2,48),I=rnd(1,9);return[V,I,0]},oracle:([V,I])=>[V/I,V*I]},
 'vector-math-calculator':{inputs:()=>[rnd(-6,6),rnd(-6,6),rnd(-6,6),rnd(-6,6),rnd(-6,6),rnd(-6,6)],oracle:([a,b,c,d,e,f])=>[a*d+b*e+c*f,Math.hypot(a,b,c),Math.hypot(d,e,f),b*f-c*e,c*d-a*f,a*e-b*d]},
 'sequence-series-calculator':{inputs:()=>[rnd(-5,9),rnd(-4,6),rnd(3,15)],oracle:([a,d,n])=>[a+(n-1)*d,n/2*(2*a+(n-1)*d)]},
 'thermodynamics-gibbs-calculator':{inputs:()=>[rnd(-200,-10),rnd(-300,300),rnd(0,100)],oracle:([H,S,T])=>[H-(T+273.15)*S/1000],tol:0.051},
 'boiling-point-elevation-calculator':{inputs:()=>[rnd(1,3),rf(0.1,3),rf(0.2,3,3),rf(1,3,2)],oracle:([i,m,kb,kf])=>[i*kb*m,-i*kf*m]},
 'integral-calculus-calculator':{inputs:()=>[rnd(-3,3),rnd(-3,3),rnd(-5,5),rnd(-5,5),rnd(0,2),rnd(3,5)],oracle:([A,B,C,D,a,b])=>[A/4*(b**4-a**4)+B/3*(b**3-a**3)+C/2*(b**2-a**2)+D*(b-a)]},
 'partial-fraction-calculator':{inputs:()=>{let r1,r2;do{r1=rnd(-5,5);r2=rnd(-5,5)}while(r1===r2);return[rnd(-5,5),rnd(-9,9),r1,r2]},oracle:([P,Q,r1,r2])=>[(P*r1+Q)/(r1-r2),(P*r2+Q)/(r2-r1)]},
 'p-value-calculator':{inputs:()=>[rf(-3.5,3.5,2)],oracle:([z])=>[2*(1-Phi(Math.abs(z))),z<0?Phi(z):1-Phi(z)],tol:0.0006},
};
(async()=>{const b=await chromium.launch({executablePath:exe});const p=await (await b.newContext({viewport:{width:1200,height:1000}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
for(const [id,T] of Object.entries(TESTS)){if(process.argv[2]&&!process.argv[2].split(',').includes(id))continue;await open(p,id);let bad=0,d=[];const N=25;
 for(let t=0;t<N;t++){const vals=T.inputs();const inp=p.locator('main input[type=number]:visible');
  for(let i=0;i<vals.length;i++)await inp.nth(i).fill(String(vals[i]));
  await p.waitForTimeout(100);const arr=await nums(p);const want=T.oracle(vals);const tol=T.tol||0.006;
  const miss=want.filter(w=>!has(arr,w,tol));
  if(miss.length){bad++;if(d.length<2)d.push(`in ${vals} want ${want.map(x=>+x.toFixed(4))} missing ${miss.map(x=>+x.toFixed(4))}`)}}
 console.log(id.padEnd(36),`trials ${N}, mismatches ${bad}`,d.join(' | '))}
console.log('errors',errs);await b.close();})();
