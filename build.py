from pathlib import Path
root=Path(__file__).resolve().parent
source=root
code='\n'.join((source/f'{f}.js').read_text() for f in ['catalog','geometry','engineering','controls','main'])
(root/'index.html').write_text((source/'ui.html').read_text().replace('/*BUNDLE*/',code))
