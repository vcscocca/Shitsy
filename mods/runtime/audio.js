var Bitsy2AudioRuntimeSource=function(){
 let config={}, current=null, session=0, queue=Promise.resolve(), music=null, sounds=new Set();
 const defaults={speed:72,pitch:64,throat:128,mouth:128};
 function read(){try{return JSON.parse(document.getElementById('exportedGameData').textContent.match(/^# BITSY2_AUDIO ([^\r\n]+)$/m)[1]);}catch(e){return {};}}
 function speak(text,force=false){const v=(config.voices||{})[current]||{};if(!force&&!(v.enabled??config.enabled))return; if(typeof SamJs!=='function'||!String(text).trim())return;const s=session; const settings={...defaults,...config.voice,...v};queue=queue.then(()=>{if(s===session)return new SamJs(settings).speak(String(text));}).catch(e=>console.warn('SAM:',e));}
 function play(name,loop){const asset=(config.assets||{})[name];if(!asset)return;if(loop&&music){music.pause();music=null;}const a=new Audio(asset);a.loop=loop;if(loop)music=a;else{sounds.add(a);a.addEventListener('ended',()=>sounds.delete(a),{once:true});}a.play().catch(e=>{sounds.delete(a);console.warn('Audio:',e);});}
 function register(map){map.samSpeak=(e,a,d)=>{speak(a[0],true);d(null);};map.audioPlay=(e,a,d)=>{play(a[0],false);d(null);};map.audioMusic=(e,a,d)=>{play(a[0],true);d(null);};map.audioStop=(e,a,d)=>{if(music){music.pause();music=null;}for(const s of sounds)s.pause();sounds.clear();d(null);};}
 function install(){config=read();const start=startDialog;startDialog=function(src,id){session++;current=id;return start.apply(this,arguments);};const end=onExitDialog;onExitDialog=function(){session++;return end.apply(this,arguments);};if(dialogBuffer){const add=dialogBuffer.AddText;dialogBuffer.AddText=function(text){const r=add.apply(this,arguments);speak(text);return r;};}}
 return {register,install,play};
};
