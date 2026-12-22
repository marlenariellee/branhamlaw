import {getStore} from '@netlify/blobs'
import {getUser,verifyRequestOrigin} from '@netlify/identity'
import {edit,authorized} from '../../model.mjs'
const send=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store','Vary':'Cookie, Authorization'}})
export default async req=>{
 try{
  const user=await getUser()
  if(!user)return send({},401)
  const staff=JSON.parse(process.env.INTAKE_STAFF||'{}')
  if(!authorized(user,staff))return send({},403)
  const store=getStore({name:'consultation-leads',consistency:'strong'})
  if(req.method==='GET'){
   const {blobs}=await store.list()
   const rows=[]
   for(let i=0;i<blobs.length;i+=20){
    const batch=await Promise.all(blobs.slice(i,i+20).map(b=>store.get(b.key,{type:'json'})))
    rows.push(...batch.filter(Boolean))
   }
   return send({rows,staff,me:staff[user.id]})
  }
  if(req.method!=='POST')return send({},405)
  try{verifyRequestOrigin(req)}catch{return send({},403)}
  if(req.headers.get('content-type')!=='application/json'||!req.headers.get('origin')||req.headers.get('origin')!==new URL(req.url).origin)return send({},403)
  const d=await req.json()
  if(!/^[a-f0-9-]{36}$/.test(d?.id))return send({},400)
  const prior=await store.getWithMetadata(d.id,{type:'json'})
  if(!prior)return send({},404)
  if(prior.data.revision!==d.revision)return send({},409)
  const row=edit(prior.data,d,staff)
  if(!row)return send({},400)
  const result=await store.setJSON(row.id,row,{onlyIfMatch:prior.etag})
  return result.modified?send(row):send({},409)
 }catch{return send({},503)}
}
