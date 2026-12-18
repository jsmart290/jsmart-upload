export default async function handler(req,res){
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Methods','GET,OPTIONS');
res.setHeader('Access-Control-Allow-Headers','Content-Type,x-client-key');
if(req.method=='OPTIONS'){res.status(200).end();return;}
if(req.headers['x-client-key']!='JSmart-8f4K2mQ9x7Lp3Vn6Rt5Yz1'){res.status(401).json({error:'bad key'});return;}
let table=String(req.query.table||'products').replace(/[^a-zA-Z0-9_]/g,'');
let url='https://api.cloudflare.com/client/v4/accounts/'+process.env.R2_ACCOUNT_ID+'/d1/database/'+process.env.D1_DATABASE_ID+'/query';
let head={'Authorization':'Bearer '+(process.env.D1_API_TOKEN||process.env.CLIENT_KEY),'Content-Type':'application/json'};
let r=await fetch(url,{method:'POST',headers:head,body:JSON.stringify({sql:'CREATE TABLE IF NOT EXISTS '+table+' (id TEXT PRIMARY KEY, data TEXT)'})});
let j=await r.json();
if(!j.success){res.status(500).json({error:JSON.stringify(j.errors||j)});return;}
r=await fetch(url,{method:'POST',headers:head,body:JSON.stringify({sql:'SELECT data FROM '+table})});
j=await r.json();
if(!j.success){res.status(500).json({error:JSON.stringify(j.errors||j)});return;}
let rows=(j.result&&j.result[0]&&j.result[0].results)||[];
let out=rows.map(function(x){try{return JSON.parse(x.data);}catch(e){return null;}}).filter(Boolean);
res.status(200).json(out);
}
