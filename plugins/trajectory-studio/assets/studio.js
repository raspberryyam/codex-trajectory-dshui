let studioSession, failuresOnly=false;
let studioMode=true, studioTab=0, studioWidth=41, studioClosed=false;
const studioTabs=['Summary','Payload','Result','Schema','Timing'];
const studioIcons={
 user:'M4 21v-2a8 5 0 0 1 16 0v2 M12 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8',
 tool:'M21 4l-5 5-2-2 5-5a6 6 0 0 0-8 7L2 18l4 4 9-9a6 6 0 0 0 6-9Z',
 assistant:'M3 4h18v13H9l-6 4Z M7 9h10 M7 13h6',
 reasoning:'M9 4l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z M18 2v6m-3-3h6 M18 16v6m-3-3h6'
};
function switchStudio(){
 studioMode=!studioMode;
 const shell=document.querySelector('#app .shell');
 shell.classList.toggle('studio',studioMode);
 shell.classList.toggle('classic',!studioMode);
 document.getElementById('switchView').textContent=studioMode?'Analytics':'Conversation';
 drawTimeline(); drawLedger();
}
function prettyStudio(value){
 try {value=JSON.stringify(JSON.parse(value),null,2)}catch{}
 return String(value).split(/("(?:\\.|[^"\\])*")/g).map((s,i,a)=>{
  const safe=escapeHtml(s);
  return i%2 ? '<span class="'+(/^\s*:/.test(a[i+1])?'key':'str')+'">'+safe+'</span>' : safe;
 }).join('');
}
function drawStudio(){
 const by=id=>document.getElementById(id), split=by('split'), list=by('events'), panel=by('inspect');
 if(studioSession!==data.session.id){
  studioSession=data.session.id;
  failuresOnly=false; studioClosed=false; studioTab=0;
 }
 const failureButton=by('failuresOnly');
 const matches=visibleRecords();
 const failures=matches.filter(x=>x.status==='error');
 failureButton.textContent='Failures · '+failures.length;
 failureButton.setAttribute('aria-pressed',String(failuresOnly));
 failureButton.onclick=()=>{failuresOnly=!failuresOnly;drawStudio()};
 const rows=failuresOnly?failures:matches, esc=v=>escapeHtml(String(v??'—'));
 const detail=r=>fullDetailsEnabled ? recordDetails.get(r.index)?.record || r : r;
 const r=rows.find(x=>x.index===selectedIndex);
 const scroll=list.scrollTop;
 const focused=list.contains(document.activeElement);
 const focusedTab=panel.contains(document.activeElement) ? document.activeElement.dataset.tab : null;
 list.innerHTML=rows.map((x,i)=>{
  const d=detail(x), color='var(--'+(Object.hasOwn(studioIcons,x.kind)?x.kind:'success')+')';
  const icon=studioIcons[x.kind]||'M12 11v6m0-10v1 M12 2a10 10 0 1 0 .01 0';
  const preview=x.kind==='tool'?'<b>'+esc(x.event)+'</b> '+esc(d.input?.slice(0,220)||recordContent(x))+(d.output?' → '+esc(d.output.slice(0,100)):''):esc(recordContent(d,data.records,fullDetailsEnabled));
  return '<button class="ev" data-row="'+x.index+'" aria-pressed="'+(x===r)+'" style="--ink:'+color+'"><small>'+(rows[i-1]?.turn!==x.turn?'#'+esc(x.turn):'')+'</small><svg viewBox="0 0 24 24"><path d="'+icon+'"/></svg><span class="'+(x.status==='error'?'failed':'')+'">'+preview+'</span></button>';
 }).join('')||'<p>No matching events</p>';
 list.scrollTop=scroll;
 function selectStudioRow(row){
  selectedIndex=Number(row.dataset.row); studioClosed=false; studioTab=0;
  drawStudio();
  if(fullDetailsEnabled)void loadRecordDetails(selectedIndex);
 }
 list.onkeydown=e=>{
  const row=e.target.closest('[data-row]');
  if(!row)return;
  const next={ArrowDown:row.nextElementSibling,ArrowUp:row.previousElementSibling,Home:list.firstElementChild,End:list.lastElementChild}[e.key];
  if(e.key==='Escape'){studioClosed=true;drawStudio()}
  else if(next?.dataset?.row){e.preventDefault();selectStudioRow(next)}
 };
 list.onclick=e=>{
  const row=e.target.closest('[data-row]');
  if(row)selectStudioRow(row);
 };
 split.classList.toggle('closed',studioClosed||!r);
 configureDivider(split,by('grip'));
 if(!r||studioClosed){
  panel.replaceChildren();
  delete panel.dataset.key;
  if(focused)list.querySelector('[aria-pressed=true]')?.focus();
  return;
 }
 const active=list.querySelector('[aria-pressed=true]');
 if(focused)active?.focus({preventScroll:true});
 if(active && panel.dataset.key!==data.session.id+':'+r.index){
  active.scrollIntoView({block:'nearest'});
  panel.dataset.key=data.session.id+':'+r.index;
 }
 const d=detail(r);
 const missing=detailErrors.get(r.index)||(!fullDetailsEnabled?'Enable full details above to inspect recorded tool data.':detailRequests.size?'Loading…':'No recorded value');
 const field=(k,v)=>'<div class="pair"><span>'+k+'</span><span>'+esc(v)+'</span></div>';
 const sections=[
 field('Event',recordEventLabel(r))+field('Status',r.status)+ (r.callId?field('Call ID',r.callId):'')+'<p>'+esc(d.summary)+'</p>',
 '<pre>'+prettyStudio(d.input||(r.kind==='tool'?missing:d.summary)||'—')+'</pre>',
 '<pre>'+esc(d.output||d.error||missing)+'</pre>',
 '<b>'+esc(d.event)+'</b><p>Tool schema unavailable in this record.</p>'+(d.metadata&&Object.keys(d.metadata).length?'<strong>Recorded metadata</strong><pre>'+prettyStudio(JSON.stringify(d.metadata))+'</pre>':''),
 field('Started',r.startedAt)+field('Completed',r.completedAt)+field('Duration',r.durationMs==null?'—':r.durationMs.toLocaleString()+' ms')
 ];
 const tabs=r.kind==='tool'?[0,1,2,3,4]:[0,4];
 if(!tabs.includes(studioTab))studioTab=0;
 panel.innerHTML='<header><strong style="--ink:var(--'+(Object.hasOwn(studioIcons,r.kind)?r.kind:'success')+')">'+esc(r.kind)+'</strong> Turn '+esc(r.turn)+' · Step '+esc(r.step)+'<button aria-label="Close inspector">×</button></header><nav>'+tabs.map(i=>'<button data-tab="'+i+'" aria-pressed="'+(studioTab===i)+'">'+studioTabs[i]+'</button>').join('')+'</nav><article>'+tabs.filter(i=>!studioTab||studioTab===i).map(i=>(i?'<button data-tab="'+i+'">'+studioTabs[i]+' ›</button>':'')+sections[i]).join('')+(r.kind!=='tool'&&d.output?'<pre>'+esc(d.output)+'</pre>':'')+'</article>';
 if(focusedTab!=null)panel.querySelector('nav [aria-pressed=true]')?.focus({preventScroll:true});
 panel.onclick=e=>{
  if(e.target.matches('header button')){studioClosed=true;active?.focus()}
  else if(e.target.hasAttribute('data-tab'))studioTab=Number(e.target.dataset.tab);
  else return;
  drawStudio();
 };
}


let studioHeight = 33;
function configureDivider(split, grip) {
 const narrow = matchMedia('(max-width:680px)');
 const value = () => narrow.matches ? studioHeight : studioWidth;
 function resize(percent) {
  const size = Math.round(Math.max(22, Math.min(72, percent)));
  if (narrow.matches) studioHeight = size;
  else studioWidth = size;
  split.style.setProperty('--width', studioWidth + '%');
  split.style.setProperty('--height', studioHeight + '%');
  grip.setAttribute('aria-valuenow', size);
  grip.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
 }
 resize(value());
 if (grip.dataset.ready) return;
 grip.dataset.ready = 'true';
 grip.tabIndex = 0;
 grip.setAttribute('role','separator');
 grip.setAttribute('aria-label','Resize event timeline');
 grip.setAttribute('aria-valuemin',22);
 grip.setAttribute('aria-valuemax',72);
 grip.onfocus = () => resize(value());
 grip.ondblclick = () => resize(narrow.matches ? 33 : 41);
 grip.onpointerdown = e => grip.setPointerCapture(e.pointerId);
 grip.onpointermove = e => {
  if (!grip.hasPointerCapture(e.pointerId)) return;
  const rect = split.getBoundingClientRect();
  resize(100 * (narrow.matches ? (e.clientY-rect.top)/rect.height : (e.clientX-rect.left)/rect.width));
 };
 grip.onkeydown = e => {
  const keys = narrow.matches ? ['ArrowUp','ArrowDown'] : ['ArrowLeft','ArrowRight'];
  if (!keys.includes(e.key)) return;
  e.preventDefault();
  resize(value() + (e.key === keys[0] ? -5 : 5));
 };
}
