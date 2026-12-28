import {readFileSync, writeFileSync, mkdirSync, lstatSync, readdirSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {SaxesParser} from 'saxes'
import {SVGPathData} from 'svg-pathdata'
import {Resvg} from '@resvg/resvg-js'
import {measure,analyze,tangentBreaks} from './optics.ts'
import {fileURLToPath} from 'node:url'
import {names,packRoot,profile,geometry,metaphors} from './packs.ts'
import {appGallery} from './gallery.ts'
import {parseOptions,applyStyle,wrap} from './style.ts'
import {transport} from './apps.ts'
import Ajv from 'ajv'

type Options = Parameters<typeof applyStyle>[1]
const [, , action, target, id] = process.argv
const root = resolve((action==='restyle'?id:target) || '.')
const asset = (file:string) => JSON.parse(readFileSync(new URL('../skill/assets/'+file, import.meta.url),'utf8'))
const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
function check(ok:unknown, message:string) {
  if (!ok) throw Error(message)
}
function local(path:string,base=root) {
  let p=base
  for (const part of path.split('/')) {
    check(part && part!=='.' && part!=='..','SET001 invalid path')
    p=join(p,part)
    try {
      const stat=lstatSync(p)
      check(!stat.isSymbolicLink() && (stat.isDirectory() || (stat.isFile() && stat.nlink===1)), 'SET001 unsafe path')
    } catch(e:any) { if(e.code!=='ENOENT') throw e }
  }
  return p
}
function read(base:string,path:string, limit=1048576) {
  const file=local(path,base)
  check(lstatSync(file).size<=limit,'SVG004 size limit')
  return readFileSync(file,'utf8')
}
function inspect(xml:string, dna:any, measureOverflow=false) {
  check(!/[&]|<[@!?]/.test(xml),'SVG001 forbidden XML')
  const solid=dna.styles[0]==='solid'
  const filled=solid||dna.styles[0]==='duotone'
  const duo=filled&&!solid
  const {strokeLinecap:cap,strokeLinejoin:joinStyle}=dna.design
  const colorToken=dna.colors.primary
  if(duo)check(colorToken===dna.colors.secondary,'STY002 mismatched color tokens')
  const parser=new SaxesParser()
  let depth=0, count=0
  const paths:string[]=[]
  const shape=dna.pack?geometry():null
  const number=(s:string)=>{
    check(/^-?(?:\d+\.?\d*|\.\d+)$/.test(s) && Math.abs(+s)<=1024,'SVG003 invalid coordinate')
    return +s
  }
  parser.on('text',s=>check(!s.trim(),'SVG004 unexpected text'))
  parser.on('closetag',()=>depth--)
  parser.on('opentag',({name,attributes:a})=>{
    const allowed=(keys:string)=>check(Object.keys(a).every(k=>keys.split(' ').includes(k)),'SVG004 unexpected attribute')
    if(++depth===1){
      check(name==='svg' && a.xmlns==='http://www.w3.org/2000/svg','SVG001 expected SVG')
      if(filled){
        allowed('xmlns viewBox fill fill-rule')
        check(a.viewBox==='0 0 24 24','SVG002 expected 0 0 24 24')
        check(a.fill===colorToken && a['fill-rule']==='evenodd','STY001 expected currentColor/evenodd')
        return
      }
      allowed('xmlns viewBox fill stroke stroke-width stroke-linecap stroke-linejoin')
      check(a.viewBox==='0 0 24 24','SVG002 expected 0 0 24 24')
      check(a.fill==='none' && a.stroke===colorToken,'STY001 expected none/currentColor')
      check(number(a['stroke-width'])===dna.design.strokeWidth && a['stroke-linecap']===cap && a['stroke-linejoin']===joinStyle,'GEO003 stroke mismatch')
      return
    }
    check(depth===2 && ++count<=64,'SVG004 nesting or element limit')
    if(solid)check(name==='path' && count===1,'STY001 expected one solid path')
    if(duo) check(name==='path' && count<=2,'STY001 expected two paths')
    if(name==='path'){
      if(solid)check(/[zZ]\s*$/.test(a.d),'STY001 open solid shape')
      if(duo){
        allowed(count===1?'d data-role opacity':'d data-role')
        check(a['data-role']===(count===1?'secondary':'primary'),'STY001 wrong layer order')
        if(count===1) check(number(a.opacity)===dna.colors.secondaryOpacity,'STY002 wrong opacity')
        check(/[zZ]\s*$/.test(a.d),'STY001 open shape')
      } else allowed('d')
      check(a.d && /^\s*[Mm]/.test(a.d) && a.d.length<=4096,'SVG003 invalid path')
      paths.push(a.d)
      if(shape)shape.path(a.d)
    } else if(name==='circle'){
      allowed('cx cy r')
      const x=number(a.cx),y=number(a.cy),r=number(a.r)
      check(r>0,'SVG003 invalid radius')
      if(shape)shape.path(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`)
      paths.push(`M${x-r} ${y-r}L${x+r} ${y+r}`)
    } else if(name==='rect'){
      allowed('x y width height rx')
      const x=number(a.x),y=number(a.y),w=number(a.width),h=number(a.height)
      check(w>0 && h>0 && number(a.rx===undefined?'0':a.rx)>=0,'SVG003 invalid rect')
      const r=Math.min(number(a.rx===undefined?'0':a.rx),w/2,h/2)
      if(shape)shape.path(r?`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`:`M${x} ${y}h${w}v${h}h${-w}Z`)
      paths.push(`M${x} ${y}L${x+w} ${y+h}`)
    } else throw Error('SVG004 unsupported element '+name)
  })
  parser.write(xml).close()
  if(duo) check(count===2,'STY001 missing layer')
  check(paths.length,'GEO001 empty SVG')
  const joins:ReturnType<typeof tangentBreaks>=[]
  let margin=Infinity
  for(const path of paths){
    const data=new SVGPathData(path).toAbs()
    check(data.commands.length<=256 && data.commands.every(c=>Object.values(c).every(v=>typeof v!=='number'||Math.abs(v)<=2048)),'SVG003 path limits')
    if(solid){
      let open=false
      for(const c of data.commands){
        if(c.type===SVGPathData.MOVE_TO){check(!open,'STY001 open solid subpath');open=true}
        else if(c.type===SVGPathData.CLOSE_PATH)open=false
        else check(open,'STY001 expected a closed contour')
      }
    }
    joins.push(...tangentBreaks(data.normalizeST().commands))
    const b=data.getBounds()
    margin=Math.min(margin,b.minX,b.minY,24-b.maxX,24-b.maxY)
  }
  margin-=dna.design.strokeWidth/2
  check(Number.isFinite(margin) && margin>=-1e-8,'GEO001 stroke outside canvas or invalid bounds')
  const body=xml.slice(xml.indexOf('>')+1,xml.lastIndexOf('</svg'))
  const draw=(x:number,y:number,size:number,color:string)=>filled ? `<g transform="translate(${x} ${y}) scale(${size/24})" fill="${color}" fill-rule="evenodd">${body}</g>` : `<g transform="translate(${x} ${y}) scale(${size/24})" stroke="${color}" stroke-width="${dna.design.strokeWidth}" fill="none" stroke-linecap="${cap}" stroke-linejoin="${joinStyle}">${body}</g>`
  if(!filled && joinStyle==='miter'){
    // Check pointed joins on a padded canvas so clipped tips remain visible.
    const {pixels}=render(384,384,draw(48,48,288,'black'))
    for(let i=3;i<pixels.length;i+=4){
      if(pixels[i]<8)continue
      const x=(i>>2)%384,y=Math.floor(i/1536)
      margin=Math.min(margin,(Math.min(x,y,383-x,383-y)-48)/12)
    }
    check(measureOverflow || margin>=0,'GEO001 pointed join outside canvas')
  }
  const threshold=duo?Math.min(0.5,dna.colors.secondaryOpacity/2):0.5
  const samples=[16,24,32,48].map(size=>{
    const pixels=render(size,size,draw(0,0,size,'black')).pixels
    return measure(pixels,size,threshold)
  })
  return {margin,draw,body,samples,joins,grammar:shape ? shape.test(dna.pack.limits) : undefined,geometry:body.replace(/\s+/g,' ').replace(/ opacity="[^"]*"/g,'').trim()}
}
function render(w:number,h:number,body:string){
  return new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">${body}</svg>`,{font:{loadSystemFonts:false}}).render()
}
function sheet(rows:ReturnType<typeof inspect>[]){
  let body=''
  for(const side of [0,1]){
    const x=side*360, ink=side?'#f0f6ff':'#16263a'
    body+=`<rect x="${x}" width="360" height="${rows.length*96}" fill="${side?'#16263a':'#f0f6ff'}"/>`
    rows.forEach(({draw},i)=>{
      const y=i*96+48
      for(let j=-36;j<=36;j+=3){
        body+=`<path d="M${x+300+j} ${y-36}v72M${x+264} ${y+j}h72" stroke="${ink}" stroke-opacity=".14" stroke-width=".5"/>`
      }
      ;[16,24,32,48,72].forEach((size,k)=>body+=draw(x+[32,82,140,210,300][k]-size/2,y-size/2,size,ink))
    })
  }
  return render(720,rows.length*96,body).asPng()
}
const profiles=asset('directions.json')
const directions=Object.keys(profiles)
function create(base:string,name:string,botanical:boolean,direction?:string,options:Options={}){
  const dna=asset('icon-system.json')
  dna.systemId=name
  if(botanical){
    dna.theme=asset('botanical.json')
    dna.styles=['duotone']
    Object.assign(dna.design,{strokeWidth:0,geometry:'organic'})
    Object.assign(dna.colors,{secondary:'currentColor',secondaryOpacity:0.38})
  }
  if(direction){
    const {style,secondaryOpacity,...design}=profiles[direction]
    dna.styles=[style]
    Object.assign(dna.design,design)
    Object.assign(dna.colors,{secondary:'currentColor',secondaryOpacity})
  }
  if(!direction)applyStyle(dna,options)
  mkdirSync(base)
  mkdirSync(local('icons/'+dna.styles[0],base),{recursive:true})
  for(const [file,value] of Object.entries({'icon-system.json':dna,'manifest.json':{schemaVersion:1,systemId:name,icons:[]}}))
    writeFileSync(local(file,base),JSON.stringify(value,null,2)+'\n',{flag:'wx'})
}

function audit(base:string){
  let enabled=true
  const signatures:any[]=[]
  const symbols=new Map<string,string>()
  let style='outline'
  const errors:string[]=[], warnings:string[]=[], rows:(ReturnType<typeof inspect> & {id:string})[]=[], ids:string[]=[]
  try{
    const ajv=new Ajv()
    const load=(name:string)=>{
      const value=JSON.parse(read(base,name+'.json'))
      check(ajv.validate(asset(name+'.schema.json'),value),'SET001 '+name+' '+ajv.errorsText())
      return value
    }
    const dna=load('icon-system'), manifest=load('manifest')
    enabled=dna.design.opticalCorrections!==false
    style=dna.styles[0]
    check(manifest.systemId===dna.systemId,'SET001 systemId mismatch')
    const names=new Set()
    for(const icon of manifest.icons){
      try{
        for(const name of [icon.id,...(icon.aliases || [])]){
          check(!names.has(name),'SET001 duplicate '+name)
          names.add(name)
        }
        if(dna.theme){
          check(typeof icon.motif==='string' && Object.hasOwn(dna.theme.motifs,icon.motif),'THM001 unknown motif')
          check(typeof icon.signature==='string' && icon.signature.trim(),'THM002 missing silhouette description')
        }
        const file='icons/'+style+'/'+icon.id+'.svg'
        check(icon.variants[style]===file,'SET001 expected '+file)
        ids.push(icon.id)
        const row=inspect(read(base,file,32768),dna)
        if(dna.pack){
          if(!icon.metaphor)warnings.push(icon.id+' MET001 missing metaphor decision')
          if(row.grammar && row.grammar.issues.length && !icon.signatureException)
            for(const issue of row.grammar.issues)warnings.push(icon.id+' '+issue)
          signatures.push({id:icon.id,signature:dna.pack.signature,...row.grammar,exception:icon.signatureException})
        }
        if(icon.metaphor){
          const symbol=icon.metaphor.symbol
          const peer=symbols.get(symbol)
          if(peer && peer!==icon.family)warnings.push(icon.id+' MET002 '+symbol+' also used by family '+peer)
          else symbols.set(symbol,icon.family)
        }
        if(row.margin<dna.canvas.safeArea) warnings.push(icon.id+' GEO002 margin '+row.margin+' expected '+dna.canvas.safeArea)
        rows.push({...row,id:icon.id})
      } catch(e:any){ errors.push(icon.id+' '+e.message) }
    }
    for(const file of readdirSync(local('icons/'+style,base)))
      if(/\.svg$/i.test(file) && !ids.includes(file.slice(0,-4))) errors.push('SET001 unlisted '+file)
  } catch(e:any){errors.push(e.message)}
  const optics=analyze(rows,enabled)
  const report={style,ids,passed:rows.length,errors,warnings,optics,signatures,
    notChecked:['signature appearance','metaphor clarity','visual review','family similarity','open gaps','curve joins across subpaths and arcs','grid alignment']}
  return {rows,report}
}

type Audit=ReturnType<typeof audit>
function board(sets:Audit[],labels:string[],review:boolean){
  const n=sets[0].rows.length
  const width=review?720:1040
  const height=review?n*96:sets.length*164
  let svg=''
  sets.forEach(({rows},i)=>{
    const x=review?i*360:0, y=review?0:i*164
    const ink=review?'#25334d':['#293248','#5144bd','#13765e'][i]
    const bg=review?'#f3f6fa':['#f1f4fb','#f1efff','#e9f7ee'][i]
    svg+=`<rect x="${x}" y="${y}" width="${review?360:width}" height="${review?height:164}" fill="${bg}"/>`
    if(!review) svg+=`<text x="36" y="${y+90}" fill="${ink}" font-size="27" font-weight="bold">${labels[i]}</text>`
    rows.forEach(({draw},j)=>{
      if(review){
        for(const [k,size] of [16,24,32,48,72].entries())
          svg+=draw(x+[32,82,140,210,300][k]-size/2,j*96+48-size/2,size,ink)
      } else {
        const cx=200+(j+0.5)*840/n
        svg+=draw(cx-32,y+31,64,ink)+draw(cx-8,y+117,16,ink)
      }
    })
  })
  // Only fixed preset names enter the SVG as text.
  return new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="Arial">${svg}</svg>`).render().asPng()
}
const json=(value:unknown)=>JSON.stringify(value,null,2)+'\n'
function compare(review:boolean){
  if(review) check(id && resolve(id)!==root,'Use separate BEFORE and AFTER directories')
  const paths=review?[root,resolve(id)]:directions.map(name=>local(name))
  if(review) check(!lstatSync(paths[1]).isSymbolicLink(),'Use a real AFTER directory')
  const sets=paths.map(audit)
  const errors=sets.flatMap(({report},i)=>report.errors.map(e=>paths[i]+' '+e))
  const ids=sets[0].report.ids
  if(!review && ids.length>5) errors.push('Use at most five pilot concepts')
  if(sets.some(s=>json(s.report.ids)!==json(ids))) errors.push('Match IDs and manifest order across sets')
  if(!review && !errors.length){
    for(let i=0;i<ids.length;i++){
      if(new Set(sets.map(set=>set.rows[i].geometry)).size<sets.length)
        errors.push('Redraw repeated geometry for '+ids[i])
    }
  }
  if(review && sets[0].report.style!==sets[1].report.style) errors.push('Review revisions in the same style')
  if(errors.length){console.log(json({errors}));process.exitCode=1;return}
  const base=review?paths[1]:root
  const labels=review?['before','after']:directions
  const name=review?'revision':'directions'
  const result={labels,ids,sets:sets.map(s=>s.report),changes:review?ids.map((id,i)=>{
    const [a,b]=sets.map(s=>s.report.optics[i])
    const distance=(v:number[])=>Math.hypot(...v)
    const [before,after]=sets.map(s=>s.rows[i].draw(0,0,24,'black'))
    return {id,changed:before!==after,centerDistanceDelta:+(distance(b.offset)-distance(a.offset)).toFixed(3),
      before:a.findings,after:b.findings}
  }):undefined}
  const png=board(sets,labels,review)
  for(const dir of ['preview','reports']) mkdirSync(local(dir,base),{recursive:true})
  writeFileSync(local('preview/'+name+'.png',base),png)
  writeFileSync(local('reports/'+name+'.json',base),json(result))
  console.log(json({labels,ids,changes:result.changes}))
}
function startPack(name:string,samples:boolean,options:Options){
  const source=fileURLToPath(packRoot(name))
  const dna=applyStyle(profile(name),options)
  dna.systemId=id
  const manifest=samples?JSON.parse(read(source,'manifest.json')):{schemaVersion:1,icons:[]}
  manifest.systemId=id
  if(samples)check(!audit(source).report.errors.length,'Invalid reference pack')
  const files=new Map<string,string>()
  for(const icon of manifest.icons){
    const file=icon.variants[dna.styles[0]]
    const body=inspect(read(source,file),profile(name)).body
    const svg=wrap(dna,body.replace(/opacity="[^"]+"/,'opacity="'+dna.colors.secondaryOpacity+'"'))
    inspect(svg,dna)
    files.set(file,svg)
  }
  mkdirSync(root)
  mkdirSync(local('icons/'+dna.styles[0]),{recursive:true})
  for(const [file,svg] of files)writeFileSync(local(file),svg,{flag:'wx'})
  writeFileSync(local('icon-system.json'),json(dna),{flag:'wx'})
  writeFileSync(local('manifest.json'),json(manifest),{flag:'wx'})
}

function catalog(){
  const height=132+Math.ceil(names.length/3)*208
  let body=`<rect width="1200" height="${height}" fill="#171626"/><text x="46" y="78" font-size="49" font-weight="bold" fill="#faf7ef">Icono</text><text x="1150" y="72" text-anchor="end" font-size="18" letter-spacing="3" fill="#c4f29e">STYLE PACKS   /   0.3</text>`
  // Preserve card positions and colors when a pack is renamed.
  const sortKey=(name:string)=>name==='nature'?'filiz':name
  const reports=[...names].sort((a,b)=>sortKey(a).localeCompare(sortKey(b))).map((name,i)=>{
    const {rows,report}=audit(fileURLToPath(packRoot(name)))
    const x=42+i%3*378,y=112+Math.floor(i/3)*208
    const ink=['#5140be','#17684c','#a04124'][i%3]
    body+=`<g transform="translate(${x} ${y})"><rect width="360" height="190" rx="22" fill="${['#efedff','#e5f6e8','#fff0e1'][i%3]}"/><text x="28" y="44" font-size="24" font-weight="bold" fill="#191929">${name[0].toUpperCase()+name.slice(1)}</text><text x="332" y="43" text-anchor="end" fill="${ink}" font-size="15">${report.style}</text>`
    rows.forEach(({draw},j)=>body+=draw(36+j*108,74,72,ink))
    body+='</g>'
    return {name,errors:report.errors,warnings:report.warnings,ids:report.ids}
  })
  console.log(json(reports))
  if(reports.some(r=>r.errors.length)){process.exitCode=1;return}
  const png=new Resvg(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="${height}" font-family="Arial">${body}</svg>`).render().asPng()
  mkdirSync(root,{recursive:true})
  writeFileSync(local('packs.png'),png)
}
// Cap what the agent reads. Full validation and the saved report stay unchanged.
function compactReport(report:Audit['report']){
  const {style,passed,errors,warnings,optics}=report
  const signals=optics.filter(o=>o.findings.length)
  const limit=(messages:string[])=>messages.slice(0,5).map(m=>m.length>160?m.slice(0,159)+'…':m)
  return {style,passed,errors:limit(errors),warnings:limit(warnings),
    optical:signals.slice(0,5).map(o=>[o.id,...new Set(o.findings.map(f=>f.code))]),
    counts:{errors:errors.length,warnings:warnings.length,flaggedIcons:signals.length},
    truncated:[errors,warnings,signals].some(list=>list.length>5),visualReview:'pending'}
}

function compactSheet(rows:Audit['rows']){
  const cols=Math.min(rows.length,8)
  const width=cols*36,height=Math.ceil(rows.length/cols)*36
  let body=''
  for(const [side,bg,ink] of [[0,'#f0f6ff','#16263a'],[1,'#16263a','#f0f6ff']] as const){
    body+=`<rect x="${side*width}" width="${width}" height="${height}" fill="${bg}"/>`
    rows.forEach(({draw},i)=>body+=draw(side*width+i%cols*36+6,Math.floor(i/cols)*36+6,24,ink))
  }
  return render(width*2,height,body).asPng()
}

// Scale only built-in outline templates. Custom artwork is never reshaped.
function fitTemplate(svg:string,dna:any){
  if(dna.styles[0]!=='outline'){inspect(svg,dna);return svg}
  const match=svg.match(/<path d="([^"]+)"\/>/)
  const path=match && match[1]
  let current=svg
  for(let i=0;i<5;i++){
    const {margin}=inspect(current,dna,true)
    if(margin>=dna.canvas.safeArea-1e-8 || !path)break
    const scale=1-(i+1)*0.07
    const next=new SVGPathData(path).toAbs().translate(-12,-12).scale(scale,scale).translate(12,12).round(1000).encode()
    current=svg.replace(path,next)
  }
  inspect(current,dna)
  return current
}

function restyle(){
  check(target && id && process.argv.length>5,'Usage: restyle SOURCE NEW_DIR [style flags]')
  const src=resolve(target),opts=parseOptions(process.argv.slice(5),'restyle')
  const {rows,report}=audit(src)
  check(!report.errors.length,'Source failed validation: '+report.errors.slice(0,3).join(', '))
  const dna=JSON.parse(read(src,'icon-system.json'))
  const manifest=JSON.parse(read(src,'manifest.json'))
  const desired=opts.style || (opts.stroke||opts.weight||opts.corners?'outline':report.style)
  check(desired===report.style,'For a different style, use app with the target style or redraw the collection with the agent.')
  applyStyle(dna,{...opts,style:desired})
  const files=new Map<string,string>()
  for(const [index,icon] of manifest.icons.entries()){
    const file=icon.variants[desired]
    let body=rows[index].body
    if(opts.opacity)body=body.replace(/\bopacity\s*=\s*["'][^"']*["']/,'opacity="'+dna.colors.secondaryOpacity+'"')
    const svg=wrap(dna,body)
    inspect(svg,dna)
    files.set(file,svg)
    icon.status='draft'
  }
  mkdirSync(root)
  mkdirSync(local('icons/'+desired),{recursive:true})
  for(const [file,svg] of files)writeFileSync(local(file),svg,{flag:'wx'})
  for(const [file,data] of Object.entries({'icon-system':dna,manifest}))
    writeFileSync(local(file+'.json'),json(data),{flag:'wx'})
  output(true,true)
}

function app(){
  const planOnly=action==='plan'
  const brief=planOnly?target:id
  const options=process.argv.slice(planOnly?4:5)
  check(brief && brief.trim(),'Usage: plan BRIEF | app NEW_DIR BRIEF [style flags]')
  const project=transport(brief,parseOptions(options,'app'))
  if(!project){
    console.log(json({next:'Use the agent workflow in references/apps.md for this domain.'}))
    if(!planOnly)process.exitCode=2
    return
  }
  const {plan,dna,manifest,files}=project
  if(planOnly)return console.log(json(plan))
  for(const [file,svg] of files)files.set(file,fitTemplate(svg,dna))
  mkdirSync(root)
  mkdirSync(local('icons/'+dna.styles[0]),{recursive:true})
  for(const [file,svg] of files)writeFileSync(local(file),svg,{flag:'wx'})
  for(const [file,data] of Object.entries({'icon-system':dna,manifest,'app-plan':plan}))
    writeFileSync(local(file+'.json'),json(data),{flag:'wx'})
  console.log(json({type:plan.type,assumedFreight:plan.assumedFreight,count:plan.count}))
  output(true,true)
  if(!process.exitCode)writeFileSync(local('preview/index.html'),appGallery(manifest.icons,files),{flag:'wx'})
}

function run(){
  if(action==='restyle')return restyle()
  if(action==='plan'||action==='app')return app()
  if(action==='packs')return console.log(json(names.map(name=>profile(name).pack)))
  if(action==='catalog' && target)return catalog()
  if(action==='metaphors' && target)return console.log(json(metaphors(target,process.argv.slice(4).join(' '))))

  check(target && ['init','directions','compare','review','audit','preview'].includes(action),
    'Usage: icono.ts restyle SOURCE NEW_DIR [style flags] | plan BRIEF | app NEW_DIR BRIEF | packs | catalog DIR | metaphors CONCEPT [CONTEXT] | init DIR ID --pack NAME [--samples] | init|directions DIR ID [--theme botanical] | compare DIR | review BEFORE AFTER | audit|preview DIR [--eco]')
  if(action==='init'||action==='directions'){
    const multi=action==='directions'
    check(id && slug.test(id) && id.length<=(multi?55:64),'Expected lowercase set ID')
    const args=process.argv.slice(5)
    if(!multi){
      const opts=parseOptions(args,'init')
      if(opts.pack)return startPack(opts.pack,!!opts.samples,opts)
      return create(root,id,!!opts.theme,undefined,opts)
    }
    check(!args.length || (args.length===2 && args[0]==='--theme' && args[1]==='botanical'),'Expected --theme botanical')
    mkdirSync(root)
    for(const name of directions) create(local(name),id+'-'+name,!!args.length,name)
    return
  }
  if(action==='compare'||action==='review') return compare(action==='review')
  const eco=id==='--eco'
  check(process.argv.length===(eco?5:4),'Expected audit|preview DIR [--eco]')
  output(eco,action==='preview')
}
function output(eco:boolean,preview:boolean){
  const {report,rows}=audit(root)
  console.log(eco?JSON.stringify(compactReport(report)):json(report))
  if(report.errors.length) process.exitCode=1
  else if(preview){
    for(const dir of ['preview','reports']) mkdirSync(local(dir),{recursive:true})
    writeFileSync(local('preview/contact-sheet.png'),sheet(rows))
    writeFileSync(local('reports/audit.json'),json(report))
    if(eco) writeFileSync(local('preview/eco.png'),compactSheet(rows))
  }
}
try {run()} catch(e:any){console.error(e.message);process.exitCode=2}
