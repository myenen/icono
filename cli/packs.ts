import {readFileSync,readdirSync} from 'node:fs'
import {SVGPathData as Path} from 'svg-pathdata'

const folder=new URL('../skill/assets/packs/',import.meta.url)
export const names=readdirSync(folder,{withFileTypes:true}).filter(d=>d.isDirectory() && /^[a-z]+$/.test(d.name)).map(d=>d.name).sort()
export function packRoot(name:string){
  if(name==='filiz') name='nature'
  if(!names.includes(name)) throw Error('Unknown pack. Choose '+names.join(', '))
  return new URL(name+'/',folder)
}
export function profile(name:string){
  return JSON.parse(readFileSync(new URL('icon-system.json',packRoot(name)),'utf8'))
}

export function metaphors(concept:string,context:string){
  const library=JSON.parse(readFileSync(new URL('../skill/assets/metaphors.json',import.meta.url),'utf8'))
  const key=concept.toLowerCase().trim()
  if(!Object.hasOwn(library,key)) return {concept,context,candidates:[],next:'Use the agent workflow in references/packs.md to propose three distinct symbols.'}
  const terms=new Set(context.toLowerCase().split(/[^a-z]+/))
  const candidates=library[key].map(([symbol,tags,meaning,risk]:string[])=>({
    symbol,meaning,risk,matches:tags.split(' ').filter(t=>terms.has(t))
  })).sort((a:any,b:any)=>b.matches.length-a.matches.length)
  return {concept:key,context,candidates}
}

// Count actual segment types, including closing edges and relative commands.
export function geometry(){
  const stats={lines:0,diagonals:0,curves:0,cubics:0,arcs:0,subpaths:0}
  const points:number[]=[]
  function path(d:string){
    let x=0,y=0,sx=0,sy=0
    for(const c of new Path(d).toAbs().normalizeST().commands){
      const u='x' in c?c.x:c.type===Path.CLOSE_PATH?sx:x
      const v='y' in c?c.y:c.type===Path.CLOSE_PATH?sy:y
      if(c.type===Path.MOVE_TO){stats.subpaths++;sx=u;sy=v}
      else if(c.type===Path.ARC || c.type===Path.CURVE_TO || c.type===Path.QUAD_TO){
        stats.curves++
        if(c.type===Path.ARC)stats.arcs++
        if(c.type===Path.CURVE_TO)stats.cubics++
      } else if(x!==u || y!==v){
        stats.lines++
        if(x!==u && y!==v)stats.diagonals++
      }
      x=u;y=v;points.push(x,y)
    }
  }
  function test(limits:Record<string,number>){
    const issues:string[]=[]
    for(const [key,limit] of Object.entries(limits)){
      if(key==='step'){
        if(points.some(n=>Math.abs(n/limit-Math.round(n/limit))>1e-6))issues.push('GRM001 expected endpoints on '+limit+' unit grid')
        continue
      }
      const field=key.slice(3).toLowerCase() as keyof typeof stats
      const actual=stats[field]
      if(key.startsWith('min')?actual<limit:actual>limit)
        issues.push('GRM002 '+key+' expected '+limit+', measured '+actual)
    }
    return {stats,issues}
  }
  return {path,test}
}
