var TVV=(function(){var lang='ko-KR';var sess=null;var notifyFn=null;var langBtns=[];function notify(msg,icon){if(notifyFn){try{notifyFn(msg,icon||'🎤');return;}catch(e){}}
try{console.log('[TVV]',msg);}catch(e){}}
function setNotify(fn){notifyFn=fn;}
function getSR(){try{return window.SpeechRecognition||window.webkitSpeechRecognition||null;}
catch(e){return null;}}
function sttOk(){return!!getSR();}
function inApp(){var ua=(navigator.userAgent||'');return/KAKAOTALK|Instagram|FBAN|FBAV|FB_IAB|NAVER\(inapp|Line\/|Twitter|Snapchat|everytime/i.test(ua);}
function isIOS(){return/iPad|iPhone|iPod/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
function langLabel(){return lang==='ko-KR'?'한':'EN';}
function why(){if(!window.isSecureContext){return'이 화면은 https가 아니라 음성 입력을 쓸 수 없습니다.<br>키보드의 🎤 마이크 키로 입력해 주세요.';}
if(inApp()){return'인앱 브라우저에서는 음성 인식이 막혀 있습니다.<br>Safari·Chrome으로 열면 🎤로 바로 말할 수 있어요. (지금은 키보드 🎤 마이크 키)';}
return'이 브라우저는 음성 인식을 지원하지 않습니다.<br>키보드의 🎤 마이크 키로 입력해 주세요.';}
function errMsg(code){if(code==='not-allowed'||code==='service-not-allowed'){return isIOS()?'마이크 권한이 꺼져 있습니다.<br>설정 › Safari › 마이크에서 허용하거나, 주소창의 🎤를 눌러 허용해 주세요.':'마이크 권한이 꺼져 있습니다.<br>주소창 옆 🎤 아이콘에서 허용해 주세요.';}
if(code==='audio-capture')return'마이크를 찾지 못했습니다. 다른 앱이 마이크를 쓰고 있지 않은지 확인해 주세요.';if(code==='network')return'음성 인식 서버에 연결하지 못했습니다. 잠시 뒤 다시 눌러 주세요.';if(code==='no-speech')return'아무 말도 들리지 않았습니다. 🎤를 누르고 조금 크게 말씀해 주세요.';if(code==='start')return'음성 인식을 시작하지 못했습니다. 잠시 뒤 다시 눌러 주세요.';return'음성 인식에 문제가 생겼습니다. 다시 눌러 주세요.';}
function setOn(s,on){try{if(s.btn){s.btn.classList.toggle('on',!!on);s.btn.setAttribute('aria-pressed',on?'true':'false');if(s.btn.__bar)s.btn.__bar.classList.toggle('on',!!on);}
if(s.ta)s.ta.classList.toggle('listening',!!on);}catch(e){}}
function paintLang(){for(var i=0;i<langBtns.length;i++){if(langBtns[i])langBtns[i].textContent=langLabel();}}
function glue(a,b){b=String(b||'').replace(/^\s+/,'');if(!b)return a;if(a&&!/^[,.;:!?)\]}\u3001\u3002]/.test(b))return a+' '+b;return a+b;}
function write(s,interim){var v=s.base+glue(s.said,interim);if(s.ta.value!==v)s.ta.value=v;}
function settle(s){if(s.inter){s.said=glue(s.said,s.inter);s.inter='';}
if(!s.said){if(s.ta.value!==s.orig)s.ta.value=s.orig;return;}
s.ta.value=(s.base+s.said).replace(/\s+$/,'');}
function start(btn,ta){if(!sttOk()){notify(why(),'🎤');return;}
if(sess)stop(sess);var tail=ta.value||'';var s={btn:btn,ta:ta,want:true,tried:0,said:'',inter:'',rec:null,timer:null,orig:tail,base:tail&&!/\s$/.test(tail)?tail+' ':tail};sess=s;run(s);}
function run(s,restart){var SR=getSR();if(!SR){end(s,restart?'':why());return;}
var rec;try{rec=new SR();}catch(e){end(s,why());return;}
rec.lang=lang;rec.interimResults=true;rec.continuous=false;rec.maxAlternatives=1;s.rec=rec;rec.onstart=function(){setOn(s,true);};rec.onresult=function(ev){var inter='';for(var i=ev.resultIndex;i<ev.results.length;i++){var r=ev.results[i];var t=r[0]?r[0].transcript:'';if(r.isFinal)s.said=glue(s.said,t);else inter+=t;}
s.inter=inter;setOn(s,true);write(s,inter);};rec.onerror=function(ev){var code=(ev&&ev.error)||'unknown';if(code==='aborted')return;s.rec=null;if(code==='no-speech'){s.want=false;setOn(s,false);settle(s);if(!s.said)notify(errMsg(code),'🎤');if(sess===s)sess=null;return;}
end(s,errMsg(code));};rec.onend=function(){s.rec=null;if(!s.want){setOn(s,false);return;}
s.tried++;if(s.tried>120){end(s);return;}
clearTimeout(s.timer);s.timer=setTimeout(function(){if(s.want)run(s,true);},160);};try{rec.start();}catch(e){end(s,restart?'':errMsg('start'));}}
function stop(s){if(!s)return;s.want=false;clearTimeout(s.timer);var rec=s.rec;s.rec=null;if(rec){try{rec.abort();}catch(e){}}
setOn(s,false);settle(s);if(sess===s)sess=null;}
function end(s,msg){s.want=false;clearTimeout(s.timer);var rec=s.rec;s.rec=null;if(rec){try{rec.abort();}catch(e){}}
setOn(s,false);settle(s);if(sess===s)sess=null;if(msg)notify(msg,'🎤');}
function stopAll(){if(sess)stop(sess);}
function toggleLang(){if(sess)stop(sess);lang=lang==='ko-KR'?'en-US':'ko-KR';paintLang();notify(lang==='ko-KR'?'음성 언어 · <b>한국어</b>':'음성 언어 · <b>English</b>','🌐');}
function bind(btn,ta){btn.addEventListener('click',function(){if(sess&&sess.btn===btn){stop(sess);return;}
if(!sttOk()){notify(why(),'🎤');return;}
start(btn,ta);});}
function attach(root){root=root||document;var nodes=root.querySelectorAll?root.querySelectorAll('textarea.memoIn, textarea[data-voice]'):[];for(var i=0;i<nodes.length;i++){var ta=nodes[i];if(ta.getAttribute('data-voice-mounted'))continue;ta.setAttribute('data-voice-mounted','1');var wrap=document.createElement('div');wrap.className='memoWrap';ta.parentNode.insertBefore(wrap,ta);wrap.appendChild(ta);var bar=document.createElement('div');bar.className='micWrap';wrap.appendChild(bar);var btn=document.createElement('button');btn.type='button';btn.className='micBtn'+(sttOk()?'':' na');btn.setAttribute('aria-label','음성으로 입력');btn.setAttribute('aria-pressed','false');btn.setAttribute('title','눌러서 말하면 글로 적힙니다');btn.innerHTML='<span class="mi">🎤</span><span class="lbl">듣는 중</span>';bar.appendChild(btn);var lngBtn=document.createElement('button');lngBtn.type='button';lngBtn.className='lngBtn';lngBtn.setAttribute('aria-label','음성 언어 바꾸기');lngBtn.setAttribute('title','한국어 / English 전환');lngBtn.textContent=langLabel();lngBtn.onclick=function(){toggleLang();};bar.appendChild(lngBtn);langBtns.push(lngBtn);btn.__bar=bar;bind(btn,ta);}}
return{attach:attach,stopAll:stopAll,stop:stop,sttOk:sttOk,why:why,setNotify:setNotify,lang:function(){return lang;},langLabel:langLabel,listening:function(){return!!sess;}};})();