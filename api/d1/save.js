export default async function handler(req,res){
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
res.setHeader('Access-Control-Allow-Headers','Content-Type,x-client-key,Authorization');
if(req.method=='OPTIONS'){res.status(200).end();return;}
if(req.headers['x-client-key']!='JSmart-8f4K2mQ9x7Lp3Vn6Rt5Yz1'){res.status(401).json({error:'bad key'});return;}
let table=String((req.body&&req.body.table)||'').replace(/[^a-zA-Z0-9_]/g,'');
let raw=(req.body&&req.body.data)||{};
let items=Array.isArray(raw)?raw:[raw];
if(!table||!items.length||!items[0].id){res.status(400).json({error:'table/id nahi'});return;}
let url='https://api.cloudflare.com/client/v4/accounts/'+process.env.R2_ACCOUNT_ID+'/d1/database/'+process.env.D1_DATABASE_ID+'/query';
let head={'Authorization':'Bearer '+process.env.D1_API_TOKEN,'Content-Type':'application/json'};
let r=await fetch(url,{method:'POST',headers:head,body:JSON.stringify({sql:'CREATE TABLE IF NOT EXISTS '+table+' (id TEXT PRIMARY KEY, data TEXT)'})});
let j=await r.json();
if(!j.success){res.status(500).json({error:JSON.stringify(j.errors||j)});return;}
for(let item of items){
r=await fetch(url,{method:'POST',headers:head,body:JSON.stringify({sql:'INSERT OR REPLACE INTO '+table+' (id,data) VALUES (?,?)',params:[String(item.id),JSON.stringify(item)]})});
j=await r.json();
if(!j.success){res.status(500).json({error:JSON.stringify(j.errors||j)});return;}
}
res.status(200).json({ok:true});
}
