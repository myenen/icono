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

test('DNA v2 directions preserve the theme and require valid design choices',t=>{
  const dir=fixture(t)
  assert.equal(run('directions',dir,'demo','--theme','botanical').status,0)
  for(const name of ['minimal','premium','friendly']){
    const dna=JSON.parse(readFileSync(join(dir,name,'icon-system.json')))
    assert.equal(dna.schemaVersion,2)
    assert.equal(dna.theme.id,'botanical')
    assert.deepEqual(dna.styles,[name==='minimal'?'outline':'duotone'])
  }
  assert.equal(run('directions',dir,'other').status,2)
  const pilot=join(dir,'minimal')
  cpSync('examples/directions/minimal',pilot,{recursive:true})
  const file=join(pilot,'icon-system.json')
  const dna=JSON.parse(readFileSync(file))
  dna.design.weight='invalid'
  writeFileSync(file,JSON.stringify(dna))
  assert.match(run('audit',pilot).stdout,/weight/)
})

test('direction comparison rejects mismatched concepts and repeated drawings',t=>{
  const dir=fixture(t)
  cpSync('examples/directions',dir,{recursive:true})
  assert.equal(run('compare',dir).status,0)
  const file=join(dir,'premium/manifest.json')
  const manifest=JSON.parse(readFileSync(file))
  manifest.icons.reverse()
  writeFileSync(file,JSON.stringify(manifest))
  assert.match(run('compare',dir).stdout,/manifest order/)
  cpSync('examples/directions/premium/manifest.json',file)
  cpSync('examples/directions/premium',join(dir,'friendly'),{recursive:true})
  assert.match(run('compare',dir).stdout,/repeated geometry/)
})

test('revision report compares matched icons without editing the baseline',t=>{
  const dir=fixture(t)
  const before=join(dir,'before'),after=join(dir,'after')
  cpSync('examples/revision/before',before,{recursive:true})
  cpSync('examples/directions/minimal',after,{recursive:true})
  const file=join(before,'icons/outline/mail.svg')
  const original=readFileSync(file)
  const result=run('review',before,after)
  assert.equal(result.status,0,result.stdout)
  const changes=JSON.parse(result.stdout).changes
  assert.deepEqual(changes.filter(c=>c.changed).map(c=>c.id),['folder','mail','user'])
  const mail=changes.find(c=>c.id==='mail')
  assert.ok(mail.before.some(f=>f.code==='OPT003'))
  assert.deepEqual(mail.after,[])
  assert.deepEqual(readFileSync(file),original)
  assert.equal(run('review',before,before).status,2)
  assert.equal(run('review',before,'examples/directions/friendly').status,1)
})

test('optical measurements identify center, weight, topology and curve changes',async()=>{
  const {measure,analyze,tangentBreaks}=await import('../skill/scripts/optics.ts')
  const rgba=Buffer.alloc(16*16*4)
  for(let y=3;y<13;y++)for(let x=3;x<13;x++)
    if(x===3||y===3||x===12||y===12)rgba[4*(y*16+x)+3]=255
  const ring=measure(rgba,16,0.5)
  assert.deepEqual(ring.center,[12,12])
  assert.equal(ring.holes,1)
  assert.equal(ring.islands,1)
  const joins=tangentBreaks([{type:32,x1:0,y1:0,x:4,y:0},{type:32,x1:4,y1:1,x:4,y:4}])
  assert.equal(joins[0].angle,90)
  const rows=Array.from({length:5},(_,i)=>({id:String(i),samples:[ring,{...ring,size:48}],joins:[]}))
  rows[0]={id:'off',samples:[ring,{...ring,center:[6,10],size:48,holes:0,islands:2,coverage:0.8}],joins}
  assert.deepEqual(analyze(rows,true)[0].findings.map(f=>f.code).sort(),['OPT001','OPT002','OPT003','OPT004','OPT005'])
  assert.deepEqual(analyze(rows,false)[0].findings,[])
})

test('all 12 bundled packs validate and render the same three concepts',t=>{
  const dir=fixture(t)
  const result=run('catalog',dir)
  assert.equal(result.status,0,result.stdout+result.stderr)
  const packs=JSON.parse(result.stdout)
  assert.equal(packs.length,12)
  for(const pack of packs){
    assert.deepEqual(pack.ids,['home','mail','privacy'])
    assert.deepEqual(pack.errors,[])
    assert.deepEqual(pack.warnings,[],pack.name)
  }
  assert.ok(readFileSync(join(dir,'packs.png')).length>1000)
})
test('pack initialization is isolated and grammar exceptions preserve evidence',t=>{
  const dir=fixture(t)
  assert.equal(run('init',dir,'demo','--pack','../kare').status,2)
  assert.equal(run('init',dir,'demo','--pack','grid','--samples').status,0)
  assert.equal(run('init',dir,'other','--pack','cloud').status,2)
  const file=join(dir,'icons/duotone/home.svg')
  const xml=readFileSync(file,'utf8')
  writeFileSync(file,xml.replace('M4 10H20','M5 10Q10 8 20 10'))
  const manifest=join(dir,'manifest.json')
  const m=JSON.parse(readFileSync(manifest))
  m.icons[0].metaphor.symbol='envelope'
  delete m.icons[2].metaphor
  writeFileSync(manifest,JSON.stringify(m))
  const audit=()=>JSON.parse(run('audit',dir).stdout)
  const report=audit()
  for(const code of ['GRM001','GRM002','MET001','MET002'])assert.ok(report.warnings.some(w=>w.includes(code)),code)
  m.icons[0].signatureException='The roof needs a softer edge.'
  writeFileSync(manifest,JSON.stringify(m))
  const excepted=audit()
  assert.ok(!excepted.warnings.some(w=>w.includes('GRM')))
  assert.ok(excepted.signatures[0].issues.length)
  writeFileSync(file,xml.replace('M4 10H20','M-5 10H20'))
  assert.ok(audit().errors.some(e=>e.includes('GEO001')))
  assert.equal(readFileSync('skill/assets/packs/grid/icons/duotone/home.svg','utf8'),xml)
})
test('context changes the suggested metaphor and unknown concepts fall back to the agent',()=>{
  const first=term=>JSON.parse(run('metaphors','privacy',term).stdout).candidates[0].symbol
  assert.equal(first('visibility'),'closed-eye')
  assert.equal(first('browser tracking'),'shield-eye')
  assert.equal(first('vault'),'padlock')
  assert.deepEqual(JSON.parse(run('metaphors','unlisted').stdout).candidates,[])
  assert.equal(run('audit','examples/privacy').status,0)
})

test('Nature is listed once and the original pack name still works',t=>{
  const listed=JSON.parse(run('packs').stdout).map(pack=>pack.id)
  assert.equal(listed.filter(name=>name==='nature').length,1)
  assert.ok(!listed.includes('filiz'))
  for(const name of ['nature','filiz']){
    const dir=fixture(t)
    assert.equal(run('init',dir,'demo','--pack',name,'--samples').status,0)
    assert.equal(JSON.parse(readFileSync(join(dir,'icon-system.json'))).pack.id,'nature')
  }
})

test('Eco keeps the full audit, limits output and preserves failures',t=>{
  const dir=fixture(t)
  cpSync('examples/kare',dir,{recursive:true})
  const full=run('audit',dir)
  const result=run('preview',dir,'--eco')
  assert.equal(result.status,0,result.stderr)
  const summary=JSON.parse(result.stdout)
  assert.equal(summary.passed,24)
  assert.ok(result.stdout.length<full.stdout.length/10)
  assert.equal(summary.optical.length,5)
  assert.equal(summary.truncated,true)
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'reports/audit.json'))),JSON.parse(full.stdout))
  const image=readFileSync(join(dir,'preview/eco.png'))
  assert.equal(image.readUInt32BE(16),576)
  assert.equal(image.readUInt32BE(20),108)
  const before=readFileSync(join(dir,'reports/audit.json'))
  const manifest=JSON.parse(readFileSync(join(dir,'manifest.json')))
  for(const icon of manifest.icons.slice(0,7))
    writeFileSync(join(dir,icon.variants.duotone),'<script/>')
  const failed=run('audit',dir,'--eco')
  assert.equal(failed.status,1)
  assert.equal(JSON.parse(failed.stdout).counts.errors,7)
  assert.equal(JSON.parse(failed.stdout).errors.length,5)
  assert.deepEqual(readFileSync(join(dir,'reports/audit.json')),before)
})

test('transport plans distinguish roles and route unknown briefs to the agent',()=>{
  const plan=(brief,...args)=>JSON.parse(run('plan',brief,...args).stdout)
  const freight=plan('Taşımacılıkla ilgili uygulama yapacağım')
  assert.equal(freight.assumedFreight,true)
  assert.equal(freight.count,24)
  const passengers=plan('YOLCU TAŞIMACILIĞI')
  assert.equal(passengers.count,18)
  const ids=passengers.groups.flatMap(g=>g.icons)
  assert.ok(ids.includes('seat') && !ids.includes('warehouse'))
  assert.equal(plan('Freight and passenger app','--type','passenger').count,18)
  assert.equal(plan('Kargo şoförü, imza').count,28)
  assert.ok(plan('A reading app').next)
})
test('app builds unique SVGs, gallery and audit, preserving existing output',t=>{
  const dir=fixture(t)
  assert.equal(run('app',dir,'Reading app').status,2)
  const brief='Passenger and freight fleet with proof of delivery'
  const result=run('app',dir,brief)
  assert.equal(result.status,0,result.stdout+result.stderr)
  const read=file=>readFileSync(join(dir,file),'utf8')
  const manifest=JSON.parse(read('manifest.json'))
  const report=JSON.parse(read('reports/audit.json'))
  assert.equal(report.passed,34)
  assert.deepEqual(report.warnings,[])
  assert.equal(new Set(manifest.icons.map(i=>read(i.variants.duotone))).size,34)
  const html=read('preview/index.html')
  for(const icon of manifest.icons)assert.ok(html.includes('href="../'+icon.variants.duotone+'"'))
  assert.ok(!html.includes(brief))
  assert.equal(run('app',dir,'Kargo').status,2)
  assert.deepEqual(JSON.parse(read('manifest.json')),manifest)
})

test('style flags and Turkish requests generate matching monochrome outline sets',t=>{
  const a=fixture(t),b=fixture(t)
  assert.equal(run('app',a,'transportation','--style','outline','--stroke','1.5','--color','mono').status,0)
  assert.equal(run('app',b,'Tek renk ince çizgili taşımacılık ikonları').status,0)
  const m=JSON.parse(readFileSync(join(a,'manifest.json')))
  assert.equal(m.icons.length,24)
  for(const icon of m.icons){
    const path=icon.variants.outline
    const svg=readFileSync(join(a,path),'utf8')
    assert.equal(svg,readFileSync(join(b,path),'utf8'))
    assert.match(svg,/fill="none" stroke="currentColor" stroke-width="1.5"/)
    assert.doesNotMatch(svg,/opacity/)
  }
  const output=fixture(t)
  const file='icons/outline/home.svg'
  const old=readFileSync(join(a,file),'utf8')
  assert.equal(run('restyle',a,output,'--weight','regular','--corners','sharp','--color','#1357DA').status,0)
  assert.equal(readFileSync(join(a,file),'utf8'),old)
  assert.match(readFileSync(join(output,file),'utf8'),/stroke="#1357DA" stroke-width="1.75" stroke-linecap="butt" stroke-linejoin="miter"/)
  assert.equal(run('restyle',a,a,'--stroke','2').status,2)
})

test('all transport variants support solid, sharp outline and opacity controls',t=>{
  for(const flags of [['--style','solid'],['--weight','heavy','--corners','sharp'],['--style','duotone','--opacity','0.45']]){
    const dir=fixture(t)
    const result=run('app',dir,'passenger freight fleet signature',...flags)
    assert.equal(result.status,0,result.stderr)
    const report=JSON.parse(readFileSync(join(dir,'reports/audit.json')))
    assert.equal(report.passed,34)
    assert.deepEqual(report.warnings,[])
    if(report.style==='duotone')assert.match(readFileSync(join(dir,'icons/duotone/home.svg'),'utf8'),/opacity="0.45"/)
    if(report.style==='solid'){
      const file=join(dir,'icons/solid/home.svg')
      writeFileSync(file,readFileSync(file,'utf8').replace('Z"','"'))
      assert.equal(run('audit',dir).status,1)
    }
  }
})

test('invalid style commands fail before writing and count prioritizes transport',t=>{
  const dir=fixture(t)
  for(const flags of [['--stroke','0'],['--color','url(bad)'],['--stroke','2','--weight','light'],['--style','solid','--opacity','0.2'],['--count','35'],['--bad','1']])
    assert.equal(run('app',dir,'transportation',...flags).status,2)
  assert.equal(run('app',dir,'transportation','--count','3','--style','outline').status,0)
  const plan=JSON.parse(readFileSync(join(dir,'app-plan.json')))
  assert.equal(plan.count,3)
  assert.ok(plan.groups[0].icons.includes('truck'))
})
