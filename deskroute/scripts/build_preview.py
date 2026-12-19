from pathlib import Path
import shutil

root = Path(__file__).resolve().parents[1]
out = root.parent / 'deskroute-preview-public'
if out.exists():
    shutil.rmtree(out)

shutil.copytree(root / 'control-panel', out)
qa = out / 'qa'
qa.mkdir()

for name in ('index.html', 'app.js', 'styles.css', 'manifest.webmanifest'):
    shutil.copy2(root / 'control-panel' / name, qa / name)

shutil.copytree(root / 'control-panel/assets', qa / 'assets')
shutil.copytree(root / 'control-panel/help', qa / 'help')
shutil.copy2(root / 'tests/fixture-api.js', qa / 'api.js')
shutil.copy2(root / 'tests/widget.html', qa / 'widget.html')
shutil.copy2(root / 'widget/deskroute-widget.js', qa / 'widget.js')

# Preserve bytes previously served at the old version URLs.
legacy_widget = root / 'widget/releases/6.1.0-rc.3.js'
for previous_version in ('6.1.0-rc.2', '6.1.0-rc.3'):
    previous_dir = out / 'widget' / previous_version
    previous_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(legacy_widget, previous_dir / 'deskroute-widget.js')
rc4_dir = out / 'widget' / '6.1.0-rc.4'
rc4_dir.mkdir(parents=True, exist_ok=True)
shutil.copy2(root / 'widget/releases/6.1.0-rc.4.js', rc4_dir / 'deskroute-widget.js')
version = '6.1.0-rc.5'
version_dir = out / 'widget' / version
version_dir.mkdir(parents=True, exist_ok=True)
shutil.copy2(root / 'widget/deskroute-widget.js', version_dir / 'deskroute-widget.js')
shutil.copy2(root / 'widget/deskroute-loader.js', out / 'deskroute-widget.js')

p = qa / 'app.js'
p.write_text(
    p.read_text(encoding='utf-8').replace(
        "if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});",
        '',
    ),
    encoding='utf-8',
)

p = qa / 'index.html'
s = p.read_text(encoding='utf-8').replace(
    '<head>',
    '<head><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src \'self\'; connect-src \'none\'; style-src \'self\' \'unsafe-inline\'; object-src \'none\'; base-uri \'none\'; form-action \'none\'">',
)
s = s.replace('href="./site/', 'href="../site/')
s = s.replace('href="./password.html"', 'href="../password.html"')
s = s.replace(
    '<body>',
    '<body><div style="background:#fff3da;padding:7px 16px;text-align:center;font-size:12px">DEMONSTRATION · Example data · Nothing is sent · Reload to reset</div>',
)
p.write_text(s, encoding='utf-8')

print(f'Built preview and DeskRoute widget loader with pinned asset {version}.')
