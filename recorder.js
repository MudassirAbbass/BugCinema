window.BugCinema=(()=>{
 let ctrl,start,events=[]
 function add(type,extra={}){if(ctrl&&events.length<2000)events.push({ms:Math.round(performance.now()-start),type,...extra})}
 function begin(){
  ctrl?.abort();ctrl=new AbortController();start=performance.now();events=[];add('start')
  const on=(t,f)=>window.addEventListener(t,f,{capture:true,signal:ctrl.signal})
  const cap=x=>Math.max(0,Math.min(1,x))
  on('click',e=>{if(!(e.target instanceof Element)||e.target.closest('[data-private],input,textarea,[contenteditable]'))return
   const r=e.target.getBoundingClientRect()
   add('click',{label:e.target.getAttribute('data-trace')||e.target.tagName,x:cap(e.clientX/innerWidth),y:cap(e.clientY/innerHeight),w:cap(r.width/innerWidth),h:cap(r.height/innerHeight)})})
  on('error',e=>add('error',{label:(e.error?.name||'Runtime error')+' at line '+(e.lineno||'?')}))
  on('unhandledrejection',()=>add('error',{label:'Unhandled rejection'}))
  on('resize',()=>add('resize',{label:innerWidth+' × '+innerHeight}))
  on('scroll',()=>{if(events.at(-1)?.type!=='scroll'||performance.now()-start-events.at(-1).ms>250)add('scroll',{label:'Y '+Math.round(scrollY)})})
 }
 function finish(){ctrl?.abort();ctrl=null;return {title:'Local capture',events}}
 function save(){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(finish())],{type:'application/json'}));a.download='trace.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 return {begin,finish,save,mark:label=>add('mark',{label})}
})()
