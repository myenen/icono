import {readFileSync} from 'node:fs'
const weights={light:1.5,regular:1.75,bold:2.5,heavy:3}
type Weight=keyof typeof weights
export type Options=Partial<Record<'style'|'color'|'weight'|'corners'|'stroke'|'opacity'|'count'|'type'|'pack'|'theme'|'samples',string>>
export function parseOptions(args:string[],context:'init'|'app'|'restyle'):Options{
  const opts:Options={}
  const allowed=['style','color','weight','corners','stroke','opacity',
    ...(context==='app'?['type','count']:context==='init'?['pack','theme','samples']:[])]
  for(let i=0;i<args.length;i++){
    const flag=args[i]
    const k=flag.slice(2) as keyof Options
    if(!flag.startsWith('--')||!allowed.includes(k)||Object.hasOwn(opts,k))throw Error('Unknown or repeated flag '+flag)
    const v=k==='samples'?'yes':args[++i]
    if(!v || v.startsWith('--'))throw Error('Missing value for '+flag)
    opts[k]=v
  }
  if(opts.samples && !opts.pack)throw Error('--samples requires --pack')
  if(opts.theme && (opts.pack || opts.theme!=='botanical'))throw Error('Choose --theme botanical or --pack NAME')
  if(opts.count && !/^[1-9]\d?$/.test(opts.count))throw Error('Expected a positive icon count')
  return opts
}
export function applyStyle(dna:any,opts:Options){
  const style=opts.style || (opts.stroke || opts.weight || opts.corners || opts.color==='mono'?'outline':opts.opacity?'duotone':dna.styles[0])
  if(!['outline','solid','duotone'].includes(style))throw Error('Choose outline, solid or duotone')
  if(dna.pack && style!==dna.styles[0])throw Error('Pack and requested style differ. Choose a compatible pack.')
  if(opts.color && !/^(mono|currentColor|#[0-9a-fA-F]{6})$/.test(opts.color))throw Error('Use mono, currentColor or #RRGGBB')
  if(style==='duotone' && opts.color==='mono')throw Error('Choose outline or solid for a single opaque color')
  if(opts.color)dna.colors.primary=opts.color==='mono'?'currentColor':opts.color
  if(style!=='outline' && (opts.weight||opts.stroke||opts.corners))throw Error('Stroke, weight and corners require outline')
  if(opts.opacity && (style!=='duotone'||!/^0?\.\d{1,3}$/.test(opts.opacity)||Number(opts.opacity)<=0))throw Error('Use a duotone opacity between 0 and 1')
  if(opts.weight && !Object.hasOwn(weights,opts.weight))throw Error('Choose light, regular, bold or heavy')
  if(opts.stroke && opts.weight)throw Error('Choose either stroke or weight')
  if(opts.stroke && (!/^\d(\.\d{1,2})?$/.test(opts.stroke)||+opts.stroke<1||+opts.stroke>3))throw Error('Stroke must be 1–3 units')
  if(opts.corners && !['rounded','sharp'].includes(opts.corners))throw Error('Choose rounded or sharp')
  const design=dna.design
  if(style==='outline'){
    const width=opts.stroke?+opts.stroke:opts.weight?weights[opts.weight as Weight]:design.strokeWidth||1.75
    design.strokeWidth=width
    if(opts.stroke||opts.weight)design.weight=opts.weight || (width<=1.5?'light':width<=2?'regular':width<3?'bold':'heavy')
    if(opts.corners)Object.assign(design,{cornerLanguage:opts.corners,strokeLinecap:opts.corners==='sharp'?'butt':'round',strokeLinejoin:opts.corners==='sharp'?'miter':'round'})
  }else{
    design.strokeWidth=0
    if(style==='duotone'){
      dna.colors.secondary=dna.colors.primary
      if(opts.opacity)dna.colors.secondaryOpacity=+opts.opacity
    }
  }
  dna.styles=[style]
  return dna
}
export function baseDNA(){
  return JSON.parse(readFileSync(new URL('../skill/assets/icon-system.json',import.meta.url),'utf8'))
}
export function wrap(dna:any,body:string){
  const d=dna.design, color=dna.colors.primary
  const paint=dna.styles[0]==='outline'?`fill="none" stroke="${color}" stroke-width="${d.strokeWidth}" stroke-linecap="${d.strokeLinecap}" stroke-linejoin="${d.strokeLinejoin}"`:`fill="${color}" fill-rule="evenodd"`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" ${paint}>\n  ${body.trim()}\n</svg>\n`
}
