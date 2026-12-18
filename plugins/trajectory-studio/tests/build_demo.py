import json,re
from pathlib import Path
from ui_harness import wrapper_html,app_resource_html
src=app_resource_html()
def wrap(page):
    return re.sub('viewer.src = .*?;',lambda m:'viewer.srcdoc = '+json.dumps(page).replace('<',chr(92)+'u003c')+';',wrapper_html('en')).replace('Codex Trajectory UI Harness','Trajectory Studio · Demo')
Path('../../Demo.html').write_text(wrap(src))
if __name__=='__main__':
    checks="""<script>
    window.onerror=m=>parent.postMessage('FAIL '+m,'*');
    setTimeout(()=>{
      const click=s=>document.querySelector(s).click();
      click('[data-row="3"]');
      click('[data-tab="1"]');
      click('#loadFull');
      document.querySelector('#confirmFull')?.click();
      setTimeout(()=>{
        click('[data-row="3"]');click('[data-tab="1"]');
        const payload=document.querySelector('#inspect article').textContent;
        click('[data-tab="2"]');
        const output=document.querySelector('#inspect article').textContent;
        click('#switchView');click('#switchView');
        parent.postMessage('CHECK '+payload+' / '+output+' / '+document.querySelectorAll('.ev').length,'*')
      },700);
    },900)</script>"""
    Path('/tmp/studio-check.html').write_text(wrap(src.replace('<head>','<head>'+checks)).replace('<body>',"""<body><script>onmessage=e=>{if(typeof e.data==='string')document.title=e.data}</script>"""))
