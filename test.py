import subprocess,shutil,tempfile
from pathlib import Path
root=Path(__file__).resolve().parent
runtime=shutil.which("node") or shutil.which("jsc") or "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
with tempfile.TemporaryDirectory() as tmp:
    js=Path(tmp)/'test.js'
    js.write_text('\n'.join((root/p).read_text() for p in ['catalog.js','geometry.js','check.js']))
    subprocess.run([runtime,str(js)],check=True)
