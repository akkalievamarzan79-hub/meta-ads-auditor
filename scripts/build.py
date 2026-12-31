from pathlib import Path
import json
p=Path(__file__).resolve().parent.parent
src=p/'src'
html=(src/'index.html').read_text()
html=html.replace('/* CSS */',(src/'style.css').read_text()).replace('/* CORE */',(src/'core.js').read_text()).replace('/* XLSX */',(src/'xlsx.js').read_text())
app=(src/'app.js').read_text().replace("'/* DEMO_CSV */'",json.dumps((p/'examples/demo.csv').read_text(),ensure_ascii=False))
html=html.replace('/* APP */',app)
(p/'index.html').write_text(html)
