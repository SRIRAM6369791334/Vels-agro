import { inventoryHistory } from './inventoryHistory';
import { request } from './apiClient';
import { listAdminProducts } from './productService';
import { allOrders, installOrders } from './liveOrders';

async function ledger(name:string) {
  const records:any[] = [];
  let before = '';
  do {
    const { data } = await request(`/admin/${name}${before ? '?before='+before : ''}`);
    records.push(...data.items);
    before = data.next;
  } while (before);
  return records;
}

async function pages(name:string) {
  const rows:any[] = [];
  for (let page = 1; ; page++) {
    const result = await request(`/admin/${name}?limit=20&page=${page}`);
    rows.push(...result.data);
    if (result.data.length < 20 || page >= (result as any).meta?.totalPages) return rows;
  }
}

function history(products:any[], moves:any[], weekly:boolean) {
  const now = new Date();
  const costs = new Map(products.map(p => [p.id,p.cost]));
  let value = products.reduce((n,p)=>n+p.cost*p.stock.dc,0);
  let end = Date.now()+1;
  const result:any[] = [];
  for(let i=0;i<12;i++) {
    const date = weekly ? new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7-i*7)
      : new Date(now.getFullYear(),now.getMonth()-i,1);
    const start = date.getTime();
    let stockIn=0, stockOut=0;
    for(const move of moves) {
      if(move.at < start || move.at >= end) continue;
      const delta = move.qty * (costs.get(move.itemId) ?? 0);
      if(delta>0) stockIn+=delta;
      else stockOut-=delta;
    }
    const label = date.toLocaleDateString('en-IN',weekly ? {month:'short', day:'numeric'} : {month:'short'});
    result.unshift({start,label,stockIn,stockOut,value});
    value += stockOut-stockIn;
    end=start;
  }
  return result;
}

export async function loadWorkspace(section:string, tab:string, store:any, current:()=>boolean) {
  const errors:string[]=[];
  const changes:any={};
  async function read(name:string, task:()=>Promise<any>) {
    try {return await task()} catch {errors.push(name);return []}
  }
  const metrics = ['dashboard','warehouses','analytics'].includes(section);
  const returns = section==='orders' && ['returns','payments'].includes(tab);
  const [orders,products,moves,requests,reviews,shipments] = await Promise.all([
    metrics || returns ? read('orders',allOrders) : null,
    metrics ? read('products',()=>listAdminProducts()) : null,
    metrics ? read('inventory history',()=>inventoryHistory(localStorage.getItem('Vels:token'), request)) : null,
    returns ? read('returns',()=>pages('returns')) : null,
    section==='reviews' && tab!=='feedback' ? read('reviews',()=>pages('reviews')) : null,
    section==='orders' && tab==='shipments' ? read('shipments',()=>ledger('shipments')) : null,
  ]);
  if(!current()) return [];
  if(orders) installOrders(changes,orders);
  if(requests) changes.returnRequests=requests;
  if(reviews) changes.reviewRows=reviews;
  if(shipments) changes.shipmentRows=shipments;
  if(metrics) {
    changes.products=products.map(p=>({
      _api:true,id:String(p.id),sku:p.sku,name:p.name,category:p.categoryName||'Uncategorized',
      price:p.sellingPrice ?? p.price,cost:Number(p.costPrice ?? 0),stock:{dc:p.stockQty},
      reorderAt:p.lowStockThreshold,active:p.isActive,size:p.sku,bin:'',reorderQty:0,unit:'unit',image:p.imageUrl||'',brand:p.brandName,
    }));
    changes.moves=moves.map(m=>({id:m.id,itemId:m.productId,locId:'dc',qty:m.quantityChange,
      kind:m.movementType,at:Date.parse(m.createdAt)}));
    changes.months=errors.length && errors.includes('inventory history') ? [] : history(changes.products,changes.moves,false);
    changes.weeks=errors.includes('inventory history') ? [] : history(changes.products,changes.moves,true);
    changes.locations=[{id:'dc',name:'Catalog inventory',kind:'dc',city:'',address:'',
      hours:'',zones:[],capacity:null,managerId:null}];
    changes.activity=[
      ...changes.orders.map(o=>({id:o.id,kind:'order',title:o.number,text:o._apiStatus,at:o.createdAt,href:'/orders/all/'+o.id})),
      ...changes.moves.map(m=>({id:'move-'+m.id,kind:'stock',title:m.kind,text:String(m.qty),at:m.at,href:'/products/catalog'}))
    ].sort((a,b)=>b.at-a.at);
  }
  Object.assign(store,changes);
  return errors;
}
