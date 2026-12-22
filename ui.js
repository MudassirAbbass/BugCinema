'use strict'
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s))
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const pct=n=>(100*n).toFixed(1)+'%'
function table(cols,rows){return '<div class="scroll"><table><thead><tr>'+cols.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
function stats(pairs){return '<div class="stats">'+pairs.map(([k,v])=>'<div><small>'+esc(k)+'</small><strong>'+esc(v)+'</strong></div>').join('')+'</div>'}
function bar(label,v,note){return '<div class="bar"><span>'+esc(label)+'</span><meter min="0" max="1" value="'+Math.max(0,Math.min(1,Number(v)||0))+'"></meter><b>'+esc(note)+'</b></div>'}
function download(name,data,mime='text/plain'){
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob([data],{type:mime}))
 a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000)
}
const err=e=>{$('#error').textContent=e?.message||String(e);$('#error').scrollIntoView({block:'nearest'})}
async function api(data,path='run',method='POST'){
 const r=await fetch('/api/'+path,{method,headers:{'Content-Type':'application/json','X-Session':$('meta[name=session]').content},body:JSON.stringify(data)})
 const body=await r.json()
 if(!r.ok)throw Error(body.error||'Request failed')
 return body
}
let result
function show(body){
 result=body;$('#error').textContent='';$('#export').hidden=false
 $('#output').innerHTML='';render(body)
 $('#output').classList.remove('reveal');void $('#output').offsetWidth;$('#output').classList.add('reveal')
}
async function submit(data){
 if(document.body.classList.contains('busy'))return
 $('#error').textContent='';document.body.classList.add('busy')
 try{show(await api(data))}catch(e){err(e)}finally{document.body.classList.remove('busy')}
}
function readFile(id,target){
 $(id).onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>4000000)throw Error('Choose a smaller file');$(target).value=await f.text();$(target).dispatchEvent(new Event('input'))}catch(error){err(error)}}
}
$('#export').onclick=()=>download(document.title.split(' ')[0]+'.json',JSON.stringify(result,null,2),'application/json')
$('#close').onclick=()=>$('#drawer').close()
async function historyList(){
 const items=await api(undefined,'history','GET')
 $('#jobs').innerHTML=items.map(row=>'<article><small>'+esc(new Date(row.stamp).toLocaleString())+'</small><p>'+esc(row.title)+'</p><div class="line"><button data-open="'+row.id+'">View</button><button class="quiet" data-del="'+row.id+'">Delete</button></div></article>').join('')||'<p>No saved work yet.</p>'
 all('[data-open]').forEach(b=>b.onclick=async()=>{show(await api(undefined,'history/'+b.dataset.open,'GET'));$('#drawer').close()})
 all('[data-del]').forEach(b=>b.onclick=async()=>{if(confirm('Delete this local result?')){await api(undefined,'history/'+b.dataset.del,'DELETE');await historyList()}})
}
$('#history').onclick=async()=>{await historyList();$('#drawer').showModal()}
window.addEventListener('unhandledrejection',e=>err(e.reason))
window.addEventListener('error',e=>err(e.message))
const sample={"title":"Example / Basket","events":[{"ms":0,"type":"start"},{"ms":400,"type":"click","label":"Add","x":0.7,"y":0.28,"w":0.23,"h":0.11},{"ms":1280,"type":"click","label":"Checkout","x":0.78,"y":0.8,"w":0.22,"h":0.14},{"ms":1550,"type":"error","label":"Example · missing basket ID"}]}
let frame
$('#trace').onchange=async e=>submit(JSON.parse(await e.target.files[0].text()))
$('#demo').onclick=()=>submit({...sample,save:false})
function render(r){
 cancelAnimationFrame(frame)
 $('#output').innerHTML='<div class="grid"><section><div class="line"><h2 class="grow">'+esc(r.title)+'</h2><small id="timer"></small></div><div id="screen"><div id="boxes"></div><div id="point" hidden></div></div><div id="caption"></div><input id="seek" type="range" value="0" min="0" max="'+r.duration+'" aria-label="Seek"><div class="line"><button id="play">Play</button><button class="quiet" id="prev">Previous</button><button class="quiet" id="next">Next</button><button id="fault">Jump to error</button><label>Speed<select id="rate"><option>1</option><option>0.5</option><option>2</option><option>4</option></select></label></div></section><aside><h2>Event log</h2><p>'+r.events.length+' events · '+r.faults.length+' errors</p><div id="events">'+r.events.map((e,i)=>'<button class="quiet" data-index="'+i+'">'+(e.ms/1000).toFixed(2)+'s · '+esc(e.type)+' '+esc(e.label)+'</button>').join('')+'</div></aside></div>'
 let pos=0,idx=-1,running=false,then
 const rows=all('[data-index]')
 function draw(t,force){
  pos=Math.min(r.duration,t);$('#seek').value=pos;$('#timer').textContent=(pos/1000).toFixed(2)+' / '+(r.duration/1000).toFixed(2)+' s'
  const i=force??r.events.findLastIndex(e=>e.ms<=pos)
  if(i===idx)return
  idx=i;const e=r.events[i]
  rows.forEach((b,j)=>b.classList.toggle('active',i===j))
  if(rows[i])$('#events').scrollTop=rows[i].offsetTop-rows[0].offsetTop
  $('#caption').textContent=e?e.type.toUpperCase()+' · '+e.label:'Waiting'
  const clicks=r.events.slice(0,i+1).filter(e=>e.type==='click').slice(-12)
  $('#boxes').innerHTML=clicks.map(c=>'<div class="box" style="left:'+100*(c.x-c.w/2)+'%;top:'+100*(c.y-c.h/2)+'%;width:'+100*c.w+'%;height:'+100*c.h+'%"></div>').join('')
  const c=clicks.at(-1),p=$('#point');p.hidden=!c
  if(c)Object.assign(p.style,{left:c.x*100+'%',top:c.y*100+'%',background:e?.type==='error'?'#ff755e':'#c0a6ff'})
 }
 function pause(){running=false;cancelAnimationFrame(frame);$('#play').textContent='Play'}
 function tick(now){draw(pos+(now-then)*Number($('#rate').value));then=now;if(pos>=r.duration)pause();else frame=requestAnimationFrame(tick)}
 function jump(i){pause();if(r.events[i])draw(r.events[i].ms,i)}
 rows.forEach((b,i)=>b.onclick=()=>jump(i))
 $('#play').onclick=()=>{if(running)return pause();if(pos>=r.duration)draw(0);then=performance.now();running=true;$('#play').textContent='Pause';frame=requestAnimationFrame(tick)}
 $('#seek').oninput=e=>{pause();draw(+e.target.value)}
 $('#fault').disabled=!r.faults.length;$('#fault').onclick=()=>jump(r.faults.find(i=>i>idx)??r.faults[0]);$('#next').onclick=()=>jump(idx+1);$('#prev').onclick=()=>jump(idx-1);draw(0)
}
$('#demo').click()
