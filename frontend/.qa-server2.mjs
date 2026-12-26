import {createServer} from 'node:http'; import fs from 'node:fs'
const order={id:102,orderNumber:'QA-102',customerId:2,shippingAddress:{fullName:'Test buyer'},placedAt:new Date().toISOString(),status:'PACKED',paymentMethod:'ONLINE',payment:{status:'PAID',amount:780},totals:{grandTotal:780,shippingCharge:60},items:[{productId:1,productName:'QA Part',quantity:1,unitPrice:720,sku:'TEST1'}],tracking:{}}
const user={id:12,name:'QA admin',email:'test@example.invalid',user_type:'SUPER_ADMIN'}
const routes='dashboard/overview dashboard/activity dashboard/alerts analytics/overview analytics/sales analytics/stock orders/all orders/board orders/returns orders/payments orders/shipments reviews/all reviews/products reviews/feedback warehouses/locations warehouses/transfers warehouses/counts purchasing/orders purchasing/suppliers purchasing/materials products/catalog products/batches categories/list categories/sub categories/brands promotions/coupons promotions/discounts promotions/dealers promotions/banners settings/account settings/team settings/company settings/notifications partners/dealers partners/mechanics partners/approvals partners/referrals partners/commissions banners/all customers/farmers help'.split(' ')
const server=createServer((req,res)=>{
let url=new URL(req.url,'http://localhost'),p=url.pathname
if(p==='/qa'){res.setHeader('Content-Type','text/html');res.end(`<body><pre id="report"></pre><script>
const routes=${JSON.stringify(routes)}
let i=0
function batch(){
 for(const el of document.querySelectorAll('iframe'))el.remove()
 for(const r of routes.slice(i,i+5)){const f=document.createElement('iframe');f.width=location.search?390:1366;f.height=location.search?844:820;f.src='/'+r;document.body.append(f)}
 setTimeout(()=>{for(const f of document.querySelectorAll('iframe')){
 const d=f.contentDocument,txt=d.body.innerText.replace(/\\s+/g,' ')
 report.textContent+=f.src.split('5299/')[1]+' '+d.location.pathname+' '+txt.length+' '+(d.body.dataset.err||'')+' '+txt.match(/Total sales .{0,12}|.{0,16}undefined.{0,12}|.{0,14}Retry.{0,14}/)?.[0]||''+' '+(txt.match(/QA-102|QA Part|QA review|NaN|Infinity|undefined|#AG-1090|SO-25/g)||[]).slice(0,5)+'\\n'
 }i+=5;if(i<routes.length)batch();else report.textContent+='Done'},5600)}
 batch()</script>`);return}
if(!p.startsWith('/qa-api/')){
if(p.startsWith('/assets/') && /^[a-zA-Z0-9_.-]+$/.test(p.slice(8))&&fs.existsSync('.qa-dist'+p)){res.setHeader('Content-Type',p.endsWith('css')?'text/css':'application/javascript');return res.end(fs.readFileSync('.qa-dist'+p))}
if(!req.headers.accept?.includes('text/html')){res.statusCode=404;return res.end()}
res.setHeader('Content-Type','text/html');return res.end(fs.readFileSync('.qa-dist/index.html','utf8').replace('<head>', `<head><script>localStorage.setItem('Vels:token','qa-disposable-local-only-token');localStorage.setItem('Vels:active_user',JSON.stringify(${JSON.stringify(user)}));for(const type of ['error','unhandledrejection'])addEventListener(type,e=>{if(document.body)document.body.dataset.err=(e.reason?.stack||e.error?.stack||e.message||'').slice(0,135)})</script>`))}
const data=p.endsWith('/orders')?{items:[order],meta:{totalPages:1}}:p.endsWith('/products')?[{id:1,sku:'TEST1',name:'QA Part',stockQty:10,sellingPrice:720,costPrice:500,lowStockThreshold:2,isActive:true,images:[]}]:p.endsWith('/reviews')?[{id:1,customer:{...user,fullName:'QA User'},product:{id:1,name:'QA Part',sku:'TEST1'},status:'APPROVED',rating:4,comment:'QA review',createdAt:order.placedAt}]:p.endsWith('/me')?user:p.endsWith('/commissions')?{accounts:[],rates:[]}:p.includes('partners')?[]:p.includes('customers')?{items:[],total:0,counts:{all:0,active:0,ordered:0,verified:0}}:/movements|shipments|customers|partners/.test(p)?{items:[]}:[];res.setHeader('Content-Type','application/json');res.end(JSON.stringify({success:true,data,meta:{totalPages:1}}))
});server.listen(5299,"127.0.0.1")