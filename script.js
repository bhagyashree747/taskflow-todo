const $=id=>document.getElementById(id),mem={};
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??mem[k]??d}catch(e){return mem[k]??d}};
const store=(k,v)=>{mem[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let me=null,tasks=[],editing=null;
const say=t=>$('msg').textContent=t;
function auth(mode){
 const u=$('user').value.trim(),p=$('pass').value,all=load('tf-users',{});
 if(!u||!p)return say('Enter both username and password.');
 const has=Object.hasOwn(all,u);
 if(mode=='reg'){if(has)return say('That username exists. Log in instead.');all[u]=p;store('tf-users',all)}
 else if(mode=='reset'){if(!has)return say('No account with that username.');all[u]=p;store('tf-users',all);return say('Password updated. Now log in.')}
 else if(!has||all[u]!==p)return say('Wrong username or password.');
 me=u;tasks=load('tf-tasks-'+u,[]);$('pass').value='';say('');$('auth').hidden=true;$('app').hidden=false;$('hello').textContent='Hi, '+u;draw()}
$('login').onclick=()=>auth('login');$('reg').onclick=()=>auth('reg');$('reset').onclick=()=>auth('reset');
$('out').onclick=()=>{me=null;editing=null;$('form').reset();$('save').textContent='Add task';$('app').hidden=true;$('auth').hidden=false};
function el(tag,text){const e=document.createElement(tag);if(text)e.textContent=text;return e}
function draw(){
 store('tf-tasks-'+me,tasks);
 const today=new Date().toLocaleDateString('en-CA'),done=tasks.filter(t=>t.done).length;
 $('bar').value=tasks.length?done/tasks.length:0;$('count').textContent=`${done} of ${tasks.length} tasks completed`;
 const n=tasks.filter(t=>!t.done&&t.due&&t.due<=today).length;
 $('remind').textContent=n?`Reminder: ${n} task(s) due today or overdue.`:'';
 const list=tasks.filter(t=>t.title.toLowerCase().includes($('q').value.toLowerCase())&&($('show').value=='All'||($('show').value=='Completed')==t.done));
 $('list').replaceChildren(...list.map(t=>{
  const li=el('li'),c=el('input'),d=el('div'),e=el('button','Edit'),x=el('button','Delete');
  li.className=t.pri+(t.done?' done':'');c.type='checkbox';c.checked=t.done;c.setAttribute('aria-label','Complete '+t.title);
  c.onchange=()=>{t.done=c.checked;draw()};
  const s=el('small',`${t.pri} priority${t.due?', due '+t.due:''}`);if(!t.done&&t.due&&t.due<today)s.className='late';
  d.append(el('b',t.title),s);
  e.onclick=()=>{editing=t;$('title').value=t.title;$('pri').value=t.pri;$('due').value=t.due;$('save').textContent='Save changes';$('title').focus()};
  x.onclick=()=>{if(x.textContent=='Delete'){x.textContent='Confirm';return}tasks=tasks.filter(y=>y!==t);if(editing===t){editing=null;$('form').reset();$('save').textContent='Add task'}draw()};
  li.append(c,d,e,x);return li}));
 if(!list.length)$('list').append(el('li',tasks.length?'No tasks match.':'No tasks yet. Add your first one.'))}
$('form').onsubmit=ev=>{ev.preventDefault();const title=$('title').value.trim();if(!title)return;
 const data={title,pri:$('pri').value,due:$('due').value};
 if(editing)Object.assign(editing,data);else tasks.push({...data,done:false});
 editing=null;$('form').reset();$('save').textContent='Add task';draw()};
$('q').oninput=draw;$('show').onchange=draw;