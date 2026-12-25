import assert from 'node:assert/strict'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/onedrive.json' with {type:'json'}

test('One delegated account, one selected folder, no scripts or secondary origin',()=>{
  assert.equal(manifest.minAidesVersion,'0.8.1')
  assert.deepEqual(connector.connections,[{id:'onedrive',origin:'https://graph.microsoft.com'}])
  assert.deepEqual(connector.resources.map(r=>r.id),['folder'])
  for(const op of connector.operations){
    assert.deepEqual(op.resources,['folder'])
    assert.equal(op.execution.adapter,'host')
    assert.equal(op.execution.version,1)
    assert.equal(op.input.additionalProperties,false)
    assert.equal(op.output.additionalProperties,false)
    assert.ok(!op.availability.includes('script'))
    if(op.execution.capability==='file') continue
    assert.equal(op.connection,'onedrive')
    assert.deepEqual(op.execution.profile,{id:'onedrive'})
    assert.ok(op.effects.includes('outbound'))
  }
})

test('Chat changes require explicit scope and current versions',()=>{
  const changes=connector.operations.filter(op=>op.availability.includes('agent')&&!op.effects.includes('read'))
  assert.deepEqual(changes.map(op=>op.id).sort(),['mkdir','move','rename'])
  for(const op of changes){
    assert.ok(op.input.required.includes('resource'))
    const keys=op.id==='mkdir'?['folderVersion','name']:['id','version','old']
    if(op.id==='move') keys.push('destination','destinationVersion')
    for(const key of keys) assert.ok(op.input.required.includes(key))
    assert.deepEqual(op.output.properties.status.enum,['verified'])
    assert.ok(!('overwrite' in op.input.properties))
  }
})

test('Only a View can select or transfer bytes',()=>{
  for(const id of ['preview','download','list','read','upload']){
    const op=connector.operations.find(op=>op.id===id)
    assert.deepEqual(op.availability,['view'])
    if(['list','read'].includes(id)){
      assert.equal(op.connection,undefined)
      assert.deepEqual(op.execution,{adapter:'host',version:1,capability:'file',action:id})
      assert.deepEqual(op.effects,['read'])
    } else if(id!=='preview'){
      assert.deepEqual(op.effects,['create','outbound'])
      assert.ok(op.input.required.includes('resource'))
      assert.ok(op.input.required.includes('name'))
    }
  }
  const upload=connector.operations.find(op=>op.id==='upload')
  for(const field of ['digest','handle']) assert.equal(upload.input.properties[field].minLength,64)
  assert.ok(upload.output.required.includes('digest'))
  assert.deepEqual(upload.output.properties.status.enum,['verified'])
})

test('No implicit background writes, credentials, cursors or drive-wide delta',()=>{
  const availableTo=role=>connector.operations.filter(o=>o.availability.includes(role)).map(o=>o.id)
  assert.deepEqual(availableTo('automation'),['refresh'])
  assert.deepEqual(availableTo('widget'),['recent'])
  const op=connector.operations.find(o=>o.id==='refresh')
  assert.equal(op.execution.capability,'sync')
  assert.deepEqual(op.effects,['read','outbound'])
  assert.deepEqual(Object.keys(op.input.properties),['resource'])
})

test('Only browse accepts offsets or supplies a continuation, with compatible first-page inputs',()=>{
  const browse=connector.operations.find(op=>op.id==='browse')
  assert.deepEqual(browse.availability.slice().sort(),['agent','view'])
  assert.deepEqual(browse.input.required,[])
  assert.deepEqual(browse.input.properties.offset,{type:'integer',minimum:0,maximum:10000})
  assert.deepEqual(browse.output.properties.next,{type:'integer',minimum:1,maximum:10000})
  assert.ok(!browse.output.required.includes('next'))
  assert.equal(browse.output.properties.items.maxItems,100)
  for(const key of ['items','summary']) assert.ok(!('next' in browse.output.properties[key].items.properties))
  for(const op of connector.operations.filter(op=>op!==browse && op.execution.capability!=='file')){
    assert.ok(!('offset' in op.input.properties))
    assert.ok(!('next' in op.output.properties))
  }
})

test('The complete OneDrive surface stays on reviewed service, sync and local file routes',()=>{
  const expected={
    browse:['read','view','agent'], details:['read','view','agent'], versions:['read','view','agent'],
    recent:['read','view','agent','widget'], refresh:['refresh','automation'],
    mkdir:['create','view','agent'], rename:['update','view','agent'], move:['update','view','agent'],
    preview:['read','view'], download:['create','view'], upload:['create','view'],
    list:['list','view'], read:['read','view']
  }
  assert.deepEqual(connector.resources,[{id:'folder',type:'directory'}])
  assert.deepEqual(connector.operations.map(op=>op.id).sort(),Object.keys(expected).sort())
  for(const op of connector.operations){
    const [action,...callers]=expected[op.id]
    const local=['list','read'].includes(op.id)
    const capability=local?'file':op.id==='refresh'?'sync':'service'
    const execution={adapter:'host',version:1,capability,action}
    if(!local) execution.profile={id:'onedrive'}
    assert.deepEqual(op.execution,execution)
    assert.deepEqual(op.availability,callers)
    assert.deepEqual(op.effects,local?['read']:[action==='refresh'?'read':action,'outbound'])
    if(!local) assert.deepEqual(op.input.properties.resource,{type:'string',minLength:1,maxLength:1024,format:'resource'})
  }
})
