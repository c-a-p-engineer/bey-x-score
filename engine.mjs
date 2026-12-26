export const FINISH=Object.freeze(Object.fromEntries(Object.entries({spin:['スピンフィニッシュ',1],over:['オーバーフィニッシュ',2],burst:['バーストフィニッシュ',2],xtreme:['エクストリームフィニッシュ',3]}).map(([k,[label,points]])=>[k,Object.freeze({label,points})])));
export const TARGET=4;
export const isSide=(side)=>side==='left'||side==='right';
export const pointsFor=(kind)=>kind==='penalty'?1:Object.hasOwn(FINISH,kind)?FINISH[kind].points:0;
export function scoreboard(rounds){
 const out={left:0,right:0,winner:null};
 for(const r of rounds){if(out.winner)break;if(!r||!isSide(r.side))continue;out[r.side]+=pointsFor(r.kind);if(out[r.side]>=TARGET)out.winner=r.side;}
 return out;
}
