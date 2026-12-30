"""Refresh the optional source archive. Use --pages PATH to also create a ready-to-host ZIP."""
import argparse
import io
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root=Path(__file__).resolve().parent
flat=(root/'index.html').is_file()
web=root if flat else root/'dist'
assets=['.nojekyll','index.html','app.js','art.js','flasks.js','guide.js','model.js','versions.js',
        'preferences.js','preparation.js','recipes.js','styles.css','theme.css','drop.svg','bottle.svg',
        'fonts/DMSans_400Regular.ttf','fonts/DMSans_700Bold.ttf','fonts/OFL.txt',
        'MATH-AUDIT.md','LICENSE.txt']
project=['README.md','CHANGELOG.md','version.test.mjs','preparation.test.mjs','package.json','package-source.py','tests/extract.py','tests/verify.mjs',
         'tests/reference.mjs','tests/audit.mjs','tests/formulas.json','tests/values1.json',
         'tests/values2.json','tests/general.json','tests/diy.json','tests/anhydrous.json']
files={path:(web/path).read_bytes() for path in assets}
files.update({path:(root/path).read_bytes() for path in project})
for name,base in [('fonts/README.md',web),('tests/README.md',root)]:
    if (base/name).is_file():
        files[name]=(base/name).read_bytes()
if not flat:
    for name in project:
        if name.endswith('.mjs'):
            files[name]=files[name].replace(b'../dist/',b'../')

def archive():
    stream=io.BytesIO()
    with ZipFile(stream,'w') as z:
        for path,body in sorted(files.items()):
            info=ZipInfo(path,(2026,12,30,0,0,0))
            info.external_attr=0o100644<<16
            z.writestr(info,body,compress_type=ZIP_DEFLATED,compresslevel=9)
    return stream.getvalue()

def save(path,data):
    if path.exists() and path.read_bytes()==data:
        print('Already up to date',path.name)
    else:
        path.write_bytes(data)
        print('Wrote',path.name,len(data),'bytes')

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--pages',type=Path,help='Optional ZIP with the website, tests and source download')
args=parser.parse_args()
name='Dropwise-source.zip'
files[name]=archive()
save(web/name,files[name])
if args.pages:
    save(args.pages,archive())

