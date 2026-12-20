'use strict';
const {essays,tracks,motifs}=window.OPERA_DATA;
const app=document.querySelector('#app'), toast=document.querySelector('#toast');
const KEY='fen-opera-v1';
// Fixed listening shortcuts, above the existing bottom navigation.
// Match listening details to the course's genre labels without altering user data.
const reviewGenres={5:'독일 희극 오페라',6:'독일 낭만적 희극 오페라',14:'Melodramma giocoso',15:'Melodramma serio',16:'Melodramma serio',17:'Opera Semiseria',18:'Tragedia lirica',19:'Verismo Opera',20:'Verismo Opera',21:'청취 제외(교수 확인)',22:'Grand Opéra',25:'Grand Opéra'};
for(const t of tracks)if(reviewGenres[t.id])t.genre=reviewGenres[t.id];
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
let db={marks:{},essay:{},wrong:{},overrides:{},localAudio:{},essayOverrides:{},cardProgress:{},quizPapers:[],...read()};
for(const k of ['marks','essay','wrong','overrides','localAudio','essayOverrides','cardProgress','essayOverrideBackupV12'])if(!db[k]||typeof db[k]!=='object'||Array.isArray(db[k]))db[k]={};
if(!Array.isArray(db.quizPapers))db.quizPapers=[];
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
let state={view:'home',essayId:1,level:1,cn:true,partCN:{},blanks:[],recalled:{},essayRevealed:{},cardPos:0,skeletonHidden:{},essaySessions:{},timerEnd:null,timerRemain:1200,reviewKind:'track',reviewId:null,reviewReturn:null,quiz:null,quizPos:0};
let activePlayer=null, activeObjectURL=null, timerHandle=null, toastHandle=null;
function flash(t){toast.textContent=t;toast.style.display='block';clearTimeout(toastHandle);toastHandle=setTimeout(()=>toast.style.display='none',2600)}
function destroyPlayer(){try{activePlayer?.destroy?.()}catch{}activePlayer=null;if(activeObjectURL){URL.revokeObjectURL(activeObjectURL);activeObjectURL=null}}
function show(html){destroyPlayer();app.innerHTML=html;app.classList.toggle('review-page',state.view==='review');app.classList.toggle('essay-card-view',state.view==='essay'&&state.level>1);document.querySelectorAll('.bottomnav button').forEach(b=>b.classList.toggle('active',b.dataset.nav===(['essay','essay-edit','study'].includes(state.view)?'study':['motifs','listen','review'].includes(state.view)?'listen':['quiz','results','papers','wrong'].includes(state.view)?'mock':state.view)));scrollTo({top:0,behavior:'instant'});updateTimer()}
function backBtn(dest,label='返回'){return '<button class="back" data-nav="'+dest+'">‹ '+label+'</button>'}
function go(view){state.reviewReturn=null;state.view=view;switch(view){case'home':home();break;case'study':study();break;case'listen':listening('track');break;case'motifs':listening('motif');break;case'mock':mock();break;case'papers':paperHistory();break;case'wrong':wrong();break;case'backup':backupPage();break;default:home()}}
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
function renderReview(kind,id){const t=vt(kind,id);state.view='review';state.reviewKind=kind;state.reviewId=t.id;const original=state.reviewReturn?state.quiz?.items[state.reviewReturn.index]:null;state.playStart=original?.kind===kind&&original.id===t.id?original.start:0;const isM=kind==='motif';show((state.reviewReturn?paperReturnButton():backBtn(isM?'motifs':'listen','返回清单'))+'<div class="essay-head"><span class="pill">No. '+id+'</span><h1 style="margin-top:10px">'+esc(t.title)+'</h1><p class="muted">'+(isM?'Der Ring des Nibelungen':esc(t.composer+' · '+t.work))+'</p></div><div class="playerwrap" id="playerwrap">'+placeholder()+'</div><div class="nodes">'+(original?'<button class="primary" data-action="play-node" data-start="'+state.playStart+'">播放原考试片段 · '+timeText(state.playStart)+'</button>':'')+nodesFor(kind,t).map(s=>'<button data-action="play-node" data-start="'+s+'">'+(s===0?'开头':timeText(s))+'</button>').join('')+'<button data-action="random-node">随机片段</button></div><div class="card"><dl class="facts">'+(isM?'<dt>标准标题</dt><dd>'+esc(t.title)+'</dd><dt>编号</dt><dd>No. '+id+'</dd>':'<dt>작곡가</dt><dd>'+esc(t.composer)+'</dd><dt>작품</dt><dd>'+esc(t.work)+' ('+t.year+')</dd><dt>양식</dt><dd>'+esc(t.style)+'</dd><dt>장르</dt><dd>'+esc(t.genre)+'</dd><dt>편성·형식</dt><dd>'+esc(t.form)+'</dd><dt>음악적 특징</dt><dd>'+esc(t.feature[0])+'</dd>')+'</dl><p class="caption">音源：'+esc(isM?'Wagner Leitmotifs · 教授指定播放列表':t.source)+'</p><a href="'+sourceURL(kind,t)+'" target="_blank" rel="noopener">在 YouTube 打开原视频</a><details class="source-edit"><summary>管理音源与播放节点</summary><label>YouTube 视频地址或 ID</label><input class="input" id="source-edit" value="'+esc(videoFor(kind,t))+'">'+(!isM?'<label>播放节点（秒，逗号分隔）</label><input class="input" id="nodes-edit" value="'+esc(nodesFor(kind,t).join(', '))+'"><p class="caption">预设节点为初始建议，可在试听时调整为最能代表风格的位置。</p>':'')+'<div class="toolbar"><button data-action="source-save">保存</button><button data-action="source-reset">恢复默认</button></div><label>可选：导入自己合法持有的本地音频（保留在本浏览器，考试时不显示标题）</label><input type="file" accept="audio/*" id="local-audio"><button data-action="audio-delete">删除本地音频</button></details></div><div class="toolbar"><button class="primary" data-action="mark-listen">记为已复习</button><button data-action="drill-one">练习本曲</button></div>'+(state.reviewReturn?'<div class="toolbar">'+paperReturnButton()+'</div>':reviewPager(kind,t)))}
let idbPromise;function openDB(){if(!idbPromise)idbPromise=new Promise((resolve,reject)=>{let r=indexedDB.open('fen-opera-audio',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});return idbPromise}
async function audioIO(action,k,file){const d=await openDB();return new Promise((resolve,reject)=>{const tx=d.transaction('files',action==='get'?'readonly':'readwrite'),s=tx.objectStore('files'),r=action==='get'?s.get(k):action==='put'?s.put(file,k):s.delete(k);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function nowItem(){if(state.view==='quiz'){const q=state.quiz.items[state.quizPos];return [q.kind,vt(q.kind,q.id),q.start]}return [state.reviewKind,vt(state.reviewKind,state.reviewId),state.playStart]}
async function play(start,full=false){const [kind,t,s]=nowItem();if(!t)return;start=Number.isFinite(start)?start:s;const box=document.getElementById('playerwrap');if(!box)return;destroyPlayer();const expected=box;box.innerHTML='<div class="player-placeholder">正在载入音源…</div>';
let local;if(db.localAudio[key(kind,t.id)]){try{local=await audioIO('get',key(kind,t.id))}catch{}}if(expected!==document.getElementById('playerwrap'))return;
if(local){activeObjectURL=URL.createObjectURL(local);box.innerHTML='<audio id="nativeAudio" controls autoplay preload="metadata" src="'+activeObjectURL+'"></audio>';const aud=box.querySelector('audio');aud.addEventListener('loadedmetadata',()=>{aud.currentTime=kind==='motif'?0:Math.min(start,Math.max(0,aud.duration-20));aud.play().catch(()=>{})});if(!full&&state.view==='quiz'&&kind==='track'){let stopAt=null;aud.addEventListener('loadedmetadata',()=>{stopAt=Math.min(aud.duration,Math.min(start,Math.max(0,aud.duration-20))+35)});aud.addEventListener('timeupdate',()=>{if(stopAt!==null&&aud.currentTime>=stopAt)aud.pause()})}return}
const id=videoFor(kind,t),params=new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0',start:String(Math.max(0,start)),enablejsapi:'1',origin:location.origin});if(state.view==='quiz'&&kind==='track'&&!full)params.set('end',String(Math.max(0,start)+35));box.innerHTML='<iframe id="ytframe" title="YouTube 音乐播放器" src="https://www.youtube.com/embed/'+encodeURIComponent(id)+'?'+params+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';attachYT(box,start,kind,full)}
function attachYT(box,start,kind,full){if(!window.YT?.Player){if(!document.getElementById('yt-api')){const s=document.createElement('script');s.id='yt-api';s.src='https://www.youtube.com/iframe_api';document.head.appendChild(s)}window.onYouTubeIframeAPIReady=()=>{if(box===document.getElementById('playerwrap'))attachYT(box,start,kind,full)};return}
try{activePlayer=new YT.Player('ytframe',{events:{onReady:ev=>{if(box!==document.getElementById('playerwrap'))return;const dur=ev.target.getDuration?.();if(kind==='track'&&dur&&start>dur-20){ev.target.seekTo(Math.max(0,dur-35),true)}},onError:()=>{if(box!==document.getElementById('playerwrap'))return;flash('该录音可能禁止嵌入，尝试外部打开或在曲目详情换源。')},onStateChange:ev=>{if(ev.data===1&&kind==='track'){let duration=ev.target.getDuration?.();if(duration&&start>duration-20&&ev.target.getCurrentTime()>duration-15)ev.target.seekTo(Math.max(0,duration-35),true)}}}})}catch{}}
// Short, single-scope listening questions. The lecture references identify
// the course concept, not an assertion that every excerpt contains it.
const BANK_VERSION='short-v17';
const QSTYLE='오페라 양식은?';
const QGENRE='오페라 장르는?';
const QPERIOD='작곡가의 창작 시기는?';
const QTERM='작품 관련 핵심 용어는?';
const QTHEME='작품의 중심 주제는?';
const QERA='Bel Canto의 시기 구분은?';
const QCONTEXT='해당 사조의 배경은?';
const QCOMPOSER='작곡가는?';
const QWORK='오페라 제목은?';
const QKEY='강의의 작곡가별 핵심어는?';
const QFEATURE='해당 양식의 특징은?';
const QACT='오페라의 막 수는?';
const QORDER='반지 시리즈의 순서는?';
const QARR='반지 시리즈에 속하는가?';
const academicBank={
1:[
[QSTYLE,'Bel Canto','Verismo','1835년 Donizetti의 Bel Canto 오페라.','7강 12–13쪽'],
[QERA,'Bel Canto 후기','Bel Canto 전기','1830년대 이후의 Bel Canto.','8강 13–14쪽'],
[QGENRE,'비극 오페라','희극 오페라','Lucia의 사랑과 죽음을 다룬 비극이다.','8강 14–16쪽'],
['이 장면의 성격은?','광기(operatic madness)','결혼 장면','Lucia의 Mad scene은 광기 장면이다.','8강 14쪽']],
2:[
[QSTYLE,'Bel Canto','Verismo','Lucia di Lammermoor(1835)는 Bel Canto 작품이다.','7강 12–13쪽 / 8강 16쪽'],
[QERA,'Bel Canto 후기','Bel Canto 전기','1830년대 이후 작품.','8강 13–14쪽'],
[QGENRE,'비극 오페라','희극 오페라','Edgardo가 죽은 Lucia를 그리워하는 비극의 마지막 장면이다.','8강 14쪽']],
3:[
[QGENRE,'Opera Buffa','Opera Seria','Don Pasquale 자체는 희극 오페라이다. 강의의 Semiseria적 경향과 작품의 장르는 구별한다.','8강 14–18쪽'],
[QSTYLE,'Bel Canto','Verismo','Donizetti의 Bel Canto 오페라.','7강 13쪽'],
[QERA,'Bel Canto 후기','Bel Canto 전기','1840년대 작품이다.','8강 13–14쪽']],
4:[
[QSTYLE,'Romantische Oper','Musikdrama','Weber의 독일 낭만주의 오페라.','11강 6쪽'],
[QTERM,'독일 민족주의','이탈리아 통일운동','Der Freischütz는 독일 국가주의 오페라의 상징이다.','11강 6쪽'],
[QTHEME,'전설·초자연','현실적 치정극','독일 전설과 초자연적 인물을 다룬다.','11강 5–6쪽'],
['전통을 계승한 작곡가는?','R. Wagner','G. Puccini','Wagner가 Weber의 전통을 계승하였다.','11강 6·11쪽']],
5:[
[QSTYLE,'Romantische Oper','Musikdrama','Nicolai의 독일 낭만주의 오페라.','11강 10쪽'],
[QGENRE,'독일 희극 오페라','프랑스 Grand Opéra','Shakespeare의 희극을 바탕으로 한 독일 오페라.','11강 10쪽'],
[QTHEME,'희극적 상황','신화적 영웅','Die lustigen Weiber von Windsor는 희극이다.','11강 10쪽']],
6:[
[QSTYLE,'Romantische Oper','Musikdrama','Flotow의 낭만주의 독일 오페라.','11강 10쪽'],
[QGENRE,'독일 희극 오페라','프랑스 Grand Opéra','Martha는 독일 낭만적 희극 오페라이다.','11강 10쪽'],
[QTHEME,'낭만적 사랑','신화적 구원','Martha의 중심은 사랑과 희극적 상황이다.','11강 10쪽']],
7:[
[QPERIOD,'Verdi 중기','Verdi 말기','Un ballo in maschera(1859)는 중기(1849–1859)이다.','9강 9·12–14쪽'],
[QTERM,'Verdian Baritone','Heldentenor','Eri tu는 강의에서 Verdian Baritone의 예로 제시된다.','9강 9쪽'],
['이 시기의 주제는?','내면적·개인적 주제','애국적·정치적 주제','Verdi 중기의 주제 변화.','9강 13쪽']],
8:[
[QPERIOD,'Verdi 초기','Verdi 중기','Nabucco(1842)는 초기 작품이다.','9강 10–11쪽'],
[QTERM,'Risorgimento','Gesamtkunstwerk','Va, pensiero는 이탈리아 통일운동과 연결되는 합창이다.','9강 10–11쪽'],
['이 시기의 주제는?','애국적·정치적 주제','내면적·개인적 주제','초기 Verdi는 애국심을 근간으로 한 작품을 작곡하였다.','9강 10–11쪽'],
['이 시기의 음악적 비중은?','합창의 비중 확대','발레의 비중 확대','합창 자체로 극적 캐릭터를 표현하였다.','9강 11쪽']],
9:[
[QPERIOD,'Verdi 중기','Verdi 초기','La traviata(1853)는 중기 작품이다.','9강 13쪽'],
['이 시기의 주제는?','내면적·개인적 주제','애국적·정치적 주제','Di Provenza는 중기의 주제 변화에 대한 강의 예시이다.','9강 13쪽'],
['이 시기의 사회적 배경은?','극장 검열의 재개','이탈리아 통일 이후','1848년 혁명 실패 후 검열이 재개되었다.','9강 13쪽']],
10:[
[QPERIOD,'Verdi 말기','Verdi 중기','Otello(1887)는 말기 작품이다.','9강 16쪽'],
[QTERM,'Verdian Baritone','Heldentenor','Credo는 Iago의 Verdian Baritone 아리아이다.','9강 14쪽'],
['음악사적 의의는?','Verismo의 예견','Bel Canto의 확립','강의에서 Otello는 Verismo의 예견으로 제시된다.','9강 16쪽'],
['이 작품의 음악적 경향은?','Wagnerian','Rossinian Model','Otello는 강의에서 Wagnerian적 취향을 보이는 말기 작품으로 제시된다.','9강 16쪽']],
11:[
[QPERIOD,'Verdi 중기','Verdi 말기','Rigoletto(1851)는 중기(1849–1859) 작품이다.','9강 13쪽'],
['이 시기의 주제는?','내면적·개인적 주제','애국적·정치적 주제','Rigoletto는 교수 PPT에서 중기의 주제 변화 예로 제시된다.','9강 13쪽'],
['이 시기의 사회적 배경은?','극장 검열의 재개','이탈리아 통일 이후','1851년은 통일 이전으로 강의의 중기(1849–1859)이다.','9강 13쪽']],
12:[
[QPERIOD,'Rossini 말기','Rossini 중기','Le Comte Ory(1828)는 파리 말기(1825–1829) 작품이다.','8강 9·12쪽'],
[QACT,'2막','5막','Le Comte Ory는 2막이다. PPT 작품 표의 장르가 비어 있어 장르를 단정하는 문제는 제외한다.','작품의 막 수'],
[QKEY,'흥겨움(Delight)','깊은 우수','Rossini가 진정한 이탈리아 음악의 기본이자 목표로 제시한 것은 흥겨움이다.','8강 7쪽']],
13:[
[QGENRE,'Grand Opéra','Opéra Comique','Guillaume Tell(1829)은 Grand Opéra이다.','8강 9·12쪽 / 12강 6쪽'],
[QPERIOD,'Rossini 말기','Rossini 중기','Rossini의 마지막 오페라.','8강 9쪽'],
[QTERM,'Romantic Overture','Musikdrama','강의에서 Romantic Overture의 모델로 제시된다.','8강 9쪽'],
[QFEATURE,'화려한 스펙터클','소규모 편성','Grand Opéra는 대규모 무대와 스펙터클을 중시한다. 서곡 자체에 무대장치가 있다는 뜻은 아니다.','12강 4–7쪽']],
14:[
[QGENRE,'Melodramma giocoso','Opera Seria','La Cenerentola는 melodramma giocoso이다.','8강 11쪽'],
[QPERIOD,'Rossini 중기','Rossini 말기','1817년 작품. 중기(1816–1823)이다.','8강 8쪽'],
[QSTYLE,'Bel Canto','Verismo','Rossini의 Bel Canto 오페라.','8강 6쪽'],
[QKEY,'흥겨움(Delight)','깊은 우수','Rossini의 미학적 핵심어는 흥겨움이다.','8강 7쪽']],
15:[
[QGENRE,'Melodramma serio','Opera Semiseria','I puritani는 3막 melodramma serio이다.','9강 5쪽'],
[QSTYLE,'Bel Canto','Verismo','Bellini의 1835년 작품.','9강 2–5쪽'],
[QERA,'Bel Canto 후기','Bel Canto 전기','1830년대 이후의 Bel Canto.','8강 13쪽'],
[QKEY,'깊은 우수','흥겨움(Delight)','Bellini의 아리아는 깊은 우수와 고고한 기품을 강조한다.','9강 4쪽']],
16:[
[QGENRE,'Melodramma serio','Melodramma giocoso','I puritani는 melodramma serio이다.','9강 5쪽'],
[QSTYLE,'Bel Canto','Verismo','Bellini의 Bel Canto 오페라이다.','9강 2–5쪽'],
[QERA,'Bel Canto 후기','Bel Canto 전기','1835년 작품.','8강 13쪽'],
[QACT,'3막','2막','I puritani는 3막이다.','9강 5쪽']],
17:[
[QGENRE,'Opera Semiseria','Tragedia lirica','La sonnambula는 Bellini의 예외적인 Semiseria 작품이다.','9강 3·5쪽'],
[QSTYLE,'Bel Canto','Verismo','Bellini의 1831년 작품.','9강 2–5쪽'],
['작품의 결말은?','행복한 결말','비극적 결말','Amina의 오해가 풀리고 사랑이 이루어진다.','9강 3쪽'],
[QKEY,'깊은 우수','흥겨움(Delight)','Bellini의 아리아에 대한 강의 핵심어.','9강 4쪽']],
18:[
[QGENRE,'Tragedia lirica','Opera Semiseria','Norma는 tragedia lirica이다.','9강 5쪽'],
[QSTYLE,'Bel Canto','Verismo','Bellini의 Bel Canto 오페라이다.','9강 2–5쪽'],
[QKEY,'깊은 우수','흥겨움(Delight)','Bellini의 아리아는 깊은 우수, 고고한 기품이 특징이다.','9강 4쪽'],
['강의에서 강조한 phrasing은?','긴 호흡','짧은 호흡','Bellini는 긴 호흡이 요구되는 phrasing을 강조한다.','9강 4쪽']],
19:[
[QSTYLE,'Verismo','Bel Canto','1890년 대표적인 Verismo Opera이다.','10강 2–3쪽'],
[QCONTEXT,'사실주의·과학주의','계몽주의·고전주의','Verismo는 사실주의와 과학주의와 관련된다.','10강 2쪽'],
[QTHEME,'서민의 현실적 삶','신화적 영웅','시칠리아 서민의 질투와 비극을 다룬다.','10강 3쪽'],
[QACT,'1막','2막','Cavalleria rusticana는 단막 오페라이다.','10강 3–4쪽']],
20:[
[QSTYLE,'Verismo','Bel Canto','Pagliacci(1892)는 대표적 Verismo 작품이다.','10강 2·4쪽'],
[QCONTEXT,'사실주의·과학주의','계몽주의·고전주의','Verismo는 사실주의, 과학주의의 영향을 받았다.','10강 2쪽'],
[QTHEME,'현실적 치정극','신화적 영웅담','Pagliacci는 서민의 비극적 치정극이다.','10강 4쪽'],
[QACT,'2막','1막','Pagliacci는 2막 오페라이다.','10강 4쪽']],
21:[], // Professor told the class to disregard this uncertain recording.
22:[
[QGENRE,'Grand Opéra','Opéra Comique','Les Huguenots는 5막 Grand Opéra이다.','11강 9쪽 / 12강 6쪽'],
[QTHEME,'종교적 갈등','신화적 갈등','16세기 프랑스의 종교적 대립을 다룬다.','12강 4·6쪽'],
[QACT,'5막','3막','강의에서 5막 Grand Opéra로 제시된다.','11강 9쪽'],
[QFEATURE,'대규모 스펙터클','소규모 편성','Grand Opéra라는 장르의 특징을 묻는다. 이 독창 자체의 특징을 묻는 것이 아니다.','12강 5·7쪽']],
23:[
[QGENRE,'Musikdrama','Romantische Oper','Wagner의 후기 악극이다.','11강 17·23쪽'],
[QPERIOD,'Wagner 후기','Wagner 중기','Tristan und Isolde는 PPT의 후기 작품이다.','11강 23쪽'],
['대표적인 화성어법은?','Tristan chord','12음 기법','Tristan chord로 고전주의 조성의 해체를 시도한 대표 예이다.','11강 17쪽'],
[QFEATURE,'무한선율','Number Opera','Musikdrama는 Number Opera에서 무한선율로 변화한다.','11강 17쪽']],
24:[
[QGENRE,'Romantische Oper','Musikdrama','Tannhäuser는 강의의 중기 낭만 오페라이다.','11강 21쪽'],
[QPERIOD,'Wagner 중기','Wagner 후기','Tannhäuser(1845)는 중기 작품이다.','11강 21쪽'],
[QTHEME,'종교적 구원','서민의 치정','죄와 구원을 중심으로 한 낭만 오페라이다.','11강 5·21쪽'],
['강의의 작품 관련 기법은?','Leitmotiv','Tristan chord','Tannhäuser에서 Leitmotiv가 본격적으로 사용되었다고 강의에 제시된다.','11강 21쪽']],
25:[
[QGENRE,'Grand Opéra','Musikdrama','Rienzi는 초기 Wagner의 Grand Opéra이다.','11강 20쪽'],
[QPERIOD,'Wagner 초기','Wagner 후기','PPT의 초기 오페라 작품에 속한다.','11강 20쪽'],
['영향을 준 작곡가는?','G. Meyerbeer','P. Mascagni','Meyerbeer의 Grand Opéra가 초기 Wagner에게 영향을 주었다.','11강 11·20쪽']],
26:[
[QGENRE,'Musikdrama','Grand Opéra','Die Walküre는 후기 악극이다.','11강 22쪽'],
[QPERIOD,'Wagner 후기','Wagner 중기','반지 시리즈는 후기 작품이다.','11강 22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Gesamtkunstwerk를 구체화한 작품이다.','11강 16·22쪽'],
[QORDER,'두 번째 작품','네 번째 작품','Das Rheingold 다음의 두 번째 작품이다.','11강 22쪽']],
27:[
[QGENRE,'Romantische Oper','Musikdrama','Lohengrin은 강의의 마지막 낭만 독일 오페라이다.','11강 21쪽'],
[QPERIOD,'Wagner 중기','Wagner 후기','PPT의 중기 오페라에 해당한다.','11강 21쪽'],
[QARR,'속하지 않는다','속한다','Lohengrin은 반지 시리즈와 별개 작품이다.','11강 21–22쪽']],
28:[
[QGENRE,'Musikdrama','Grand Opéra','Götterdämmerung은 후기 악극이다.','11강 22쪽'],
[QPERIOD,'Wagner 후기','Wagner 초기','반지 시리즈는 후기 작품이다.','11강 22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Gesamtkunstwerk의 실현이다.','11강 16·22쪽'],
[QORDER,'네 번째 작품','두 번째 작품','Götterdämmerung은 마지막 작품이다.','11강 22쪽']],
29:[
[QGENRE,'Musikdrama','Romantische Oper','Das Rheingold는 후기 반지 시리즈 작품이다.','11강 22쪽'],
[QPERIOD,'Wagner 후기','Wagner 중기','PPT의 후기 작품에 해당한다.','11강 22쪽'],
[QTERM,'Gesamtkunstwerk','Risorgimento','반지 시리즈는 Gesamtkunstwerk를 실현한 작품이다.','11강 16·22쪽'],
[QORDER,'첫 번째 작품(전야)','네 번째 작품','Das Rheingold는 반지 시리즈의 전야에 해당한다.','11강 22쪽']],
30:[
[QGENRE,'Opera Buffa','Opera Seria','Il barbiere di Siviglia는 Opera Buffa이다.','8강 10쪽'],
[QPERIOD,'Rossini 중기','Rossini 말기','1816년 중기 작품이다.','8강 8쪽'],
[QSTYLE,'Bel Canto','Verismo','Rossini가 확립한 Bel Canto Opera이다.','8강 6쪽'],
[QKEY,'흥겨움(Delight)','깊은 우수','Rossini의 기본이자 목표는 흥겨움이다.','8강 7쪽']]
};
// Ask about the course-defined aesthetic priorities, not whether the
// individual passage happens to contain a particular technique or emotion.
for(const id of [1,2,3,14,15,16,17,18,30])academicBank[id].push(['해당 사조의 핵심 가치는?','가창의 아름다움','객관적 현실','강의에서 Bel Canto는 가창의 아름다움을 추구하는 기법으로 설명한다. 개별 작품의 현실적 소재를 부정하는 뜻은 아니다.','7강 12–13쪽 / 8강 4쪽']);
for(const id of [19,20])academicBank[id].push(['해당 사조의 핵심 가치는?','객관적 현실','가창의 아름다움','강의에서 Verismo는 객관적으로 증명 가능한 현실에 가치를 둔다. 성악기법 자체를 부정하는 뜻은 아니다.','10강 2쪽']);
// Carefully matched identification questions, not free-form distractors.
const composerOther={1:15,2:16,3:30,4:5,5:6,6:5,7:15,8:4,9:2,10:20,11:15,12:22,13:25,14:3,15:1,16:2,17:1,18:1,19:20,20:19,22:12,23:13,24:4,25:13,26:13,27:4,28:13,29:4,30:3};
// Same-composer or comparable-work alternatives; never the same opera.
const workOther={1:3,2:3,3:1,4:5,5:6,6:5,7:10,8:11,9:11,10:7,11:9,12:13,13:12,14:30,15:18,16:18,17:18,18:17,19:20,20:19,22:12,23:25,24:27,25:23,26:28,27:24,28:29,29:26,30:14};
// Use composer questions only when the alternative is actually another composer.
const lastAcademicQ={};
const examTracks=tracks.filter(t=>t.id!==21);
function genQ(t){
 const pool=(academicBank[t.id]||[]).map((v,i)=>({v,i,weight:6}));
 if(!pool.length)return null;
 const c=vt('track',composerOther[t.id]);
 if(c&&c.composer!==t.composer)pool.push({v:[QCOMPOSER,t.composer,c.composer,t.work+'의 작곡가는 '+t.composer+'이다.','교수 청취 목록'],i:'composer',weight:1});
 const w=vt('track',workOther[t.id]);
 if(w&&w.work!==t.work)pool.push({v:[QWORK,t.work,w.work,t.title+'는 '+t.work+'의 음악이다.','교수 청취 목록'],i:'work',weight:1});
 const options=pool.filter(x=>x.i!==lastAcademicQ[t.id]);
 const total=options.reduce((n,x)=>n+x.weight,0);
 let r=Math.random()*total;
 const chosen=options.find(x=>(r-=x.weight)<0)||options[0]||pool[0];
 lastAcademicQ[t.id]=chosen.i;
 const [prompt,correct,wrong,explanation,source]=chosen.v;
 return {kind:'track',id:t.id,start:pick(nodesFor('track',t)),prompt,correct,options:shuffle([correct,wrong]),explanation,source,bankVersion:BANK_VERSION}
}
function makeMotifQ(t){return {kind:'motif',id:t.id,start:0,prompt:'이 유도동기의 제목을 쓰시오.',correct:t.title}}
function paperId(){return 'paper-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)}
function paperScore(p){return p.items.filter((q,i)=>assess(q,p.answers[i])||p.overrides?.[i]).length}
function paperAnswered(p){return p.items.filter((_,i)=>String(p.answers[i]??'').trim()).length}
function paperTime(p){return new Date(p.started).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}
function oldBank(p){return p.items.some(q=>q.kind==='track'&&q.bankVersion!==BANK_VERSION)}
function paperLabel(p){return p.mode==='mock'?'完整模拟考试':p.mode==='retry'?'错题重练':'随机自测'}
function savePaper(){
 const p=state.quiz;if(!p)return;
 p.id??=paperId();p.position=state.quizPos;p.updatedAt=Date.now();
 const snapshot=deepCopy(p),i=db.quizPapers.findIndex(x=>x.id===p.id);
 if(i<0)db.quizPapers.push(snapshot);else db.quizPapers[i]=snapshot;
 save();
}
function beginQuiz(items,mode){
 items=items.filter(Boolean);
 if(!items.length){flash('没有可练习的题目');return}
 state.reviewReturn=null;
 state.quiz={id:paperId(),items:deepCopy(items),mode,answers:{},submitted:false,started:Date.now()};state.quizPos=0;state.view='quiz';quizRender()
}
function paperHistory(){
 state.view='papers';
 const list=[...db.quizPapers].sort((a,b)=>(b.updatedAt||b.started)-(a.updatedAt||a.started));
 show(backBtn('mock','返回考试')+'<h1>考试记录</h1><p class="subline">每一套试卷、答案和错题均自动保存</p>'+ (list.length?list.map(p=>'<div class="card"><div class="between"><h3>'+esc(paperLabel(p))+' · '+p.items.length+' 题</h3><span class="pill">'+(p.submitted?'已交卷':'未交卷')+'</span></div><p class="caption">'+esc(paperTime(p))+(oldBank(p)?' · 旧题库记录':'')+'</p><p>'+ (p.submitted?'得分 '+paperScore(p)+' / '+p.items.length+' · 错 '+(p.items.length-paperScore(p))+' 题':'已答 '+paperAnswered(p)+' / '+p.items.length)+'</p><div class="toolbar"><button class="primary" data-action="open-paper" data-paper="'+esc(p.id)+'">'+(p.submitted?'查看试卷与错题':'继续答题')+'</button></div></div>').join(''):'<p class="empty">还没有考试记录。开始练习后会自动保存。</p>'));
}
function openPaper(id,index){
 const p=db.quizPapers.find(x=>x.id===id);
 if(!p){flash('未找到该试卷');go('papers');return}
 state.reviewReturn=null;state.quiz=deepCopy(p);state.quizPos=Math.min(p.items.length-1,Math.max(0,p.position||0));
 if(p.submitted){results();if(Number.isInteger(index))document.getElementById('result-q-'+index)?.scrollIntoView({block:'start',behavior:'instant'})}
 else{state.view='quiz';quizRender()}
}
function paperReturnButton(){return '<button class="primary" data-action="return-paper">‹ 返回原试卷</button>'}
function returnFromReview(){const r=state.reviewReturn;if(r)openPaper(r.paperId,r.index);else go('papers')}

function quizStart(kind,n){const arr=kind==='motif'?motifs:examTracks;beginQuiz(shuffle(arr).slice(0,n).map(kind==='motif'?makeMotifQ:genQ),'practice')}
function mock(){show('<h1>模拟考试</h1><p class="subline">Listening · 30题</p><div class="card"><div class="between"><div><h2>考试记录</h2><p class="caption">'+db.quizPapers.filter(p=>p.submitted).length+' 套已交卷 · '+db.quizPapers.filter(p=>!p.submitted).length+' 套未交卷</p></div><button class="primary" data-nav="papers">查看试卷 ›</button></div></div><div class="card" style="background:#fefde1"><h2>完整听辨模拟</h2><p class="muted">思潮、体裁、分期、课堂关键词。短题干，A/B 单选，第21首不纳入随机考试。</p><div class="toolbar"><select id="ratio" aria-label="题量配比"><option value="6">24首歌剧 + 6个动机</option><option value="5">25首歌剧 + 5个动机</option></select><button class="primary" data-action="mock-start">开始 30 题</button></div></div><div class="card"><h2>论述题 · 限时回忆</h2><p class="muted">抽一道题，20分钟内逐段默写或手写。每段都能独立核对。</p><button class="primary" data-action="essay-mock" style="margin-top:12px">随机一道论述题</button></div><p class="note">YouTube 原生播放器有时会显示视频标题，请尽量聆听而不看播放器。若需完全盲听，可在曲目详情导入自己的本地音频。</p>')}
function quizRender(){const session=state.quiz;if(!session||session.submitted){go('mock');return}state.view='quiz';savePaper();const q=session.items[state.quizPos],answer=session.answers[state.quizPos],t=vt(q.kind,q.id),completed=Object.values(session.answers).filter(x=>x!==undefined&&String(x).trim()).length;
show('<section class="quiz"><div class="between"><button class="back" data-action="exit-quiz">‹ 保存并退出</button><span class="pill">'+(session.mode==='mock'?'模拟考试':'随机自测')+'</span></div>'+(oldBank(session)?'<p class="note">此为旧题库保存的试卷，部分题目已修订。可退出另开新版试卷。</p>':'')+'<div class="between"><h1>第 '+(state.quizPos+1)+' / '+session.items.length+' 题</h1><span class="caption">已答 '+completed+'</span></div><div class="progressbar"><span style="width:'+Math.round(completed/session.items.length*100)+'%"></span></div><div class="card"><div class="questiontext">'+esc(q.prompt)+'</div><div id="playerwrap" class="playerwrap">'+placeholder()+'</div><div class="toolbar"><button data-action="play">重播片段</button>'+(q.kind==='track'?'<button data-action="another-clip">另一片段</button>':'')+'<button data-action="external-audio">外部打开</button></div>'+(q.kind==='motif'?'<label>输入英文原视频小标题</label><input class="input" id="motif-answer" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Leitmotiv title" value="'+esc(answer||'')+'">':'<div class="options">'+q.options.map((x,i)=>'<button data-action="answer" data-option="'+i+'" class="'+(answer===x?'selected':'')+'"><span class="option-letter">'+(i===0?'A':'B')+'</span>'+esc(x)+'</button>').join('')+'</div>')+'</div><div class="between"><button data-action="prev-q" '+(state.quizPos===0?'disabled':'')+'>上一题</button>'+(state.quizPos===session.items.length-1?'<button class="primary" data-action="submit-quiz">交卷</button>':'<button class="primary" data-action="next-q">下一题</button>')+'</div><div class="card"><div class="dots">'+session.items.map((_,i)=>'<button class="'+(session.answers[i]?'done ':'')+(i===state.quizPos?'current':'')+'" data-action="jump" data-index="'+i+'">'+(i+1)+'</button>').join('')+'</div></div><button data-action="submit-quiz">提前交卷</button></section>')}
function refreshQuizProgress(){if(state.view!=='quiz')return;const n=Object.values(state.quiz.answers).filter(x=>String(x??'').trim()).length;const el=document.querySelector('.quiz .between:nth-of-type(2) .caption');if(el)el.textContent='已答 '+n;const bar=document.querySelector('.quiz .progressbar span');if(bar)bar.style.width=Math.round(n/state.quiz.items.length*100)+'%';document.querySelectorAll('.dots button').forEach((x,i)=>x.classList.toggle('done',!!String(state.quiz.answers[i]??'').trim()))}
function assess(q,ans){return norm(ans)===norm(q.correct)&&!!norm(ans)}
function record(q,correct){const k=key(q.kind,q.id);db.marks[k]=(db.marks[k]||0)+1;let old=db.wrong[k];if(!correct){db.wrong[k]={kind:q.kind,id:q.id,miss:(old?.miss||0)+1,streak:0,due:Date.now()+10*60000,lastPaperId:state.quiz?.id}}else if(old){old.streak=(old.streak||0)+1;old.due=Date.now()+[0,3600000,14400000,86400000][Math.min(3,old.streak)];if(old.streak>=3)delete db.wrong[k]}}
function submitQuiz(){const session=state.quiz;if(!session||session.submitted)return;const unanswered=session.items.filter((_,i)=>!String(session.answers[i]||'').trim()).length;if(unanswered&&!confirm('还有 '+unanswered+' 道未作答，确定交卷？'))return;session.submitted=true;session.finished=Date.now();session.items.forEach((q,i)=>record(q,assess(q,session.answers[i])));savePaper();results()}
function results(){const session=state.quiz;if(!session?.submitted){go('papers');return}state.view='results';let score=paperScore(session);show(backBtn('papers','考试记录')+'<h1>考试结果</h1>'+(oldBank(session)?'<p class="note">旧题库历史记录：部分题目或选项有误，原始作答和评分仅供回看。点击只练错题将使用新版题目。</p>':'')+'<div class="card"><div class="score">'+score+' / '+session.items.length+'</div><p class="muted">正确率 '+Math.round(100*score/session.items.length)+'% · 用时 '+timeText(Math.max(0,Math.round(((session.finished||session.updatedAt||session.started)-session.started)/1000)))+'</p><div class="toolbar"><button class="primary" data-action="retry-missed">只练错题</button><button data-nav="papers">历史试卷</button><button data-nav="mock">再来一次</button><button data-nav="wrong">错题本</button></div></div>'+session.items.map((q,i)=>{let t=vt(q.kind,q.id),a=session.answers[i],ok=assess(q,a)||session.overrides?.[i];return '<div class="card" id="result-q-'+i+'" style="scroll-margin-top:12px"><div class="between"><span class="caption">第 '+(i+1)+' 题</span><span class="'+(ok?'yes':'no')+'">'+(ok?'正确':'错误')+'</span></div><h3>'+esc(t?.title||q.correct)+(q.kind==='track'&&t?' · '+esc(t.work):'')+'</h3><p>'+esc(q.prompt)+'</p>'+(q.options?'<p class="caption">'+q.options.map((o,j)=>(j===0?'A. ':'B. ')+esc(o)).join('　／　')+'</p>':'')+'<p class="muted">你的答案：'+esc(a||'未答')+'</p><p class="yes">正确答案：'+esc(q.correct)+'</p>'+(q.explanation?'<div class="quiz-explanation"><p>'+esc(q.explanation)+'</p><p class="caption">'+esc(q.source||'')+'</p></div>':'')+'<div class="toolbar"><button data-action="review" data-origin="paper" data-index="'+i+'" data-kind="'+q.kind+'" data-id="'+q.id+'">复习音源</button>'+(q.kind==='motif'&&!ok?'<button data-action="self-correct" data-index="'+i+'">同义答案自评正确</button>':'')+'</div></div>'}).join(''))}
function wrong(){state.view='wrong';const entries=Object.values(db.wrong).sort((a,b)=>a.due-b.due),due=entries.filter(w=>w.due<=Date.now());show('<h1>错题本</h1><p class="subline">按遗忘间隔安排复习：10分钟 → 1小时 → 4小时 → 次日。</p><div class="toolbar"><button class="primary" data-action="wrong-quiz">复习到期 '+due.length+' 项</button><button data-action="wrong-all">练习全部 '+entries.length+' 项</button><button data-nav="papers">历史试卷</button></div>'+(entries.length?entries.map(w=>{let t=vt(w.kind,w.id);return '<button class="listrow" data-action="review" data-kind="'+w.kind+'" data-id="'+w.id+'"><span class="index">'+w.id+'</span><span class="info"><span class="title">'+esc(t.title)+'</span><span class="subtitle">'+(w.kind==='motif'?'Leitmotiv':esc(t.composer+' · '+t.work))+' · 错 '+w.miss+' 次</span></span><span class="caption">'+(w.due<=Date.now()?'已到期':'待复习')+'</span></button>'}).join(''):'<p class="empty">暂时没有错题。</p>'))}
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
case 'review':state.reviewReturn=b.dataset.origin==='paper'&&state.quiz?.submitted?{paperId:state.quiz.id,index:+b.dataset.index}:null;renderReview(b.dataset.kind,id);break;
case 'return-paper':returnFromReview();break;
case 'open-paper':openPaper(b.dataset.paper);break;
case 'review-step':reviewStep(Number(b.dataset.step));break;
case 'play':play(undefined,state.view!=='quiz');break;
case 'play-node':state.playStart=+b.dataset.start;play(state.playStart,true);break;
case 'random-node':{const [k,t]=nowItem();state.playStart=pick(nodesFor(k,t));play(state.playStart,true);break}
case 'mark-listen':{const [k,t]=nowItem();db.marks[key(k,t.id)]=(db.marks[key(k,t.id)]||0)+1;save();flash('已记录复习');break}
case 'drill-one':{const [k,t]=nowItem();if(k==='track'&&t.id===21){flash('第21首按教授说明不纳入考试训练');break}beginQuiz([k==='motif'?makeMotifQ(t):genQ(t)],'practice');break}
case 'source-save':saveSource();break;
case 'source-reset':{const[k,t]=nowItem();delete db.overrides[key(k,t.id)];save();renderReview(k,t.id);break}
case 'audio-delete':{const[k,t]=nowItem();audioIO('delete',key(k,t.id)).then(()=>{delete db.localAudio[key(k,t.id)];save();flash('本地音频已移除')}).catch(()=>flash('无法访问本地音频'));break}
case 'quiz-start':quizStart(b.dataset.kind,+b.dataset.count);break;
case 'mock-start':{const n=+document.querySelector('#ratio').value;beginQuiz([...shuffle(examTracks).slice(0,30-n).map(genQ),...shuffle(motifs).slice(0,n).map(makeMotifQ)],'mock');break}
case 'essay-mock':essayOpen(pick(essays).id,5,true);state.timerEnd=Date.now()+1200e3;document.querySelector('[data-action="timer"]').textContent='暂停计时';updateTimer();break;
case 'answer':{const q=state.quiz.items[state.quizPos];state.quiz.answers[state.quizPos]=q.options[+b.dataset.option];document.querySelectorAll('.options button').forEach(x=>x.classList.toggle('selected',x===b));savePaper();refreshQuizProgress();break}
case 'prev-q':state.quizPos=Math.max(0,state.quizPos-1);quizRender();break;
case 'next-q':state.quizPos=Math.min(state.quiz.items.length-1,state.quizPos+1);quizRender();break;
case 'jump':state.quizPos=+b.dataset.index;quizRender();break;
case 'another-clip':{const q=state.quiz.items[state.quizPos],t=vt(q.kind,q.id);const ns=nodesFor(q.kind,t).filter(s=>s!==q.start);q.start=ns.length?pick(ns):0;savePaper();play(q.start);break}
case 'external-audio':{const[k,t]=nowItem();if(confirm('YouTube 页面会显示标题。仍要打开？'))window.open(sourceURL(k,t),'_blank','noopener');break}
case 'exit-quiz':savePaper();go('mock');break;
case 'submit-quiz':submitQuiz();break;
case 'retry-missed':{const arr=state.quiz.items.filter((q,i)=>!assess(q,state.quiz.answers[i])&&!state.quiz.overrides?.[i]);beginQuiz(shuffle(arr).map(q=>q.kind==='track'&&(q.bankVersion!==BANK_VERSION||q.id===21)?genQ(vt(q.kind,q.id)):q),'retry');break}
case 'self-correct':{const j=+b.dataset.index,q=state.quiz.items[j];state.quiz.overrides??={};state.quiz.overrides[j]=true;const wk=key(q.kind,q.id);if(db.wrong[wk]?.lastPaperId===state.quiz.id)delete db.wrong[wk];savePaper();results();document.getElementById('result-q-'+j)?.scrollIntoView({block:'start'});break}
case 'wrong-quiz':case 'wrong-all':{const arr=Object.values(db.wrong).filter(x=>(x.kind!=='track'||x.id!==21)&&(a==='wrong-all'||x.due<=Date.now())).map(x=>x.kind==='motif'?makeMotifQ(vt(x.kind,x.id)):genQ(vt(x.kind,x.id)));beginQuiz(shuffle(arr),'practice');break}
}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='filter')document.querySelector('#tracklist').innerHTML=renderList(state.reviewKind,t.value);if(t.id==='motif-answer'&&state.quiz){state.quiz.answers[state.quizPos]=t.value;savePaper();refreshQuizProgress()}if(t.classList.contains('blank')){state.recalled[t.dataset.p+'-'+t.dataset.t]=t.value;t.classList.remove('correct','incorrect','revealed')}if(t.dataset.recall!==undefined)state.recalled[t.dataset.recall]=t.value});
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
 show(backBtn('home','首页')+'<h1>数据备份与迁移</h1><p class="subline">电脑 ↔ 手机 · 离线文件</p><div class="card"><h2>导出数据包</h2><p class="muted">听辨备注、替换音源与节点、错题、历史试卷、未交卷答案、复习进度，以及网页中编辑的韩语答案、中文和骨架，一起保存。</p><p class="caption">当前设备：'+notes+' 条备注 · '+db.quizPapers.length+' 套试卷 · '+edits+' 道自定义答案</p><label class="backup-audio-label"><input id="backup-audio" type="checkbox" checked> 同时打包已导入的本地音频（如有）</label><div class="toolbar"><button class="primary" data-action="backup-export">生成备份</button></div><div id="backup-download" aria-live="polite"></div></div><div class="card"><h2>导入数据包</h2><p class="muted">选择另一台设备导出的 .json 文件。未冲突的数据会保留；同一曲目的不同备注会合并，冲突的音源与同版自定义答案使用导入版本。</p><input id="backup-file" type="file" accept=".json,application/json"><div class="toolbar"><button class="primary" data-action="backup-import">导入并更新</button></div><p class="caption">旧版答案修改会存入旧稿备份，不覆盖新的内置答案。导入前可以先导出本机数据。</p><p id="backup-status" role="status"></p></div><p class="caption">这是手动备份，不是自动云同步。备份文件请自行保存；更换设备时导入即可。</p>')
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
  box.replaceChildren(a);const details=document.createElement('p');details.className='caption';details.textContent=Object.keys(notes).length+' 条备注 · '+personal.quizPapers.length+' 套试卷 · '+Object.keys(personal.essayOverrides).length+' 道自定义答案 · '+Object.keys(audio).length+' 个本地音频 · '+Math.max(1,Math.round(blob.size/1024))+' KB';box.append(details);
 }catch(err){box.textContent='生成失败：'+(err?.message||'请检查浏览器权限');}
 finally{btn.disabled=false}
}
function sanitizePack(pack){
 if(!isRecord(pack)||pack.format!==BACKUP_FORMAT||pack.version!==1||!isRecord(pack.personal)||!isRecord(pack.notes)||!isRecord(pack.audio))throw new Error('不是有效的 FEN:OPERA 数据包。');
 const p=pack.personal, clean={marks:{},wrong:{},overrides:{},essayOverrides:{},essayOverrideBackupV12:{},cardProgress:{},quizPapers:[],notes:{},audio:{}};
 clean.quizPapers=sanitizePapers(p.quizPapers);
 for(const k of backupKeys){
  if(Number.isSafeInteger(p.marks?.[k])&&p.marks[k]>=0)clean.marks[k]=p.marks[k];
  const w=p.wrong?.[k], [kind,id]=k.split('-');
  if(isRecord(w)&&w.kind===kind&&+w.id===+id&&Number.isFinite(w.due)&&Number.isSafeInteger(w.miss)&&w.miss>=0&&Number.isSafeInteger(w.streak)&&w.streak>=0)clean.wrong[k]={kind,id:+id,due:w.due,miss:w.miss,streak:w.streak,...(typeof w.lastPaperId==='string'?{lastPaperId:w.lastPaperId}:{})};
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
function sanitizePapers(value){
 if(!Array.isArray(value))return [];
 return value.filter(p=>isRecord(p)&&typeof p.id==='string'&&p.id.length<=120&&Number.isFinite(p.started)&&typeof p.submitted==='boolean'&&isRecord(p.answers)&&Array.isArray(p.items)&&p.items.length>0&&p.items.length<=100&&p.items.every(q=>isRecord(q)&&['track','motif'].includes(q.kind)&&vt(q.kind,q.id)&&typeof q.prompt==='string'&&typeof q.correct==='string'&&Number.isFinite(q.start)&&(q.kind==='motif'||Array.isArray(q.options)&&q.options.length===2&&q.options.every(x=>typeof x==='string')))).map(p=>{
 const answers={},overrides={};for(let i=0;i<p.items.length;i++){if(typeof p.answers[i]==='string')answers[i]=p.answers[i].slice(0,textLimit);if(p.overrides?.[i]===true)overrides[i]=true}
 return {id:p.id,mode:['mock','retry','practice'].includes(p.mode)?p.mode:'practice',items:p.items.map(q=>({kind:q.kind,id:+q.id,start:q.start,prompt:q.prompt,correct:q.correct,...(q.options?{options:q.options}:{}),...(typeof q.explanation==='string'?{explanation:q.explanation}:{}),...(typeof q.source==='string'?{source:q.source}:{}),...(typeof q.bankVersion==='string'?{bankVersion:q.bankVersion}:{})})),answers,overrides,started:p.started,submitted:p.submitted,position:Number.isInteger(p.position)?p.position:0,updatedAt:Number.isFinite(p.updatedAt)?p.updatedAt:p.started,...(Number.isFinite(p.finished)?{finished:p.finished}:{})}
 })
}
function mergePapers(a,b){
 const map=new Map(a.map(p=>[p.id,p]));
 for(const p of b){const old=map.get(p.id);if(!old||(p.submitted&&!old.submitted)||(p.submitted===old.submitted&&(p.updatedAt||p.started)>(old.updatedAt||old.started)))map.set(p.id,p)}
 return [...map.values()]
}
function mergeNote(a,b){if(!a)return b;if(!b||a.includes(b))return a;if(b.includes(a))return b;return a+'\n\n──── 导入备注 ────\n'+b}
async function backupImport(btn){
 const file=document.getElementById('backup-file').files[0],status=document.getElementById('backup-status');
 if(!file){status.textContent='请先选择 .json 数据包。';return}
 if(file.size>maxBackupBytes){status.textContent='文件过大，建议重新导出时取消勾选本地音频。';return}
 btn.disabled=true;status.textContent='正在读取…';
 try{
  const pack=JSON.parse(await file.text()),data=sanitizePack(pack),same=pack.essayRevision===revision;
  if(!confirm('导入 '+Object.keys(data.notes).length+' 条备注、'+Object.keys(data.overrides).length+' 个自选音源、'+Object.keys(data.essayOverrides).length+' 道自定义答案、'+data.quizPapers.length+' 套试卷、'+Object.keys(data.audio).length+' 个本地音频？'+(same?'':'\n答案版本不同：自定义答案将保存为旧稿备份，不覆盖最新答案。')+'\n现有不同备注会合并；同版自定义答案与自选音源以导入版本为准。')){status.textContent='已取消导入。';return}
  const updated=deepCopy(db);
  updated.quizPapers=mergePapers(updated.quizPapers,data.quizPapers);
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
