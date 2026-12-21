import {S3Client,DeleteObjectCommand} from '@aws-sdk/client-s3';
const s3=new S3Client({region:'auto',endpoint:'https://'+process.env.R2_ACCOUNT_ID+'.r2.cloudflarestorage.com',credentials:{accessKeyId:process.env.R2_ACCESS_KEY,secretAccessKey:process.env.R2_SECRET_KEY}});
export default async function handler(req,res){
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Methods','DELETE,OPTIONS');
res.setHeader('Access-Control-Allow-Headers','Content-Type,x-client-key,Authorization');
if(req.method=='OPTIONS'){res.status(200).end();return;}
let url=req.query.url||'';
let key=url.replace(process.env.R2_PUBLIC_URL+'/','');
await s3.send(new DeleteObjectCommand({Bucket:process.env.R2_BUCKET,Key:key}));
res.status(200).json({ok:true});
}
