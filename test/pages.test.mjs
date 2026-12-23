import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import manifest from '../component/component.json' with {type:'json'}
import connector from '../component/connector/onedrive.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import files from '../component/views/files.json' with {type:'json'}
import transfer from '../component/views/transfer.json' with {type:'json'}
import recent from '../component/widgets/recent.json' with {type:'json'}

function inputs(page,id){return page.actions.find(a=>a.id===id).input}
function controls(nodes){return nodes.flatMap(n=>[n,...controls(n.children??[])])}

test('Native pages, both dictionaries and read-only automatic sources',()=>{
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for(const entry of [...manifest.views,...manifest.widgets]){
    assert.deepEqual(entry.requires,['connector:onedrive'])
    const raw=readFileSync(new URL('../component/'+entry.entry,import.meta.url),'utf8')
    for(const [,key] of raw.matchAll(/@l10n:([\w.-]+)/g)){
      assert.ok(en[key]?.trim(), key)
      assert.ok(zh[key]?.trim(), key)
    }
    const page=JSON.parse(raw)
    assert.equal(page.presentationVersion,4)
    assert.ok(page.accessibility&&page.emptyState&&page.errorState)
    for(const source of page.dataSources){
      const op=connector.operations.find(o=>o.id===source.operation)
      assert.ok(op.effects.every(effect=>['read','outbound'].includes(effect)))
      assert.ok(['browse','list','recent'].includes(op.id))
    }
    for(const action of page.actions) assert.ok(controls(page.layout).some(n=>n.type!=='result'&&n.action===action.id),action.id)
  }
  assert.equal(recent.actions.length,0)
  for(const key of ['source','resource','asOf','status','retryAfter']){
    assert.ok(controls(recent.layout).some(n=>n.source==='recent'&&n.fields.includes(key)))
  }
})

test('Browse loads without a search term and writes track the loaded folder, not the text draft',()=>{
  for(const page of [files,transfer]){
    assert.deepEqual(page.dataSources.find(s=>s.id==='browse').input,{folder:'$state.folder'})
    for(const action of page.actions.filter(a=>['mkdir','rename','move','upload','download'].includes(a.operation))){
      assert.equal(action.input.folder,'$data.browse.folder')
      assert.equal(action.input.resource,'$data.browse.resource')
      if(['mkdir','upload'].includes(action.operation))assert.equal(action.input.folderVersion,'$data.browse.version')
      else {
        assert.equal(action.input.id,'$row.id')
        assert.equal(action.input.version,'$row.version')
      }
    }
  }
  const move=inputs(files,'move')
  assert.equal(move.old,'$row.title')
  assert.equal(move.destination,inputs(files,'destination').folder)
  assert.equal(move.destinationVersion,'$result.version')
  assert.equal(inputs(files,'search').query,'$state.query')
})

test('Reviewed local file and selected output are never free text or Chat actions',()=>{
  assert.deepEqual(inputs(transfer,'read'),{handle:'$row.handle'})
  const upload=inputs(transfer,'upload')
  for(const key of ['handle','name','digest']) assert.equal(upload[key],'$result.'+key)
  const download=inputs(transfer,'download')
  assert.equal(download.directory,'$data.list.directory')
  assert.equal(download.name,'$row.title')
  assert.deepEqual(controls(transfer.layout).filter(n=>n.reference),[])
  assert.deepEqual(controls(files.layout).filter(n=>n.reference).map(n=>n.reference),[['title','type','size','modified']])
})
