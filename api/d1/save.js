export default async function handler(req,res){
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
res.setHeader('Access-Control-Allow-Headers','Content-Type,x-client-key');
if(req.method=='OPTIONS'){res.status(200).end();return;}
if(req.headers['x-client-key']!='JSmart-8f4K2mQ9x7Lp3Vn6Rt5Yz1'){res.status(401).json({error:'bad key'});return;}
let table=String(req.body.table||'').replace(/[^a-zA-Z0-9_]/g,'');
let data=req.body.data||{};
if(!table||!data.id){res.status(400).json({error:'table/id nahi'});return;}
let url='https://api.cloudflare.com/client/v4/accounts/'+process.env.R2_ACCOUNT_ID+'/d1/database/'+process.env.D1_DATABASE_ID+'/query';
let head={'Authorization':'Bearer '+(process.env.D1_API_TOKEN||process.env.CLIENT_KEY),'Content-Type':'application/json'};
let sqls=[
'CREATE TABLE IF NOT EXISTS '+table+' (id TEXT PRIMARY KEY, data TEXT)',
'INSERT OR REPLACE INTO '+table+' (id,data) VALUES (?,?)'
];
let params=[[],[String(data.id),JSON.stringify(data)]];
for(let i=0;i<sqls.length;i++){
let r=await fetch(url,{method:'POST',headers:head,body:JSON.stringify({sql:sqls[i],params:params[i]})});
let j=await r.json();
if(!j.success){res.status(500).json({error:JSON.stringify(j.errors||j)});return;}
}
res.status(200).json({ok:true});
}
