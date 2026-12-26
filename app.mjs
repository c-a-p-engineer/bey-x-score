import {FINISH,TARGET,isSide,pointsFor,scoreboard} from './engine.mjs';
const $=id=>document.getElementById(id), KEY='bey-x-score:v1';
const SIDES=['left','right'], JA={left:'左',right:'右'};
const SHORT={spin:'スピン',over:'オーバー',burst:'バースト',xtreme:'エクストリーム'};
const LABEL={...Object.fromEntries(Object.entries(FINISH).map(([k,v])=>[k,v.label])),penalty:'反則点（ジャッジ確定）',redo:'やり直し'};
const audio=new Audio('./countdown.mp3?v=launch3');audio.preload='auto';
let state={names:{left:'',right:''},rounds:[],history:[],sound:true};
function name(t){return typeof t==='string'?t.slice(0,18):'';}
function rounds(a){return Array.isArray(a)?a.slice(0,500).filter(x=>x&&((x.side===null&&x.kind==='redo')||(isSide(x.side)&&pointsFor(x.kind)>0))):[];}
try {
 const d=JSON.parse(localStorage.getItem(KEY));
 if(d){state={names:{left:name(d.names?.left),right:name(d.names?.right)},rounds:rounds(d.rounds),history:Array.isArray(d.history)?d.history.slice(0,40).filter(x=>x&&x.names&&typeof x.at==='string'&&Number.isFinite(Date.parse(x.at))).map(x=>({at:x.at,names:{left:name(x.names.left),right:name(x.names.right)},rounds:rounds(x.rounds)})).filter(x=>scoreboard(x.rounds).winner):[],sound:d.sound!==false};}
}catch{}
let storageFailed=false, tickId=0, active=false, voiceOff=false;
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch{storageFailed=true;$('storage-warning').hidden=false;return false;}}
function team(side,names=state.names){return names[side]?.trim()||JA[side];}
function el(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
for(const side of SIDES){
 const input=$(side+'-name');input.value=state.names[side];input.addEventListener('input',()=>{state.names[side]=name(input.value);save();render();});
 for(const [kind,v] of Object.entries(FINISH)){
  const b=el('button',SHORT[kind]);b.type='button';b.dataset.side=side;b.dataset.kind=kind;b.append(el('span','＋'+v.points));b.setAttribute('aria-label',JA[side]+' '+v.label+' '+v.points+'点');$(side+'-actions').append(b);
 }
}
$('sound').checked=state.sound;$('sound').addEventListener('change',()=>{state.sound=$('sound').checked;if(!state.sound)audio.pause();save();});
function showRounds(box,a,ns){
 box.replaceChildren();
 if(!a.length){box.append(el('li','まだ記録がありません','empty'));return;}
 a.slice().reverse().forEach((r,j)=>{box.append(el('li',String(a.length-j).padStart(2,'0')+'　'+(isSide(r.side)?team(r.side,ns)+' · ':'')+LABEL[r.kind]+'　'+(pointsFor(r.kind)?'＋':'')+pointsFor(r.kind)+'点'));});
}
function render(){
 const o=scoreboard(state.rounds);
 for(const s of SIDES){
  $(s+'-score').value=String(o[s]);$(s+'-name').disabled=state.rounds.length>0||active;
  $(s+'-control').textContent=state.names[s].trim()?JA[s]+'・'+team(s)+' の勝ち':JA[s]+'の勝ち';
  $(s+'-score').closest('.score-card').classList.toggle('winner',o.winner===s);
  const p=$(s+'-pips');p.replaceChildren();for(let i=0;i<TARGET;i++)p.append(el('i',null,i<o[s]?'on':''));
 }
 const battle=state.rounds.filter(r=>r.side&&r.kind!=='penalty').length+1;
 $('status').textContent=o.winner?team(o.winner)+'の勝利！ '+o.left+' 対 '+o.right:'第'+battle+'バトル・準備';
 $('status').classList.toggle('won',Boolean(o.winner));
 $('launch').disabled=Boolean(o.winner);
 $('swap').disabled=state.rounds.length>0||active;
 $('undo').disabled=!state.rounds.length||active;
 $('next').disabled=!o.winner||active;
 $('redo').disabled=Boolean(o.winner)||active||state.rounds.length>=500;
 document.querySelectorAll('[data-kind]').forEach(b=>{b.disabled=Boolean(o.winner)||active||state.rounds.length>=500;});
 showRounds($('round-log'),state.rounds,state.names);
 const items=[...(o.winner?[{names:state.names,rounds:state.rounds,at:null}]:[]),...state.history];
 $('history-count').textContent=String(items.length);const log=$('match-log');log.replaceChildren();
 if(!items.length)log.append(el('li','決着した対戦がここに残ります','empty'));
 for(const row of items){
  const w=scoreboard(row.rounds), li=el('li'), details=el('details'), title=el('summary',team('left',row.names)+' '+w.left+' 対 '+w.right+' '+team('right',row.names));
  const list=el('ol');showRounds(list,row.rounds,row.names);details.append(title,el('p',(row.at?new Date(row.at).toLocaleString('ja-JP')+' ・ ':'この試合 ・ ')+team(w.winner,row.names)+'の勝ち'),list);li.append(details);log.append(li);
 }
}
function record(side,kind){
 if(active||scoreboard(state.rounds).winner||state.rounds.length>=500)return;
 if(!(kind==='redo'&&side===null)&&!(isSide(side)&&pointsFor(kind)))return;
 state.rounds.push({side,kind});save();render();
}
document.querySelectorAll('[data-kind]').forEach(b=>b.addEventListener('click',()=>record(b.dataset.side,b.dataset.kind)));
$('redo').addEventListener('click',()=>record(null,'redo'));
$('undo').addEventListener('click',()=>{if(!active&&state.rounds.length){state.rounds.pop();save();render();}});
$('next').addEventListener('click',()=>{if(!scoreboard(state.rounds).winner||active)return;state.history.unshift({at:new Date().toISOString(),names:{...state.names},rounds:state.rounds.slice()});state.history.length=Math.min(40,state.history.length);state.rounds=[];save();render();});
$('swap').addEventListener('click',()=>{if(active||state.rounds.length)return;[state.names.left,state.names.right]=[state.names.right,state.names.left];for(const s of SIDES)$(s+'-name').value=state.names[s];save();render();});
const dialog=$('launch-dialog'), stage=$('launch-cancel');
function stop(){
 active=false; clearInterval(tickId); audio.pause();audio.currentTime=0;
 delete stage.dataset.phase;
 if(dialog.open)dialog.close();
 document.documentElement.classList.remove('launch-open');
 $('launch-hint').textContent=voiceOff?'音を再生できませんでした。画面でカウントできます。':'3・2・1 の掛け声を鳴らす';
 render();
}
$('launch').addEventListener('click',()=>{
 if(active){stop();return;}
 active=true;voiceOff=false;audio.currentTime=0;
 if(state.sound)audio.play().catch(()=>{voiceOff=true;});
 const started=performance.now(), played=state.sound, labels=['3','2','1','Go！Shoot！！'];let last=-1;render();
 dialog.showModal();document.documentElement.classList.add('launch-open');stage.focus({preventScroll:true});
 const step=()=>{
  // Use the audio playhead so browser audio startup delays don't shift the launch cue.
  const real=performance.now()-started;
  const elapsed=played && state.sound && !voiceOff && !audio.ended ? audio.currentTime*1000 : real;
  if(elapsed>=5400 || real>=7500){stop();return;}
  const i=Math.min(3,Math.floor(elapsed/1000));
  if(i!==last){last=i;stage.dataset.phase=String(i);$('launch-cue').textContent=labels[i];$('launch-live').textContent=i===3?'ゴーシュート！':labels[i];}
 };step();tickId=setInterval(step,16);
});
stage.addEventListener('click',()=>{if(active)stop();});
dialog.addEventListener('cancel',event=>{event.preventDefault();if(active)stop();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stop();});
$('status').after(Object.assign(el('p','このブラウザでは履歴を保存できません。','status'),{id:'storage-warning',hidden:true}));
render();
