import subprocess,shutil,tempfile
from pathlib import Path
root=Path(__file__).resolve().parent
runtime=shutil.which("node") or shutil.which("jsc") or "/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc"
with tempfile.TemporaryDirectory() as tmp:
    js=Path(tmp)/'test.js'
    main=(root/'main.js').read_text()
    bundle='\n'.join((root/p).read_text() for p in ['catalog.js','geometry.js','engineering.js','controls.js'])
    assert (root/'index.html').read_text()==(root/'ui.html').read_text().replace('/*BUNDLE*/',bundle+'\n'+main), 'Rebuild index.html'
    parsing=main[main.index('function parsePlan'):main.index("$('load').onclick")]
    js.write_text(bundle+'\nconst baseIDs=new Set(Object.keys(catalog));\n'+parsing+
                  '\nif(false){\n'+main+'\n}\n'+(root/'check.js').read_text())
    subprocess.run([runtime,str(js)],check=True)
