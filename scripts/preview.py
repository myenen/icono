"""Build a self-contained local gallery from validated SVGs."""
import argparse
from base64 import b64encode
from html import escape
from pathlib import Path
import xml.etree.ElementTree as ET

from validate import load, run

HEADER = """<!doctype html>
<html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; base-uri 'none'">
<title>Icono · SVG collection</title>
<style>
*{box-sizing:border-box}body{margin:auto;padding:5vw;max-width:1360px;background:#f5f5f1;color:#172420;font:15px system-ui}
header,nav,footer,.art{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
header,footer{justify-content:space-between}header{border-bottom:1px solid #ced5ce;padding-bottom:16px}
b{font-size:21px;letter-spacing:-1px}b:before{content:"✳";color:#077655;margin-right:8px}
h1{font-size:clamp(24px,4vw,48px);letter-spacing:-.04em;margin:36px 0 18px;overflow-wrap:anywhere}
input,select{background:white;border:1px solid #cdd5cc;color:inherit;border-radius:9px;padding:11px;font:inherit}
input{flex:1;min-width:150px}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(230px,100%),1fr));gap:16px;margin-top:24px}
a{background:white;border-radius:14px;overflow:hidden;color:inherit;text-decoration:none;border:1px solid #dee3de}
a:hover,a:focus-visible{border-color:#077655;box-shadow:0 3px 12px #1232}
.art{height:138px;justify-content:center;gap:0}.art span{height:100%;flex:1;display:grid;place-items:center}
.art span+span{background:#192925;color:#f6faf7}svg{width:var(--size,32px);height:var(--size,32px)}
footer{border-top:1px solid #eef1ed;padding:14px;font-weight:550;overflow-wrap:anywhere}
small{font-size:12px;color:#077655}output{font-variant-numeric:tabular-nums}
</style><body><header><b>Icono</b><output aria-live="polite"></output></header>"""
CONTROLS = """
<nav><input type="search" aria-label="Find icons" placeholder="Find an icon…">
<select aria-label="Preview size"><option>16 px</option><option>24 px</option>
<option selected>32 px</option><option>48 px</option></select></nav><main>"""
END = """</main><script>
const cards = [...document.querySelectorAll('a')], input = document.querySelector('input');
const normalize = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
function filter(){
  const term = normalize(input.value.trim());
  let count = 0;
  for (const card of cards) {
    card.hidden = !normalize(card.dataset.key).includes(term);
    if (!card.hidden) count++;
  }
  document.querySelector('output').textContent = count + ' / ' + cards.length + ' icons';
}
input.addEventListener('input',filter);
document.querySelector('select').addEventListener('change', event => {
  document.body.style.setProperty('--size',parseInt(event.target.value,10)+'px');
});
filter();
</script></body></html>"""


def preview(args):
    dna, manifest, drawings = load(args.source)
    page = [HEADER, f"<h1>{dna['systemId']} · {dna['styles'][0]}</h1>", CONTROLS]
    for icon in manifest['icons']:
        key, label = icon['id'], icon['label']
        terms = ' '.join([key, label, icon.get('translations', {}).get('tr', ''),
                          *icon.get('aliases', []), *icon.get('tags', [])])
        svg = ET.tostring(drawings[key], encoding='unicode')
        data = b64encode(svg.encode()).decode()
        page.append(f'<a download="{key}.svg" data-key="{escape(terms)}" '
                    f'href="data:image/svg+xml;base64,{data}">'
                    f'<div class="art" aria-hidden="true"><span>{svg}</span><span>{svg}</span></div>'
                    f'<footer>{escape(label)}<small>SVG ↓</small></footer></a>')
    with args.output.open('x', encoding='utf-8') as file:
        file.write(''.join(page) + END)
    print(f'{len(drawings)} icons in {args.output}')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path, help='New HTML file')
    run(parser, preview)
