"""Check an Icono collection without rendering or executing SVG content."""
import argparse
import json
import math
import re
import xml.etree.ElementTree as ET
from pathlib import Path

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
ID = re.compile(r'[a-z][a-z0-9]*(?:-[a-z0-9]+)*')
NUMBER = r'[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?'
TOKEN = re.compile(NUMBER + r'|[MmLlHhVvCcSsQqTtAaZz]')
ARITY = dict(M=2, L=2, H=1, V=1, C=6, S=4, Q=4, T=2, A=7, Z=0)


def require(condition, message):
    if not condition:
        raise ValueError(message)


def read(root, relative):
    file = root / relative
    require(file.resolve().is_relative_to(root.resolve()) and file.is_file()
            and file.stat().st_size <= 1_000_000, f'Invalid or missing file: {relative}')
    return file.read_text(encoding='utf-8')


def check_id(value):
    require(len(value) <= 64 and ID.fullmatch(value), f'Invalid ID: {value}')


def attributes(dna):
    style, = dna['styles']
    design, colors = dna['design'], dna['colors']
    color = colors['primary']
    width = design['strokeWidth']
    require(dna['canvas']['viewBox'] == [0, 0, 24, 24], 'Expected 24-unit canvas')
    require(re.fullmatch('currentColor|#[0-9a-fA-F]{6}', color), 'Invalid color')
    attrs = {'viewBox': '0 0 24 24'}
    if style == 'outline':
        cap, join = design['strokeLinecap'], design['strokeLinejoin']
        require(type(width) in (float, int) and 1 <= width <= 3, 'Invalid stroke')
        require(cap in ('round', 'butt', 'square') and join in ('round', 'miter', 'bevel'),
                'Invalid cap or join')
        attrs.update({'fill': 'none', 'stroke': color, 'stroke-width': f'{width:g}',
                      'stroke-linecap': cap, 'stroke-linejoin': join})
    else:
        require(style in ('solid', 'duotone') and width == 0, 'Invalid filled style')
        if style == 'duotone':
            require(0 < colors['secondaryOpacity'] < 1 and colors['secondary'] == color,
                    'Invalid secondary layer')
        attrs.update({'fill': color, 'fill-rule': 'evenodd'})
    return attrs


def check_path(data, filled):
    """Check command groups, numeric arguments, arc flags and closed contours."""
    end, remaining, command, drawn, closed = 0, 0, '', False, False
    for match in TOKEN.finditer(data):
        gap = data[end:match.start()].strip()
        token = match.group()
        require(not gap or (gap == ',' and not token.isalpha() and end and
                            not data[end-1].isalpha()), 'Invalid path separator')
        end = match.end()
        if token.isalpha():
            require(not remaining, 'Incomplete command')
            op = token.upper()
            if op == 'M':
                require(not command or (drawn and (closed or not filled)), 'Empty or open contour')
                drawn = closed = False
            else:
                require(command and not closed, 'Expected moveto')
            if op == 'Z':
                require(drawn, 'Empty contour')
                closed = True
            command, remaining = op, ARITY[op]
        else:
            require(command and not closed and math.isfinite(float(token)), 'Invalid coordinate')
            if not remaining:
                if command == 'M':
                    command = 'L'
                remaining = ARITY[command]
            if command == 'A':
                if remaining >= 6:
                    require(float(token) >= 0, 'Negative arc radius')
                if remaining in (4, 3):
                    require(token in ('0', '1'), 'Invalid arc flag')
            remaining -= 1
            if not remaining and command != 'M':
                drawn = True
    require(not data[end:].strip() and drawn and not remaining and (closed or not filled),
            'Invalid, incomplete or open path')


def parse_svg(text, dna):
    require(not re.search(r'<!|<\?|&', text), 'Unsupported XML markup')
    svg = ET.fromstring(text)
    style = dna['styles'][0]
    width = svg.get('stroke-width', '')
    if re.fullmatch(NUMBER, width):
        require(float(width) == dna['design']['strokeWidth'], 'Stroke width mismatch')
        svg.set('stroke-width', f'{float(width):g}')
    require(svg.tag == f'{{{NS}}}svg' and svg.attrib == attributes(dna),
            'SVG root differs from design settings')
    require(len(svg) and not (svg.text or '').strip(), 'Empty SVG or unexpected text')
    if style != 'outline':
        require(len(svg) == (2 if style == 'duotone' else 1), 'Wrong layer count')
    for index, node in enumerate(svg):
        require(not len(node) and not (node.text or '').strip() and
                not (node.tail or '').strip(), 'Unexpected SVG content')
        attrs = node.attrib.copy()
        if node.tag == f'{{{NS}}}path':
            check_path(attrs.pop('d'), style != 'outline')
            expected = {}
            if style == 'duotone':
                expected = ({'data-role': 'primary'} if index else
                            {'data-role': 'secondary', 'opacity': f"{dna['colors']['secondaryOpacity']:g}"})
            require(attrs == expected, 'Invalid path attributes')
        else:
            require(style == 'outline', 'Expected path')
            if node.tag == f'{{{NS}}}circle':
                keys = {'cx', 'cy', 'r'}
            else:
                require(node.tag == f'{{{NS}}}rect', 'Unsupported SVG element')
                keys = {'x', 'y', 'width', 'height'} | ({'rx'} & attrs.keys())
            require(attrs.keys() == keys, 'Invalid shape attributes')
            for key, value in attrs.items():
                require(re.fullmatch(NUMBER, value) and math.isfinite(float(value)),
                        'Invalid shape coordinate')
                if key in ('r', 'width', 'height', 'rx'):
                    require(float(value) > 0 or (key == 'rx' and float(value) == 0), 'Invalid size')
    return svg


def load(root):
    dna, manifest = [json.loads(read(root, name)) for name in ('icon-system.json', 'manifest.json')]
    require(dna['schemaVersion'] in (1, 2), 'Unsupported design version')
    check_id(dna['systemId'])
    require(manifest['systemId'] == dna['systemId'] and manifest['schemaVersion'] == 1,
            'Incompatible manifest')
    attributes(dna)
    style = dna['styles'][0]
    require(1 <= len(manifest['icons']) <= 128, 'Expected 1–128 icons')
    names, drawings = set(), {}
    for icon in manifest['icons']:
        key = icon['id']
        for name in [key, *icon.get('aliases', [])]:
            check_id(name)
            require(name not in names, f'Duplicate ID or alias: {name}')
            names.add(name)
        check_id(icon['family'])
        for field in ('label', 'concept', 'keyline', 'status'):
            require(isinstance(icon[field], str) and icon[field].strip(), f'{key}: invalid {field}')
        file = f'icons/{style}/{key}.svg'
        require(icon['variants'] == {style: file}, f'{key}: unexpected variant path')
        try:
            drawings[key] = parse_svg(read(root, file), dna)
        except (ValueError, ET.ParseError, KeyError) as error:
            raise ValueError(f'{key}: {error}') from error
    return dna, manifest, drawings


def run(parser, action):
    try:
        action(parser.parse_args())
    except (ValueError, OSError, KeyError, TypeError, AttributeError, IndexError, RecursionError) as error:
        parser.error(str(error))


def validate(args):
    dna, _, drawings = load(args.source)
    print(f"OK: {len(drawings)} {dna['styles'][0]} icons. Structural checks only.")


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    run(parser, validate)
