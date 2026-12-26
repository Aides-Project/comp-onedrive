import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import files from '../component/views/files.json' with {type:'json'}
import transfer from '../component/views/transfer.json' with {type:'json'}
import cases from './fixtures/contracts.json' with {type:'json'}
import preview from './fixtures/preview.json' with {type:'json'}

const cli=process.env.AIDES_COMPONENT_CLI

function prepare(t){
  const dir=mkdtempSync(join(tmpdir(),'aides-onedrive-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  cpSync(new URL('../component/',import.meta.url),join(dir,'component'),{recursive:true})
  function run(args,status=0){
    const result=spawnSync(process.execPath,[cli,...args,'--json'],{cwd:dir,encoding:'utf8'})
    assert.equal(result.status,status,result.stderr||result.stdout)
    return JSON.parse(status?result.stderr:result.stdout)
  }
  return {dir,run}
}

test('Reproducible ZIP, digest guard and a partial third locale',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const archive=run(['package','component','dist'])
  const path='dist/'+archive.filename
  assert.equal(run(['verify',path,path+'.sha256']).sha256,archive.sha256)
  assert.equal(run(['package','component','copy']).sha256,archive.sha256)
  writeFileSync(join(dir,path),readFileSync(join(dir,path)).subarray(0,100))
  assert.equal(run(['verify',path,path+'.sha256'],1).ok,false)
  writeFileSync(join(dir,'component/locales/fr.json'),JSON.stringify({'widget.recent.name':'Modifications récentes'}))
  const {locales}=run(['locales','component'])
  assert.equal(locales.coverage.fr.translated,1)
  assert.equal(locales.coverage.fr.missing.length,locales.coverage.en.total-1)
  assert.ok(locales.coverage.fr.missing.includes('view.transfer.name'))
  const translated=run(['package','component','translated'])
  const output='translated/'+translated.filename
  assert.equal(run(['verify',output,output+'.sha256']).sha256,translated.sha256)
})

test('Real page mappings use reviewed metadata, fail on omission, and never send inline bytes',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const file=preview.browse.items[0]
  const local=preview.list.items[0]
  const state={...files.state,...transfer.state,newfolder:'Letters',newname:'Revised.docx',destination:'F2',query:'Review'}
  const checked=cases.find(c=>c.operation==='read'&&c.expect==='accept').output
  const vectors=[]
  for(const page of [files,transfer]){
    for(const action of page.actions){
      const row=['upload','read'].includes(action.id)?local:file
      const context={$row:row,$state:state,$data:preview,$result:action.id==='upload'?checked:{version:'reviewedFolder'}}
      const input=Object.fromEntries(Object.entries(action.input).map(([k,v])=>{
        const resolved=v.split('.').reduce((value,key)=>value[key],context)
        assert.notEqual(resolved,undefined,k)
        return [k,resolved]
      }))
      const vector={connector:'onedrive',operation:action.operation,caller:'view',input,expect:'accept'}
      vectors.push(vector)
      if(action.id==='upload'){
        assert.equal(input.digest,checked.digest)
        assert.equal(input.name,local.name)
        assert.equal(input.handle,local.handle)
        for(const key of Object.keys(input).filter(k=>k!=='folder')){
          vectors.push({...vector,input:{...input,[key]:undefined},expect:'deny'})
        }
      }
      if(action.id==='download') assert.equal(input.directory,preview.list.directory)
      vectors.push({...vector,input:{...input,bytes:'raw'},expect:'deny'})
    }
  }
  writeFileSync(join(dir,'views.json'),JSON.stringify(vectors))
  assert.equal(run(['test','component','views.json']).cases,vectors.length)
})

test('The host schema keeps first-page compatibility and rejects forged page fields',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const first=cases.find(c=>c.operation==='browse'&&c.caller==='agent'&&c.expect==='accept')
  const {input,output}=first
  const vectors=[first]
  for(const offset of [0,100,10000,-1,1.5,10001,'100',null]){
    vectors.push({...first,input:{...input,offset},expect:[0,100,10000].includes(offset)?'accept':'deny'})
  }
  for(const next of [1,100,10000,-1,0,1.5,10001,'100',null]){
    vectors.push({...first,output:{...output,next},expect:[1,100,10000].includes(next)?'accept':'deny'})
  }
  vectors.push({...first,input:{...input,next:100},expect:'deny'},
    {...first,output:{...output,summary:[{...preview.browse.summary[0],next:100}]},expect:'deny'},
    {...first,output:{...output,items:Array(101).fill(output.items[0])},expect:'deny'})
  writeFileSync(join(dir,'pages.json'),JSON.stringify(vectors))
  assert.equal(run(['test','component','pages.json']).cases,vectors.length)
})

test('Browse, search and local pagination resolve independently through real page inputs',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const vectors=[]
  for(const page of [files,transfer]){
    for(const source of page.dataSources){
      for(const state of [page.state,{...page.state,folder:'Projects',query:'会议',offset:100,localOffset:50}]){
        const input=Object.fromEntries(Object.entries(source.input).map(([k,v])=>[k,typeof v==='string'?state[v.slice(7)]:v]))
        const local=source.id==='list'
        assert.deepEqual(input,local?{offset:state.localOffset,limit:50}:
          {folder:state.folder,query:state.query,offset:state.offset})
        const vector={connector:'onedrive',operation:source.operation,caller:'view',input,expect:'accept'}
        vectors.push(vector,{...vector,input:{...input,offset:10001},expect:'deny'})
        for(const key of ['connection','account','tenant','driveID','folderItemID','path','cursor','skipToken','accessToken']){
          vectors.push({...vector,input:{...input,[key]:'other'},expect:'deny'})
        }
      }
    }
  }
  writeFileSync(join(dir,'sources.json'),JSON.stringify(vectors))
  assert.equal(run(['test','component','sources.json']).cases,vectors.length)
})

test('OneDrive inputs allow a resource selector but reject caller-supplied identity and grant fields',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  // These fixtures verify the package boundary. Membership and case-sensitive
  // root authorization are host checks, performed with the live binding.
  const vectors=[]
  const seen=new Set()
  for(const {connector,operation,caller,input,expect} of cases){
    if(expect!=='accept'||seen.has(operation)) continue
    seen.add(operation)
    const vector={connector,operation,caller,input,expect}
    vectors.push(vector)
    for(const key of ['account','tenant','subject','connection','clientID','outlook','scope','driveID','folderItemID','accessToken','root','resourceID']){
      vectors.push({...vector,input:{...input,[key]:'other'},expect:'deny'})
    }
    if(operation==='list'||operation==='read') continue
    for(const resource of ['AA/F','aa/F','AA/f','',null,['AA/F','aa/F'],{id:'AA/F'}]){
      vectors.push({...vector,input:{...input,resource},expect:typeof resource==='string'&&resource?'accept':'deny'})
    }
    const readOnly=['browse','details','versions','recent','refresh','preview'].includes(operation)
    const {resource,...rest}=input
    vectors.push({...vector,input:rest,expect:readOnly?'accept':'deny'})
  }
  assert.equal(seen.size,13)
  writeFileSync(join(dir,'resources.json'),JSON.stringify(vectors))
  assert.equal(run(['test','component','resources.json']).cases,vectors.length)
})

test('Chat receipts reject identity overrides, missing selection versions and unexpected data',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const samples=JSON.parse(readFileSync(new URL('./fixtures/contracts-chat.json',import.meta.url)))
  const vectors=[]
  for(const card of files.chat){
    const sample=samples.find(c=>c.operation===card.operation&&c.output.status==='ok')
    const {input,output}=sample
    const deny=change=>vectors.push({...sample,...change,expect:'deny'})
    vectors.push(sample)
    for(const key of ['account','connection','tenant','grant','device','folderItemID','accessToken']){
      deny({input:{...input,[key]:'other'}})
    }
    if(card.operation==='versions'){
      deny({input:{...input,version:undefined}})
      deny({caller:'widget'})
    }
    for(const key of ['downloadUrl','account','body','credential','accessToken']){
      deny({output:{...output,[key]:'other'}})
      deny({output:{...output,items:[{...output.items[0],[key]:'other'}]}})
    }
  }
  writeFileSync(join(dir,'identity.json'),JSON.stringify(vectors))
  assert.equal(run(['test','component','identity.json']).cases,vectors.length)
})

test('The package validator blocks attempts to use private resources or transfer actions in Chat',{skip:!cli},t=>{
  const {dir,run}=prepare(t)
  const [recent]=files.chat
  for(const change of [
    {fields:['resource']}, {fields:['items.resource']}, {fields:['items.downloadUrl']},
    {action:'download'}, {operation:'preview'}, {operation:'refresh'}, {account:'another'}
  ]){
    const modified={...files,chat:[{...recent,...change}]}
    writeFileSync(join(dir,'component/views/files.json'),JSON.stringify(modified))
    const result=run(['validate','component'],1)
    assert.equal(result.ok,false)
    assert.match(result.field,/views\/files\.json#\/chat/)
  }
})
