import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync, readFileSync, readdirSync, lstatSync} from 'node:fs'
import {resolve, dirname, sep} from 'node:path'

const root = resolve('skill')
const files = readdirSync(root, {recursive:true})
const source = path => readFileSync(resolve(root,path),'utf8')

test('the standalone skill contains only local instructions and design assets',()=>{
  for(const file of files){
    const stat=lstatSync(resolve(root,file))
    assert.ok(!stat.isSymbolicLink(),file)
    assert.ok(!file.split(sep).includes('node_modules'), file)
    if(stat.isDirectory() || file.endsWith('.DS_Store')) continue
    assert.match(file,/^(LICENSE|SKILL\.md|agents\/openai\.yaml|references\/[^/]+\.md|assets\/.+\.(json|svg))$/,file)
    assert.doesNotMatch(file,/(^|\/)package(-lock)?\.json$/)
    if(file.endsWith('.json')) JSON.parse(source(file))
  }
})

test('standalone skill links resolve within the package and runtime files are not prerequisites',()=>{
  for(const file of files.filter(f=>f.endsWith('.md'))){
    const md=source(file)
    assert.doesNotMatch(md,/\b(?:preview|reports)\/|npm (?:ci|install)|scripts\/icono\.ts/,file)
    for(const [,ref] of md.matchAll(/\]\(([^)]+)\)/g)){
      const [path,section]=ref.split('#')
      const dest=resolve(root,dirname(file),path)
      assert.ok(dest.startsWith(root+sep) && existsSync(dest),file+' -> '+ref)
      if(section){
        const anchors=Array.from(source(dest).matchAll(/^#+ (.+)$/gm),m=>m[1].toLowerCase().replaceAll(' ','-'))
        assert.ok(anchors.includes(section),ref)
      }
    }
  }
  const packs=readdirSync(resolve(root,'assets/packs'),{withFileTypes:true}).filter(f=>f.isDirectory())
  for(const {name} of packs){
    const base='assets/packs/'+name+'/'
    for(const icon of JSON.parse(source(base+'manifest.json')).icons)
      for(const path of Object.values(icon.variants))assert.ok(source(base+path).includes('<svg'))
  }
})
