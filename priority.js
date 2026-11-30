/* Personal priority course. Local-only progress intentionally separate from cloud records. */
(function(){
'use strict';
const H=window.Hanaseru,C=window.HanaseruPriorityCore,items=window.HANASERU_PRIORITY;
const ids=items.map(x=>x.id),key='hanaseru-priority-v1',box=document.getElementById('priority'),body=document.getElementById('p30Body');
const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let storageError=false,raw=null,freeIndex=null,catalogMode=false,repeatTimer=null,repeatRun=0,rate=1,roleMode=false;
function stopPractice(){repeatRun++;clearTimeout(repeatTimer);window.HanaseruAudio.stop('');}
function session(){return freeIndex===null?state.session:{queue:[ids[freeIndex]],index:0,step:1};}
try{raw=JSON.parse(localStorage.getItem(key));}catch(e){storageError=true;}
let state=C.clean(raw,ids);
function save(){try{localStorage.setItem(key,JSON.stringify(state));storageError=false;}catch(e){storageError=true;}notice();home();}
function notice(){document.getElementById('p30Storage').textContent=storageError?'この端末に進捗を保存できません。いまの画面では練習できますが、閉じると続きが失われることがあります。':'進捗はこの端末に保存します。判定は自分で行います。';}
function source(item){const scene=window.HANASERU_SCENES.find(s=>s.id===item.scene);return {scene,turn:scene&&scene.turns[item.turn]};}
function status(id){const r=state.items[id];return !r?'これから':C.stable(r)?'別の日にも返せた':r.outcome==='pass'?'違う質問にも返せた':'手本ともう一度';}
function home(){
 const limit=C.unlock(state,ids),n=ids.slice(0,limit).filter(id=>C.stable(state.items[id])).length;
 const q=state.session,pending=q&&q.index<q.queue.length;
 document.getElementById('p30HomeTitle').textContent='私のトップ'+limit;
 document.getElementById('p30HomeProgress').textContent='まずはトップ'+limit+' · 別の日にも返せた '+n+' / '+limit+'（自己評価）';
 document.getElementById('p30Start').textContent=pending?'今日の練習を続ける':'今日の練習を始める';
 document.getElementById('p30HomeNote').textContent=storageError?'進捗を保存できません。練習画面で確認してください。':'1回3つのやり取り。途中で終えても、続きから。';
 document.getElementById('p30Catalog').innerHTML=[10,20,30].map((end,i)=>'<h3>'+['トップ10：会話の土台','トップ20：診療で使う','トップ30：本・仕事・旅先'][i]+'</h3><ol start="'+(i*10+1)+'">'+items.slice(i*10,end).map((x,j)=>'<li><button type="button" class="p30-progress-pick" data-pr="pick" data-index="'+(i*10+j)+'"><span>'+esc(x.title)+' →</span><small>'+esc(status(x.id))+'</small></button></li>').join('')+'</ol>').join('');
}
function button(action,label,kind='big'){return '<button type="button" class="'+kind+'" data-pr="'+action+'">'+label+'</button>';}
function open(extra){stopPractice();freeIndex=null;catalogMode=false;roleMode=false;H.openSection('priority');C.begin(state,ids,C.today(),extra);save();render();}
function catalog(){
 stopPractice();H.openSection('priority');catalogMode=true;freeIndex=null;roleMode=false;
 document.getElementById('p30Title').textContent='私のトップ'+items.length+'フレーズ';
 document.getElementById('p30Progress').textContent='英文から選ぶ → その場で聞く・反復。シャドーイングとロールプレイもここから。';
 body.innerHTML=button('start','今日の練習の続き','link')+'<label class="p30-search">フレーズを探す<input id="p30Search" type="search" placeholder="英語・日本語で検索"></label><p id="p30Found" role="status">'+items.length+'件</p><div id="p30RepeatStatus" role="status"></div><ol class="p30-list">'+items.map((x,i)=>{
  const t=source(x).turn;
  const control=(a,label)=>'<button data-pr="'+a+'" data-index="'+i+'">'+label+'</button>';
  return '<li data-search="'+esc([x.title,t.en,t.intent,...(window.HANASERU_PRIORITY_WORDS[x.id]||[]).flat()].join(' ').toLowerCase())+'"><article><h3>'+esc(x.title)+'</h3><p lang="en">'+english(t.en,x)+'</p><p class="muted">'+esc(t.intent)+'</p><div class="p30-actions">'+control('list-play','▶ 聞く')+control('pick','シャドーイング')+control('list-role','ロールプレイ')+control('list-repeat','↻ 反復')+button('list-stop','■ 停止','speak')+'</div>'+words(x)+'</article></li>';
 }).join('')+'</ol>';
 window.scrollTo(0,0);notice();
}
function english(text,item){return String(text).split(/([A-Za-z]+(?:[’'][A-Za-z]+)*)/).map((part,i)=>i%2?'<button class="p30-token" data-pr="lookup" data-item="'+item.id+'" data-term="'+esc(part)+'">'+esc(part)+'</button>':esc(part)).join('');}
function tools(target){return '<div class="p30-tools">'+button('repeat-'+target,'↻ 繰り返してまねる','speak')+button('stop','■ 停止','speak')+'</div>';}
function words(item){const entries=window.HANASERU_PRIORITY_WORDS[item.id]||[];return '<details class="p30-gloss" data-item="'+item.id+'"><summary>意味・単語を調べる</summary><p>表現を選ぶか、英文の単語をタップ</p><div class="p30-words">'+entries.map((x,i)=>'<button class="p30-word" data-pr="word" data-item="'+item.id+'" data-word="'+i+'">'+esc(x[0])+'</button>').join('')+'</div><p class="p30-meaning" role="status">単語・表現を選ぶと意味が出ます。</p><label>ほかの単語・熟語<input class="p30-lookup" type="search" placeholder="調べたい英語を入力"></label><a class="p30-dictionary" target="_blank" rel="noopener noreferrer" hidden>英和辞典で調べる（別タブ）</a></details>';}
function lookup(panel,term,meaning){panel.open=true;panel.querySelector('.p30-meaning').textContent=meaning?term+'：'+meaning:term+'：英和辞典で意味を確認できます。';panel.querySelector('.p30-lookup').value=term;const a=panel.querySelector('.p30-dictionary');a.href='https://ejje.weblio.jp/content/'+encodeURIComponent(term);a.hidden=!term.trim();}
function render(){
 const q=session();
 notice();
 if(!q||q.index>=q.queue.length){
  document.getElementById('p30Title').textContent='今日はここまで';
  document.getElementById('p30Progress').textContent='トップ'+C.unlock(state,ids)+' · 少しずつ、口から出る会話へ';
  body.innerHTML='<div class="card"><h3>おつかれさまでした</h3><p>次はまた別の日に、見ずに返せるか確かめましょう。</p>'+(q?'<ul>'+q.queue.map(id=>'<li>'+esc(items.find(x=>x.id===id).title)+'：'+esc(status(id))+'</li>').join('')+'</ul>':'')+'</div>'+button('home','ホームへ')+button('extra','もう3つ練習する','link');
  return;
 }
 const item=items.find(x=>x.id===q.queue[q.index]),{scene,turn:t}=source(item);
 if(!t){body.innerHTML='<p>教材を読み込めませんでした。ホームから最新版を読み込んでください。</p>'+button('home','ホームへ');return;}
 const step=q.step,labels=['相手の言葉を聞く','手本をまねて話す','見ずに返す','聞かれ方が変わっても返す'];
 document.getElementById('p30Title').textContent=(items.indexOf(item)+1)+'. '+item.title;
 document.getElementById('p30Progress').textContent=freeIndex!==null?'自由練習 · '+(freeIndex+1)+' / 30':'今日の '+(q.index+1)+' / '+q.queue.length+' · '+(step+1)+' / 4 '+labels[step];
 let html='<div class="p30-tabs">'+button('catalog','トップ30一覧','link')+(freeIndex!==null?button('prev-card','← 前の会話','link')+button('next-card','次の会話 →','link'):button('shadow','この会話をシャドーイング','link'))+'</div><div class="p30-tools"><label>速さ <select id="p30Rate" aria-label="再生速度">'+[0.7,0.85,1,1.15].map(x=>'<option value="'+x+'"'+(rate===x?' selected':'')+'>'+x+'倍</option>').join('')+'</select></label><span id="p30RepeatStatus" role="status"></span></div><p>'+esc(step===0?'まず相手の言葉を聞きましょう。':step===1?'手本を聞いたら、声に出してまねてみましょう。':step===2?'英文を見ずに、相手へ声で返してください。言い換えも大丈夫です。':'同じ意味を、別の聞かれ方でも伝えてみましょう。')+'</p>';
 if(freeIndex!==null&&roleMode){
  document.getElementById('p30Progress').textContent='ロールプレイ · 相手を聞いて、自分の声で返す';
  body.innerHTML='<div class="p30-tabs">'+button('catalog','一覧','link')+button('pick','シャドーイング','link').replace('data-pr="pick"','data-pr="pick" data-index="'+freeIndex+'"')+button('next-role','次のフレーズ →','link')+'</div><div class="card"><p>'+esc(scene.context)+'</p>'+button('heard','▶ 相手のセリフ','speak')+button('alt','▶ 別の聞かれ方','speak')+'<p>聞いたら、声に出して返してみましょう。</p><details><summary>相手の英文・意味</summary><p lang="en">'+esc(t.heard)+'</p><p>'+esc(t.heardJa)+'</p><p lang="en">'+esc(item.alternate.heard)+'</p><p>'+esc(item.alternate.ja)+'</p></details><details><summary>答えの例を確認</summary><p class="en" lang="en">'+english(t.en,item)+'</p>'+button('model','▶ 答えを聞く','speak')+'<p>'+esc(t.intent)+'</p></details></div>'+words(item)+'<p class="muted">収録された相手との1往復練習です。音声の録音・自動採点はしません。</p>';
  window.scrollTo(0,0);return;
 }
 if(freeIndex!==null){
  html='<div class="p30-tabs">'+button('catalog','30一覧','link')+button('prev-card','← 前','link')+button('next-card','次 →','link')+button('start','今日の続き','link')+'</div>'
   +'<div class="p30-tools"><label>速さ <select id="p30Rate" aria-label="再生速度">'+[0.7,0.85,1,1.15].map(x=>'<option value="'+x+'"'+(rate===x?' selected':'')+'>'+x+'倍</option>').join('')+'</select></label><span id="p30RepeatStatus" role="status"></span></div>'
   +'<div class="card p30-shadow"><h3>私が話す英文</h3><p class="en" lang="en">'+english(t.en,item)+'</p>'+button('model','▶ 1回聞く','speak')+tools('model')+'<details><summary>文全体の意味・伝えたいこと</summary><p>'+esc(t.intent)+'</p></details></div>'
   +button('role','ロールプレイで使う','speak')+words(item)+'<details><summary>相手の言葉を聞く・見る</summary><p lang="en">'+esc(t.heard)+'</p><p>'+esc(t.heardJa)+'</p>'+button('heard','▶ 相手を聞く','speak')+tools('heard')+'</details><p class="muted">音声を追いかけて声に出す。2秒の間を置いて繰り返します。</p>';
  body.innerHTML=html;window.scrollTo(0,0);document.getElementById('p30Title').focus({preventScroll:true});return;
 }
 html+='<div class="card">'+button(step===3?'alt':'heard','▶ 相手の言葉を聞く','speak');
 if(step===1)html+='<p lang="en">'+esc(t.heard)+'</p><p>'+esc(t.heardJa)+'</p>'+tools('heard');
 else html+='<details><summary>相手の英文・意味を見る</summary><p lang="en">'+esc(step===3?item.alternate.heard:t.heard)+'</p><p>'+esc(step===3?item.alternate.ja:t.heardJa)+'</p></details>';
 html+='</div>';
 if(step===0)html+=button('next','手本へ');
 if(step===1)html+='<div class="card"><p class="en" lang="en">'+esc(t.en)+'</p>'+button('model','▶ 手本を聞く','speak')+tools('model')+'<p>'+esc(t.intent)+'</p><small>音声を追いかけて声に出す。2秒の間を置いて繰り返します。</small></div>'+(freeIndex===null?button('next','声に出した → 手本を閉じる'):button('next-card','次の会話 →'));
 if(step===2)html+='<details><summary>伝えたいことのヒント</summary><p>'+esc(t.intent)+'</p></details>'+button('next','見ずに返せた → 別の聞かれ方へ')+button('help','まだ難しい → 手本を見直す','link');
 if(step===3)html+=button('pass','自分の言葉で返せた')+button('again','まだ難しい → 次回もう一度','ng')+button('help','手本を見直す','link');
 if(freeIndex===null&&(step===1||step===2))html+=button('again','今日は難しい → 次回もう一度','link');
 html+=words(item);
 html+='<details><summary>この会話の場面</summary><p>'+esc(scene.context)+'</p></details>';
 body.innerHTML=html;window.scrollTo(0,0);document.getElementById('p30Title').focus({preventScroll:true});
}
function play(text,repeat){
 stopPractice();const run=repeatRun;
 function once(){if(run!==repeatRun)return;window.HanaseruAudio.say(text,{rate,ttsRate:0.9*rate,callbacks:{
 start(){const el=document.getElementById('p30RepeatStatus');if(el)el.textContent=repeat?'繰り返し中 · 声で追いかける':'';},
 end(){if(repeat&&run===repeatRun){const el=document.getElementById('p30RepeatStatus');if(el)el.textContent='2秒後にもう一度';repeatTimer=setTimeout(once,2000);}},
 error(){stopPractice();},blocked(){const el=document.getElementById('p30RepeatStatus');if(el)el.textContent='下の ▶ を押して再生';}
 }});}once();
}
document.addEventListener('input',e=>{
 if(e.target.id==='p30Search'){const q=e.target.value.toLowerCase().trim();let n=0;body.querySelectorAll('.p30-list li').forEach(li=>{li.hidden=!li.dataset.search.includes(q);if(!li.hidden)n++;});document.getElementById('p30Found').textContent=n+'件';}
 if(e.target.classList.contains('p30-lookup')){const p=e.target.closest('.p30-gloss'),a=p.querySelector('.p30-dictionary'),term=e.target.value.trim();a.hidden=!term;a.href='https://ejje.weblio.jp/content/'+encodeURIComponent(term);}
});
document.addEventListener('change',e=>{if(e.target.id==='p30Rate'){rate=Number(e.target.value);stopPractice();const el=document.getElementById('p30RepeatStatus');if(el)el.textContent='速さを変更しました。▶ で再開';}});
document.getElementById('hsStop').addEventListener('click',stopPractice);

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-pr]');if(!b)return;
 const a=b.dataset.pr;
 if(a==='catalog')return catalog();
 if(a==='lookup'||a==='word'){
 const it=items.find(x=>x.id===b.dataset.item);if(!it)return;
 const panel=body.querySelector('.p30-gloss[data-item="'+it.id+'"]');
 const entry=a==='word'?window.HANASERU_PRIORITY_WORDS[it.id][Number(b.dataset.word)]:null;
 const term=entry?entry[0]:b.dataset.term;
 const exact=entry||(window.HANASERU_PRIORITY_WORDS[it.id]||[]).find(x=>x[0].toLowerCase()===term.toLowerCase());
 lookup(panel,term,exact&&exact[1]);panel.scrollIntoView({block:'nearest'});return;
 }
 if(a==='list-stop'){stopPractice();return;}
 if(a==='list-play'||a==='list-repeat'){const it=items[Number(b.dataset.index)];play(source(it).turn.en,a==='list-repeat');return;}
 if(a==='pick'||a==='list-role'){stopPractice();H.openSection('priority');catalogMode=false;roleMode=a==='list-role';freeIndex=Number(b.dataset.index);render();if(roleMode)play(source(items[freeIndex]).turn.heard);return;}

 if(a==='start')return open(false);
 if(a==='extra')return open(true);
 if(a==='home')return H.openHome();
 const q=session();if(catalogMode||!q||q.index>=q.queue.length)return;
 const item=items.find(x=>x.id===q.queue[q.index]),t=source(item).turn;if(!t)return;
 if(a==='stop'){stopPractice();document.getElementById('p30RepeatStatus').textContent='停止しました';return;}
 if(a==='repeat-model')return play(t.en,true);
 if(a==='repeat-heard')return play(t.heard,true);
 if(a==='role'||a==='next-role'){stopPractice();roleMode=true;if(a==='next-role')freeIndex=(freeIndex+1)%items.length;render();play(source(items[freeIndex]).turn.heard);return;}
 if(a==='shadow'){stopPractice();roleMode=false;freeIndex=items.indexOf(item);render();return;}
 if(a==='prev-card'||a==='next-card'){stopPractice();freeIndex=(freeIndex+(a==='next-card'?1:items.length-1))%items.length;render();return;}
 if(a==='heard')return play(t.heard);
 if(a==='model')return play(t.en);
 if(a==='alt')return play(item.alternate.heard);
 stopPractice();
 if(a==='next'&&q.step<3){q.step++;}
 else if(a==='help'){q.step=1;}
 else if((a==='pass'&&q.step===3)||(a==='again'&&q.step>=1)){C.grade(state,item.id,a==='pass',C.today());H.recordActivity();q.index++;q.step=0;}
 save();render();
});
document.addEventListener('hanaseru:leave',()=>{stopPractice();home();});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPractice();else home();});
window.addEventListener('pagehide',stopPractice);
home();notice();
}());
