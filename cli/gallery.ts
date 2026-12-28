// The template receives only trusted built-in artwork and labels, never the user's brief.
export function appGallery(icons:any[],files:Map<string,string>){
  const style=Object.keys(icons[0].variants)[0]
  const colorMatch=files.values().next().value!.match(/(?:stroke|fill)="(#[0-9a-fA-F]{6})"/)
  const ink=colorMatch ? colorMatch[1].toLowerCase() : (style==='outline'?'#162b44':'#1165ce')
  const cards=icons.map(icon=>{
    const path=icon.variants[style]
    return `<a href="../${path}" download="${icon.id}.svg" title="${icon.concept}" data-group="${icon.tags[0]}"><span>${files.get(path)!.replace(/(stroke|fill)="#[0-9a-fA-F]{6}"/g,'$1="currentColor"')}</span>${icon.translations.tr}<small>${icon.label}</small></a>`
  })
  const groups=[...new Set(icons.map(i=>i.tags[0]))]
  return `<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Icono · Taşımacılık</title>
<style>
*{box-sizing:border-box}body{--fg:#182940;--ink:${ink};--bg:#f5f8fc;--line:#d4dfed;--size:48px;font:16px system-ui;background:var(--bg);color:var(--fg);max-width:1160px;padding:4vw;margin:auto}
body.dark{color-scheme:dark;--bg:#121d31;--fg:#f4f7fa;--line:#334767}nav,label{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
h1{font-size:clamp(28px,5vw,54px);letter-spacing:-1px;margin:12px 0 26px}
header{font-size:14px;font-weight:bold;letter-spacing:3px;color:var(--ink)}
input,button,select{font:inherit;color:inherit;background:var(--bg);border:1px solid var(--line);padding:8px;border-radius:9px;cursor:pointer}
input[type=search]{flex:1;min-width:150px;cursor:text}input[type=color]{height:40px;padding:2px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,44%),1fr));border-top:1px solid var(--line)}
a{text-align:center;padding:16px 0;text-decoration:none;color:inherit;font-weight:600}a:hover,a:focus{background:color-mix(in srgb,var(--ink) 10%,transparent);border-radius:14px}small{display:block;opacity:.7;margin-top:4px;font-weight:400}
span{display:grid;height:80px;place-items:center}svg{width:var(--size);height:var(--size);color:var(--ink)}p{font-size:14px}
</style><header>ICONO / ${style.toUpperCase()}</header><h1>Taşımacılık</h1><nav><input type="search" aria-label="İkon ara" placeholder="İkon ara / Search">
<select id="group" aria-label="Grup"><option value="">Tümü</option>${groups.map(g=>'<option>'+g+'</option>').join('')}</select>
${style==='outline'?'<label>Çizgi <input id="stroke" type="range" min="1" max="3" step="0.05" value="'+files.values().next().value!.match(/stroke-width="([^"]+)"/)![1]+'"><output></output></label>':''}<select id="size" aria-label="Boyut"><option>16</option><option>24</option><option>32</option><option selected>48</option><option>64</option></select> px
<label>Renk <input type="color" value="${ink}"></label><button>Koyu zemin</button></nav>
<p aria-live="polite"></p><main>${cards.join('')}</main>
<script>
const get=s=>document.querySelector(s),q=get('input'),g=get('#group'),color=get('[type=color]'),b=document.body
const lower=s=>s.toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replaceAll('ı','i')
function filter(){
 let n=0
 for(const a of document.links){
   a.hidden=!!(g.value&&g.value!==a.dataset.group)||!lower(a.textContent+' '+a.title).includes(lower(q.value.trim()))
   if(!a.hidden)n++
 }
 get('p').textContent=n+' ikon · Orijinal SVG dosyasını indirmek için ikona tıkla. Ayarlar yalnızca önizlemeye uygulanır.'
}
q.oninput=g.onchange=filter
filter()
get('#size').onchange=e=>b.style.setProperty('--size',e.target.value+'px')
const stroke=get('#stroke')
if(stroke){
 stroke.oninput=()=>{get('output').value=stroke.value;document.querySelectorAll('svg').forEach(svg=>svg.setAttribute('stroke-width',stroke.value))}
 stroke.oninput()
}
color.oninput=()=>b.style.setProperty('--ink',color.value)
get('button').onclick=e=>{
 const dark=b.classList.toggle('dark')
 e.target.textContent=dark?'Açık zemin':'Koyu zemin'
 if(['${ink}','#8fc7ff'].includes(color.value)){color.value=dark?'#8fc7ff':'${ink}';color.oninput()}
}
</script></html>`
}
