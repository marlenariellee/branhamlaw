export const stages=['New','Contacted','Scheduled','Consulted','Retained','Closed']
export const areas=['Personal Injury','Civil Litigation','Criminal Defense','Family Law','Immigration','Real Estate','Unsure']
export function intake(d){
 const clean=(s,n)=>typeof s==='string'&&s.trim().length<=n&&!/[\x00-\x1f]/.test(s)?s.trim():''
 const name=clean(d.name,90), email=clean(d.email,254),phone=clean(d.phone,35)
 const {meeting,topic,reply,request_id:id}=d
 if(!name||!areas.includes(topic)||d.consent!=='yes'||d['leave-empty']||
 !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(id)||
 !['Phone','Virtual','In person'].includes(meeting)||
 (meeting==='In person'&&!['Phoenix','Mesa'].includes(d.office))||
 !(reply==='Phone'?/^[0-9 +().-]+$/.test(phone)&&phone.replace(/\D/g,'').length>=7:reply==='Email'&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))return null
 return {id,name,topic,meeting,office:meeting==='In person'?d.office:'',reply,contact:reply==='Phone'?phone:email,
 window:['Morning','Afternoon'].includes(d.window)?d.window:'Any time',created:new Date().toISOString(),stage:'New',owner:'',due:'',appointment:'',revision:0}
}
export function edit(old,d,staff){
 const {stage,owner,due,appointment}=d
 if(!stages.includes(stage)||!(owner===''||Object.hasOwn(staff,owner))||
 !(due===''||(/^\d{4}-\d\d-\d\d$/.test(due)&&Number.isFinite(Date.parse(due))))||
 !(appointment===''||(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(appointment)&&Number.isFinite(Date.parse(appointment))))||
 (stage==='Scheduled'&&!appointment)) return null
 return {...old,stage,owner,due,appointment,revision:old.revision+1}
}
export function authorized(user,staff){return !!user?.id&&Object.hasOwn(staff,user.id)&&!!staff[user.id]}
