import {getUser,login,logout,acceptInvite,recoverPassword,requestPasswordRecovery} from '@netlify/identity'
import {start} from './public/staff/ui.js'
const el=id=>document.getElementById(id)
const hash=new URLSearchParams(location.hash.slice(1))
const invite=hash.get('invite_token'),recovery=hash.get('recovery_token')
history.replaceState(null,'',location.pathname)
const gate=el('gate'),msg=el('message')
async function open(){
 gate.hidden=true
 el('exit').hidden=false
 await start(async data=>{
 const res=await fetch('/.netlify/functions/leads',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{cache:'no-store'})
 if(!res.ok){
 if([401,403].includes(res.status))el('app').hidden=true
 throw Error(({401:'Session expired. Sign in again.',403:'This account has no staff access. Contact the site administrator.',409:'Another staff member changed this lead. Refresh and try again.'})[res.status]||'Could not confirm the operation. Refresh to check.')
 }
 return res.json()
 })
}
el('exit').onclick=async()=>{document.body.hidden=true;try{await logout()}finally{location.replace('/staff/')}}
el('forgot').onclick=async()=>{
 if(!el('email').reportValidity())return
 try{await requestPasswordRecovery(el('email').value);msg.textContent='Check your email for a reset link.'}catch{msg.textContent='Unable to request a reset. Contact the site administrator.'}
}
if(invite||recovery){
 el('email').disabled=true;el('email').parentElement.hidden=true;el('forgot').hidden=true
 el('enter').textContent='Set password and continue';el('pass').minLength=12;el('pass').autocomplete='new-password'
 msg.textContent='Choose a password of at least 12 characters.'
}
gate.onsubmit=async e=>{
 e.preventDefault();el('enter').disabled=true
 try{
 const pass=el('pass').value
 if(invite)await acceptInvite(invite,pass)
 else if(recovery)await recoverPassword(recovery,pass)
 else await login(el('email').value,pass)
 gate.reset();msg.textContent='';await open()
 }catch{msg.textContent='Sign-in failed. Check your details or request a new link.'}
 finally{el('enter').disabled=false}
}
if(!invite&&!recovery)getUser().then(user=>{if(user)open()})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
