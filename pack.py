"""Build a self-contained offline demo with the Python standard library."""
import base64
import json
import mimetypes
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'JOKA-demo.html'


def data_uri(path):
    kind = mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return f'data:{kind};base64,' + base64.b64encode(path.read_bytes()).decode('ascii')


def source(filename):
    return (root / filename).read_text(encoding='utf8')


assets = {
    path.relative_to(root).as_posix(): data_uri(path)
    for path in (root / 'assets/img').iterdir() if path.is_file()
}
css = source('styles.css')
for font in (root / 'assets/fonts').glob('*.ttf'):
    css = css.replace(font.relative_to(root).as_posix(), data_uri(font))
markup = source('index.html').replace('assets/img/joka.jpg', assets['assets/img/joka.jpg'])
markup = markup.replace('<link rel="stylesheet" href="styles.css" />', '<style>' + css + '</style>')
markup = markup.replace('<script src="catalog.js"></script>', '<script>window.JOKA_BUNDLE=' + json.dumps(assets) + ';\n' + source('catalog.js') + '</script>')
markup = markup.replace('<script src="app.js"></script>', '<script>' + source('app.js') + '</script>')
out.write_text(markup, encoding='utf8')
print(out)
