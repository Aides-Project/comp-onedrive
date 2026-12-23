import assert from 'node:assert/strict'
import {test} from 'node:test'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/onedrive.json' with {type:'json'}

test('One delegated account, one selected folder, no scripts or secondary origin',()=>{
  assert.equal(manifest.minAidesVersion,'0.8.0')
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
