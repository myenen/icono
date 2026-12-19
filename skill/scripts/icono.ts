import {readFileSync, writeFileSync, mkdirSync, lstatSync, readdirSync} from 'node:fs'
import {join, resolve} from 'node:path'
import {SaxesParser} from 'saxes'
import {SVGPathData} from 'svg-pathdata'
import {Resvg} from '@resvg/resvg-js'
import Ajv from 'ajv'

const [, , action, target, id] = process.argv
const root = resolve(target || '.')
const asset = (file:string) => JSON.parse(readFileSync(new URL('../assets/'+file, import.meta.url),'utf8'))
const slug = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/
function check(ok:unknown, message:string) {
  if (!ok) throw Error(message)
}
function local(path:string) {
  let p=root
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
function read(path:string, limit=1048576) {
  const file=local(path)
  check(lstatSync(file).size<=limit,'SVG004 size limit')
  return readFileSync(file,'utf8')
}
function inspect(xml:string, dna:any) {
  check(!/[&]|<[@!?]/.test(xml),'SVG001 forbidden XML')
  const duo=dna.styles[0]==='duotone'
  const parser=new SaxesParser()
  let depth=0, count=0
  const paths:string[]=[]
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
      if(duo){
        allowed('xmlns viewBox fill fill-rule')
        check(a.viewBox==='0 0 24 24','SVG002 expected 0 0 24 24')
        check(a.fill==='currentColor' && a['fill-rule']==='evenodd','STY001 expected currentColor/evenodd')
        return
      }
      allowed('xmlns viewBox fill stroke stroke-width stroke-linecap stroke-linejoin')
      check(a.viewBox==='0 0 24 24','SVG002 expected 0 0 24 24')
      check(a.fill==='none' && a.stroke==='currentColor','STY001 expected none/currentColor')
      check(number(a['stroke-width'])===dna.design.strokeWidth && a['stroke-linecap']==='round' && a['stroke-linejoin']==='round','GEO003 stroke mismatch')
      return
    }
    check(depth===2 && ++count<=64,'SVG004 nesting or element limit')
    if(duo) check(name==='path' && count<=2,'STY001 expected two paths')
    if(name==='path'){
      if(duo){
        allowed(count===1?'d data-role opacity':'d data-role')
        check(a['data-role']===(count===1?'secondary':'primary'),'STY001 wrong layer order')
        if(count===1) check(number(a.opacity)===dna.colors.secondaryOpacity,'STY002 wrong opacity')
        check(/[zZ]\s*$/.test(a.d),'STY001 open shape')
      } else allowed('d')
      check(a.d && /^\s*[Mm]/.test(a.d) && a.d.length<=4096,'SVG003 invalid path')
      paths.push(a.d)
    } else if(name==='circle'){
      allowed('cx cy r')
      const x=number(a.cx),y=number(a.cy),r=number(a.r)
      check(r>0,'SVG003 invalid radius')
      paths.push(`M${x-r} ${y-r}L${x+r} ${y+r}`)
    } else if(name==='rect'){
      allowed('x y width height rx')
      const x=number(a.x),y=number(a.y),w=number(a.width),h=number(a.height)
      check(w>0 && h>0 && number(a.rx??'0')>=0,'SVG003 invalid rect')
      paths.push(`M${x} ${y}L${x+w} ${y+h}`)
    } else throw Error('SVG004 unsupported element '+name)
  })
  parser.write(xml).close()
  if(duo) check(count===2,'STY001 missing layer')
  check(paths.length,'GEO001 empty SVG')
  let margin=Infinity
  for(const path of paths){
    const data=new SVGPathData(path).toAbs()
    check(data.commands.length<=256 && data.commands.every(c=>Object.values(c).every(v=>typeof v!=='number'||Math.abs(v)<=2048)),'SVG003 path limits')
    const b=data.getBounds()
    margin=Math.min(margin,b.minX,b.minY,24-b.maxX,24-b.maxY)
  }
  margin-=dna.design.strokeWidth/2
  check(Number.isFinite(margin) && margin>=-1e-8,'GEO001 stroke outside canvas or invalid bounds')
  const body=xml.slice(xml.indexOf('>')+1,xml.lastIndexOf('</svg'))
  const draw=(x:number,y:number,size:number,color:string)=>duo ? `<g transform="translate(${x} ${y}) scale(${size/24})" fill="${color}" fill-rule="evenodd">${body}</g>` : `<g transform="translate(${x} ${y}) scale(${size/24})" stroke="${color}" stroke-width="${dna.design.strokeWidth}" fill="none" stroke-linecap="round" stroke-linejoin="round">${body}</g>`
  for(const size of [16,24,32,48]){
    const pixels=render(size,size,draw(0,0,size,'black')).pixels
    check(pixels.some((v,i)=>i%4===3 && v>0),'GEO001 empty raster at '+size)
  }
  return {margin,draw}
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
function run(){
  check(target && ['init','audit','preview'].includes(action),'Usage: icono.ts init DIR ID [--theme botanical] | audit DIR | preview DIR')
  if(action==='init'){
    check(id && slug.test(id) && id.length<=64,'Expected lowercase set ID')
    const args=process.argv.slice(5)
    const dna={...asset('icon-system.json'),systemId:id}
    if(args.length){
      check(args.length===2 && args[0]==='--theme' && args[1]==='botanical','Expected --theme botanical')
      dna.theme=asset('botanical.json')
      dna.styles=['duotone']
      Object.assign(dna.design,{strokeWidth:0,cornerLanguage:'organic'})
      Object.assign(dna.colors,{secondary:'currentColor',secondaryOpacity:0.38})
    }
    mkdirSync(root)
    mkdirSync(local('icons/'+dna.styles[0]),{recursive:true})
    for(const [file,value] of Object.entries({'icon-system.json':dna,'manifest.json':{schemaVersion:1,systemId:id,icons:[]}}))
      writeFileSync(local(file),JSON.stringify(value,null,2)+'\n',{flag:'wx'})
    return
  }
  let style='outline'
  const errors:string[]=[], warnings:string[]=[], rows:ReturnType<typeof inspect>[]=[], ids:string[]=[]
  try{
    const ajv=new Ajv()
    const load=(name:string)=>{
      const value=JSON.parse(read(name+'.json'))
      check(ajv.validate(asset(name+'.schema.json'),value),'SET001 '+name+' '+ajv.errorsText())
      return value
    }
    const dna=load('icon-system'), manifest=load('manifest')
    style=dna.styles[0]
    check(manifest.systemId===dna.systemId,'SET001 systemId mismatch')
    const names=new Set()
    for(const icon of manifest.icons){
      try{
        for(const name of [icon.id,...icon.aliases??[]]){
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
        const row=inspect(read(file,32768),dna)
        if(row.margin<dna.canvas.safeArea) warnings.push(icon.id+' GEO002 margin '+row.margin+' expected '+dna.canvas.safeArea)
        rows.push(row)
      } catch(e:any){ errors.push(icon.id+' '+e.message) }
    }
    for(const file of readdirSync(local('icons/'+style)))
      if(/\.svg$/i.test(file) && !ids.includes(file.slice(0,-4))) errors.push('SET001 unlisted '+file)
  } catch(e:any){errors.push(e.message)}
  const report=JSON.stringify({style,ids,passed:rows.length,errors,warnings,notChecked:['visual review','family similarity','detail spacing','grid alignment']},null,2)+'\n'
  console.log(report)
  if(errors.length) process.exitCode=1
  else if(action==='preview'){
    for(const dir of ['preview','reports']) mkdirSync(local(dir),{recursive:true})
    writeFileSync(local('preview/contact-sheet.png'),sheet(rows))
    writeFileSync(local('reports/audit.json'),report)
  }
}
try {run()} catch(e:any){console.error(e.message);process.exitCode=2}
