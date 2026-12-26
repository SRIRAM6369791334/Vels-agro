import {createServer} from 'vite'
const order={id:102,orderNumber:'QA-102',customerId:2,shippingAddress:{fullName:'Test buyer'},placedAt:new Date().toISOString(),status:'PACKED',paymentMethod:'ONLINE',payment:{status:'PAID',amount:780},totals:{grandTotal:780,shippingCharge:60},items:[{productId:1,productName:'QA Part',quantity:1,unitPrice:720,sku:'TEST1'}],tracking:{}}
const user={id:12,name:'QA admin',email:'test@example.invalid',user_type:'SUPER_ADMIN'}
const routes='dashboard/overview dashboard/activity dashboard/alerts analytics/overview analytics/sales analytics/stock orders/all orders/board orders/returns orders/payments orders/shipments reviews/all reviews/products reviews/feedback warehouses/locations warehouses/transfers warehouses/counts purchasing/orders purchasing/suppliers purchasing/materials products/catalog products/batches categories/list categories/sub categories/brands promotions/coupons promotions/discounts promotions/dealers promotions/banners settings/account settings/team settings/company settings/notifications partners/dealers partners/mechanics partners/approvals partners/referrals partners/commissions banners/all customers/farmers help'.split(' ')
const server=await createServer({server:{host:'127.0.0.1',port:5297,strictPort:true},plugins:[{name:'mock',configureServer(s){s.middlewares.use((req,res,next)=>{
let url=new URL(req.url,'http://localhost'),p=url.pathname
if(p==='/qa'){res.setHeader('Content-Type','text/html');res.end(`<body><pre id="report"></pre><script>
const routes=${JSON.stringify(routes)}
let i=0
function batch(){
 for(const el of document.querySelectorAll('iframe'))el.remove()
 for(const r of routes.slice(i,i+5)){const f=document.createElement('iframe');f.width=1366;f.height=820;f.src='/'+r;document.body.append(f)}
 setTimeout(()=>{for(const f of document.querySelectorAll('iframe')){
 const d=f.contentDocument,txt=d.body.innerText.replace(/\\s+/g,' ')
 report.textContent+=f.src.split('5297/')[1]+' '+d.location.pathname+' '+txt.length+' '+(d.body.dataset.err||'')+' '+txt.slice(0,75)+' '+(txt.match(/QA-102|QA Part|QA review|NaN|Infinity|undefined|#AG-1090|SO-25/g)||[]).slice(0,5)+'\\n'
 }i+=5;if(i<routes.length)batch();else report.textContent+='Done'},4000)}
 batch()</script>`);return}
if(!p.startsWith('/qa-api/'))return next()
const data=p.endsWith('/orders')?{items:[order],meta:{totalPages:1}}:p.endsWith('/products')?[{id:1,sku:'TEST1',name:'QA Part',stockQty:10,sellingPrice:720,costPrice:500,lowStockThreshold:2,isActive:true,images:[]}]:p.endsWith('/reviews')?[{id:1,customer:user,product:{id:1,name:'QA Part',sku:'TEST1'},status:'PENDING',rating:4,comment:'QA review',createdAt:order.placedAt}]:p.endsWith('/me')?user:/movements|shipments|customers|partners/.test(p)?{items:[]}:[];res.setHeader('Content-Type','application/json');res.end(JSON.stringify({success:true,data,meta:{totalPages:1}}))
})},transformIndexHtml(){return [{tag:'script',injectTo:'head-prepend',children:`localStorage.setItem('Vels:token','qa-disposable-local-only-token');localStorage.setItem('Vels:active_user',JSON.stringify(${JSON.stringify(user)}));for(const type of ['error','unhandledrejection'])addEventListener(type,e=>{if(document.body)document.body.dataset.err=(e.reason?.stack||e.error?.stack||e.message||'').slice(0,135)})`}]}}]})
await server.listen();server.printUrls()
