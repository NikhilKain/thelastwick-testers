'use strict';
const $=(s,el=document)=>el.querySelector(s),$$=(s,el=document)=>[...el.querySelectorAll(s)],root=document.documentElement;
const LOCAL=['127.0.0.1','localhost'].includes(location.hostname);
const API=LOCAL?'':'https://vythera-feedback.narzo9990.workers.dev';
const store={get(k){try{return JSON.parse(localStorage.getItem('wick.'+k))}catch{return null}},set(k,v){try{v===null?localStorage.removeItem('wick.'+k):localStorage.setItem('wick.'+k,JSON.stringify(v))}catch{}}};

/* ---------------------------------------------------------------- screens */
const SCREENS=[
  {id:'home',pal:'',shape:0,art:'collector'},
  {id:'apply-1',pal:'clay',shape:1,art:'weaver',next:'Next',flow:1},
  {id:'apply-2',pal:'blue',shape:2,art:'flock',next:'Next',flow:2},
  {id:'apply-3',pal:'green',shape:3,art:'heron',next:'Next',flow:3},
  {id:'apply-4',pal:'violet',shape:4,art:'balance',next:'Send application',flow:4},
  {id:'sent',pal:'',shape:5,art:'mask'},
  {id:'feedback',pal:'violet',shape:2,art:'mask',back:'home'},
  {id:'review',pal:'',shape:0,art:'collector',next:'Send review',back:'feedback'},
  {id:'bug',pal:'rose',shape:4,art:'keeper',next:'Send report',back:'feedback'},
  {id:'idea',pal:'green',shape:1,art:'serpent',next:'Send idea',back:'feedback'},
  {id:'thanks',pal:'blue',shape:5,art:'weaver'},
];
const STEPS=4,ACCENT={'':'#623f00',clay:'#7c2d0e',blue:'#234876',green:'#28521c',violet:'#563d75',rose:'#7a2946'};
const steps=SCREENS.map(s=>$('#s-'+s.id)),index=id=>SCREENS.findIndex(s=>s.id===id);

/* Every outline has the same number of points, so one morphs into the next. */
const wavy=(n,a)=>t=>.5*(1-a+a*Math.cos(n*t));
const square=t=>.44/Math.pow(Math.abs(Math.cos(t))**4+Math.abs(Math.sin(t))**4,.25);
const outline=f=>{const p=[];for(let i=0;i<168;i++){const t=i/168*2*Math.PI,r=f(t);p.push(`${(50+r*100*Math.cos(t)).toFixed(2)}% ${(50+r*100*Math.sin(t)).toFixed(2)}%`)}return`polygon(${p.join()})`};
const CLIPS=[wavy(9,.055),wavy(4,.12),wavy(8,.085),square,wavy(14,.05),wavy(6,.08)].map(outline);
$('.load').style.clipPath=CLIPS[2];

const wave=$('.wave');
function drawWave(step){
  const w=wave.clientWidth;if(!w)return;
  const cut=Math.max(8,w*step/STEPS),y=10,L=26,A=4;
  let d=`M3 ${y}`;for(let x=3;x<=cut-3;x+=2)d+=`L${x} ${(y+A*Math.sin((x-3)/L*2*Math.PI)).toFixed(2)}`;
  $('.done',wave).setAttribute('d',d);
  $('.rest',wave).setAttribute('d',cut+9<w-3?`M${cut+9} ${y}L${w-3} ${y}`:'');
}
let shown=0,waveRun=0;
function runWave(to){
  const from=shown,t0=performance.now(),id=++waveRun;
  if(calm()){shown=to;return drawWave(to)}
  (function f(t){if(id!==waveRun)return;const k=Math.min(1,Math.max(0,(t-t0)/600)),e=1-(1-k)**3;shown=from+(to-from)*e;drawWave(shown);if(k<1)requestAnimationFrame(f)})(t0);
}

/* Less motion for people who asked for it; ?motion=full plays everything anyway. */
if(new URLSearchParams(location.search).get('motion')==='full')root.classList.add('motion');
const calm=()=>!root.classList.contains('motion')&&matchMedia('(prefers-reduced-motion:reduce)').matches,art=$('.art');
const SPRING=getComputedStyle(root).getPropertyValue('--spring').trim()||'ease-out',AWAY='cubic-bezier(.3,0,.8,.15)',WASH='cubic-bezier(.3,0,.1,1)';
let at=-1,tap=null,tidy=()=>{};
/* The spot the next screen's colour grows from: the button that was pressed. */
addEventListener('click',e=>{const b=e.target.closest('button');if(b&&e.clientX+e.clientY)tap=[e.clientX,e.clientY]},true);

function paint(n){
  const s=SCREENS[n];
  root.dataset.screen=s.id;root.dataset.pal=s.pal;
  s.flow?root.dataset.flow='apply':delete root.dataset.flow;
  const bar=s.next?'both':s.back?'back':'';
  bar?root.dataset.bar=bar:delete root.dataset.bar;
  const [on,off]=$('.photo.a').classList.contains('on')?[$('.photo.b'),$('.photo.a')]:[$('.photo.a'),$('.photo.b')];
  if(root.dataset.art!==s.art){on.style.backgroundImage=`url(${s.art}.webp)`;on.classList.add('on');off.classList.remove('on');root.dataset.art=s.art}
  for(const el of [$('.blob'),on,off])el.style.clipPath=CLIPS[s.shape];
  $('#count').textContent=s.flow?`${s.flow} of ${STEPS}`:'';
  $('#next span').textContent=s.next||'';
  $('#next use').setAttribute('href',s.next&&s.next.startsWith('Send')?'#i-send':'#i-next');
  $('#status').textContent='';
  if(s.id==='home')$('#apply span').textContent=store.get('sent')?'You applied':'Apply to test';
  if(s.id==='sent')paintSent();
}

function travel(from,n){
  tidy();
  const dir=n>from?1:-1,old=steps[from],now=steps[n],made=[],runs=[];
  const run=(el,frames,o)=>{const a=el.animate(frames,{fill:'both',...o});runs.push(a);return a};
  const [x,y]=tap||[dir>0?innerWidth*.62:innerWidth*.3,innerHeight-60];tap=null;
  const layer=(cls,color)=>{const d=document.createElement('div');d.className=cls;d.style.background=color;document.body.append(d);made.push(d);return d};
  const before=art.getBoundingClientRect(),oldTop=old.getBoundingClientRect().top,oldH=old.offsetHeight,wasBg=getComputedStyle(root).backgroundColor;
  const under=layer('under',wasBg);
  paint(n);scrollTo(0,0);
  now.hidden=false;old.classList.add('leaving');old.inert=true;
  const wide=now.parentNode.getBoundingClientRect();
  old.style.top=oldTop-wide.top+'px';old.style.height=oldH+'px';
  if(calm()){
    run(under,[{opacity:1},{opacity:0}],{duration:420,easing:'ease'});
    run(old,[{opacity:1},{opacity:0}],{duration:160,easing:'ease-in'});
    run(now,[{opacity:0},{opacity:1}],{duration:320,delay:130,easing:'ease-out'});
    run(art,[{opacity:0},{opacity:1}],{duration:320,delay:130,easing:'ease-out'});
  }else{
    /* Colour: two scalloped waves, the accent first and the new background close behind. */
    const reach=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))/40;
    [[ACCENT[SCREENS[n].pal],0],[getComputedStyle(root).backgroundColor,110]].forEach(([c,delay])=>{
      const w=layer('ripple',c);w.style.left=x+'px';w.style.top=y+'px';w.style.clipPath=CLIPS[4];
      run(w,[{transform:'scale(0) rotate(0)'},{transform:`scale(${reach}) rotate(${dir*50}deg)`}],{duration:760,delay,easing:WASH});
    });
    /* Words: the old screen leaves in one direction, the new one springs in after it. */
    const parts=el=>[...el.children].flatMap(c=>c.matches('.fields,.cards,.row')?[...c.children]:[c]).filter(c=>!c.hidden);
    parts(old).forEach((c,i)=>run(c,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-dir*90}px) scale(.94)`}],{duration:230,delay:Math.min(i,6)*18,easing:AWAY}));
    parts(now).forEach((c,i)=>{
      run(c,[{opacity:0},{opacity:1}],{duration:260,delay:150+i*50,easing:'linear'});
      run(c,[{transform:`translateX(${dir*150}px) scale(.9)`},{transform:'none'}],{duration:820,delay:150+i*50,easing:SPRING});
    });
    /* Shape: glides from its old place, spins the way you're going and morphs. */
    const after=art.getBoundingClientRect(),k=before.width/after.width;
    run(art,[{transformOrigin:'0 0',transform:`translate(${before.left-after.left}px,${before.top-after.top}px) scale(${k})`},{transformOrigin:'0 0',transform:'none'}],{duration:850,easing:SPRING});
    run($('.spin'),[{transform:`rotate(${-dir*150}deg) scale(.82)`},{transform:'none'}],{duration:950,easing:SPRING});
  }
  const clean=()=>{runs.forEach(a=>a.cancel());made.forEach(d=>d.remove());old.classList.remove('leaving');old.inert=false;old.style.top=old.style.height='';if(steps[at]!==old)old.hidden=true;tidy=()=>{}};
  tidy=clean;
  Promise.all(runs.map(a=>a.finished)).then(()=>{if(tidy===clean)clean()},()=>{});
}

function go(n,focus=true){
  if(n===at)return;
  const from=at;at=n;
  if(SCREENS[n].id==='bug'&&!$('#bugdevice').value)prefillDevice();
  $$('.from',steps[n]).forEach(paintFrom);
  if(from<0||document.hidden){tidy();steps.forEach((s,i)=>s.hidden=i!==n);paint(n);scrollTo(0,0);tap=null}
  else travel(from,n);
  if(SCREENS[n].flow)runWave(SCREENS[n].flow);else shown=0;
  if(focus)$('h1,h2',steps[n]).focus({preventScroll:true});
}
/* Later steps need the earlier ones; the sent screen needs a sent application. */
function read(){
  const n=index(location.hash.slice(1));if(n<0)return 0;
  const s=SCREENS[n];
  if(s.id==='sent'&&!store.get('sent'))return 0;
  if(s.id==='thanks'&&!thanked)return index('feedback');
  if(s.flow)for(let i=1;i<s.flow;i++)if(check(steps[index('apply-'+i)],false))return index('apply-'+i);
  return n;
}
let thanked=false;
const open=id=>{if(location.hash.slice(1)===id)go(read());else location.hash=id};
addEventListener('hashchange',()=>{const n=read();if(SCREENS[n].id!==location.hash.slice(1))history.replaceState(null,'','#'+SCREENS[n].id);go(n)});
addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)open(b.dataset.open)});
$('#apply').onclick=()=>open(store.get('sent')?'sent':'apply-1');
$('#again').onclick=()=>open('apply-1');
const back=()=>{const s=SCREENS[at];open(s.flow>1?'apply-'+(s.flow-1):s.back||'home')};
$('#back').onclick=back;
$('#next').onclick=forward;
$$('form.step').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();forward()}));
addEventListener('resize',()=>drawWave(shown));

let sx=null,sy=0;
$('.stage').addEventListener('touchstart',e=>{sx=e.touches.length===1&&!e.target.closest('input,textarea')?e.touches[0].clientX:null;sy=e.touches[0].clientY},{passive:true});
$('.stage').addEventListener('touchend',e=>{
  if(sx===null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
  if(!SCREENS[at].flow||Math.abs(dx)<70||Math.abs(dy)>Math.abs(dx)*.6)return;
  if(dx<0&&SCREENS[at].flow===STEPS)return;   /* sending takes a real tap */
  tap=[t.clientX,t.clientY];dx<0?forward():back();
},{passive:true});

/* ---------------------------------------------------------------- choices */
function chips(id,list,type='radio'){
  const box=document.createElement('div');box.className='opts';
  list.forEach(v=>{const [value,html]=Array.isArray(v)?v:[v,null],l=document.createElement('label'),i=document.createElement('input'),s=document.createElement('span');
    i.type=type;i.name=id;i.value=value;if(html){s.innerHTML=html;i.setAttribute('aria-label',value)}else s.textContent=value;l.append(i,s);box.append(l)});
  $('#'+id).append(box);
}
const CH=['I','II','III','IV','V','VI','VII'];
chips('android',['17','16','15','14','13','12','11 or older']);
chips('likes',['Puzzles','Platformers','Horror','Story games','Something else'],'checkbox');
chips('time',['Under 1 hour','1 to 3 hours','More than 3 hours']);
chips('stars',[1,2,3,4,5].map(n=>[`${n} star${n>1?'s':''}`,'<svg><use href="#i-star"/></svg>']));
const chapters=CH.map(c=>['Chapter '+c,c]);
chips('reached',[...chapters,['Finished all seven','Finished']]);
chips('where',[...chapters,'Menus','Everywhere']);
const picked=id=>$$(`#${id} input:checked`).map(i=>i.value);
$('#stars').addEventListener('change',()=>{const n=parseInt(picked('stars')[0])||0;$$('#stars label').forEach((l,i)=>l.classList.toggle('lit',i<n))});

$('#reel').innerHTML=[['The Drowned Quarter','A girl steps out over a flooded ruin while a giant with one white eye reaches for her'],['The Bellworks','A huge spider waits past a rope trap under a bronze bell'],['The Hanging Market','The spider follows her along a hanging street of tents'],['The Lamplighters’ Hall','A masked machine made of organ pipes lowers its hands over her'],['The Cistern Below','A long serpent swims through the air above her'],['The Archive of Shadows','A flock of dark herons pours down behind her'],['The Ascension Road','An antlered beast leans over the shelter she hides in']]
  .map(([n,alt],i)=>`<li><img src="chapter${i+1}.webp" alt="${alt}" loading="${i<2?'eager':'lazy'}" width="1120" height="630"><div><span>Chapter ${CH[i]}</span><b>${n}</b></div></li>`).join('');

/* ---------------------------------------------------------------- checks */
const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const handle=v=>v.trim().replace(/^(https?:\/\/)?(www\.)?(t\.me|telegram\.me)\//i,'').replace(/^@+/,'').replace(/[/?].*$/,'');
const RULES={
  name:v=>v?'':'Enter your name.',
  email:v=>EMAIL.test(v)?'':v?'That email looks incomplete.':'Enter your email.',
  telegram:v=>!v||/^[A-Za-z]\w{3,31}$/.test(handle(v))?'':'Usernames have at least 5 letters, numbers or underscores. Leave it empty if you don\'t have one.',
  place:v=>v.length>1?'':'Enter your city and country.',
  device:v=>v.length>1?'':'Enter your phone or tablet model.',
  review:v=>v.length>9?'':'Write a sentence or two.',
  bug:v=>v.length>9?'':'Describe what happened.',
  bugdevice:v=>v.length>1?'':'Enter your phone and Android version.',
  ideatitle:v=>v.length>2?'':'Give your idea a short name.',
  idea:v=>v.length>9?'':'Tell us a little more.',
};
function mark(box,input,text){
  let e=$('.err',box);
  if(!e){e=document.createElement('p');e.className='err';e.id='e-'+(input.id||box.id);box.append(e)}
  e.textContent=text;e.hidden=!text;box.classList.toggle('bad',!!text);
  input.setAttribute('aria-invalid',!!text);
  const ids=(input.dataset.help??=input.getAttribute('aria-describedby')||'');
  const all=[ids,text&&e.id].filter(Boolean).join(' ');all?input.setAttribute('aria-describedby',all):input.removeAttribute('aria-describedby');
}
/* Returns the first control that still needs an answer. */
function check(form,show=true){
  let first=null;
  $$('.field',form).forEach(f=>{const i=$('input,textarea',f),rule=RULES[i.dataset.rule||i.id];if(!rule)return;const t=rule(i.value.trim());if(show)mark(f,i,t);if(t&&!first)first=i});
  $$('fieldset[data-need]',form).forEach(f=>{const i=$('input',f),t=$('input:checked',f)?'':f.dataset.need;if(show)mark(f,i,t);if(t&&(!first||f.compareDocumentPosition(first)&4))first=i});
  const agree=$('#agree',form);
  if(agree&&!agree.checked){if(show){$('#agree-err').textContent='Tick this to send your application.';$('#agree-err').hidden=false}first||=agree}
  return first;
}
document.addEventListener('input',e=>{
  const f=e.target.closest('.field,fieldset');if(f&&f.classList.contains('bad')){const i=e.target,r=RULES[i.dataset.rule||i.id];mark(f,f.matches('fieldset')?$('input',f):i,f.matches('fieldset')?'':r(i.value.trim()))}
  if(e.target.id==='agree')$('#agree-err').hidden=true;
  if(e.target.closest('[id^="s-apply"]'))keep();
});

/* ---------------------------------------------------------------- what this browser remembers */
const DRAFT=['name','email','telegram','place','device','why'];
function keep(){const d={};DRAFT.forEach(k=>d[k]=$('#'+k).value);for(const k of ['android','likes','time'])d[k]=picked(k);store.set('draft',d)}
function restore(){
  const d=store.get('draft');if(!d)return;
  DRAFT.forEach(k=>{if(typeof d[k]==='string')$('#'+k).value=d[k]});
  for(const k of ['android','likes','time'])if(Array.isArray(d[k]))$$(`#${k} input`).forEach(i=>i.checked=d[k].includes(i.value));
}
async function detect(){
  try{
    const u=navigator.userAgentData;if(!u||u.platform!=='Android')return;
    const v=await u.getHighEntropyValues(['model','platformVersion']);
    if(v.model&&!$('#device').value){$('#device').value=v.model;$('#device-help').hidden=false}
    const major=parseInt(v.platformVersion);
    if(major&&!picked('android').length){const want=major<=11?'11 or older':String(major);$$('#android input').forEach(i=>i.checked=i.value===want)}
  }catch{}
}
function prefillDevice(){const d=$('#device').value.trim(),a=picked('android')[0];if(d)$('#bugdevice').value=d+(a?', Android '+a:'')}
function paintFrom(box){
  const me=store.get('me'),key=box.closest('form').id;
  if(me&&!box.dataset.edit){
    box.innerHTML='<div class="who"><span></span><button type="button" class="link">Change</button></div>';
    $('span',box).textContent=`Sending as ${me.name} (${me.email})`;
    $('button',box).onclick=()=>{box.dataset.edit=1;paintFrom(box);$('input',box).focus()};
  }else{
    box.innerHTML=`<div class="fields"><div class="field"><label for="${key}-n">Your name</label><input id="${key}-n" data-rule="name" autocomplete="name" maxlength="60"></div><div class="field"><label for="${key}-e">Your email</label><input id="${key}-e" data-rule="email" type="email" inputmode="email" autocomplete="email" maxlength="200"></div></div>`;
    if(me){$(`#${key}-n`).value=me.name;$(`#${key}-e`).value=me.email}
  }
}
function sender(form){
  const n=$('[data-rule=name]',form);
  if(!n)return store.get('me');
  const me={name:n.value.trim(),email:$('[data-rule=email]',form).value.trim()};
  store.set('me',me);delete $('.from',form).dataset.edit;return me;
}

/* ---------------------------------------------------------------- files */
const MAX=50*1048576;let files=[];
$('#files').onchange=e=>{
  const big=[...e.target.files].filter(f=>f.size>MAX);
  files=[...files,...[...e.target.files].filter(f=>f.size&&f.size<=MAX)];
  $('#status').textContent=big.length?`${big[0].name} is over 50 MB. Try a shorter clip.`:files.length>5?'You can add up to 5 files.':'';
  files=files.slice(0,5);e.target.value='';paintFiles();
};
function paintFiles(){
  $('#filelist').replaceChildren(...files.map((f,i)=>{const li=document.createElement('li'),s=document.createElement('span'),b=document.createElement('button');
    s.textContent=f.name;b.type='button';b.className='btn';b.setAttribute('aria-label','Remove '+f.name);b.innerHTML='<svg class="i"><use href="#i-close"/></svg>';
    b.onclick=()=>{files.splice(i,1);paintFiles()};li.append(s,b);return li}));
}

/* ---------------------------------------------------------------- sending */
class Refused extends Error{}
async function call(path,options,seconds){
  let res;
  try{res=await fetch(API+path,{...options,signal:AbortSignal.timeout(seconds*1000)})}
  catch{throw new Refused('We couldn\'t reach the server. Check your connection and try again. Nothing you typed is lost.')}
  const body=await res.json().catch(()=>({}));
  if(!res.ok)throw new Refused(body.error||'Something went wrong on our side. Please try again.');
  return body;
}
async function send(report,attach=[]){
  const made=await call('/api/feedback',{method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({app:'thelastwick',website:$('#website').value,files:attach.map(f=>({name:f.name,type:f.type,size:f.size})),...report})},25);
  let missed=0;
  for(const [i,f] of attach.entries()){
    const to=made.files&&made.files[i];if(!to)continue;
    try{
      for(let part=0;part*made.partBytes<f.size;part++){
        $('#next span').textContent=`Uploading ${i+1} of ${attach.length}`;
        const blob=f.slice(part*made.partBytes,(part+1)*made.partBytes);
        const put=()=>call(`/api/feedback/${made.id}/files/${to.id}?part=${part}`,{method:'PUT',headers:{'x-upload-token':made.token,'content-type':'application/octet-stream'},body:blob},120);
        await put().catch(put);
      }
    }catch{missed++}
  }
  return{id:made.id,missed};
}
const val=id=>$('#'+id).value.trim();
const REPORTS={
  'apply-4'(){
    const tg=handle(val('telegram')),android=picked('android')[0];
    store.set('me',{name:val('name'),email:val('email')});
    return{kind:'other',title:`Tester application: ${val('name')}`,name:val('name'),email:val('email'),device:val('device'),os:'Android '+android,
      body:[`Telegram: ${tg?`@${tg}  (https://t.me/${tg})`:'none, use email'}`,`Email: ${val('email')}`,`Location: ${val('place')}`,`Device: ${val('device')}, Android ${android}`,
        `Likes: ${picked('likes').join(', ')||'not said'}`,`Time each week: ${picked('time')[0]}`,store.get('sent')?`Replaces application ${store.get('sent').id}`:'',val('why')&&`\n${val('why')}`].filter(Boolean).join('\n')};
  },
  review(){
    const n=parseInt(picked('stars')[0]);
    return{kind:'other',title:`Review ${'★'.repeat(n)}${'☆'.repeat(5-n)}  ${n} / 5`,body:`Got to: ${picked('reached')[0]}\n\n${val('review')}`,device:val('device')};
  },
  bug(){
    const text=val('bug'),first=text.split('\n')[0],where=picked('where')[0];
    return{kind:'bug',title:`${where}: ${first.length>70?first.slice(0,69).trimEnd()+'…':first}`,body:text,device:val('bugdevice')};
  },
  idea(){return{kind:'feature',title:val('ideatitle'),body:val('idea'),device:val('device')}},
};
let busy=false;
async function forward(){
  if(busy)return;
  const s=SCREENS[at],form=steps[at];if(!s.next)return;
  const wrong=check(form);
  if(wrong){wrong.focus({preventScroll:true});wrong.closest('.field,fieldset,.check').scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});return}
  if(s.flow&&s.flow<STEPS)return open('apply-'+(s.flow+1));
  busy=true;const b=$('#next'),label=s.next;b.classList.add('busy');b.setAttribute('aria-busy','true');$('span',b).textContent='Sending';$('#status').textContent='';$('#back').disabled=true;
  try{
    const who=s.flow?{}:sender(form),report={...REPORTS[s.id](),...who};
    const done=await send(report,s.id==='bug'?files:[]);
    if(s.flow){store.set('sent',{id:done.id,at:Date.now(),telegram:!!handle(val('telegram'))});tap=null;leave('sent')}
    else{
      form.reset();if(s.id==='bug'){files=[];paintFiles()}
      $$('#stars label').forEach(l=>l.classList.remove('lit'));
      thanked=true;
      $('#thanks-line').textContent=`Your ${{review:'review',bug:'bug report',idea:'idea'}[s.id]} is in, with reference ${done.id}.`+(done.missed?` ${done.missed===1?'One file':done.missed+' files'} didn't upload, so please send ${done.missed===1?'it':'them'} again with that reference.`:'');
      tap=null;leave('thanks');
    }
  }catch(e){
    if(!(e instanceof Refused))console.error(e);
    $('#status').textContent=e instanceof Refused?e.message:'Something went wrong. Please try again.';$('span',b).textContent=label;
  }finally{busy=false;b.classList.remove('busy');b.removeAttribute('aria-busy');$('#back').disabled=false}
}
/* Moves on without leaving the finished form in the browser's history. */
function leave(id){history.replaceState(null,'','#'+id);go(read())}
function paintSent(){
  const s=store.get('sent');if(!s)return;
  $('#sent-line').textContent=`We read every application and pick a small group. If you're chosen, we'll send you the game ${s.telegram?'on Telegram or by email':'by email'}. This is your reference:`;
  $('#ref span').textContent=s.id;
}
$('#ref').onclick=async()=>{const t=$('#ref span'),id=store.get('sent')?.id;if(!id)return;try{await navigator.clipboard.writeText(id);t.textContent='Copied'}catch{getSelection().selectAllChildren(t);return}setTimeout(()=>t.textContent=id,1400)};

/* ---------------------------------------------------------------- dialogs */
const film=$('#film'),video=$('video',film),privacy=$('#privacy');
$$('[data-film]').forEach(b=>b.onclick=()=>{film.showModal();video.play().catch(()=>{})});
film.addEventListener('close',()=>video.pause());
$$('[data-privacy]').forEach(b=>b.onclick=e=>{e.preventDefault();privacy.showModal()});
for(const d of [film,privacy])d.addEventListener('click',e=>{if(e.target===d)d.close()});
$('#forget').onclick=()=>{['draft','me','sent'].forEach(k=>store.set(k,null));$$('form.step').forEach(f=>f.reset());privacy.close();if(SCREENS[at].id==='home')paint(0);else open('home')};

restore();detect();
{const n=read();if(location.hash&&SCREENS[n].id!==location.hash.slice(1))history.replaceState(null,'','#'+SCREENS[n].id);go(n,false)}
