"""Restyle an Icono set into a new folder, preserving its geometry."""
import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET

from validate import attributes, load, parse_svg, read, require, run

WEIGHTS = {'light': 1.5, 'regular': 1.75, 'bold': 2.5, 'heavy': 3}


def options(parser):
    width = parser.add_mutually_exclusive_group()
    width.add_argument('--stroke', type=float)
    width.add_argument('--weight', choices=WEIGHTS)
    parser.add_argument('--corners', choices=['rounded', 'sharp'])
    parser.add_argument('--color', help='mono, currentColor or #RRGGBB')
    parser.add_argument('--opacity', type=float)


def apply(dna, args):
    style = dna['styles'][0]
    design, colors = dna['design'], dna['colors']
    if args.color is not None:
        require(style != 'duotone' or args.color != 'mono', 'Choose an opaque style for mono')
        colors['primary'] = 'currentColor' if args.color == 'mono' else args.color
    width = WEIGHTS.get(args.weight, args.stroke)
    if width is not None or args.corners:
        require(style == 'outline', 'Strokes and corners require outline')
    if width is not None:
        require(1 <= width <= 3 and round(width, 2) == width, 'Use 1–3 with up to two decimals')
        design['strokeWidth'] = width
        design['weight'] = ('light' if width <= 1.5 else 'regular' if width <= 2
                            else 'bold' if width < 3 else 'heavy')
    if args.corners:
        sharp = args.corners == 'sharp'
        design.update(cornerLanguage=args.corners, strokeLinecap='butt' if sharp else 'round',
                      strokeLinejoin='miter' if sharp else 'round')
    if args.opacity is not None:
        require(style == 'duotone' and 0 < args.opacity < 1 and round(args.opacity, 3) == args.opacity,
                'Use duotone opacity between 0 and 1, up to three decimals')
        colors['secondaryOpacity'] = args.opacity
    if style == 'duotone':
        colors['secondary'] = colors['primary']
    attributes(dna)


def save(target, dna, manifest, drawings, plan=None):
    style = dna['styles'][0]
    files = {'icon-system.json': dna, 'manifest.json': manifest}
    if plan is not None:
        plan.update(style=style, stroke=dna['design']['strokeWidth'], color=dna['colors']['primary'])
        files['app-plan.json'] = plan
    output = {}
    for key, svg in drawings.items():
        svg.attrib = attributes(dna)
        if style == 'duotone':
            svg[0].set('opacity', f"{dna['colors']['secondaryOpacity']:g}")
        ET.indent(svg)
        text = ET.tostring(svg, encoding='unicode') + '\n'
        parse_svg(text, dna)
        output[f'icons/{style}/{key}.svg'] = text
    for name, value in files.items():
        output[name] = json.dumps(value, ensure_ascii=False, indent=2, allow_nan=False) + '\n'
    target.mkdir(parents=True, exist_ok=False)
    (target / 'icons' / style).mkdir(parents=True)
    for name, text in output.items():
        with (target / name).open('x', encoding='utf-8') as file:
            file.write(text)
    print(f'{len(drawings)} {style} icons in {target}')


def restyle(args):
    dna, manifest, drawings = load(args.source)
    apply(dna, args)
    for icon in manifest['icons']:
        icon['status'] = 'draft'
    plan = None
    if (args.source / 'app-plan.json').exists():
        plan = json.loads(read(args.source, 'app-plan.json'))
    save(args.target, dna, manifest, drawings, plan)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('target', type=Path)
    options(parser)
    run(parser, restyle)
