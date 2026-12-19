import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, writeFileSync, cpSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'

const run=(...args)=>spawnSync(process.execPath,['skill/scripts/icono.ts',...args],{encoding:'utf8'})
function fixture(t){
  const dir=mkdtempSync(join(tmpdir(),'icono-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return join(dir,'set')
}
test('init preserves an existing collection',t=>{
  const dir=fixture(t)
  assert.equal(run('init',dir,'demo').status,0)
  assert.equal(run('init',dir,'other').status,2)
  assert.equal(JSON.parse(readFileSync(join(dir,'manifest.json'))).systemId,'demo')
})
test('preview is reproducible and audit rejects invalid input',t=>{
  const dir=fixture(t)
  cpSync('examples/reference-pack',dir,{recursive:true})
  const file=join(dir,'icons/outline/search.svg')
  const xml=readFileSync(file,'utf8')
  const sheet=join(dir,'preview/contact-sheet.png')
  const result=run('preview',dir)
  assert.equal(result.status,0,result.stdout+result.stderr)
  assert.equal(JSON.parse(result.stdout).passed,5)
  const png=readFileSync(sheet)
  assert.equal(run('preview',dir).status,0)
  assert.deepEqual(readFileSync(sheet),png)
  assert.equal(readFileSync(file,'utf8'),xml)
  for(const [input,code] of [
    ['<!DOCTYPE svg>'+xml,'SVG001'],
    [xml.replace('24 24','32 32'),'SVG002'],
    [xml.replace('7.5','NaN'),'SVG003'],
    [xml.replace('<circle','<circle onclick="bad()"'),'SVG004'],
    [xml.replace('<circle','<script/><circle'),'SVG004'],
    [xml.replace('<circle','<image href="https://example.org"/><circle'),'SVG004'],
    [xml.replace('21 21','23.5 21'),'GEO001'],
    [xml.replace('1.75','2'),'GEO003'],
    [xml.replace('none','red'),'STY001']
  ]){
    writeFileSync(file,input)
    const audit=run('audit',dir)
    assert.equal(audit.status,1,code)
    assert.ok(JSON.parse(audit.stdout).errors.some(e=>e.includes(code)),audit.stdout)
  }
  writeFileSync(file,xml.replace('21 21','22 21'))
  const audit=run('audit',dir)
  assert.equal(audit.status,0)
  assert.match(JSON.parse(audit.stdout).warnings[0],/GEO002/)
  const manifest=join(dir,'manifest.json')
  const m=JSON.parse(readFileSync(manifest))
  m.icons.push(m.icons[0])
  writeFileSync(manifest,JSON.stringify(m))
  assert.equal(run('audit',dir).status,1)
})

test('Kare validates all 24 icons and rejects wrong layers and opacity',t=>{
  const dir=fixture(t)
  cpSync('examples/kare',dir,{recursive:true})
  const result=run('preview',dir)
  assert.equal(result.status,0,result.stdout)
  const report=JSON.parse(result.stdout)
  assert.equal(report.passed,24)
  assert.deepEqual(report.warnings,[])
  const file=join(dir,'icons/duotone/home.svg')
  const svg=readFileSync(file,'utf8')
  for(const [from,to,code] of [['secondary','primary','STY001'],['0.32','0.75','STY002']]){
    writeFileSync(file,svg.replace(from,to))
    const bad=run('audit',dir)
    assert.equal(bad.status,1)
    assert.match(bad.stdout,new RegExp(code))
  }
})

test('botanical theme initializes consistently and checks icon metadata',t=>{
  const dir=fixture(t)
  assert.equal(run('init',dir,'filiz','--theme','unknown').status,2)
  assert.equal(run('init',dir,'filiz','--theme','botanical').status,0)
  cpSync('examples/filiz/icons',join(dir,'icons'),{recursive:true})
  const manifest=JSON.parse(readFileSync('examples/filiz/manifest.json'))
  const write=()=>writeFileSync(join(dir,'manifest.json'),JSON.stringify(manifest))
  write()
  const audit=run('audit',dir)
  assert.equal(audit.status,0,audit.stdout)
  assert.equal(JSON.parse(audit.stdout).passed,12)
  manifest.icons[0].motif='unlisted'
  delete manifest.icons[1].signature
  write()
  const invalid=run('audit',dir)
  assert.equal(invalid.status,1)
  assert.match(invalid.stdout,/THM001/)
  assert.match(invalid.stdout,/THM002/)
})
