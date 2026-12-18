let studioMode=true, studioTab=0, studioWidth=37, studioClosed=false;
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
 const rows=visibleRecords(), esc=v=>escapeHtml(String(v??'—'));
 const detail=r=>fullDetailsEnabled ? recordDetails.get(r.index)?.record || r : r;
 const r=rows.find(x=>x.index===selectedIndex);
 const scroll=list.scrollTop;
 list.innerHTML=rows.map((x,i)=>{
  const d=detail(x), color='var(--'+(Object.hasOwn(studioIcons,x.kind)?x.kind:'success')+')';
  const icon=studioIcons[x.kind]||'M12 11v6m0-10v1 M12 2a10 10 0 1 0 .01 0';
  const preview=x.kind==='tool'?'<b>'+esc(x.event)+'</b> '+esc(d.input?.slice(0,220)||recordContent(x))+(d.output?' → '+esc(d.output.slice(0,100)):''):esc(recordContent(d,data.records,fullDetailsEnabled));
  return '<button class="ev" data-row="'+x.index+'" aria-pressed="'+(x===r)+'" style="--ink:'+color+'"><small>'+(rows[i-1]?.turn!==x.turn?'#'+esc(x.turn):'')+'</small><svg viewBox="0 0 24 24"><path d="'+icon+'"/></svg><span class="'+(x.status==='error'?'failed':'')+'">'+preview+'</span></button>';
 }).join('')||'<p>No matching events</p>';
 list.scrollTop=scroll;
 list.onclick=e=>{
  const row=e.target.closest('[data-row]');
  if(!row)return;
  selectedIndex=Number(row.dataset.row); studioClosed=false; studioTab=0;
  drawStudio();
  if(fullDetailsEnabled)void loadRecordDetails(selectedIndex);
 };
 split.classList.toggle('closed',studioClosed||!r);
 split.style.setProperty('--width',studioWidth+'%');
 const grip=by('grip');
 grip.onpointerdown=e=>grip.setPointerCapture(e.pointerId);
 grip.onpointermove=e=>{
  if(!grip.hasPointerCapture(e.pointerId))return;
  studioWidth=Math.min(72,Math.max(22,100*(e.clientX-split.getBoundingClientRect().left)/split.clientWidth));
  split.style.setProperty('--width',studioWidth+'%');
 };
 if(!r||studioClosed){panel.replaceChildren();return}
 const active=list.querySelector('[aria-pressed=true]');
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
 panel.onclick=e=>{
  if(e.target.matches('header button'))studioClosed=true;
  else if(e.target.hasAttribute('data-tab'))studioTab=Number(e.target.dataset.tab);
  else return;
  drawStudio();
 };
}
