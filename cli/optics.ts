// Alpha-weighted measurements use a 24-unit coordinate system at every resolution.

export function measure(pixels:Uint8Array, size:number, threshold:number) {
  let mass=0, x=0, y=0, holes=0, islands=0
  const mask=new Uint8Array(size*size)
  for(let i=0;i<mask.length;i++){
    const alpha=pixels[4*i+3]/255
    mass+=alpha
    x+=alpha*(i%size+0.5)
    y+=alpha*(Math.floor(i/size)+0.5)
    mask[i]=Number(alpha>=threshold)
  }
  if(!mass) throw Error('GEO001 empty raster at '+size)
  // Eight-connected ink, four-connected background. Exterior space is not a hole.
  for(let start=0;start<mask.length;start++){
    const ink=mask[start]
    if(ink===2) continue
    const stack=[start]
    mask[start]=2
    let edge=false
    while(stack.length){
      const i=stack.pop()!, u=i%size, v=Math.floor(i/size)
      if(!u || !v || u===size-1 || v===size-1) edge=true
      for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){
        if(!ink && dx && dy) continue
        if(u+dx<0 || u+dx>=size || v+dy<0 || v+dy>=size) continue
        const j=i+dx+dy*size
        if(mask[j]===ink){ mask[j]=2; stack.push(j) }
      }
    }
    if(ink) islands++
    else if(!edge) holes++
  }
  return {size,coverage:round(mass/(size*size)),center:[round(x*24/(mass*size)),round(y*24/(mass*size))],holes,islands}
}

type Sample=ReturnType<typeof measure>
export function analyze(rows:{id:string,samples:Sample[],joins:ReturnType<typeof tangentBreaks>}[],enabled:boolean){
  const weights=rows.map(row=>row.samples.at(-1)!.coverage).sort((a,b)=>a-b)
  const median=(weights[Math.floor((weights.length-1)/2)]+weights[Math.floor(weights.length/2)])/2
  return rows.map(({id,samples,joins})=>{
    const ref=samples.at(-1)!
    const [dx,dy]=ref.center.map(v=>round(v-12))
    const ratio=median>0?round(ref.coverage/median):null
    const findings:{code:string,size:number,advice:string}[]=[]
    if(enabled){
      if(joins.length) findings.push({code:'OPT005',size:48,advice:'Verify sharp tangent changes between adjacent Bezier curves.'})
      if(Math.hypot(dx,dy)>1.5)
        findings.push({code:'OPT001',size:48,advice:'Check intentional asymmetry before adjusting the visual center.'})
      if(rows.length>=5 && ratio!==null && (ratio<0.60 || ratio>1.55))
        findings.push({code:'OPT002',size:48,advice:'Compare ink weight with peers of similar shape and function.'})
      for(const s of samples.slice(0,-1)){
        if(s.holes!==ref.holes) findings.push({code:'OPT003',size:s.size,advice:'Inspect enclosed gaps and stroke junctions at this size.'})
        if(s.islands!==ref.islands) findings.push({code:'OPT004',size:s.size,advice:'Look for merged shapes or missing details.'})
      }
    }
    return {id,samples,joins,offset:[dx,dy],relativeWeight:ratio,findings}
  })
}

// Inspect explicit consecutive Bezier segments. A corner may be intentional.
export function tangentBreaks(commands: Array<{type:number,x?:number,y?:number,x1?:number,y1?:number,x2?:number,y2?:number}>){
  const joins:{point:number[],angle:number}[]=[]
  let incoming:number[]|undefined
  for(const c of commands){
    if(c.x1===undefined || c.y1===undefined || c.x===undefined || c.y===undefined){
      incoming=undefined
      continue
    }
    if(incoming){
      const [x,y,u,v]=incoming
      const a=c.x1-x,b=c.y1-y
      if(Math.hypot(u,v)>0.01 && Math.hypot(a,b)>0.01){
        const angle=Math.abs(Math.atan2(u*b-v*a,u*a+v*b)*180/Math.PI)
        if(angle>20) joins.push({point:[round(x),round(y)],angle:round(angle)})
      }
    }
    incoming=[c.x,c.y,c.x-(c.x2===undefined?c.x1:c.x2),c.y-(c.y2===undefined?c.y1:c.y2)]
  }
  return joins
}

function round(v:number){ return Math.round(v*1000)/1000 }
