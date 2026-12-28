"""Run with python3 -BS -m unittest discover -s tests."""
import json
import sys
import unittest
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from generate import generate
from preview import preview
from style import restyle
from validate import ASSETS, check_path, load


def options(**values):
    defaults = dict(type=None, init=None, pack=None, style=None, driver=False, proof=False,
                    count=None, color=None, weight=None, stroke=None, corners=None, opacity=None)
    return SimpleNamespace(**{**defaults, **values})


class Offline(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.target = self.root / 'icons'

    def test_all_transport_drawings(self):
        for style in ('outline', 'solid', 'duotone'):
            target = self.root / style
            generate(options(target=target, type='mixed', driver=True, proof=True, style=style))
            self.assertEqual(len(load(target)[2]), 34)

    def test_all_packs(self):
        packs = [p for p in (ASSETS / 'packs').iterdir() if p.is_dir()]
        self.assertEqual(len(packs), 12)
        for pack in packs:
            self.assertEqual(len(load(pack)[2]), 3)

    def test_custom_pack(self):
        generate(options(target=self.target, init='garden', pack='nature'))
        self.assertEqual(json.loads((self.target / 'manifest.json').read_text())['icons'], [])
        self.assertEqual(json.loads((self.target / 'icon-system.json').read_text())['pack']['id'], 'nature')

    def test_restyle_and_no_overwrite(self):
        generate(options(target=self.target, type='freight', weight='light', count=1))
        dest = self.root / 'copy'
        args = options(source=self.target, target=dest, stroke=2, corners='sharp', color='#112233')
        restyle(args)
        original = load(self.target)[2]['truck']
        copy = load(dest)[2]['truck']
        self.assertEqual(original.get('stroke-width'), '1.5')
        self.assertEqual(copy.get('stroke-width'), '2')
        self.assertEqual(copy.get('stroke-linejoin'), 'miter')
        self.assertEqual(copy[0].get('d'), original[0].get('d'))
        with self.assertRaises(FileExistsError):
            restyle(args)

    def test_bad_settings(self):
        for bad in (dict(stroke=4), dict(opacity=1), dict(style='solid', weight='bold'),
                    dict(count=35), dict(color='url(example)'), dict(pack='grid')):
            with self.assertRaises(ValueError):
                generate(options(target=self.target, type='mixed', **bad))
            self.assertFalse(self.target.exists())

    def test_bad_paths(self):
        for data in ('M2 2', 'M2 2L3Z', 'M2 2 A3 4 0 9 1 7 7Z', 'M1 1H4M4 4H3Z', 'M0 0L1 2Z!'):
            with self.assertRaises(ValueError):
                check_path(data, True)

    def test_gallery_escapes_labels_and_blocks_active_svg(self):
        generate(options(target=self.target, type='passenger', opacity=0.4))
        manifest = self.target / 'manifest.json'
        data = json.loads(manifest.read_text())
        self.assertEqual(len(data['icons']), 18)
        item = data['icons'][0]
        item['label'] = '<script>bad()</script>'
        manifest.write_text(json.dumps(data))
        output = self.root / 'test.html'
        preview(options(source=self.target, output=output))
        self.assertIn('&lt;script&gt;', output.read_text())
        self.assertNotIn(item['label'], output.read_text())
        svg = self.target / item['variants']['duotone']
        svg.write_text(svg.read_text().replace('<path ', '<path onload="bad()" '))
        with self.assertRaises(ValueError):
            preview(options(source=self.target, output=self.root / 'bad.html'))
        self.assertFalse((self.root / 'bad.html').exists())

    def test_manifest_traversal_and_alias(self):
        generate(options(target=self.target, type='freight'))
        manifest = self.target / 'manifest.json'
        data = json.loads(manifest.read_text())
        item = data['icons'][0]
        for change in (dict(aliases=['truck']), dict(variants={'duotone': '../truck.svg'})):
            item.update(change)
            manifest.write_text(json.dumps(data))
            with self.assertRaises(ValueError):
                load(self.target)
            item.pop('aliases', None)


if __name__ == '__main__':
    unittest.main()
