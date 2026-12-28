import {readFileSync} from 'node:fs'
import {applyStyle,baseDNA,wrap} from './style.ts'
type Options = Parameters<typeof applyStyle>[1]
import {profile} from './packs.ts'

const library=JSON.parse(readFileSync(new URL('../skill/assets/transport.json',import.meta.url),'utf8'))
export function transport(brief:string, opts:Options={}){
  const override=opts.type
  const words=brief.toLowerCase().replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
  const passenger=/\b(passenger|yolcu|otobus|bus\b|buses\b|bus ticket|public transit|transit app|toplu tasima|shuttle)/.test(words)
  const cargo=/\b(kargo|kurye|lojisti[gk]|freight|cargo|shipping|logistics\b|courier|yuk\b|teslimat|nakliye|delivery|parcel)/.test(words)
  const general=/\b(tasima|nakliy|transport|filo|fleet|trucking|freight)/.test(words)
  if(override && !['freight','passenger','mixed'].includes(override))throw Error('Choose freight, passenger or mixed')
  if(!override && !passenger && !cargo && !general)return null
  const type=override || (passenger?(cargo?'mixed':'passenger'):'freight')
  const groups=['navigation','journey']
  if(type!=='passenger')groups.push('freight','status')
  if(type!=='freight')groups.push('passenger')
  if(/\b(driver|surucu|sofor|fleet|filo)/.test(words))groups.push('driver')
  if(type!=='passenger' && /\b(signature|imza|teslimat kanit|proof of delivery)/.test(words))groups.push('proof')
  const explicit=opts.style || opts.weight || opts.stroke || opts.corners || opts.color==='mono' || opts.opacity
  if(!explicit && /\b(solid|ici dolu)/.test(words))opts.style='solid'
  else if(!explicit && /\b(outline|tek renk|monochrome|mono|ince (cizgi|hat)|thin (line|stroke))/.test(words)){
    opts.style='outline'
  }
  if(!opts.stroke && !opts.weight && !opts.opacity && (!opts.style||opts.style==='outline')){
    const stroke=words.match(/\b([123](?:[.,]\d{1,2})?)\s*(?:px|stroke)\b/)
    if(stroke)opts.stroke=stroke[1].replace(',','.')
    else if(/\b(ince|thin|light)\b/.test(words))opts.weight='light'
    else if(/\b(kalin|bold)\b/.test(words))opts.weight='bold'
  }
  if(!opts.corners && (!opts.style||opts.style==='outline') && /\b(keskin kos|sharp corner)/.test(words))opts.corners='sharp'
  const outline=opts.style==='outline'||(!opts.style && (opts.weight||opts.stroke||opts.corners||opts.color==='mono'))
  const dna=applyStyle(outline||opts.style==='solid'?baseDNA():profile('kare'),opts)
  const style=dna.styles[0]
  dna.systemId='transport-'+type+(style==='duotone'?'':'-'+style)
  const files=new Map<string,string>()
  const paths=style==='duotone'?null:JSON.parse(readFileSync(new URL('../skill/assets/transport-'+style+'.json',import.meta.url),'utf8'))
  const groupsWithIds=groups.map(group=>({group,icons:library.groups[group].split(' ') as string[]}))
  const available=groupsWithIds.flatMap(g=>g.icons)
  const count=opts.count?Number(opts.count):available.length
  if(count>available.length)throw Error('This selection contains '+available.length+' icons. Use the agent to extend it.')
  // Prioritize domain-specific symbols for short lists, retaining gallery order.
  const prioritized=groupsWithIds.slice(2).concat(groupsWithIds.slice(1,2),groupsWithIds.slice(0,1))
  const chosen=new Set(prioritized.flatMap(g=>g.icons).slice(0,count))
  const icons=groupsWithIds.flatMap(({group,icons})=>icons.filter(k=>chosen.has(k)).map(id=>{
    const {label,tr,usage,paths:[light,ink],family}=library.icons[id]
    const file='icons/'+style+'/'+id+'.svg'
    const body=paths?`<path d="${paths[id]}"/>`:`<path data-role="secondary" opacity="${dna.colors.secondaryOpacity}" d="${light}"/>
  <path data-role="primary" d="${ink}"/>`
    files.set(file,wrap(dna,body))
    return {id,label,translations:{tr},family,concept:usage,keyline:'square',tags:[group],
      variants:{[style]:file},metaphor:{symbol:id,reason:usage},status:'draft'}
  }))
  const plan={type,style,stroke:dna.design.strokeWidth,color:dna.colors.primary,
    assumedFreight:!override && !cargo && !passenger,groups:groupsWithIds.map(({group,icons})=>({
    group,icons:icons.filter(k=>chosen.has(k))
  })).filter(g=>g.icons.length),count}
  return {dna,manifest:{schemaVersion:1,systemId:dna.systemId,icons},files,plan}
}
