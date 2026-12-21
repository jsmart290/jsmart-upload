import {S3Client,PutObjectCommand} from '@aws-sdk/client-s3';
const s3=new S3Client({region:'auto',endpoint:'https://'+process.env.R2_ACCOUNT_ID+'.r2.cloudflarestorage.com',credentials:{accessKeyId:process.env.R2_ACCESS_KEY,secretAccessKey:process.env.R2_SECRET_KEY}});
export const config={api:{bodyParser:false}};
export default async function handler(req,res){
res.setHeader('Access-Control-Allow-Origin','*');
res.setHeader('Access-Control-Allow-Methods','POST,OPTIONS');
res.setHeader('Access-Control-Allow-Headers','Content-Type,x-client-key,Authorization');
if(req.method=='OPTIONS'){res.status(200).end();return;}
let path=req.query.path||('js-media/'+Date.now()+'.jpg');
let chunks=[];
for await(let c of req)chunks.push(c);
let body=Buffer.concat(chunks);
await s3.send(new PutObjectCommand({Bucket:process.env.R2_BUCKET,Key:path,Body:body,ContentType:req.headers['content-type']||'image/jpeg'}));
res.status(200).json({url:process.env.R2_PUBLIC_URL+'/'+path});
}
