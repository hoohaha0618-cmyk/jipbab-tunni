var TVS=(function(){var KEY='jipbab_tunni_v1';function pad(n){return('0'+n).slice(-2);}
function dstr(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function today(){var n=new Date();return new Date(n.getFullYear(),n.getMonth(),n.getDate());}
function cycleDate(now){var n=now||new Date();var d=new Date(n.getFullYear(),n.getMonth(),n.getDate(),15,0,0);var diff=(d.getDay()-5+7)%7;d.setDate(d.getDate()-diff);if(n<d)d.setDate(d.getDate()-7);return d;}
function cycleKey(){return dstr(cycleDate());}
function cycleLabel(){var d=cycleDate();return(d.getMonth()+1)+'월 '+d.getDate()+'일(금) 15:00 제안';}
function nextCycleLabel(){var d=cycleDate();d.setDate(d.getDate()+7);return(d.getMonth()+1)+'월 '+d.getDate()+'일(금) 15:00';}
function seed(){return{v:1,approvals:{menu:{date:null,status:'pending',memo:'',plan:null}},plans:{menu:null},history:[],ceoMemo:[],startedAt:dstr(today())};}
var S;var RESET=false;try{RESET=(typeof location!=='undefined'&&/[?&]reset=1/.test(location.search));}catch(e){}
try{var raw=RESET?null:localStorage.getItem(KEY);S=raw?JSON.parse(raw):seed();}catch(e){S=seed();}
if(!S||!S.approvals)S=seed();if(!S.approvals.menu)S.approvals.menu={date:null,status:'pending',memo:'',plan:null};if(!S.plans)S.plans={menu:null};if(!S.history)S.history=[];if(!S.ceoMemo)S.ceoMemo=[];if(S.approvals.menu&&S.approvals.menu.date&&S.approvals.menu.cycle!==cycleKey()){S.approvals.menu={date:null,status:'pending',memo:'',plan:null,cycle:cycleKey()};S.plans={menu:null};}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
save();function dateLabel(d){var dd=d||today();var w=['일','월','화','수','목','금','토'][dd.getDay()];return(dd.getMonth()+1)+'월 '+dd.getDate()+'일 ('+w+')';}
var DESK_META={menu:{name:'주말 집밥 결재',emoji:'🗂️',short:'이번 주말 A·B·C안'}};function approvalOf(id){var a=S.approvals[id];var ck=cycleKey();if(!a||a.cycle!==ck){return{id:id,status:'pending',memo:'',plan:planOf(id),date:dstr(cycleDate()),cycle:ck,meta:DESK_META[id]};}
return{id:id,status:a.status,memo:a.memo||'',plan:a.plan||planOf(id),date:a.date,cycle:a.cycle,meta:DESK_META[id]};}
function setApproval(id,status,memo,plan){var usePlan=(plan!==undefined&&plan!==null)?plan:planOf(id);if(!usePlan)usePlan=planOf(id);S.approvals[id]={date:dstr(today()),cycle:cycleKey(),status:status,memo:memo||'',plan:usePlan||null};S.history.push({date:dstr(today()),cycle:cycleKey(),desk:id,status:status,memo:memo||'',plan:usePlan||null});S.history=S.history.slice(-60);save();return approvalOf(id);}
function planList(desk){if(desk==='menu')return MENU_PLANS;return[];}
function planOf(desk){if(S.plans&&S.plans[desk])return S.plans[desk];var a=S.approvals&&S.approvals[desk];if(a&&a.cycle===cycleKey()&&a.plan)return a.plan;return null;}
function planInfo(desk,id){var l=planList(desk);for(var i=0;i<l.length;i++)if(l[i].id===id)return l[i];return null;}
function setDeskPlan(desk,id){if(!S.plans)S.plans={menu:null};S.plans[desk]=id;if(!S.approvals[desk]||S.approvals[desk].cycle!==cycleKey()){S.approvals[desk]={date:dstr(cycleDate()),cycle:cycleKey(),status:'pending',memo:'',plan:id};}else{S.approvals[desk].plan=id;}
save();return id;}
function pendingCount(){return approvalOf('menu').status==='pending'?1:0;}
function approvedCount(){return approvalOf('menu').status==='approved'?1:0;}
function statusKo(st){return st==='approved'?'승인':st==='hold'?'보류':st==='revise'?'수정 요청':'결재 대기';}
function recipeById(id){if(typeof RECIPES==='undefined')return null;for(var i=0;i<RECIPES.length;i++)if(RECIPES[i].id===id)return RECIPES[i];return null;}
function recipesByTeam(team){return RECIPES.filter(function(r){return r.team===team;});}
function categories(){var out=[];RECIPES.forEach(function(r){if(out.indexOf(r.category)<0)out.push(r.category);});return out;}
function briefing(){var ap=approvalOf('menu');return TEAM_REPORTS.map(function(t){return{id:t.id,emoji:t.emoji,name:t.name,headline:t.headline,sub:t.sub,note:t.note,up:t.up,approval:ap};});}
function menuSummary(){return MENU_PLANS.map(function(p){return{id:p.id,emoji:p.emoji,name:p.name,time:p.time,badge:p.badge,rec:p.rec};});}
function money(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');}
function ceoMemoAdd(text){var t=(text||'').trim();if(!t)return null;var e={date:dstr(today()),text:t};S.ceoMemo.push(e);S.ceoMemo=S.ceoMemo.slice(-30);save();return e;}
var FG_BANDS=[{max:25,ko:'차가운 냉장고',en:'Empty Fridge',color:'#FF5F5F',glow:'rgba(255,95,95,.55)'},{max:45,ko:'귀찮은 날',en:'Lazy Day',color:'#FFA33C',glow:'rgba(255,163,60,.55)'},{max:55,ko:'평범',en:'Neutral',color:'#F2C877',glow:'rgba(242,200,119,.5)'},{max:75,ko:'집밥 땡김',en:'Cooking Mood',color:'#5BD98C',glow:'rgba(91,217,140,.5)'},{max:101,ko:'면 요리',en:'Noodle Craving',color:'#2FCF8B',glow:'rgba(47,207,139,.6)'}];function fgTone(score,fg){var s=Number(score);if(!isFinite(s))s=50;s=Math.max(0,Math.min(100,s));var b=FG_BANDS[FG_BANDS.length-1];for(var i=0;i<FG_BANDS.length;i++)if(s<FG_BANDS[i].max){b=FG_BANDS[i];break;}
var same=fg&&fg.score!=null&&Math.abs(Math.round(Number(fg.score))-Math.round(s))<0.5;return{ko:same&&fg.ratingKo?fg.ratingKo:b.ko,en:same&&fg.label?fg.label:b.en,color:b.color,glow:b.glow};}
function fgData(){var fg=(typeof fearGreed!=='undefined'&&fearGreed&&typeof fearGreed==='object')?fearGreed:null;var score=fg&&fg.score!=null?Number(fg.score):50;if(!isFinite(score))score=50;score=Math.max(0,Math.min(100,score));return{score:score,shown:Math.round(score),tone:fgTone(score,fg),label:fg&&fg.label?fg.label:'Neutral',ratingKo:fg&&fg.ratingKo?fg.ratingKo:'평범',previousClose:fg&&fg.previousClose!=null?Number(fg.previousClose):null,weekAgo:null,monthAgo:null,yearAgo:null,updatedAt:fg&&fg.updatedAt?fg.updatedAt:'',asOf:'',source:'집밥 뚜니 오피스 주말 입맛 지수'};}
return{S:S,save:save,dstr:dstr,today:today,dateLabel:dateLabel,cycleDate:cycleDate,cycleKey:cycleKey,cycleLabel:cycleLabel,nextCycleLabel:nextCycleLabel,approvalOf:approvalOf,setApproval:setApproval,pendingCount:pendingCount,approvedCount:approvedCount,statusKo:statusKo,DESK_META:DESK_META,planList:planList,planOf:planOf,planInfo:planInfo,setDeskPlan:setDeskPlan,recipeById:recipeById,recipesByTeam:recipesByTeam,categories:categories,briefing:briefing,menuSummary:menuSummary,money:money,ceoMemoAdd:ceoMemoAdd,fgTone:fgTone,fearGreed:fgData};})();