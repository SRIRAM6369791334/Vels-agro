import {once} from 'node:events';
Object.assign(process.env,{NODE_ENV:'test',DB_HOST:'127.0.0.1',DB_PORT:'1',DB_NAME:'no_such_db',DATABASE_URL:'mysql://nobody@127.0.0.1:1/no_such_db'});
const {default:app}=await import('../node/src/app.js');
const server=app.listen(0,'127.0.0.1');await once(server,'listening');
try{for(const route of ['login','admin/login','dashboard/login']){
const r=await fetch('http://127.0.0.1:'+server.address().port+'/api/v1/admin/auth/'+route,{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'});
const j=await r.json();console.log(route,r.status,!!(j.token||j.data?.token),j.errors?.length>0)
}}finally{server.close()}
