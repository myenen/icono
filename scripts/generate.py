"""Generate transport SVGs, copy a pack's samples or initialize a custom set."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET

from style import apply, options, save
from validate import ASSETS, NS, check_id, load, read, require, run


def transport(args, style):
    library = json.loads(read(ASSETS, 'transport.json'))
    groups = ['navigation', 'journey']
    if args.type != 'passenger':
        groups.extend(['freight', 'status'])
    if args.type != 'freight':
        groups.append('passenger')
    if args.driver:
        groups.append('driver')
    if args.proof:
        require(args.type != 'passenger', 'Delivery proof requires freight or mixed')
        groups.append('proof')
    by_group = {group: library['groups'][group].split() for group in groups}
    priority = [key for group in groups[2:] + ['journey', 'navigation'] for key in by_group[group]]
    count = len(priority) if args.count is None else args.count
    require(1 <= count <= len(priority), f'Choose 1–{len(priority)} icons')
    chosen = set(priority[:count])
    paths = None if style == 'duotone' else json.loads(read(ASSETS, f'transport-{style}.json'))
    plan = dict(type=args.type, count=count, groups=[], assumedFreight=False)
    icons, drawings = [], {}
    for group, keys in by_group.items():
        selected = [key for key in keys if key in chosen]
        if selected:
            plan['groups'].append(dict(group=group, icons=selected))
        for key in selected:
            check_id(key)
            item = library['icons'][key]
            svg = ET.Element(f'{{{NS}}}svg')
            if paths is None:
                for role, data in zip(('secondary', 'primary'), item['paths']):
                    ET.SubElement(svg, f'{{{NS}}}path', {'data-role': role, 'd': data})
            else:
                ET.SubElement(svg, f'{{{NS}}}path', d=paths[key])
            drawings[key] = svg
            icons.append(dict(id=key, label=item['label'], translations={'tr': item['tr']},
                              family=item['family'], concept=item['usage'], tags=[group],
                              keyline='square', status='draft', variants={style: f'icons/{style}/{key}.svg'},
                              metaphor=dict(symbol=key, reason=item['usage'])))
    return icons, drawings, plan


def generate(args):
    require(args.type or args.init or args.pack, 'Select --type, --init or --pack')
    require(not (args.type and args.pack), 'Transport uses dedicated geometry')
    if not args.type:
        require(not (args.proof or args.driver or args.count is not None), 'Select a transport type')
    if args.pack:
        dna, manifest, drawings = load(ASSETS / 'packs' / args.pack)
        require(args.style in (None, dna['styles'][0]), 'Pack style is fixed')
        apply(dna, args)
        if args.init:
            check_id(args.init)
            dna['systemId'] = manifest['systemId'] = args.init
            manifest['icons'] = []
            drawings = {}
        save(args.target, dna, manifest, drawings)
        return
    outline = args.stroke is not None or args.weight or args.corners or args.color == 'mono'
    style = args.style or ('outline' if outline else 'duotone' if args.opacity is not None or args.type else 'outline')
    preset = 'packs/kare/icon-system.json' if args.type and style == 'duotone' else 'icon-system.json'
    dna = json.loads(read(ASSETS, preset))
    dna['styles'] = [style]
    if style != 'outline':
        dna['design']['strokeWidth'] = 0
    apply(dna, args)
    name = args.init if args.type is None else f'transport-{args.type}-{style}'
    check_id(name)
    dna['systemId'] = name
    icons, drawings, plan = transport(args, style) if args.type else ([], {}, None)
    save(args.target, dna, dict(schemaVersion=1, systemId=name, icons=icons), drawings, plan)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('target', type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--type', choices=['freight', 'passenger', 'mixed'])
    parser.add_argument('--pack', choices=sorted(p.name for p in (ASSETS / 'packs').iterdir() if p.is_dir()))
    mode.add_argument('--init', metavar='SYSTEM-ID', help='Empty set for original drawings')
    parser.add_argument('--style', choices=['outline', 'solid', 'duotone'])
    parser.add_argument('--count', type=int)
    parser.add_argument('--driver', action='store_true')
    parser.add_argument('--proof', action='store_true')
    options(parser)
    run(parser, generate)
