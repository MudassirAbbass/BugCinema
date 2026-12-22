const el=id=>document.getElementById(id)
let n=0
el('start').onclick=()=>{BugCinema.begin();el('done').disabled=false;el('msg').textContent='Recording'}
el('add').onclick=()=>el('msg').textContent='Items '+(++n)
el('pay').onclick=()=>{el('msg').textContent='Checkout failed as expected';throw Error('Test checkout')}
el('done').onclick=()=>{BugCinema.save();el('done').disabled=true;el('msg').textContent='Stopped'}
