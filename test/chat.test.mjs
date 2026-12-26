import {test} from 'node:test'
import assert from 'node:assert/strict'
import files from '../component/views/files.json' with {type:'json'}
import transfer from '../component/views/transfer.json' with {type:'json'}
import recent from '../component/widgets/recent.json' with {type:'json'}
import connector from '../component/connector/onedrive.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import samples from './fixtures/contracts-chat.json' with {type:'json'}

test('Only approved metadata reads appear on OneDrive files cards',()=>{
  assert.deepEqual(files.chat,[
    {mode:'summary',connector:'onedrive',operation:'recent',layout:'list',
      fields:['items.title','items.type','items.modified']},
    {mode:'summary',connector:'onedrive',operation:'versions',layout:'table',
      fields:['items.version','items.modified','items.size']}
  ])
  for(const card of files.chat){
    const op=connector.operations.find(o=>o.id===card.operation)
    assert.deepEqual(op.effects,['read','outbound'])
    assert.ok(op.availability.includes('agent'))
    assert.equal(op.connection,card.connector)
    assert.deepEqual(op.resources,['folder'])
  }
  assert.equal(transfer.chat,undefined)
  assert.equal(recent.chat,undefined)
  assert.ok(files.layout.some(node=>node.type==='navigation'&&node.target==='transfer'))
})

test('Cards use item values, exclude selection pins and keep restricted results distinct from empty',()=>{
  for(const card of files.chat){
    const results=samples.filter(s=>s.operation===card.operation)
    assert.deepEqual(results.map(s=>s.output.status),['ok','empty','partial','restricted','unavailable','rateLimited'])
    for(const {caller,connector,input,output} of results){
      assert.equal(caller,'agent')
      assert.equal(connector,card.connector)
      assert.equal(output.resource,input.resource)
      const rows=output.items.map(row=>card.fields.map(path=>row[path.split('.')[1]]))
      assert.ok(rows.flat().every(value=>value!==undefined))
      if(output.status==='ok'){
        if(card.operation==='recent'){
          assert.deepEqual(rows.map(row=>row.slice(0,2)),[['Review.docx','file'],['会议 Notes','folder']])
        }else{
          assert.deepEqual(rows,[['1.0','2026-12-20T00:00:00Z',80]])
          assert.notEqual(rows[0][0],output.version)
        }
      }else if(output.status==='partial') assert.equal(rows.length,1)
      else assert.deepEqual(rows,[])
    }
    for(const lang of [en,zh]){
      assert.match(lang['connector.onedrive.name'],/OneDrive/)
      assert.match(lang[files.emptyState.slice(6)],/OneDrive/)
      for(const field of card.fields) assert.ok(lang['field.'+field.split('.')[1]]?.trim())
      for(const {output} of results) assert.ok(lang['ui.status.'+output.status]?.trim())
    }
  }
})
