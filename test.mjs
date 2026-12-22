import test from 'node:test'
import assert from 'node:assert/strict'
import {intake,edit,authorized} from './model.mjs'
import leads from './netlify/functions/leads.mjs'
const valid={request_id:crypto.randomUUID(),name:'Example',email:'test@example.org',topic:'Immigration',meeting:'In person',office:'Mesa',reply:'Email',consent:'yes'}
test('Office required only in person',()=>{
assert.equal(intake({...valid,office:''}),null)
assert.equal(intake({...valid,meeting:'Virtual'}).office,'')
assert.equal(intake(valid).office,'Mesa')
})
test('Validation and data minimization',()=>{
for(const invalid of [{name:' '},{email:'abc'},{consent:''},{topic:'bad'},{'leave-empty':'bot'}])assert.equal(intake({...valid,...invalid}),null)
assert.equal(intake({...valid,reply:'Phone',phone:'480-555-0100'}).contact,'480-555-0100')
assert.equal(intake({...valid,details:'extra'}).details,undefined)
})
test('Access defaults to denied',async()=>{
assert.equal(authorized({id:'x'},{}),false)
assert.equal(authorized({id:'x'},{x:'Staff'}),true)
assert.equal((await leads(new Request('https://example.org/'))).status,401)
})
test('Scheduling and assignment',()=>{
const old=intake(valid),changes={...old,owner:'a',stage:'Scheduled',name:'bad'}
assert.equal(edit(old,changes,{a:'Staff'}),null)
changes.appointment='2027-01-05T15:00'
assert.equal(edit(old,changes,{}),null)
const row=edit(old,changes,{a:'Staff'})
assert.equal(row.name,old.name)
assert.equal(row.revision,1)
assert.equal(row.stage,'Scheduled')
})
