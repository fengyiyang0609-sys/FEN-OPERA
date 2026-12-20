'use strict';
const {essays,tracks,motifs}=window.OPERA_DATA;
const app=document.querySelector('#app'), toast=document.querySelector('#toast');
const KEY='fen-opera-v1';
// Fixed listening shortcuts, above the existing bottom navigation.
const reviewPagerStyle=document.createElement('style');
reviewPagerStyle.textContent=`
.review-pager{position:fixed;z-index:29;bottom:calc(69px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:100%;max-width:960px;background:#fcfdf4f5;backdrop-filter:blur(16px);border-top:1px solid var(--border);display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:10px;padding:9px 16px}
.review-pager button{min-height:44px;padding:8px 10px;font-size:14px}
.review-pager .review-position{color:#886572;font-size:13px;font-variant-numeric:tabular-nums;text-align:center;white-space:nowrap}
#app.review-page{padding-bottom:76px}
body:has(.review-pager) #toast{bottom:calc(152px + env(safe-area-inset-bottom,0px))}
.essay-editor .edit-panel{background:#fffdfb;border:1px solid var(--border);border-radius:15px;margin:10px 0;padding:12px}
.essay-editor summary{cursor:pointer;font-weight:650;line-height:1.45;color:#765263;overflow-wrap:anywhere}
.essay-editor label{display:block;margin:12px 0 5px;font-size:14px;color:#725e67}
.essay-editor textarea{line-height:1.65;font-size:16px;min-height:108px;white-space:pre-wrap}
.essay-editor .bulk-editor textarea{min-height:240px}
.essay-editor .edit-toolbar{position:sticky;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:15;background:#fcfdf4f5;border:1px solid var(--border);border-radius:15px;padding:10px;margin-top:16px;backdrop-filter:blur(12px)}
.essay-editor .edit-status{font-size:13px;color:#886572}
.essay-editor .edit-actions button{min-height:42px;flex:1}
.essay-editor .edit-kind{width:100%;max-width:250px}
.levelbar{grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.levelbar button{font-size:12px;line-height:1.3;padding:9px 2px;min-height:52px}
.essay-card-view{padding-bottom:142px!important}
.card-crumb{font-size:12px;color:#806b77;font-weight:650;line-height:1.6;overflow-wrap:anywhere}
.card-count{font-size:13px;font-variant-numeric:tabular-nums;color:#8b6b7b}
.essay-card-top{display:flex;justify-content:space-between;align-items:start;gap:10px;margin-bottom:12px}
.essay-progress{position:fixed;bottom:calc(69px + env(safe-area-inset-bottom,0px));left:50%;transform:translateX(-50%);width:100%;max-width:960px;z-index:28;padding:10px 16px 9px;background:#fcfdf4f5;backdrop-filter:blur(16px);border-top:1px solid var(--border);box-sizing:border-box}
.essay-progress .progressbar{height:7px;margin:6px 0 8px}
.essay-progress .progress-controls{display:grid;grid-template-columns:0.85fr 1.7fr .85fr;gap:8px}
.essay-progress button{min-height:42px;padding:8px 5px;font-size:13px}
.essay-card-view .essay-head{margin-bottom:8px}
.essay-card-view .essay-question{font-size:15px}
.essay-card-view .essay-cn{font-size:13px}
.essay-card-view .card-question summary{cursor:pointer;color:#806b77;font-size:13px;margin:7px 0}
.skeleton-list{display:grid;gap:9px;margin:8px 0 12px}
.skeleton-line{display:grid;grid-template-columns:11px 1fr;gap:9px;padding:11px 12px;background:#f5edf0;border-radius:11px;color:#624d5b;font-size:17px;line-height:1.65;white-space:normal;overflow-wrap:anywhere}
.skeleton-line:before{content:"";width:7px;height:7px;background:#b692a4;border-radius:99px;margin-top:10px}
.skeleton-list .skeleton-line:nth-child(even){background:#edf1ea;color:#4e6259}
.revealed-original{white-space:pre-wrap;background:#f8f2f4;color:#59464f;line-height:1.8;padding:13px;border-radius:12px;margin-top:10px}
.card-map{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}
.card-map button{min-width:36px;padding:7px 9px;font-size:13px}
.card-map button.active{background:#e5cbd6;border-color:#b48d9e;color:#684657}
.card-map button.done{background:#e5eee2;color:#506649;border-color:#bdcbb7}
.card-map button.active.done{outline:2px solid #b48d9e;outline-offset:1px}
.study-row-caption{font-variant-numeric:tabular-nums;text-align:right;white-space:nowrap}
.essay-card-view .essay-ko,.revealed-original{overflow-wrap:anywhere}
body:has(.essay-progress) #toast{bottom:calc(177px + env(safe-area-inset-bottom,0px))}
@media(max-width:370px){.levelbar button{font-size:11px}.essay-progress{padding-inline:9px}.essay-progress button{font-size:12px}}
`;
document.head.appendChild(reviewPagerStyle);
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch{return {}}};
let db={marks:{},essay:{},wrong:{},overrides:{},localAudio:{},essayOverrides:{},cardProgress:{},...read()};
for(const k of ['marks','essay','wrong','overrides','localAudio','essayOverrides','cardProgress','essayOverrideBackupV12'])if(!db[k]||typeof db[k]!=='object'||Array.isArray(db[k]))db[k]={};
const revision=window.OPERA_DATA.essayRevision||'v13';
if(db.essayRevision!==revision){
  // New confirmed answers must not be hidden by old per-device text overrides.
  // Retain all prior custom answers for optional manual restoration; listening storage is untouched.
  db.essayOverrideBackupV12={...db.essayOverrideBackupV12,...db.essayOverrides};
  db.essayOverrides={};db.essayRevision=revision;
  try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}
}
const defaultEssayParts=Object.fromEntries(essays.map(e=>[e.id,JSON.parse(JSON.stringify(e.parts))]));
const copyParts=p=>p.map(x=>({ko:x.ko,zh:x.zh,heading:!!x.heading,level:x.heading?(x.level===2?2:3):0,...(Array.isArray(x.skeleton)&&x.skeleton.length?{skeleton:[...x.skeleton]}:{})}));
const validParts=p=>Array.isArray(p)&&p.length>0&&p.length<=200&&p.every(x=>x&&typeof x.ko==='string'&&x.ko.trim().length>0&&typeof x.zh==='string');
for(const e of essays){const p=db.essayOverrides[e.id];if(validParts(p))e.parts=copyParts(p);}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch{flash('浏览器存储空间不足，当前进度仅在本次会话保留。')}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const vt=(kind,id)=>kind==='motif'?motifs.find(v=>v.id===+id):tracks.find(v=>v.id===+id);
const key=(kind,id)=>kind+'-'+id;
const timeText=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const playlist='https://www.youtube.com/playlist?list=PL78TsyiiZjhGNl-civwjVsk_7tn6XG3wh';
const date=new Date('2026-12-21T15:00:00+09:00');
let state={view:'home',essayId:1,level:1,cn:true,partCN:{},blanks:[],recalled:{},essayRevealed:{},cardPos:0,skeletonHidden:{},essaySessions:{},timerEnd:null,timerRemain:1200,reviewKind:'track',reviewId:null,quiz:null,quizPos:0};
let activePlayer=null, activeObjectURL=null, timerHandle=null, toastHandle=null;
function flash(t){toast.textContent=t;toast.style.display='block';clearTimeout(toastHandle);toastHandle=setTimeout(()=>toast.style.display='none',2600)}
function destroyPlayer(){try{activePlayer?.destroy?.()}catch{}activePlayer=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null}}
function show(html){destroyPlayer();app.innerHTML=html;app.classList.toggle('review-page',state.view==='review');app.classList.toggle('essay-card-view',state.view==='essay'&&state.level>1);document.querySelectorAll('.bottomnav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===(['essay','essay-edit','study'].includes(state.view)?'study':['motifs','listen','review','quiz'].includes(state.view)?'listen':state.view)));scrollTo({top:0,behavior:'instant'});updateTimer()}
function backBtn(dest,label='返回'){return '<button class="back" data-nav="'+dest+'">‹ '+label+'</button>'}
function go(view){state.view=view;switch(view){case'home':home();break;case'study':study();break;case'listen':listening('track');break;case'motifs':listening('motif');break;case'mock':mock();break;case'wrong':wrong();break;case'backup':backupPage();break;default:home()}}
function home(){const studied=Object.keys(db.marks).filter(k=>db.marks[k]>0).length, completed=essays.filter(e=>cardStats(e,5).percent===100).length,percent=Math.round((studied+completed)/58*100);const days=Math.max(0,Math.ceil((date-Date.now())/864e5));const due=Object.values(db.wrong).filter(x=>x.due<=Date.now()).length;
show('<section class="hero"><div class="copy"><div class="tagline">期末考试 · 12月21日 15:00</div><h1>期末复习</h1><div class="days"><b>'+days+'</b><span>天后考试</span></div><p class="muted">歌剧文献 · 复习室</p></div><img class="illustration" src="illustration.webp" alt=""></section><div class="section-title"><h2>复习</h2></div><div class="grid"><button class="tile pink" data-nav="listen"><span class="symbol">♫</span><strong>歌剧听辨</strong><small>30 首 · A/B 选择</small></button><button class="tile blue" data-nav="study"><span class="symbol">✎</span><strong>论述题背诵</strong><small>6 题 · 五级训练</small></button><button class="tile mint" data-nav="motifs"><span class="symbol">♪</span><strong>主导动机</strong><small>22 个 · 标题默写</small></button><button class="tile yellow" data-nav="mock"><span class="symbol">◷</span><strong>模拟考试</strong><small>30 道听辨 · 限时论述</small></button></div><div class="section-title"><h2>复习进度</h2><small>'+percent+'%</small></div><div class="card"><div class="between"><span>听辨已练 '+studied+'/52</span><span>论述已完成 '+completed+'/6</span></div><div class="progressbar"><span style="width:'+percent+'%"></span></div><div class="between" style="margin-top:12px"><p class="muted">到期错题 '+due+' 项</p><button data-nav="wrong">去复习</button></div></div><div class="card"><div class="between"><div><h2>数据备份与迁移</h2><p class="caption">电脑和手机之间导出、导入</p></div><button data-nav="backup">管理数据 ›</button></div></div>')}
const LEVELS=['原文','关键词骨架','35% 挖空','65% 挖空','独立默写'];
const keywords=/Open|mind|Ricordi|마케팅|홍보|창법|전반|후반|Bel|Canto|Verismo|Opera|Musikdrama|Gesamt|Leitmotiv|Risorgimento|Wagner|Rossini|Verdi|Puccini|Grand|화성|선율|기교|합창|리듬|극적|정치|민족|낭만|관현악|사실주의|현실주의|성악|혁명|서정|카덴|장식|표현|쉼표|오케스트라|음악|드라마|작곡|음계|시간|연극|사회|문화|작품|아리아|독창|주제|동기|음색|음량|조성|무대/;
function tokenize(s){return s.match(/\s+|[^\s]+/g)||[]}
function hashText(s){let h=2166136261;for(const c of s){h=Math.imul(h^c.charCodeAt(0),16777619)}return (h>>>0).toString(36)}
function cardsFor(e){
 let main='',sub='',cards=[],seen={};
 e.parts.forEach((p,i)=>{if(p.heading){if(p.level===2){main=p.ko;sub=''}else sub=p.ko;return}
  const base=hashText(p.ko+'|'+p.zh),occ=seen[base]=(seen[base]||0)+1;
  const act=p.ko.match(/^제[1-4]막:/)?.[0].replace(':','');
  cards.push({i,key:base+'-'+occ,label:[main,sub,act].filter(Boolean).join(' · ')||'작품 개요'});
 });
 return cards;
}
function progressFor(e,l){return db.cardProgress[e.id]?.[l]||{done:[],pos:null}}
function cardStats(e,l){const cards=cardsFor(e),rec=progressFor(e,l),done=Array.isArray(rec.done)?rec.done:[],count=cards.filter(c=>done.includes(c.key)).length;return{cards,done,count,percent:cards.length?Math.round(count/cards.length*100):0}}
function writeProgress(e,l,mark=false){const c=cardsFor(e)[state.cardPos];if(!c)return;const prev=progressFor(e,l),done=[...new Set([...(Array.isArray(prev.done)?prev.done:[]),...(mark?[c.key]:[])])];db.cardProgress[e.id]??={};db.cardProgress[e.id][l]={done,pos:c.key};save()}
function resumePos(e,l){const {cards,done}=cardStats(e,l),stored=progressFor(e,l).pos,at=cards.findIndex(c=>c.key===stored&&!done.includes(c.key));const incomplete=cards.findIndex(c=>!done.includes(c.key));return at>=0?at:incomplete>=0?incomplete:0}
function study(){show('<h1>论述题背诵</h1><p class="subline">一段一段学 · 五级主动回忆</p><div class="card" style="background:#ebf4f3"><div class="flex">'+LEVELS.map((v,i)=>'<span class="pill">L'+(i+1)+' '+v+'</span>').join('')+'</div></div>'+essays.map(e=>{const stats=[2,3,4,5].map(l=>cardStats(e,l));const best=stats.map((x,i)=>[x.percent,i+2]).filter(x=>x[0]>0).pop();return '<button class="listrow" data-action="open-essay" data-id="'+e.id+'"><span class="index">'+String(e.id).padStart(2,'0')+'</span><span class="info"><span class="title">'+esc(e.ko.replace(/^\d+\.\s*/,''))+'</span><span class="subtitle">'+esc(e.zh.replace(/^\d+\.\s*/,''))+'</span><span class="caption">'+cardsFor(e).length+' 张卡片</span></span><span class="caption study-row-caption">'+(best?'L'+best[1]+' · '+best[0]+'%':'未练')+'</span></button>'}).join(''))}
function stashEssaySession(){if(state.view!=='essay')return;persistRecall();state.essaySessions[state.essayId+'-'+state.level]={recalled:state.recalled,blanks:state.blanks,partCN:state.partCN,skeletonHidden:state.skeletonHidden};if(state.level>1)writeProgress(essays[state.essayId-1],state.level)}
function makeBlanks(iOnly=null){
 const e=essays[state.essayId-1];if(iOnly===null)state.blanks=e.parts.map(()=>[]);
 e.parts.forEach((p,i)=>{if(iOnly!==null&&i!==iOnly)return;
 if(p.heading||![3,4].includes(state.level)){state.blanks[i]=[];return}
 const tokens=tokenize(p.ko),eligible=tokens.map((v,j)=>({v,j})).filter(x=>/\p{L}|\p{N}/u.test(x.v)&&x.v.trim().length>0),target=Math.max(1,Math.round(eligible.length*(state.level===3?.35:.65)));
 const old=state.blanks[i]||[],strong=shuffle(eligible.filter(x=>keywords.test(x.v)||/^[A-ZÀ-ÖØ-Þ]/.test(x.v))),rest=shuffle(eligible.filter(x=>!strong.some(y=>y.j===x.j)));
 let next=[...strong,...rest].slice(0,target).map(x=>x.j);
 if(iOnly!==null&&eligible.length>target&&next.every(j=>old.includes(j))){const alt=pick(eligible.filter(x=>!old.includes(x.j)));if(alt)next[next.length-1]=alt.j}
 state.blanks[i]=next;
 });
}
function activateLevel(l,forceStart=false){
 const e=essays[state.essayId-1],session=state.essaySessions[state.essayId+'-'+l];
 state.level=l;state.cn=l===1;state.partCN=session?.partCN||{};state.recalled=session?.recalled||{};state.essayRevealed={};state.skeletonHidden=session?.skeletonHidden||{};
 state.cardPos=forceStart?0:resumePos(e,l);
 if(session?.blanks?.length===e.parts.length)state.blanks=session.blanks;else makeBlanks();
 if(l>1)writeProgress(e,l);essayRender();
}
function essayOpen(id,level=1,forceStart=false){
 if(state.view==='essay')stashEssaySession();
 state.view='essay';state.essayId=+id;state.timerEnd=null;state.timerRemain=1200;activateLevel(+level,forceStart);
}
function skelFor(e,p){const exact=defaultEssayParts[e.id]?.find(x=>!x.heading&&x.ko===p.ko);const sk=p.skeleton?.length?p.skeleton:exact?.skeleton;
 if(sk?.length)return {groups:sk,auto:false};
 // Only edited custom paragraphs lack an authored skeleton.
 const clauses=p.ko.split(/(?<=[。.!?])\s+|[，,]\s*/).filter(x=>x.trim());
 return {groups:clauses.map(c=>{const words=c.split(/\s+/).filter(Boolean);let selected=words.filter(w=>keywords.test(w)||/^[A-ZÀ-ÖØ-Þ0-9]/.test(w));if(!selected.length)selected=words.filter((_,i)=>i%2===0);return [...new Set(selected)].slice(0,8).join(' · ')}).filter(Boolean),auto:true};
}
function skeletonHTML(e,p){const sk=skelFor(e,p);return (sk.auto?'<p class="caption">自定义段落 · 自动关键词建议，可在编辑器里手动修改</p>':'')+'<div class="skeleton-list">'+sk.groups.map(g=>'<div class="skeleton-line">'+esc(g)+'</div>').join('')+'</div>'}
function cardPager(e){const {cards,done,count,percent}=cardStats(e,state.level),pos=state.cardPos,isLast=pos===cards.length-1,complete=done.includes(cards[pos]?.key);return '<nav class="essay-progress" aria-label="本级练习进度"><div class="between"><span class="card-count">本题 L'+state.level+' 已完成 '+count+' / '+cards.length+'</span><strong>'+percent+'%</strong></div><div class="progressbar" role="progressbar" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percent+'%"></span></div><div class="progress-controls"><button data-action="card-step" data-step="-1"'+(!pos?' disabled':'')+'>‹ 上一段</button><button class="primary" data-action="card-done">'+(isLast?'完成本段':complete?'已完成 · 继续 ›':'完成本段 ›')+'</button><button data-action="card-step" data-step="1"'+(isLast?' disabled':'')+'>下一段 ›</button></div></nav>'}
function cardMap(e,pos){const {cards,done}=cardStats(e,state.level);return '<details><summary class="caption">跳转段落 · '+cards.length+' 张</summary><div class="card-map">'+cards.map((c,i)=>'<button data-action="card-jump" data-index="'+i+'" class="'+(i===pos?'active ':'')+(done.includes(c.key)?'done':'')+'" aria-label="第'+(i+1)+'段">'+(i+1)+'</button>').join('')+'</div></details>'}
function essayRender(){
 const e=essays[state.essayId-1],l=state.level,full=l===1;
 const header=backBtn('study','六题目录')+'<div class="essay-head"><div class="between"><span class="pill">第 '+e.id+' 题</span><span id="timer" class="timer">'+timeText(state.timerRemain)+'</span></div>'+(full?'<div class="essay-question">'+esc(e.ko)+'</div><div class="essay-cn">'+esc(e.zh)+'</div>':'<details class="card-question"><summary>查看本题完整题目</summary><div class="essay-question">'+esc(e.ko)+'</div><div class="essay-cn">'+esc(e.zh)+'</div></details>')+'<div class="toolbar"><button data-action="timer">'+(state.timerEnd?'暂停计时':state.timerRemain<1200?'继续计时':'20分钟计时')+'</button><button data-action="timer-reset">重置</button>'+(full?'<button data-action="edit-essay">编辑答案</button>':'')+'</div></div><div class="levelbar">'+LEVELS.map((n,i)=>'<button class="'+(i+1===l?'active':'')+'" data-action="level" data-level="'+(i+1)+'"><strong>L'+(i+1)+'</strong>'+n+'</button>').join('')+'</div>';
 if(full){
 show(header+'<div class="toolbar"><button data-action="toggle-cn">'+(state.cn?'隐藏全部中文':'显示全部中文')+'</button><button class="primary" data-action="level" data-level="2">开始背骨架 ›</button></div><div class="essay-body">'+e.parts.map((p,i)=>{const cn=state.partCN[i]??state.cn;if(p.heading)return '<div class="essay-title">'+esc(p.ko)+(cn?'<div class="caption">'+esc(p.zh)+'</div>':'')+'</div>';return '<article class="essay-part" id="part-'+i+'"><div class="essay-ko">'+esc(p.ko)+'</div><div class="toolbar"><button data-action="part-cn" data-part="'+i+'">'+(cn?'隐藏中文':'中文提示')+'</button><button data-action="edit-essay-part" data-part="'+i+'">编辑本段</button></div><div id="cn-'+i+'" class="essay-translation '+(cn?'':'hidden')+'">'+esc(p.zh)+'</div></article>'}).join('')+'</div><button class="primary" data-action="level" data-level="2">开始背骨架 ›</button>');return;
 }
 const cards=cardsFor(e);state.cardPos=Math.max(0,Math.min(state.cardPos,cards.length-1));const c=cards[state.cardPos];if(!c){show(header+'<p class="empty">本题没有正文段落。</p>');return}
 const i=c.i,p=e.parts[i],cn=state.partCN[i]??state.cn,revealed=!!state.essayRevealed[i],cloze=l===3||l===4;
 let content='';
 if(l===2){content=state.skeletonHidden[i]?'<p class="muted">试着先回忆骨架，再复述完整句子。</p>':skeletonHTML(e,p)}
 else if(cloze){content='<div class="essay-ko">'+tokenize(p.ko).map((v,j)=>(state.blanks[i]||[]).includes(j)?'<input autocomplete="off" spellcheck="false" autocapitalize="off" class="blank" aria-label="本段第'+(j+1)+'个词" data-p="'+i+'" data-t="'+j+'" data-ans="'+esc(v)+'" style="width:'+Math.max(48,Math.min(200,[...v].length*12+14))+'px" value="'+esc(state.recalled[i+'-'+j]||'')+'">':esc(v)).join('')+'</div>'}
 else{content='<textarea data-recall="'+i+'" aria-label="韩语默写" placeholder="默写这一段，也可以直接在纸上写…">'+esc(state.recalled[i]||'')+'</textarea>'}
 show(header+'<div class="essay-card-top"><span class="card-crumb">'+esc(c.label)+'</span><span class="card-count">'+(state.cardPos+1)+' / '+cards.length+'</span></div><article class="essay-part" id="part-'+i+'">'+content+'<div class="toolbar">'+(l===2?'<button data-action="toggle-skeleton" data-part="'+i+'">'+(state.skeletonHidden[i]?'显示骨架':'隐藏骨架')+'</button>':'')+(cloze?'<button data-action="check-part" data-part="'+i+'">检查本段</button>':'')+'<button data-action="reveal-essay" data-part="'+i+'">'+(revealed?'隐藏答案':'显示答案')+'</button><button data-action="part-cn" data-part="'+i+'">'+(cn?'隐藏中文':'中文提示')+'</button></div><div id="fb-'+i+'" class="cloze-feedback"></div>'+(revealed?'<div class="revealed-original">'+esc(p.ko)+'</div>':'')+'<div id="cn-'+i+'" class="essay-translation '+(cn?'':'hidden')+'">'+esc(p.zh)+'</div>'+(cloze||l===5?'<div class="toolbar"><button data-action="card-retry" data-part="'+i+'">清空本段重练</button>'+(cloze?'<button data-action="reroll" data-part="'+i+'">重新随机挖空</button>':'')+'</div>':'')+'</article>'+(l===2?'<p class="caption">按关键词顺序口头复述，或先隐藏骨架试着回忆，再核对原文。</p>':'')+cardMap(e,state.cardPos)+(cardStats(e,l).percent===100?'<div class="card" style="background:#edf1ea"><strong>本级全部完成！</strong>'+(l<5?'<div class="toolbar"><button class="primary" data-action="level" data-level="'+(l+1)+'">进入下一级 ›</button></div>':'<p class="caption">已完成本题全部默写卡片，可以继续复习或返回六题目录。</p>')+'</div>':'')+'<p class="caption">完成本段可累计进度；下一段仅翻页，不会计为已完成。</p>'+cardPager(e));
}
function moveCard(pos,mark=false){
 const e=essays[state.essayId-1],cards=cardsFor(e),l=state.level;if(l<2||!cards.length)return;persistRecall();
 const before=cardStats(e,l).count;
 if(mark)writeProgress(e,l,true);
 const stats=cardStats(e,l);
 if(mark&&before<cards.length&&stats.count===cards.length){state.essayRevealed={};essayRender();flash('本题 L'+l+' 全部 '+cards.length+' 段完成！');return}
 if(mark&&state.cardPos===cards.length-1){const next=cards.findIndex(c=>!stats.done.includes(c.key));if(next>=0)pos=next}
 state.cardPos=Math.max(0,Math.min(cards.length-1,pos));state.essayRevealed={};writeProgress(e,l);essayRender();
}
function clearCard(i,reroll=false){
 persistRecall();for(const k of Object.keys(state.recalled))if(k===String(i)||k.startsWith(i+'-'))delete state.recalled[k];
 delete state.essayRevealed[i];if(reroll)makeBlanks(i);essayRender();flash(reroll?'本段已生成新挖空':'本段已清空，可以再背一遍');
}

let essayEdit=null;
function startEssayEdit(part=-1){
  stashEssaySession();
  updateTimer();state.timerEnd=null;
  const e=essays[state.essayId-1];
  essayEdit={id:e.id,parts:copyParts(e.parts),mode:'parts',open:part};
  state.view='essay-edit';renderEssayEditor();
  if(part>=0)requestAnimationFrame(()=>document.getElementById('edit-part-'+part)?.scrollIntoView({block:'center'}));
}
function readEditorParts(){
  return essayEdit.parts.map((p,i)=>{
    const ko=document.getElementById('edit-ko-'+i)?.value??p.ko;
    const zh=document.getElementById('edit-zh-'+i)?.value??p.zh;
    const kind=document.getElementById('edit-kind-'+i)?.value??String(p.heading?p.level:0);
    const sk=document.getElementById('edit-skeleton-'+i)?.value?.trim()||'',original=(p.skeleton||[]).join('\n');
    const keep=kind==='0'&&sk&&(ko.trim()===p.ko||sk!==original)?sk.split(/\n+/).map(x=>x.trim()).filter(Boolean):null;
    return {ko:ko.trim(),zh:zh.trim(),heading:kind!=='0',level:Number(kind),...(keep?.length?{skeleton:keep}:{})};
  });
}
function splitParagraphs(s){
  const t=s.trim().replace(/\r\n?/g,'\n');
  if(!t)return [];
  return (t.includes('\n\n')||/\n[ \t]+\n/.test(t)?t.split(/\n[ \t]*\n+/):t.split('\n')).map(x=>x.trim()).filter(Boolean);
}
function headingType(ko,original){
  const old=original.find(p=>p.ko===ko);
  if(old)return old.heading?old.level:0;
  if(/^[ⅠⅡⅢⅣⅤⅥ]+[.、]\s*/u.test(ko)||/^(?:I|II|III|IV|V|VI)\.\s/.test(ko))return 2;
  if(/^\d+[.、]\s*/.test(ko)&&ko.length<65&&!/[。.]$/.test(ko))return 3;
  return 0;
}
function readBulkParts(allowBlank=false,quiet=false){
  const ko=splitParagraphs(document.getElementById('bulk-ko').value);
  const zh=splitParagraphs(document.getElementById('bulk-zh').value);
  const err=document.getElementById('edit-error');
  function fail(msg){if(err&&!quiet){err.textContent=msg;err.hidden=false;}return null;}
  if(!ko.length)return fail('韩语答案不能为空。');
  if(ko.length>200)return fail('每题最多200段。');
  if(zh.length!==ko.length&&(zh.length!==0||!allowBlank))return fail('韩中段落数不一致（韩语 '+ko.length+' 段，中文 '+zh.length+' 段）。请按空行分段并保持对应。若不需要中文，请清空中文整栏。');
  return ko.map((k,i)=>{const level=headingType(k,essayEdit.parts);const prior=essayEdit.parts.find(p=>p.ko===k)||defaultEssayParts[essayEdit.id].find(p=>p.ko===k);return {ko:k,zh:zh[i]||'',heading:level!==0,level,...(level===0&&prior?.skeleton?.length?{skeleton:[...prior.skeleton]}:{})}});
}
function currentEditParts(quiet=false){
 return essayEdit.mode==='bulk'?readBulkParts(true,quiet):readEditorParts();
}
function editChanged(){
 if(!essayEdit)return false;
 const p=currentEditParts(true);return !p||JSON.stringify(p)!==JSON.stringify(copyParts(essays[essayEdit.id-1].parts));
}
function renderEssayEditor(){
 const e=essays[essayEdit.id-1],bulk=essayEdit.mode==='bulk';
 const content=bulk?'<div class="bulk-editor"><div class="card"><label for="bulk-ko">韩语全文</label><textarea id="bulk-ko" spellcheck="false" aria-label="韩语全文">'+esc(essayEdit.parts.map(p=>p.ko).join('\n\n'))+'</textarea><label for="bulk-zh">中文全文</label><textarea id="bulk-zh" spellcheck="false" aria-label="中文全文">'+esc(essayEdit.parts.map(p=>p.zh).join('\n\n'))+'</textarea><p class="caption">整题粘贴时，韩中各段之间留一个空行，顺序和数量对应。只需要韩语时可清空中文整栏。</p></div></div>':
 essayEdit.parts.map((p,i)=>'<details class="edit-panel" id="edit-part-'+i+'" '+(essayEdit.open===i?'open':'')+'><summary>'+esc(p.ko.slice(0,65))+(p.ko.length>65?'…':'')+'</summary><label for="edit-kind-'+i+'">段落类型</label><select class="edit-kind" id="edit-kind-'+i+'"><option value="0"'+(!p.heading?' selected':'')+'>正文（参与随机填空）</option><option value="2"'+(p.heading&&p.level===2?' selected':'')+'>一级标题</option><option value="3"'+(p.heading&&p.level!==2?' selected':'')+'>二级标题</option></select><label for="edit-ko-'+i+'">韩语</label><textarea id="edit-ko-'+i+'" spellcheck="false" aria-label="韩语第'+(i+1)+'段">'+esc(p.ko)+'</textarea><label for="edit-zh-'+i+'">中文</label><textarea id="edit-zh-'+i+'" spellcheck="false" aria-label="中文第'+(i+1)+'段">'+esc(p.zh)+'</textarea>'+(!p.heading?'<label>关键词骨架（每行一组，可手动编辑）</label><textarea id="edit-skeleton-'+i+'" spellcheck="false" aria-label="本段骨架">'+esc((p.skeleton||defaultEssayParts[e.id].find(x=>x.ko===p.ko)?.skeleton||[]).join('\n'))+'</textarea>':'')+'<div class="toolbar edit-actions"><button data-action="edit-add" data-part="'+i+'">下方插入</button><button data-action="edit-up" data-part="'+i+'"'+(!i?' disabled':'')+'>上移</button><button data-action="edit-down" data-part="'+i+'"'+(i===essayEdit.parts.length-1?' disabled':'')+'>下移</button><button data-action="edit-remove" data-part="'+i+'">删除</button></div></details>').join('')+'<button data-action="edit-add" data-part="'+(essayEdit.parts.length-1)+'">＋ 添加段落</button>';
 show('<div class="essay-editor"><button class="back" data-action="edit-cancel">‹ 返回答案</button><h1>编辑第 '+e.id+' 题</h1><p class="subline">直接改韩语和中文 · 保存后所有背诵模式同步更新</p><p class="edit-status">仅保存在当前浏览器；不会修改 GitHub 仓库。清除网站数据或换设备可能丢失自定义内容。</p><div class="toolbar"><button class="'+(!bulk?'primary':'')+'" data-action="edit-mode" data-mode="parts">逐段编辑</button><button class="'+(bulk?'primary':'')+'" data-action="edit-mode" data-mode="bulk">整题替换</button><button class="primary" data-action="edit-save">保存答案</button></div><div class="note" id="edit-error" hidden role="alert"></div>'+content+'<div class="edit-toolbar"><div class="toolbar"><button class="primary" data-action="edit-save">保存答案</button><button data-action="edit-cancel">取消</button><button data-action="edit-reset">恢复内置答案</button>'+(validParts(db.essayOverrideBackupV12[e.id])?'<button data-action="edit-restore-old">恢复升级前自定义稿</button>':'')+'</div></div></div>');
}
function switchEditMode(mode){
 if(mode===essayEdit.mode)return;
 const p=currentEditParts();
 if(!p)return;
 essayEdit.parts=p;essayEdit.mode=mode;essayEdit.open=-1;renderEssayEditor();
}
function changeEditParts(action,i){
 essayEdit.parts=readEditorParts();const p=essayEdit.parts;
 if(action==='edit-add'){p.splice(i+1,0,{ko:'',zh:'',heading:false,level:0});essayEdit.open=i+1}
 else if(action==='edit-remove'){if(p.length===1){flash('至少保留一段');return}if(!confirm('删除这一段？保存后生效。'))return;p.splice(i,1);essayEdit.open=Math.min(i,p.length-1)}
 else{const j=i+(action==='edit-up'?-1:1);if(j<0||j>=p.length)return;[p[i],p[j]]=[p[j],p[i]];essayEdit.open=j}
 renderEssayEditor();requestAnimationFrame(()=>document.getElementById('edit-part-'+essayEdit.open)?.scrollIntoView({block:'center'}));
}
function saveEssayEdit(){
 const p=currentEditParts();if(!p)return;
 if(!validParts(p)||!p.some(x=>!x.heading)){const el=document.getElementById('edit-error');el.textContent='请确保每段韩语非空，并至少包含一个正文段落。';el.hidden=false;el.scrollIntoView({block:'center'});return}
 if(p.some(x=>!x.zh.trim())&&!confirm('部分段落没有中文，将按空白保存。确定继续？'))return;
 const id=essayEdit.id;
 const updated={...db,essayOverrides:{...db.essayOverrides,[id]:copyParts(p)}};
 try{localStorage.setItem(KEY,JSON.stringify(updated))}catch{flash('存储失败，当前答案尚未保存。请检查浏览器存储。');return}
 db=updated;essays[id-1].parts=copyParts(p);for(const k of Object.keys(state.essaySessions))if(k.startsWith(id+'-'))delete state.essaySessions[k];essayEdit=null;essayOpen(id,1);flash('答案已保存，填空和模拟考试同步更新');
}
function cancelEssayEdit(){
 if(editChanged()&&!confirm('有未保存的修改，确定放弃？'))return;
 const id=essayEdit.id;essayEdit=null;essayOpen(id,1);
}
function resetEssayEdit(){
 if(!confirm('恢复本题内置答案？此题在网页内的自定义修改将丢失。'))return;
 const id=essayEdit.id,next={...db.essayOverrides};delete next[id];
 const updated={...db,essayOverrides:next};
 try{localStorage.setItem(KEY,JSON.stringify(updated))}catch{flash('存储失败，未恢复默认答案');return}
 db=updated;essays[id-1].parts=copyParts(defaultEssayParts[id]);for(const k of Object.keys(state.essaySessions))if(k.startsWith(id+'-'))delete state.essaySessions[k];essayEdit=null;essayOpen(id,1);flash('已恢复内置答案');
}

function persistRecall(){document.querySelectorAll('.blank').forEach(x=>state.recalled[x.dataset.p+'-'+x.dataset.t]=x.value);document.querySelectorAll('[data-recall]').forEach(x=>state.recalled[x.dataset.recall]=x.value)}
function checkPart(i){const ins=[...document.querySelectorAll('#part-'+i+' .blank')];let count=0;for(const x of ins){const ok=norm(x.value)===norm(x.dataset.ans)&&!!norm(x.value);x.classList.toggle('correct',ok);x.classList.toggle('incorrect',!ok);if(ok)count++}const fb=document.getElementById('fb-'+i);if(fb&&ins.length)fb.textContent=count+'/'+ins.length+' 正确'+(count===ins.length?' · 太棒了！':' · 可以继续填写，或显示答案核对。');return[count,ins.length]}
function updateTimer(){const t=document.getElementById('timer');if(state.timerEnd){state.timerRemain=Math.max(0,Math.ceil((state.timerEnd-Date.now())/1000));if(!state.timerRemain){state.timerEnd=null;flash('20分钟到，开始核对答案。')}}if(t)t.textContent=timeText(state.timerRemain)}
setInterval(updateTimer,500);
function listening(kind){state.view=kind==='motif'?'motifs':'listen';state.reviewKind=kind;const isM=kind==='motif';show('<h1>'+(isM?'主导动机':'歌剧作品听辨')+'</h1><p class="subline">'+(isM?'22 个指定 Leitmotiv · 英文标题默写':'30 首作品 · 体裁、流派、作曲家与音乐特点')+'</p><div class="toolbar"><button class="primary" data-action="quiz-start" data-kind="'+kind+'" data-count="10">随机 10 题</button><button data-action="quiz-start" data-kind="'+kind+'" data-count="'+(isM?22:30)+'">全部练习</button><button data-nav="'+(isM?'listen':'motifs')+'">'+(isM?'歌剧听辨':'主导动机')+'</button></div><input class="input search" id="filter" placeholder="'+(isM?'搜索编号或标题':'搜索作品或作曲家')+'" aria-label="查找曲目"><div id="tracklist">'+renderList(kind,'')+'</div>'+(isM?'<a href="'+playlist+'" target="_blank" rel="noopener">教授提供的原始播放列表</a>':''))}
function renderList(kind,q){let isM=kind==='motif';const arr=isM?motifs:tracks;return arr.filter(t=>norm([t.id,t.title,t.work,t.composer,t.style].join(' ')).includes(norm(q))).map(t=>'<button class="listrow" data-action="review" data-kind="'+kind+'" data-id="'+t.id+'"><span class="index">'+t.id+'</span><span class="info"><span class="title">'+esc(t.title)+'</span><span class="subtitle">'+(isM?'Leitmotiv · '+t.duration+' 秒':esc(t.composer+' · '+t.work))+'</span></span><span class="caption">'+(db.marks[key(kind,t.id)]?'✓':'▶')+'</span></button>').join('')||'<p class="empty">未找到对应项目</p>'}
function override(kind,t){return db.overrides[key(kind,t.id)]||{}}
function nodesFor(kind,t){return kind==='motif'?[0]:(override(kind,t).nodes||t.nodes)}
function videoFor(kind,t){return override(kind,t).video||t.video}
function sourceURL(kind,t){return 'https://www.youtube.com/watch?v='+encodeURIComponent(videoFor(kind,t))}
function placeholder(){return '<div class="player-placeholder"><span class="play">♫</span><button class="primary" data-action="play">播放片段</button><p class="caption">音源由 YouTube 播放</p></div>'}
function reviewPager(kind,t){const arr=kind==='motif'?motifs:tracks;const pos=arr.findIndex(x=>x.id===t.id);return '<nav class="review-pager" aria-label="连续听辨"><button data-action="review-step" data-step="-1"'+(pos<=0?' disabled':'')+'>‹ 上一首</button><span class="review-position">'+(pos+1)+' / '+arr.length+'</span><button class="primary" data-action="review-step" data-step="1"'+(pos>=arr.length-1?' disabled':'')+'>下一首 ›</button></nav>'}
function reviewStep(step){const kind=state.reviewKind,arr=kind==='motif'?motifs:tracks;const pos=arr.findIndex(x=>x.id===state.reviewId);const next=arr[pos+step];if(pos<0||!next)return;renderReview(kind,next.id);play(0,true)}
function renderReview(kind,id){const t=vt(kind,id);state.view='review';state.reviewKind=kind;state.reviewId=t.id;state.playStart=0;const isM=kind==='motif';show(backBtn(isM?'motifs':'listen','返回清单')+'<div class="essay-head"><span class="pill">No. '+id+'</span><h1 style="margin-top:10px">'+esc(t.title)+'</h1><p class="muted">'+(isM?'Der Ring des Nibelungen':esc(t.composer+' · '+t.work))+'</p></div><div class="playerwrap" id="playerwrap">'+placeholder()+'</div><div class="nodes">'+nodesFor(kind,t).map(s=>'<button data-action="play-node" data-start="'+s+'">'+(s===0?'开头':timeText(s))+'</button>').join('')+'<button data-action="random-node">随机片段</button></div><div class="card"><dl class="facts">'+(isM?'<dt>标准标题</dt><dd>'+esc(t.title)+'</dd><dt>编号</dt><dd>No. '+id+'</dd>':'<dt>작곡가</dt><dd>'+esc(t.composer)+'</dd><dt>작품</dt><dd>'+esc(t.work)+' ('+t.year+')</dd><dt>양식</dt><dd>'+esc(t.style)+'</dd><dt>장르</dt><dd>'+esc(t.genre)+'</dd><dt>편성·형식</dt><dd>'+esc(t.form)+'</dd><dt>음악적 특징</dt><dd>'+esc(t.feature[0])+'</dd>')+'</dl><p class="caption">音源：'+esc(isM?'Wagner Leitmotifs · 教授指定播放列表':t.source)+'</p><a href="'+sourceURL(kind,t)+'" target="_blank" rel="noopener">在 YouTube 打开原视频</a><details class="source-edit"><summary>管理音源与播放节点</summary><label>YouTube 视频地址或 ID</label><input class="input" id="source-edit" value="'+esc(videoFor(kind,t))+'">'+(!isM?'<label>播放节点（秒，逗号分隔）</label><input class="input" id="nodes-edit" value="'+esc(nodesFor(kind,t).join(', '))+'"><p class="caption">预设节点为初始建议，可在试听时调整为最能代表风格的位置。</p>':'')+'<div class="toolbar"><button data-action="source-save">保存</button><button data-action="source-reset">恢复默认</button></div><label>可选：导入自己合法持有的本地音频（保留在本浏览器，考试时不显示标题）</label><input type="file" accept="audio/*" id="local-audio"><button data-action="audio-delete">删除本地音频</button></details></div><div class="toolbar"><button class="primary" data-action="mark-listen">记为已复习</button><button data-action="drill-one">练习本曲</button></div>'+reviewPager(kind,t))}
let idbPromise;function openDB(){if(!idbPromise)idbPromise=new Promise((resolve,reject)=>{let r=indexedDB.open('fen-opera-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return idbPromise}
async function audioIO(action,k,file){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction('files',action==='get'?'readonly':'readwrite'),s=tx.objectStore('files'),r=action==='get'?s.get(k):action==='put'?s.put(file,k):s.delete(k);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function nowItem(){if(state.view==='quiz'){const q=state.quiz.items[state.quizPos];return [q.kind,vt(q.kind,q.id),q.start]}return [state.reviewKind,vt(state.reviewKind,state.reviewId),state.playStart]}
async function play(start,full=false){const [kind,t,s]=nowItem();if(!t)return;start=Number.isFinite(start)?start:s;const box=document.getElementById('playerwrap');if(!box)return;destroyPlayer();const expected=box;box.innerHTML='<div class="player-placeholder">正在载入音源…</div>';
let local;if(db.localAudio[key(kind,t.id)]){try{local=await audioIO('get',key(kind,t.id))}catch{}}if(expected!==document.getElementById('playerwrap'))return;
if(local){activeObjectURL=URL.createObjectURL(local);box.innerHTML='<audio id="nativeAudio" controls autoplay preload="metadata" src="'+activeObjectURL+'"></audio>';const aud=box.querySelector('audio');aud.addEventListener('loadedmetadata',()=>{aud.currentTime=kind==='motif'?0:Math.min(start,Math.max(0,aud.duration-20));aud.play().catch(()=>{})});if(!full&&state.view==='quiz'&&kind==='track'){let stopAt=null;aud.addEventListener('loadedmetadata',()=>{stopAt=Math.min(aud.duration,Math.min(start,Math.max(0,aud.duration-20))+35)});aud.addEventListener('timeupdate',()=>{if(stopAt!==null&&aud.currentTime>=stopAt)aud.pause()})}return}
const id=videoFor(kind,t),params=new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0',start:String(Math.max(0,start)),enablejsapi:'1',origin:location.origin});if(state.view==='quiz'&&kind==='track'&&!full)params.set('end',String(Math.max(0,start)+35));box.innerHTML='<iframe id="ytframe" title="YouTube 音乐播放器" src="https://www.youtube.com/embed/'+encodeURIComponent(id)+'?'+params+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';attachYT(box,start,kind,full)}
function attachYT(box,start,kind,full){if(!window.YT?.Player){if(!document.getElementById('yt-api')){const s=document.createElement('script');s.id='yt-api';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}window.onYouTubeIframeAPIReady=()=>{if(box===document.getElementById('playerwrap'))attachYT(box,start,kind,full)};return}
try{activePlayer=new YT.Player('ytframe',{events:{onReady:ev=>{if(box!==document.getElementById('playerwrap'))return;const dur=ev.target.getDuration?.();if(kind==='track'&&dur&&start>dur-20){ev.target.seekTo(Math.max(0,dur-35),true)}},onError:()=>{if(box!==document.getElementById('playerwrap'))return;flash('该录音可能禁止嵌入，尝试外部打开或在曲目详情换源。')},onStateChange:ev=>{if(ev.data===1&&kind==='track'){let duration=ev.target.getDuration?.();if(duration&&start>duration-20&&ev.target.getCurrentTime()>duration-15)ev.target.seekTo(Math.max(0,duration-35),true)}}}})}catch{}}
// The professor's lecture vocabulary and passage-specific distinctions.
// [prompt, correct option, contrasting option, short rationale, lecture slide]
const QSTYLE='이 곡이 속한 오페라의 양식은 무엇인가?';
const QGENRE='이 곡이 속한 오페라의 장르로 알맞은 것은?';
const QTERM='이 곡과 가장 직접적으로 관련된 음악사적 용어는?';
const QFEAT='이 곡 또는 작품의 음악적 특징으로 더 알맞은 것은?';
const QCONTEXT='이 곡이 속한 작품의 역사적·문화적 배경으로 알맞은 것은?';
const QPERIOD='이 작품은 작곡가의 창작 시기 중 어느 시기에 해당하는가?';
const QLECTURE='강의에서 이 청취곡을 어떤 특징의 예로 제시했는가?';
const academicBank={
1:[
[QLECTURE,'operatic madness','Amor violento','Lucia의 Mad scene은 여주인공의 광기와 기교적 표현의 예이다.','8강 14쪽'],
[QSTYLE,'Bel Canto','Verismo','19세기 전반 이탈리아의 Bel Canto 오페라이다.','7강 12–13쪽'],
[QFEAT,'화려한 기교적 장식음과 인물의 심리 묘사','무한선율과 관현악 중심의 극적 구조','Bel Canto 후기의 광기 장면은 성악 기교로 인물의 심리를 표현한다.','8강 3·14쪽'],
['이 장면을 포함한 작품의 극적 성격은?','비극적·낭만적 드라마','희극적 상황과 행복한 결말','Lucia di Lammermoor는 비극적 사랑을 다룬다.','8강 14–16쪽'],
[QFEAT,'이탈리아적 서정성을 바탕으로 한 극적 전개','프랑스 Grand Opéra의 볼거리 중심 구성','Donizetti는 풍부한 선율과 극적 전개를 중시하였다.','8강 15–16쪽']],
2:[
[QLECTURE,'Amor violento','operatic madness','Edgardo의 마지막 아리아는 죽음(파국)으로 향하는 사랑의 예이다.','8강 14쪽'],
[QSTYLE,'Bel Canto 후기(1830년대 이후)','19세기 말 Verismo','Lucia di Lammermoor는 1835년 작품이다.','8강 13–16쪽'],
['이 곡에서 드러나는 Donizetti 오페라의 특징은?','극단적이고 폭력적인 성격의 사랑','흥겨움(Delight)을 기본 목표로 한 희극적 음악','Donizetti는 비극적 사랑을 서정적인 성악 선율로 표현하였다.','8강 15쪽'],
[QCONTEXT,'19세기 전반 이탈리아 작곡가들의 파리 오페라 진출','19세기 말 사실주의와 과학주의의 확산','1830년대 이후 Bel Canto는 극적 성악 표현을 강화하였다.','8강 13쪽']],
3:[
[QLECTURE,'Buffa와 Seria의 요소를 결합한 Semiseria적 경향','현실을 미화하지 않는 Verismo','강의는 이 아리아를 코믹함과 감성의 결합 사례로 제시한다. 작품 자체는 Opera Buffa이다.','8강 14쪽'],
[QGENRE,'Opera Buffa','Opera Seria','Don Pasquale는 희극 오페라이며 이 아리아는 서정적인 순간이다.','8강 14–15쪽'],
[QSTYLE,'Bel Canto','Verismo','1843년 Donizetti의 Bel Canto 작품이다.','8강 13–15쪽'],
[QFEAT,'희극 속 서정적이고 감성적인 표현','극 전체를 관현악으로 이끄는 무한선율','희극적 작품에서도 인물의 진지한 사랑을 아리아로 표현한다.','8강 14쪽']],
4:[
[QSTYLE,'Romantische Oper','Musikdrama','Weber는 독일 낭만주의 오페라를 확립하였다.','11강 5–6쪽'],
[QCONTEXT,'독일 민족적 정체성과 민족적 정서','Risorgimento(이탈리아 통일운동)','Der Freischütz는 독일 국가주의 오페라의 상징으로 제시되었다.','11강 6쪽'],
[QFEAT,'민요풍 멜로디를 통한 독일 민족적 감정','화려한 Cadenza 중심의 이탈리아 성악기교','사냥꾼 합창은 민요풍과 민족적 정서를 연결해 이해할 수 있다.','11강 5–6쪽'],
['이 작품의 작곡 전통을 계승한 작곡가는?','R. Wagner','G. Verdi','Wagner는 Weber의 독일 낭만주의 전통을 계승하였다.','11강 6·11쪽'],
[QCONTEXT,'독일 전설과 초자연적 소재','19세기 말 서민의 현실적 치정극','Der Freischütz는 전설적·초자연적 소재의 독일 낭만 오페라이다.','11강 6쪽']],
5:[
[QGENRE,'독일 희극 오페라','프랑스 Grand Opéra','Die lustigen Weiber von Windsor는 독일 희극 오페라이다.','11강 10쪽'],
[QSTYLE,'독일 낭만주의 오페라','Wagner 후기 Musikdrama','Nicolai는 강의의 독일 낭만주의 오페라 작곡가이다.','11강 10쪽'],
['이 작품의 성격으로 더 알맞은 것은?','낭만적 사랑과 희극적 상황','신화적 영웅과 신들의 몰락','셰익스피어의 희극을 바탕으로 한 작품이다.','11강 10쪽'],
[QFEAT,'서정적 성악 선율을 지닌 희극적 오페라','반음계적 무한선율 중심의 악극','Nicolai의 작품은 Wagner 후기 악극과 구별된다.','11강 10·17쪽']],
6:[
[QGENRE,'독일 낭만적 희극 오페라','프랑스 Grand Opéra','Martha는 Flotow의 독일 낭만적 희극 오페라이다.','11강 10쪽'],
[QSTYLE,'독일 낭만주의 오페라','Musikdrama','Flotow의 1847년 작품이다.','11강 10쪽'],
[QFEAT,'낭만적이고 서정적인 성악 선율','관현악 주도의 무한선율','이 아리아에서는 사랑에 대한 서정적 선율이 중심이다.','11강 10·17쪽'],
['이 작품과 같은 독일 낭만주의 전통의 희극 오페라 작곡가는?','O. Nicolai','P. Mascagni','Nicolai와 Flotow는 독일 낭만주의 오페라의 예로 함께 소개되었다.','11강 10쪽']],
7:[
[QPERIOD,'Verdi 중기(1849–1859)','Verdi 후기(1860–70년대)','Un ballo in maschera는 1859년 작품이다.','9강 12–15쪽'],
[QLECTURE,'Verdian Baritone','Heldentenor','Eri tu는 강의에서 Verdian Baritone의 예로 제시된다.','9강 9·14쪽'],
[QCONTEXT,'정치적 주제에서 내면적·개인적 주제로의 변화','Risorgimento와 관련된 애국적 합창 중심','Verdi 중기에는 인물의 내면과 개인의 갈등이 중심이 된다.','9강 13쪽'],
['이 인물의 성악적·극적 역할로 더 알맞은 것은?','테너의 대척점에서 갈등을 유발하고 극의 흐름을 주도','Heldentenor로 신화적 영웅을 구현','Renato는 주인공과 대립하는 Verdian Baritone이다.','9강 14쪽'],
['이 작품의 중심적 극적 갈등은?','사랑과 질투·배신 등 개인의 갈등','민족적 단결과 통일을 직접 호소하는 합창','Un ballo in maschera는 개인의 감정과 갈등을 중심으로 전개된다.','9강 13–14쪽']],
8:[
[QPERIOD,'Verdi 초기','Verdi 중기(1849–1859)','Nabucco는 1842년 초기 작품이다.','9강 10–11쪽'],
[QTERM,'Risorgimento','Gesamtkunstwerk','Va, pensiero는 이탈리아 민족적 단결과 애국심의 상징이다.','9강 7·10–11쪽'],
[QFEAT,'합창 자체로 극적 캐릭터 표현','개인의 심리 중심으로 Verdian Baritone 강화','초기 Verdi는 합창을 단순한 Back Chorus 이상으로 활용하였다.','9강 11쪽'],
[QCONTEXT,'정치적 분열 속 이탈리아 통일운동','19세기 말 사실주의·과학주의 운동','이탈리아 통일운동과 Verdi 초기의 애국적 경향을 함께 이해한다.','9강 7·10쪽'],
['이 합창이 상징하는 정서는?','애국심과 민족적 단결','신화적 영웅의 복수와 권력','Va, pensiero는 이탈리아의 민족적 정서와 연결된다.','9강 11쪽']],
9:[
[QPERIOD,'Verdi 중기(1849–1859)','Verdi 초기','La traviata는 1853년 작품이다.','9강 12–13쪽'],
[QLECTURE,'내면적·개인적 주제','Risorgimento의 애국적 주제','Di Provenza는 강의에서 중기 주제 변화의 예이다.','9강 13쪽'],
[QCONTEXT,'1848년 혁명 실패와 극장 검열 재개 이후의 주제 변화','19세기 초 독일 낭만주의의 민족적 정체성 확립','강의는 Verdi 중기의 주제 변화를 정치적 환경과 연결한다.','9강 13쪽'],
['이 작곡가의 이 시기 변화가 후대에 영향을 준 사조는?','Verismo','프랑스 Grand Opéra의 형성','Verdi가 현실적·개인적 주제를 다룬 것은 후대 Verismo 발전에 영향을 주었다.','9강 13쪽']],
10:[
[QPERIOD,'Verdi 말기(1870년 이후)','Verdi 중기(1849–1859)','Otello는 1887년 작품으로 강의의 말기에 속한다.','9강 16쪽'],
[QLECTURE,'Verdian Baritone','Heldentenor','Credo는 Verdian Baritone의 극적 자질을 보여주는 Iago의 아리아이다.','9강 14쪽'],
[QFEAT,'Verismo를 예견하는 극적 표현과 Wagnerian적 취향','Bel Canto 초기 전통에 충실한 애국적 합창','강의는 Otello를 Verdi 말기의 새로운 극적 표현으로 설명한다.','9강 16쪽'],
['이 작품의 음악적 경향과 관련된 작곡가는?','R. Wagner','G. Rossini','Otello는 Wagnerian적 취향을 보이는 Verdi 말기 작품이다.','9강 16쪽'],
['이 인물의 특징으로 적절한 것은?','주인공과 대립하며 작품 전체의 갈등을 주도','신화적 영웅의 용맹을 구현','Iago는 Otello와 대립하며 극적 갈등을 유발한다.','9강 14쪽']],
11:[
[QPERIOD,'Verdi 중기(1849–1859)','Verdi 후기(1860–70년대)','Rigoletto는 1851년 중기 작품이다.','9강 13쪽'],
[QFEAT,'네 인물의 서로 다른 감정을 동시에 표현','합창 자체로 민족적 단결을 표현','이 4중창은 네 인물의 상반된 감정과 극적 상황을 결합한다.','9강 13–14쪽'],
[QCONTEXT,'정치적 주제에서 내면적·개인적 주제로의 변화','Grand Opera의 웅장한 스케일과 발레 중심','Rigoletto는 중기의 개인적·내면적 주제를 대표한다.','9강 13쪽'],
['이 곡의 극적 전개에서 중심이 되는 것은?','사랑·질투·복수 등 개인의 감정','국가의 독립을 위한 집단적 호소','4중창은 각 인물이 서로 다른 감정에 놓인 장면이다.','9강 13쪽']],
12:[
[QPERIOD,'Rossini 말기(프랑스 파리 오페라 시대)','Rossini 중기(1816–1823)','Le Comte Ory는 1828년 파리 시기의 작품이다.','8강 9·12쪽'],
[QSTYLE,'Bel Canto','Verismo','Rossini의 화려한 성악 기교와 희극성이 함께 나타난다.','8강 6–7쪽'],
[QFEAT,'흥겨운 리듬과 화려한 기교적 표현','격양된 감정으로 미화되지 않은 현실 표현','Rossini는 흥겨움(Delight)과 뛰어난 테크닉을 중시하였다.','8강 6–7쪽'],
[QGENRE,'프랑스어 2막 희극 오페라','프랑스 5막 Grand Opéra','Le Comte Ory는 1828년 파리에서 초연된 2막 프랑스어 희극 오페라이다. 강의 표의 세부 장르 칸은 비어 있다.','8강 12쪽 / Opéra-Comique 작품 안내']],
13:[
[QGENRE,'Grand Opéra','Opera Buffa','Guillaume Tell은 Rossini 최후의 오페라이자 Grand Opéra이다.','8강 9·12쪽'],
[QPERIOD,'Rossini 말기(1825–1829)','Rossini 중기(1816–1823)','1829년 파리 시기의 마지막 오페라이다.','8강 9쪽'],
[QLECTURE,'Romantic Overture의 모델','Musikdrama의 무한선율','Guillaume Tell 서곡은 강의에서 Romantic Overture의 모델로 제시된다.','8강 9쪽'],
[QCONTEXT,'프랑스 Grand Opéra의 발전','이탈리아 Verismo의 사실주의 운동','Rossini가 파리에서 Grand Opéra 전통에 기여하였다.','12강 4–6쪽']],
14:[
[QGENRE,'Melodramma giocoso','Melodramma serio','La Cenerentola는 강의 표에서 멜로드라마 조코소로 분류된다.','8강 11쪽'],
[QPERIOD,'Rossini 중기(1816–1823)','Rossini 말기(1825–1829)','La Cenerentola는 1817년 중기 작품이다.','8강 8쪽'],
[QTERM,'Bravura 스타일','무한선율','Cadenza와 빠른 passage 선율의 기교적 표현이 Rossini 성악 양식의 특징이다.','8강 4·6쪽'],
[QFEAT,'명확한 리듬과 빠른 passage 선율','긴 호흡과 깊은 우수 중심의 Bellini적 선율','Rossini의 흥겨움과 기교적 리듬을 구분해 듣는다.','8강 6–7쪽 / 9강 4쪽'],
[QSTYLE,'Bel Canto','Verismo','화려한 장식음과 기교적 가창이 중심이다.','7강 12–13쪽']],
15:[
[QGENRE,'Melodramma serio','Opera Semiseria','I puritani는 강의 표에서 melodramma serio로 분류된다.','9강 5쪽'],
[QSTYLE,'Bel Canto','Verismo','Bellini의 1835년 작품이다.','9강 2–5쪽'],
[QFEAT,'깊은 우수와 우아한 흐름의 선율','명확한 리듬과 흥겨움 중심의 Rossini적 표현','Bellini의 아리아는 깊은 우수와 긴 호흡을 강조한다.','9강 3–4쪽'],
['이 오페라의 초연 환경으로 알맞은 것은?','1830년대 파리 Théâtre-Italien','1820년대 독일 Romantische Oper 극장','I puritani는 1835년 파리 Théâtre-Italien에서 초연되었다.','9강 5쪽']],
16:[
[QGENRE,'Melodramma serio','Melodramma giocoso','I puritani는 3막 melodramma serio이다.','9강 5쪽'],
[QSTYLE,'Bel Canto 후기','Musikdrama','1835년의 이탈리아 성악 전통을 보여준다.','8강 13쪽 / 9강 5쪽'],
[QFEAT,'높은 음역의 성악 표현과 서정적 선율','Arioso와 무한선율로 아리아 경계를 해체','후기 Bel Canto의 성악적 표현 확대와 Bellini의 서정성을 연결할 수 있다.','8강 13쪽 / 9강 4쪽'],
['이 작품의 음악사적 위치로 알맞은 것은?','1830년대 이탈리아 작곡가들의 파리 진출','1870년대 바이로이트 반지 시리즈','I puritani는 파리에서 초연된 Bellini의 마지막 오페라이다.','9강 5쪽']],
17:[
[QGENRE,'Opera Semiseria','Melodramma serio','La sonnambula는 Bellini의 비극적 결말 작품들과 달리 opera semiseria이다.','9강 3·5쪽'],
[QSTYLE,'Bel Canto','Verismo','1831년 Bellini의 Bel Canto 작품이다.','9강 2–5쪽'],
[QFEAT,'깊은 우수와 긴 호흡의 phrasing','격양된 감정을 현실적으로 분출하는 Verismo','Bellini의 아리아는 우아한 선율과 긴 호흡이 특징이다.','9강 4쪽'],
['이 작품이 다른 Bellini 작품과 구별되는 특징은?','Semiseria와 행복한 결말','심각한 비극적 결말','La sonnambula는 Bellini의 비극적 결말의 예외로 제시된다.','9강 3쪽']],
18:[
[QGENRE,'Tragedia lirica','Opera Semiseria','Norma는 강의 작품 표에 tragedia lirica로 분류된다.','9강 5쪽'],
[QSTYLE,'Bel Canto','Musikdrama','Bellini의 대표적인 Bel Canto 오페라이다.','7강 12–13쪽 / 9강 4쪽'],
[QFEAT,'우아한 흐름의 선율과 긴 호흡의 phrasing','명확한 리듬과 빠른 passage 중심','Bellini의 아리아는 긴 호흡과 고고한 기품을 추구한다.','9강 4쪽'],
['이 작곡가의 선율 미학으로 알맞은 것은?','단순한 선율 중심, 힘과 여백의 균형','극단적 반음계 화성에 의한 조성 해체','Bellini는 선율 중심의 음악과 여백의 균형미를 발전시켰다.','9강 3쪽']],
19:[
[QSTYLE,'Verismo','Bel Canto','Cavalleria rusticana는 1890년 대표적인 Verismo Opera이다.','10강 2–3쪽'],
[QCONTEXT,'19세기 말 사실주의·과학주의와 현실적 주제','19세기 전반 성악 기교 중심의 Bel Canto','Verismo는 객관적으로 증명 가능한 현실에 가치를 둔다.','10강 2쪽'],
['이 간주곡이 속한 작품의 주제로 알맞은 것은?','시칠리아 서민의 삼각관계와 질투','북유럽 신화와 신들의 운명','Cavalleria rusticana는 질투에 따른 비극을 사실적으로 다룬다.','10강 3쪽'],
['이 작품과 관련된 역사적 사건은?','Sonzogno 출판사 단막 오페라 공모전 성공','Risorgimento를 위한 정치적 합창의 성공','Mascagni의 작품은 Sonzogno(쏜쪼뇨)의 단막 오페라 공모전에서 1위를 하였다.','10강 3쪽']],
20:[
[QSTYLE,'Verismo','Bel Canto','Pagliacci는 1892년 Leoncavallo의 Verismo 작품이다.','10강 2·4쪽'],
[QFEAT,'현실을 미화하지 않고 격양된 감정으로 분출','가창의 아름다움과 기교 자체를 중심으로 표현','Canio의 아리아는 인간의 절박한 감정을 직접 표현한다.','10강 2·4쪽'],
[QCONTEXT,'사실주의와 과학주의의 영향','신화와 초자연적 힘의 표현','Verismo는 현실에 바탕을 둔 주제를 다룬다.','10강 2쪽'],
['이 작품의 창작에 직접 계기가 된 오페라는?','Cavalleria rusticana','Guillaume Tell','Leoncavallo는 Mascagni의 성공을 목격한 후 Pagliacci를 작곡하였다.','10강 4쪽'],
['이 작품의 극적 주제는?','서민의 처참하고 잔혹한 치정극','기사의 초자연적 모험과 권선징악','Pagliacci의 치정극은 Verismo의 사실적 주제와 관련된다.','10강 4쪽']],
21:[
['강의 청취목록에 기재된 이 작곡가의 이탈리아 시기와 관련된 음악 전통은?','Rossinian Model','Wagner 후기 Musikdrama','Meyerbeer의 이탈리아 시기는 Rossini의 전통을 계승하였다. 청취목록 21번 음원과 작품 표기는 교수 확인이 필요하다.','11강 7–9쪽'],
['강의 청취목록상 이 작곡가가 이후 파리에서 발전시킨 양식은?','Grand Opéra','Verismo','Meyerbeer는 프랑스 Grand Opéra 발전을 주도하였다. 21번 녹음의 동일성은 미확인이다.','12강 6쪽'],
['청취목록상 이 작곡가의 음악에 결합된 전통은?','이탈리아 스타일과 독일식 오케스트라 스타일','독일 Musikdrama와 이탈리아 Verismo','Meyerbeer의 작곡 전통에 대한 강의 내용이다. 21번은 교수 확인 전까지 목록 기준으로 연습한다.','11강 7–8쪽']],
22:[
[QGENRE,'Grand Opéra','Opéra Lyrique','Les Huguenots는 5막 Grand Opéra이다.','11강 9쪽 / 12강 6쪽'],
[QCONTEXT,'정치적·종교적 압제와 역사적 사건','19세기 말 서민의 현실적 치정극','Les Huguenots는 역사적 종교 갈등을 다룬 Grand Opéra이다.','12강 4·6쪽'],
[QFEAT,'이탈리아 스타일과 독일식 오케스트라 스타일','독일 민요풍 선율 중심의 Romantische Oper','Meyerbeer는 이탈리아 성악 전통과 독일식 관현악을 결합하였다.','11강 7쪽'],
['이 작품이 속한 오페라 전통의 주요 특징은?','화려한 스펙터클·대규모 합창과 발레','소규모 편성·대화체 중심의 Opéra Comique','Grand Opéra의 대규모 무대는 강의의 핵심 비교점이다.','12강 4–7쪽'],
['이 작곡가는 어느 나라의 오페라 발전을 주도하였는가?','프랑스 Grand Opéra','이탈리아 Verismo','Meyerbeer는 독일 출신이지만 프랑스 Grand Opéra의 발전을 주도하였다.','12강 6쪽']],
23:[
[QTERM,'Tristan chord','Rossinian crescendo','Tristan und Isolde는 Tristan chord를 통한 조성 해체 시도의 대표 예이다.','11강 17·23쪽'],
[QGENRE,'Musikdrama','Romantische Oper','강의에서 Wagner 후기 악극으로 분류된다.','11강 17·23쪽'],
[QFEAT,'반음계적 화성과 조성 해체 시도','유연한 레가토 선율과 Cadenza 중심','반음계적 화성과 해결 지연이 이 전주곡의 핵심이다.','11강 17쪽'],
[QPERIOD,'Wagner 후기 오페라 작품','Wagner 중기 오페라 작품','강의의 작품 분류에서 Tristan und Isolde는 후기이다.','11강 23쪽'],
['이 작품의 음악적 이념과 연결되는 개념은?','Gesamtkunstwerk','Risorgimento','음악과 극의 통합을 추구하는 Wagner의 후기 작품이다.','11강 16–17·23쪽']],
24:[
[QGENRE,'Romantische Oper','Musikdrama','Tannhäuser는 강의에서 Wagner 중기 독일 낭만 오페라로 분류된다.','11강 21쪽'],
[QPERIOD,'Wagner 중기 오페라 작품','Wagner 초기 오페라 작품','1845년 Tannhäuser는 Wagner 중기 작품이다.','11강 20–21쪽'],
['강의에서 이 오페라의 중요한 음악사적 특징으로 제시한 것은?','Leitmotiv가 본격적으로 사용된 오페라','Tristan chord로 고전주의 조성을 해체한 후기 악극','Tannhäuser는 주도동기의 본격적 사용과 관련된다.','11강 21쪽'],
[QCONTEXT,'종교적 구원과 낭만적·초자연적 소재','현실에 바탕을 둔 서민의 치정극','Tannhäuser는 종교적 구원과 욕망의 대립을 표현한다.','11강 5·21쪽']],
25:[
[QGENRE,'Grand Opéra','Musikdrama','Rienzi는 강의에서 Grand Opera 양식의 초기 Wagner 작품으로 제시된다.','11강 20쪽'],
[QPERIOD,'Wagner 초기 오페라 작품','Wagner 후기 오페라 작품','Rienzi는 Wagner 초기 작품이다.','11강 20쪽'],
['이 작품의 오페라 양식에 영향을 준 작곡가는?','G. Meyerbeer','P. Mascagni','Wagner 초기에는 Meyerbeer의 Grand Opera의 영향이 나타난다.','11강 11·20쪽'],
[QFEAT,'웅장한 Grand Opéra의 행진과 극적 표현','후기 Musikdrama의 신화적 Leitmotiv 중심 구성','Rienzi 서곡의 기도와 행진 주제는 초기 대형 오페라의 극적 성격을 보여준다.','11강 20쪽 / 12강 4–5쪽']],
26:[
[QGENRE,'Musikdrama','Grand Opéra','Die Walküre는 반지 시리즈의 두 번째 악극이다.','11강 17·22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Gesamtkunstwerk를 구체화한 후기 작품이다.','11강 16·22쪽'],
[QFEAT,'Leitmotiv와 관현악에 의한 극적 표현','Bel Canto의 독립적 아리아와 Cadenza 중심','여전사의 주도동기와 관현악이 장면을 이끈다.','11강 18–19·22쪽'],
['이 작품의 신화적 배경과 관련된 작품군은?','Der Ring des Nibelungen','Wagner 초기 Grand Opera','Die Walküre는 신화에 바탕을 둔 4부작 반지 시리즈에 속한다.','11강 22쪽'],
['반지 시리즈에서 이 작품의 순서는?','Das Rheingold 다음(두 번째 악극)','Siegfried 다음(네 번째 악극)','Die Walküre 다음 작품은 Siegfried이다.','11강 22쪽']],
27:[
[QGENRE,'Romantische Oper','Musikdrama','Lohengrin은 강의에서 독일 낭만 오페라의 마지막 작품으로 제시된다.','11강 21쪽'],
[QPERIOD,'Wagner 중기 오페라 작품','Wagner 후기 오페라 작품','Lohengrin은 강의의 중기 작품 분류에 속한다.','11강 21쪽'],
['이 작품에서 이어지는 음악사적 전통은?','Weber의 독일 낭만주의 오페라','Verdi의 이탈리아 통일운동 오페라','Wagner는 Weber의 낭만주의 오페라를 계승하였다.','11강 6·11·21쪽'],
[QFEAT,'명확한 조성과 서정적 선율의 합창','Tristan chord를 통한 극단적 조성 해체','결혼 합창은 후기 Tristan und Isolde와 다른 규칙적·서정적 성격을 가진다.','11강 17·21–23쪽']],
28:[
[QGENRE,'Musikdrama','Grand Opéra','Götterdämmerung은 반지 시리즈의 마지막 악극이다.','11강 22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Gesamtkunstwerk 이념의 구체적 실현이다.','11강 16·22쪽'],
[QFEAT,'Leitmotiv의 회상과 관현악의 극적 역할','독립적인 Cadenza 중심의 Number Opera','장송행진곡은 Siegfried와 관련된 여러 동기를 회상한다.','11강 18–19·22쪽'],
['이 음악이 포함된 반지 시리즈의 위치는?','네 번째 악극(마지막)','두 번째 악극','Götterdämmerung은 전체 반지 시리즈의 마지막 작품이다.','11강 22쪽'],
['이 장면의 극적 대상으로 알맞은 것은?','영웅의 죽음과 비극적 운명','여신들의 기마 행렬과 영웅의 영혼 운반','Siegfried의 죽음 이후 울리는 장송 음악이다.','11강 22쪽']],
29:[
[QGENRE,'Musikdrama','Romantische Oper','Das Rheingold는 Wagner 후기 반지 시리즈의 첫 작품이다.','11강 22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Wagner의 종합예술작품 이념을 구현한다.','11강 16·22쪽'],
[QFEAT,'인물·상황과 연결된 Leitmotiv와 관현악적 색채','독립적 아리아의 장식음 중심','라인강의 소리와 인물·상황을 연결하는 관현악이 중요하다.','11강 18–19쪽'],
['이 작품의 소재와 관련된 전통은?','신화·전설과 초월적인 힘','서민의 현실적 사랑과 치정','반지 시리즈는 신화적 소재와 권력·사랑의 갈등을 다룬다.','11강 5·22쪽'],
['반지 시리즈에서 이 작품의 순서는?','첫 번째 작품(전야에 해당)','마지막 작품','Das Rheingold는 나머지 세 악극에 앞서는 전야이다.','11강 22쪽']],
30:[
[QGENRE,'Opera Buffa','Opera Seria','Il barbiere di Siviglia는 강의 표에서 Buffa로 분류된다.','8강 10쪽'],
[QPERIOD,'Rossini 중기(1816–1823)','Rossini 말기(1825–1829)','Il barbiere di Siviglia는 1816년 작품이다.','8강 8쪽'],
[QTERM,'Bravura 스타일','무한선율','화려한 기교와 성악적 표현은 Bel Canto의 Bravura 스타일과 관련된다.','8강 4·6쪽'],
[QFEAT,'흥겨움(Delight), 명확한 리듬과 빠른 passage','깊은 우수와 긴 호흡의 phrasing 중심','Rossini의 음악 미학은 흥겨움과 명확한 리듬을 강조한다.','8강 6–7쪽 / 9강 4쪽'],
[QSTYLE,'Bel Canto','Verismo','Rossini가 확립한 Bel Canto 오페라 양식의 예이다.','8강 6쪽']]
};
// Avoid repeating an identical question when the same track is encountered twice
// in one browser session. Every academic question carries a source locator.
const lastAcademicQ={};
function genQ(t){
 const pool=academicBank[t.id].map((v,i)=>({v,i,weight:4}));
 // A small minority of realistic identification items; never voice sex, register,
 // obvious instrumental-vocal classification, or the common Romanticism date range.
 if(t.id!==21){
  const candidates=tracks.filter(x=>x.composer!==t.composer && (x.style===t.style || x.genre===t.genre || (x.composer==='G. Verdi'&&t.composer==='G. Verdi')));
  const fallback=tracks.filter(x=>x.composer!==t.composer && ((t.composer==='R. Wagner'||t.composer==='G. Meyerbeer'||t.composer==='C. M. Weber'||t.composer==='O. Nicolai'||t.composer==='F. Flotow') ? ['R. Wagner','G. Meyerbeer','C. M. Weber','O. Nicolai','F. Flotow'].includes(x.composer):['G. Donizetti','G. Rossini','V. Bellini','G. Verdi','P. Mascagni','R. Leoncavallo'].includes(x.composer)));
  const other=pick([...new Set((candidates.length?candidates:fallback).map(x=>x.composer))]);
  if(other)pool.push({v:['이 음악의 작곡가는 누구인가?',t.composer,other,t.work+'의 작곡가는 '+t.composer+'이다.','교수 청취 목록'],i:'composer',weight:1});
  const same=tracks.filter(x=>x.composer===t.composer&&x.work!==t.work);
  const nearby=tracks.filter(x=>x.work!==t.work&&(x.style===t.style||x.genre===t.genre));
  const workOther=pick([...new Set((same.length?same:nearby).map(x=>x.work))]);
  if(workOther)pool.push({v:['이 음악은 어느 오페라에 나오는가?',t.work,workOther,t.title+'는 '+t.work+'의 음악이다.','교수 청취 목록'],i:'work',weight:1});
 }
 const options=pool.filter(x=>norm(x.v[1])!==norm(x.v[2])&&x.i!==lastAcademicQ[t.id]);
 const total=options.reduce((n,x)=>n+x.weight,0);
 let r=Math.random()*total;
 const chosen=options.find(x=>(r-=x.weight)<0)||options[0]||pool[0];
 lastAcademicQ[t.id]=chosen.i;
 const [prompt,correct,wrong,explanation,source]=chosen.v;
 return {kind:'track',id:t.id,start:pick(nodesFor('track',t)),prompt,correct,options:shuffle([correct,wrong]),explanation,source}
}
function makeMotifQ(t){return {kind:'motif',id:t.id,start:0,prompt:'이 유도동기의 제목을 쓰시오.',correct:t.title}}
function beginQuiz(items,mode){if(!items.length){flash('没有可练习的题目');return}state.quiz={items,mode,answers:{},submitted:false,started:Date.now()};state.quizPos=0;state.view='quiz';quizRender()}
function quizStart(kind,n){const arr=kind==='motif'?motifs:tracks;beginQuiz(shuffle(arr).slice(0,n).map(kind==='motif'?makeMotifQ:genQ),'practice')}
function mock(){show('<h1>模拟考试</h1><p class="subline">Listening · 30题</p><div class="card" style="background:#fefde1"><h2>完整听辨模拟</h2><p class="muted">以讲义术语、历史背景、作曲分期、歌剧体裁和音乐技法为主。随机曲目与片段，交卷后核对考点。</p><div class="toolbar"><select id="ratio" aria-label="题量配比"><option value="6">24首歌剧 + 6个动机</option><option value="5">25首歌剧 + 5个动机</option></select><button class="primary" data-action="mock-start">开始 30 题</button></div></div><div class="card"><h2>论述题 · 限时回忆</h2><p class="muted">抽一道题，20分钟内逐段默写或手写。每段都能独立核对。</p><button class="primary" data-action="essay-mock" style="margin-top:12px">随机一道论述题</button></div><p class="note">YouTube 原生播放器有时会显示视频标题，请尽量聆听而不看播放器。若需完全盲听，可在曲目详情导入自己的本地音频。</p>')}
function quizRender(){const session=state.quiz;if(!session||session.submitted){go('mock');return}const q=session.items[state.quizPos],answer=session.answers[state.quizPos],t=vt(q.kind,q.id),completed=Object.values(session.answers).filter(x=>x!==undefined&&String(x).trim()).length;
show('<section class="quiz"><div class="between"><button class="back" data-action="exit-quiz">‹ 退出练习</button><span class="pill">'+(session.mode==='mock'?'模拟考试':'随机自测')+'</span></div><div class="between"><h1>第 '+(state.quizPos+1)+' / '+session.items.length+' 题</h1><span class="caption">已答 '+completed+'</span></div><div class="progressbar"><span style="width:'+Math.round(completed/session.items.length*100)+'%"></span></div><div class="card"><div class="questiontext">'+esc(q.prompt)+'</div><div id="playerwrap" class="playerwrap">'+placeholder()+'</div><div class="toolbar"><button data-action="play">重播片段</button>'+(q.kind==='track'?'<button data-action="another-clip">另一片段</button>':'')+'<button data-action="external-audio">外部打开</button></div>'+(q.kind==='motif'?'<label>输入英文原视频小标题</label><input class="input" id="motif-answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Leitmotiv title" value="'+esc(answer||'')+'">':'<div class="options">'+q.options.map((x,i)=>'<button data-action="answer" data-option="'+i+'" class="'+(answer===x?'selected':'')+'"><span class="option-letter">'+(i===0?'A':'B')+'</span>'+esc(x)+'</button>').join('')+'</div>')+'</div><div class="between"><button data-action="prev-q" '+(state.quizPos===0?'disabled':'')+'>上一题</button>'+(state.quizPos===session.items.length-1?'<button class="primary" data-action="submit-quiz">交卷</button>':'<button class="primary" data-action="next-q">下一题</button>')+'</div><div class="card"><div class="dots">'+session.items.map((_,i)=>'<button class="'+(session.answers[i]?'done ':'')+(i===state.quizPos?'current':'')+'" data-action="jump" data-index="'+i+'">'+(i+1)+'</button>').join('')+'</div></div><button data-action="submit-quiz">提前交卷</button></section>')}
function refreshQuizProgress(){if(state.view!=='quiz')return;const n=Object.values(state.quiz.answers).filter(x=>String(x??'').trim()).length;const el=document.querySelector('.quiz .between:nth-of-type(2) .caption');if(el)el.textContent='已答 '+n;const bar=document.querySelector('.quiz .progressbar span');if(bar)bar.style.width=Math.round(n/state.quiz.items.length*100)+'%';document.querySelectorAll('.dots button').forEach((x,i)=>x.classList.toggle('done',!!String(state.quiz.answers[i]??'').trim()))}
function assess(q,ans){return norm(ans)===norm(q.correct)&&!!norm(ans)}
function record(q,correct){const k=key(q.kind,q.id);db.marks[k]=(db.marks[k]||0)+1;let old=db.wrong[k];if(!correct){db.wrong[k]={kind:q.kind,id:q.id,miss:(old?.miss||0)+1,streak:0,due:Date.now()+10*60000}}else if(old){old.streak=(old.streak||0)+1;old.due=Date.now()+[0,3600000,14400000,86400000][Math.min(3,old.streak)];if(old.streak>=3)delete db.wrong[k]}}
function submitQuiz(){const session=state.quiz;if(!session||session.submitted)return;const unanswered=session.items.filter((_,i)=>!String(session.answers[i]||'').trim()).length;if(unanswered&&!confirm('还有 '+unanswered+' 道未作答，确定交卷？'))return;session.submitted=true;session.items.forEach((q,i)=>record(q,assess(q,session.answers[i])));save();results()}
function results(){const session=state.quiz;let score=session.items.filter((q,i)=>assess(q,session.answers[i])||session.overrides?.[i]).length;show('<h1>考试结果</h1><div class="card"><div class="score">'+score+' / '+session.items.length+'</div><p class="muted">正确率 '+Math.round(100*score/session.items.length)+'% · 用时 '+timeText(Math.round((Date.now()-session.started)/1000))+'</p><div class="toolbar"><button class="primary" data-action="retry-missed">只练错题</button><button data-nav="mock">再来一次</button><button data-nav="wrong">错题本</button></div></div>'+session.items.map((q,i)=>{let t=vt(q.kind,q.id),a=session.answers[i],ok=assess(q,a)||session.overrides?.[i];return '<div class="card"><div class="between"><span class="caption">第 '+(i+1)+' 题</span><span class="'+(ok?'yes':'no')+'">'+(ok?'正确':'错误')+'</span></div><h3>'+esc(t.title)+(q.kind==='track'?' · '+esc(t.work):'')+'</h3><p>'+esc(q.prompt)+'</p><p class="muted">你的答案：'+esc(a||'未答')+'</p><p class="yes">正确答案：'+esc(q.correct)+'</p>'+(q.explanation?'<div class="quiz-explanation"><p>'+esc(q.explanation)+'</p><p class="caption">'+esc(q.source||'')+'</p></div>':'')+'<div class="toolbar"><button data-action="review" data-kind="'+q.kind+'" data-id="'+q.id+'">复习音源</button>'+(q.kind==='motif'&&!ok?'<button data-action="self-correct" data-index="'+i+'">同义答案自评正确</button>':'')+'</div></div>'}).join(''))}
function wrong(){state.view='wrong';const entries=Object.values(db.wrong).sort((a,b)=>a.due-b.due),due=entries.filter(w=>w.due<=Date.now());show('<h1>错题本</h1><p class="subline">按遗忘间隔安排复习：10分钟 → 1小时 → 4小时 → 次日。</p><div class="toolbar"><button class="primary" data-action="wrong-quiz">复习到期 '+due.length+' 项</button><button data-action="wrong-all">练习全部 '+entries.length+' 项</button></div>'+(entries.length?entries.map(w=>{let t=vt(w.kind,w.id);return '<button class="listrow" data-action="review" data-kind="'+w.kind+'" data-id="'+w.id+'"><span class="index">'+w.id+'</span><span class="info"><span class="title">'+esc(t.title)+'</span><span class="subtitle">'+(w.kind==='motif'?'Leitmotiv':esc(t.composer+' · '+t.work))+' · 错 '+w.miss+' 次</span></span><span class="caption">'+(w.due<=Date.now()?'已到期':'待复习')+'</span></button>'}).join(''):'<p class="empty">暂时没有错题。</p>'))}
function saveSource(){const [kind,t]=nowItem(),v=document.querySelector('#source-edit').value.trim();let id=v;if(!/^[\w-]{11}$/.test(v)){try{let u=new URL(v);id=u.hostname.includes('youtu.be')?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.split('/').at(-1)}catch{}}if(!/^[\w-]{11}$/.test(id||'')){flash('请输入有效的 YouTube 视频地址或 ID');return}let n=kind==='motif'?[0]:document.querySelector('#nodes-edit').value.split(/[,，\s]+/).filter(Boolean).map(Number);if(n.some(x=>!Number.isFinite(x)||x<0)||!n.length){flash('节点请输入非负秒数');return}db.overrides[key(kind,t.id)]={video:id,nodes:[...new Set(n.map(Math.floor))]};save();flash('已保存');renderReview(kind,t.id)}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.nav){if(state.view==='essay')stashEssaySession();if(state.view==='essay-edit'&&editChanged()&&!confirm('有未保存的修改，确定离开？'))return;if(state.view==='essay-edit')essayEdit=null;go(b.dataset.nav);return}let a=b.dataset.action, i=Number(b.dataset.part),id=Number(b.dataset.id);switch(a){
case 'backup-export':backupExport(b);break;
case 'backup-import':backupImport(b);break;
case 'open-essay':essayOpen(id);break;
case 'edit-essay':startEssayEdit();break;
case 'edit-essay-part':startEssayEdit(i);break;
case 'edit-mode':switchEditMode(b.dataset.mode);break;
case 'edit-add':case 'edit-up':case 'edit-down':case 'edit-remove':changeEditParts(a,i);break;
case 'edit-save':saveEssayEdit();break;
case 'edit-cancel':cancelEssayEdit();break;
case 'edit-reset':resetEssayEdit();break;
case 'edit-restore-old':if(validParts(db.essayOverrideBackupV12[essayEdit.id])&&confirm('将升级前的自定义稿载入编辑器？保存后才生效。')){essayEdit.parts=copyParts(db.essayOverrideBackupV12[essayEdit.id]);essayEdit.mode='parts';essayEdit.open=-1;renderEssayEditor()}break;
case 'level':if(+b.dataset.level!==state.level){stashEssaySession();activateLevel(+b.dataset.level)}break;
case 'card-step':moveCard(state.cardPos+Number(b.dataset.step));break;
case 'card-jump':moveCard(Number(b.dataset.index));break;
case 'card-done':moveCard(state.cardPos+1,true);break;
case 'card-retry':clearCard(i);break;
case 'reroll':clearCard(i,true);break;
case 'toggle-skeleton':persistRecall();state.skeletonHidden[i]=!state.skeletonHidden[i];essayRender();break;
case 'toggle-cn':persistRecall();state.cn=!state.cn;state.partCN={};essayRender();break;
case 'part-cn':state.partCN[i]=!(state.partCN[i]??state.cn);document.getElementById('cn-'+i).classList.toggle('hidden',!state.partCN[i]);b.textContent=state.partCN[i]?'隐藏中文':'中文提示';break;
case 'check-part':checkPart(i);break;
case 'reveal-essay':{persistRecall();state.essayRevealed[i]=!state.essayRevealed[i];const part=document.getElementById('part-'+i),old=part.querySelector('.revealed-original');if(old)old.remove();if(state.essayRevealed[i]){const div=document.createElement('div');div.className='revealed-original';div.textContent=essays[state.essayId-1].parts[i].ko;part.insertBefore(div,document.getElementById('cn-'+i))}b.textContent=state.essayRevealed[i]?'隐藏答案':'显示答案';break}
case 'timer':if(state.timerEnd){updateTimer();state.timerEnd=null;b.textContent='继续计时'}else{if(!state.timerRemain)state.timerRemain=1200;state.timerEnd=Date.now()+state.timerRemain*1000;b.textContent='暂停计时'}break;
case 'timer-reset':state.timerEnd=null;state.timerRemain=1200;updateTimer();document.querySelector('[data-action="timer"]').textContent='20分钟计时';break;
case 'review':renderReview(b.dataset.kind,id);break;
case 'review-step':reviewStep(Number(b.dataset.step));break;
case 'play':play(undefined,state.view!=='quiz');break;
case 'play-node':state.playStart=+b.dataset.start;play(state.playStart,true);break;
case 'random-node':{const [k,t]=nowItem();state.playStart=pick(nodesFor(k,t));play(state.playStart,true);break}
case 'mark-listen':{const [k,t]=nowItem();db.marks[key(k,t.id)]=(db.marks[key(k,t.id)]||0)+1;save();flash('已记录复习');break}
case 'drill-one':{const [k,t]=nowItem();beginQuiz([k==='motif'?makeMotifQ(t):genQ(t)],'practice');break}
case 'source-save':saveSource();break;
case 'source-reset':{const[k,t]=nowItem();delete db.overrides[key(k,t.id)];save();renderReview(k,t.id);break}
case 'audio-delete':{const[k,t]=nowItem();audioIO('delete',key(k,t.id)).then(()=>{delete db.localAudio[key(k,t.id)];save();flash('本地音频已移除')}).catch(()=>flash('无法访问本地音频'));break}
case 'quiz-start':quizStart(b.dataset.kind,+b.dataset.count);break;
case 'mock-start':{const n=+document.querySelector('#ratio').value;beginQuiz([...shuffle(tracks).slice(0,30-n).map(genQ),...shuffle(motifs).slice(0,n).map(makeMotifQ)],'mock');break}
case 'essay-mock':essayOpen(pick(essays).id,5,true);state.timerEnd=Date.now()+1200e3;document.querySelector('[data-action="timer"]').textContent='暂停计时';updateTimer();break;
case 'answer':{const q=state.quiz.items[state.quizPos];state.quiz.answers[state.quizPos]=q.options[+b.dataset.option];document.querySelectorAll('.options button').forEach(x=>x.classList.toggle('selected',x===b));refreshQuizProgress();break}
case 'prev-q':state.quizPos=Math.max(0,state.quizPos-1);quizRender();break;
case 'next-q':state.quizPos=Math.min(state.quiz.items.length-1,state.quizPos+1);quizRender();break;
case 'jump':state.quizPos=+b.dataset.index;quizRender();break;
case 'another-clip':{const q=state.quiz.items[state.quizPos],t=vt(q.kind,q.id);const ns=nodesFor(q.kind,t).filter(s=>s!==q.start);q.start=ns.length?pick(ns):0;play(q.start);break}
case 'external-audio':{const[k,t]=nowItem();if(confirm('YouTube 页面会显示标题。仍要打开？'))window.open(sourceURL(k,t),'_blank','noopener');break}
case 'exit-quiz':if(confirm('本轮尚未交卷，退出将放弃本次作答。'))go('mock');break;
case 'submit-quiz':submitQuiz();break;
case 'retry-missed':{const arr=state.quiz.items.filter((q,i)=>!assess(q,state.quiz.answers[i])&&!state.quiz.overrides?.[i]);beginQuiz(shuffle(arr).map(q=>q.kind==='track'?genQ(vt(q.kind,q.id)):makeMotifQ(vt(q.kind,q.id))),'practice');break}
case 'self-correct':{const j=+b.dataset.index,q=state.quiz.items[j];state.quiz.overrides??={};state.quiz.overrides[j]=true;delete db.wrong[key(q.kind,q.id)];save();results();break}
case 'wrong-quiz':case 'wrong-all':{const arr=Object.values(db.wrong).filter(x=>a==='wrong-all'||x.due<=Date.now()).map(x=>x.kind==='motif'?makeMotifQ(vt(x.kind,x.id)):genQ(vt(x.kind,x.id)));beginQuiz(shuffle(arr),'practice');break}
}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='filter')document.querySelector('#tracklist').innerHTML=renderList(state.reviewKind,t.value);if(t.id==='motif-answer'&&state.quiz){state.quiz.answers[state.quizPos]=t.value;refreshQuizProgress()}if(t.classList.contains('blank')){state.recalled[t.dataset.p+'-'+t.dataset.t]=t.value;t.classList.remove('correct','incorrect','revealed')}if(t.dataset.recall!==undefined)state.recalled[t.dataset.recall]=t.value});
document.addEventListener('change',e=>{if(e.target.id==='local-audio'&&e.target.files[0]){let f=e.target.files[0];const[k,t]=nowItem();audioIO('put',key(k,t.id),f).then(()=>{db.localAudio[key(k,t.id)]=true;save();flash('本地音频已保存，可盲听')}).catch(()=>flash('保存失败，浏览器可能禁止音频存储'))}});
// Portable backups: no account or network transfer. User selects a file from their own device.
const BACKUP_FORMAT='FEN-OPERA-BACKUP';
const NOTE_PREFIX='fen-opera-listen-note-v1:';
const backupKeys=[...tracks.map(t=>key('track',t.id)),...motifs.map(t=>key('motif',t.id))];
const noteKeys=backupKeys.map(k=>NOTE_PREFIX+k.replace('-',':'));
const isRecord=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const textLimit=200000;
const maxBackupBytes=150*1024*1024;
let backupURL=null;
function backupPage(){
 if(backupURL){URL.revokeObjectURL(backupURL);backupURL=null}
 const notes=noteKeys.filter(k=>{try{return !!localStorage.getItem(k)}catch{return false}}).length;
 const edits=Object.keys(db.essayOverrides).length;
 show(backBtn('home','首页')+'<h1>数据备份与迁移</h1><p class="subline">电脑 ↔ 手机 · 离线文件</p><div class="card"><h2>导出数据包</h2><p class="muted">听辨备注、替换音源与节点、错题、复习进度，以及网页中编辑的韩语答案、中文和骨架，一起保存。</p><p class="caption">当前设备：'+notes+' 条备注 · '+edits+' 道自定义答案</p><label class="backup-audio-label"><input id="backup-audio" type="checkbox" checked> 同时打包已导入的本地音频（如有）</label><div class="toolbar"><button class="primary" data-action="backup-export">生成备份</button></div><div id="backup-download" aria-live="polite"></div></div><div class="card"><h2>导入数据包</h2><p class="muted">选择另一台设备导出的 .json 文件。未冲突的数据会保留；同一曲目的不同备注会合并，冲突的音源与同版自定义答案使用导入版本。</p><input id="backup-file" type="file" accept=".json,application/json"><div class="toolbar"><button class="primary" data-action="backup-import">导入并更新</button></div><p class="caption">旧版答案修改会存入旧稿备份，不覆盖新的内置答案。导入前可以先导出本机数据。</p><p id="backup-status" role="status"></p></div><p class="caption">这是手动备份，不是自动云同步。备份文件请自行保存；更换设备时导入即可。</p>')
}
function deepCopy(x){return JSON.parse(JSON.stringify(x))}
function audioToBase64(blob){return new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=()=>reject(r.error);r.readAsDataURL(blob)})}
async function backupExport(btn){
 btn.disabled=true; const box=document.getElementById('backup-download');box.textContent='正在生成…';
 try{
  // Include current notes from persistent storage, and any still held in page memory.
  const notes={}; for(const k of noteKeys){let v=localStorage.getItem(k);if(v)notes[k]=v}
  const snapshot=window.fenNoteSnapshot?.()||{};for(const k of noteKeys)if(typeof snapshot[k]==='string'){if(snapshot[k])notes[k]=snapshot[k];else delete notes[k]}
  const personal=deepCopy(db),audio={};personal.localAudio={};
  if(document.getElementById('backup-audio').checked){
   let total=0;
   for(const k of backupKeys)if(db.localAudio[k]){
    const f=await audioIO('get',k);if(!(f instanceof Blob))continue;
    total+=f.size;if(total>100*1024*1024)throw new Error('本地音频总大小超过100 MB。可取消勾选音频，仅导出文字和进度。');
    audio[k]={name:typeof f.name==='string'?f.name:k,type:f.type,data:await audioToBase64(f)};personal.localAudio[k]=true;
   }
  }
  const pack={format:BACKUP_FORMAT,version:1,exportedAt:new Date().toISOString(),essayRevision:revision,personal,notes,audio};
  const blob=new Blob([JSON.stringify(pack)],{type:'application/json;charset=utf-8'});
  if(backupURL)URL.revokeObjectURL(backupURL);backupURL=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=backupURL;a.download='FEN-OPERA-备份-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';a.textContent='下载备份文件 (.json)';a.className='backup-download';
  box.replaceChildren(a);const details=document.createElement('p');details.className='caption';details.textContent=Object.keys(notes).length+' 条备注 · '+Object.keys(personal.essayOverrides).length+' 道自定义答案 · '+Object.keys(audio).length+' 个本地音频 · '+Math.max(1,Math.round(blob.size/1024))+' KB';box.append(details);
 }catch(err){box.textContent='生成失败：'+(err?.message||'请检查浏览器权限');}
 finally{btn.disabled=false}
}
function sanitizePack(pack){
 if(!isRecord(pack)||pack.format!==BACKUP_FORMAT||pack.version!==1||!isRecord(pack.personal)||!isRecord(pack.notes)||!isRecord(pack.audio))throw new Error('不是有效的 FEN:OPERA 数据包。');
 const p=pack.personal, clean={marks:{},wrong:{},overrides:{},essayOverrides:{},essayOverrideBackupV12:{},cardProgress:{},notes:{},audio:{}};
 for(const k of backupKeys){
  if(Number.isSafeInteger(p.marks?.[k])&&p.marks[k]>=0)clean.marks[k]=p.marks[k];
  const w=p.wrong?.[k], [kind,id]=k.split('-');
  if(isRecord(w)&&w.kind===kind&&+w.id===+id&&Number.isFinite(w.due)&&Number.isSafeInteger(w.miss)&&w.miss>=0&&Number.isSafeInteger(w.streak)&&w.streak>=0)clean.wrong[k]={kind,id:+id,due:w.due,miss:w.miss,streak:w.streak};
  const o=p.overrides?.[k];if(isRecord(o)&&typeof o.video==='string'&&/^[\w-]{11}$/.test(o.video)&&Array.isArray(o.nodes)&&o.nodes.length&&o.nodes.length<=500&&o.nodes.every(n=>Number.isFinite(n)&&n>=0))clean.overrides[k]={video:o.video,nodes:o.nodes};
  const n=NOTE_PREFIX+k.replace('-',':');if(typeof pack.notes[n]==='string'&&pack.notes[n].length<=textLimit)clean.notes[n]=pack.notes[n];
  const a=pack.audio[k];if(a!==undefined){
   if(!isRecord(a)||typeof a.data!=='string'||a.data.length>maxBackupBytes||typeof a.type!=='string'||a.type.length>100||typeof a.name!=='string'||a.name.length>500)throw new Error('音频数据不完整。');
   let raw;try{raw=atob(a.data)}catch{throw new Error('音频编码无效。')}
   const bytes=new Uint8Array(raw.length);for(let j=0;j<raw.length;j++)bytes[j]=raw.charCodeAt(j);clean.audio[k]=new File([bytes],a.name,{type:a.type});
  }
 }
 for(const e of essays){
  for(const f of ['essayOverrides','essayOverrideBackupV12']){
   const pp=p[f]?.[e.id];
   if(validParts(pp)&&pp.some(x=>!x.heading)&&pp.every(x=>x.ko.length<=textLimit&&x.zh.length<=textLimit&&(!x.skeleton||Array.isArray(x.skeleton)&&x.skeleton.length<=200&&x.skeleton.every(s=>typeof s==='string'&&s.length<=textLimit))))clean[f][e.id]=copyParts(pp)
  }
  const progress=p.cardProgress?.[e.id];if(!isRecord(progress))continue;
  clean.cardProgress[e.id]={};
  for(const l of [2,3,4,5]){
   const v=progress[l];if(isRecord(v)&&Array.isArray(v.done))clean.cardProgress[e.id][l]={done:v.done.filter(s=>typeof s==='string'&&/^[a-z0-9]+-\d+$/.test(s)).slice(0,5000),pos:typeof v.pos==='string'?v.pos:null}
  }
 }
 return clean;
}
function mergeNote(a,b){if(!a)return b;if(!b||a.includes(b))return a;if(b.includes(a))return b;return a+'\n\n──── 导入备注 ────\n'+b}
async function backupImport(btn){
 const file=document.getElementById('backup-file').files[0],status=document.getElementById('backup-status');
 if(!file){status.textContent='请先选择 .json 数据包。';return}
 if(file.size>maxBackupBytes){status.textContent='文件过大，建议重新导出时取消勾选本地音频。';return}
 btn.disabled=true;status.textContent='正在读取…';
 try{
  const pack=JSON.parse(await file.text()),data=sanitizePack(pack),same=pack.essayRevision===revision;
  if(!confirm('导入 '+Object.keys(data.notes).length+' 条备注、'+Object.keys(data.overrides).length+' 个自选音源、'+Object.keys(data.essayOverrides).length+' 道自定义答案、'+Object.keys(data.audio).length+' 个本地音频？'+(same?'':'\n答案版本不同：自定义答案将保存为旧稿备份，不覆盖最新答案。')+'\n现有不同备注会合并；同版自定义答案与自选音源以导入版本为准。')){status.textContent='已取消导入。';return}
  const updated=deepCopy(db);
  for(const [k,v] of Object.entries(data.marks))updated.marks[k]=Math.max(updated.marks[k]||0,v);
  Object.assign(updated.wrong,data.wrong);Object.assign(updated.overrides,data.overrides);
  updated.essayOverrideBackupV12={...data.essayOverrideBackupV12,...updated.essayOverrideBackupV12};
  for(const [id,pp] of Object.entries(data.essayOverrides)){
   if(same){
    if(validParts(updated.essayOverrides[id])&&JSON.stringify(updated.essayOverrides[id])!==JSON.stringify(pp))updated.essayOverrideBackupV12[id]=updated.essayOverrides[id];
    updated.essayOverrides[id]=pp;
   }else if(!updated.essayOverrideBackupV12[id])updated.essayOverrideBackupV12[id]=pp;
  }
  for(const [id,levels] of Object.entries(data.cardProgress)){
   updated.cardProgress[id]??={};
   for(const [level,v] of Object.entries(levels)){
    const prior=updated.cardProgress[id][level]||{done:[],pos:null};
    updated.cardProgress[id][level]={done:[...new Set([...(Array.isArray(prior.done)?prior.done:[]),...v.done])],pos:v.pos||prior.pos};
   }
  }
  const originals={},newNotes={};for(const [k,v] of Object.entries(data.notes)){originals[k]=localStorage.getItem(k);newNotes[k]=mergeNote(window.fenNoteSnapshot?.()[k]??originals[k],v)}
  for(const k of Object.keys(data.audio))updated.localAudio[k]=true;
  const oldMain=localStorage.getItem(KEY);
  try{
   localStorage.setItem(KEY,JSON.stringify(updated));for(const [k,v] of Object.entries(newNotes))localStorage.setItem(k,v);
   if(Object.keys(data.audio).length){
    const d=await openDB();
    await new Promise((resolve,reject)=>{const tx=d.transaction('files','readwrite');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('音频保存中断'));const store=tx.objectStore('files');for(const [k,f] of Object.entries(data.audio))store.put(f,k)})
   }
  }catch(error){
   try{if(oldMain===null)localStorage.removeItem(KEY);else localStorage.setItem(KEY,oldMain);for(const [k,v] of Object.entries(originals)){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}}catch{}
   throw error;
  }
  status.textContent='导入成功！正在刷新…';
  alert('导入成功。备注、音源与复习数据已更新。');location.reload();
 }catch(err){status.textContent='导入失败：'+(err?.message||'请检查文件或存储空间');}
 finally{btn.disabled=false}
}

go('home');
