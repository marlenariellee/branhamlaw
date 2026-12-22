import {getStore} from '@netlify/blobs'
import {intake} from '../../model.mjs'
export default {
 async formSubmitted({data}){
  const lead=intake(data)
  if(!lead) return
  await getStore('consultation-leads').setJSON(lead.id,lead,{onlyIfNew:true})
 }
}
