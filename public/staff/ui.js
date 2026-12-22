import {stages,areas} from '../../model.mjs'
export async function start(api){
 const $=id=>document.getElementById(id)
 const opt=(node,pairs)=>node.replaceChildren(...pairs.map(([v,k])=>new Option(k,v)))
 const fill=(id,items,label)=>opt($(id),[['',label],...items.map(x=>[x,x])])
 const el=(tag,t)=>{const n=document.createElement(tag);n.textContent=t;return n}
 const form=$('edit'),f=form.elements
 fill('area',areas,'All practice areas');fill('stage',stages,'All statuses')
 opt(f.stage,stages.map(x=>[x,x]))
 let rows=[],staff={},selected
 const date=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Phoenix',year:'numeric',month:'2-digit',day:'2-digit'})
 const today=()=>date.format(new Date())
 const due=r=>r.due&&r.due<=today()&&!['Retained','Closed'].includes(r.stage)
 function select(r){
 selected=r;$('detail').hidden=!r
 if(!r)return
 $('name').textContent=r.name
 $('received').textContent=r.topic+' · Received '+date.format(new Date(r.created))
 const link=el('a',r.contact)
 link.href=r.reply==='Phone'?'tel:'+r.contact.replace(/[^+0-9]/g,''):'mailto:'+encodeURIComponent(r.contact).replace('%40','@')
 $('contact').replaceChildren(link,el('p',r.reply+' preferred · '+r.window))
 $('meeting').textContent='Meeting request · '+r.meeting+(r.office?' in '+r.office:'')
 for(const key of ['stage','owner','due','appointment'])f[key].value=r[key]
 f.appointment.required=r.stage==='Scheduled'
 $('feedback').textContent=''
 for(const b of $('list').children)b.setAttribute('aria-pressed',b.dataset.id===r.id)
 }
 function draw(){
 const q=$('search').value.trim().toLowerCase()
 const subset=rows.filter(r=>(r.name+' '+r.contact).toLowerCase().includes(q)&&(!$('stage').value||r.stage===$('stage').value)&&(!$('area').value||r.topic===$('area').value)&&(!$('assignee').value||(r.owner||'-')===$('assignee').value)&&(!$('due').checked||due(r)))
 $('count').textContent=subset.length+' requests'
 $('list').replaceChildren()
 if(!subset.length)$('list').append(el('p','No requests match this view.'))
 for(const r of subset){
 const b=el('button','');b.dataset.id=r.id
 const info=el('span','');info.append(el('strong',r.name),el('span',r.topic+' · '+(staff[r.owner]||'Unassigned')))
 const state=el('span','');state.append(el('b',r.stage),el('span',due(r)?'Due '+r.due:r.stage==='Scheduled'?r.appointment.replace('T',' '):r.due?'Follow up '+r.due:date.format(new Date(r.created))))
 if(due(r))state.className='late'
 b.append(info,state);b.onclick=()=>{select(r);if(innerWidth<800)$('detail').scrollIntoView()}
 $('list').append(b)
 }
 select(subset.find(x=>x.id===selected?.id)||subset[0])
 const total=rows.length,n=s=>rows.filter(x=>x.stage===s).length
 $('stats').replaceChildren(...[['All requests',total],['New',n('New')],['Follow-ups due',rows.filter(due).length],['Scheduled',n('Scheduled')],['Retained',n('Retained')],['Conversion',total?(100*n('Retained')/total).toFixed(1)+'%':'—']].map(([k,v])=>{let div=el('div',k);div.append(el('strong',v));return div}))
 $('bars').replaceChildren(...areas.map(k=>[k,rows.filter(r=>r.topic===k).length]).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{let div=el('div',k),bar=document.createElement('progress');bar.max=total||1;bar.value=v;div.append(bar,el('b',v));return div}))
 }
 async function refresh(){
 $('message').textContent='Loading requests…'
 try{
 const data=await api();rows=data.rows.sort((a,b)=>b.created.localeCompare(a.created));staff=data.staff
 $('who').textContent=data.me
 const entries=Object.entries(staff)
 opt(f.owner,[['','Unassigned'],...entries]);opt($('assignee'),[['','All staff'],['-','Unassigned'],...entries])
 $('app').hidden=false;$('message').textContent='';draw()
 }catch(e){$('message').textContent=e.message}
 }
 $('refresh').onclick=refresh
 for(const input of document.querySelectorAll('.tools input,.tools select'))input.oninput=draw
 f.stage.onchange=()=>f.appointment.required=f.stage.value==='Scheduled'
 form.onsubmit=async e=>{
 e.preventDefault()
 const current=selected,btn=form.querySelector('button');btn.disabled=true
 try{
 const saved=await api({...Object.fromEntries(new FormData(form)),id:current.id,revision:current.revision})
 rows=rows.map(x=>x.id===saved.id?saved:x);draw()
 if(selected?.id===saved.id)$('feedback').textContent='Changes saved.'
 }catch(err){$('feedback').textContent=err.message;$('message').textContent=err.message}
 finally{btn.disabled=false}
 }
 await refresh()
}
