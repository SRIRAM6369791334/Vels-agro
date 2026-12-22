import {createRequire} from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const req=createRequire(path.resolve('frontend/package.json'));
const {chromium}=req('@playwright/test');
const {createServer}=await import('../frontend/node_modules/vite/dist/node/index.js');
const dest='QA-Vels/evidence/';
const server=await createServer({root:path.resolve('frontend'),server:{host:'127.0.0.1',port:5197,strictPort:true,open:false}});
await server.listen();
let browser;
try{
browser=await chromium.launch({channel:'chrome',headless:true});
const out={};
for(const [width,height] of [[1366,820],[390,844]]){
const page=await browser.newPage({viewport:{width,height}});
let posts=0;const errors=[];
page.on('pageerror',e=>errors.push(e.name));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,100))});
page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+new URL(r.url()).pathname)});
await page.route('**/*',route=>{const r=route.request();if(r.method()==='POST')posts++;if(r.method()!=='GET' || !['127.0.0.1','fonts.googleapis.com','fonts.gstatic.com'].includes(new URL(r.url()).hostname))return route.abort();return route.continue()});
let key=n=>'UI-'+width+'-0'+n;
function record(n,v,detail){out[key(n)]=[v?'Pass':'Fail',detail,'evidence/admin.json • '+key(n)];}
const id=s=>page.locator('#'+s),email=id('login-email'),pw=id('login-pass'),button=id('login-submit');
page.setDefaultTimeout(7000);
await page.goto('http://127.0.0.1:5197/dashboard/overview');
await email.waitFor({state:'visible'});await page.waitForLoadState('networkidle');
record(1,await pw.isVisible() && !(await page.getByRole('heading',{name:'Dashboard Overview'}).isVisible()),'Login fields visible at '+new URL(page.url()).pathname);
await page.screenshot({path:dest+width+'-login.png'});
await button.click();await page.waitForTimeout(300);
record(2,!posts&&await email.isVisible()&&await email.evaluate(e=>!e.validity.valid),'Empty email invalid, login POST count '+posts);
await email.fill('bad-email');await pw.fill('QA-dummy');await button.click();await page.waitForTimeout(300);
record(3,!posts&&await email.evaluate(e=>e.validity.typeMismatch),'Malformed email, login POST count '+posts);
await page.screenshot({path:dest+width+'-validation.png'});
const types=[await pw.getAttribute('type')];
for(let i=0;i<2;i++){await id('btn-toggle-pass').click();types.push(await pw.getAttribute('type'))}
record(4,types.join()==='password,text,password'&&await pw.inputValue()==='QA-dummy',types.join(' → '));
const theme=()=>page.evaluate(()=>document.documentElement.dataset.theme||document.body.dataset.theme||document.documentElement.className);
const ts=[await theme()];for(let i=0;i<2;i++){await id('login-theme-toggle').click();await page.waitForTimeout(450);ts.push(await theme())}
record(5,ts[0]!==ts[1]&&ts[0]===ts[2],JSON.stringify(ts));
await page.reload();await email.waitFor();await page.waitForLoadState('networkidle');
const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
record(6,overflow<=2&&await pw.isVisible()&&await button.isVisible()&&await email.isEnabled()&&await pw.isEnabled()&&await button.isEnabled(),'Horizontal overflow '+overflow+' px. Login controls checked.');
record(7,!errors.length,errors.length?errors.slice(0,3).join(' / '):'No console errors, page exceptions or HTTP errors observed.');
await page.close();fs.writeFileSync(dest+'admin.json',JSON.stringify(out,null,2));}
}finally{await browser?.close();await server.close()}

