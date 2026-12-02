/* Bounded snapshot history, including serialized mod metadata. */
var ShitsyHistory=(()=>{
 function create(limit=40,budget=24*1024*1024){let entries=[],index=-1;const size=()=>entries.reduce((n,v)=>n+v.length*2,0);return {reset(v){entries=[v];index=0;},push(v){if(entries[index]===v)return;entries.splice(index+1);entries.push(v);index=entries.length-1;while(entries.length>1&&(entries.length>limit||size()>budget)){entries.shift();index--;}},undo(){return index>0?entries[--index]:null;},redo(){return index+1<entries.length?entries[++index]:null;},current(){return entries[index];},canUndo(){return index>0;},canRedo(){return index+1<entries.length;}};}
 if(typeof module!=='undefined')return {create};
 const history=create();let restoring=false,ready=false,timer=null,loading=false,gesture=false;
 const snapshot=()=>serializeWorld();
 function flush(){clearTimeout(timer);timer=null;if(ready&&!restoring&&!loading&&!isPlayMode)history.push(snapshot());}
 function schedule(){if(!ready||restoring||loading||isPlayMode||gesture)return;clearTimeout(timer);timer=setTimeout(flush,300);}
 function reset(){clearTimeout(timer);timer=null;if(ready&&!isPlayMode)history.reset(snapshot());}
 function restore(dir){if(!ready||restoring||isPlayMode)return;flush();const previous=history.current(),next=history[dir]();if(next===null)return;const rid=roomTool.getSelected();restoring=true;try{Store.set('game_data',next);on_game_data_change();if(room[rid])roomTool.select(rid);}catch(e){console.error(e);history[dir==='undo'?'redo':'undo']();Store.set('game_data',previous);on_game_data_change();alert('History restore failed; previous snapshot restored.');}finally{restoring=false;}}
 function menu(tool){tool.menu.push({control:'group',text:'edit history'});tool.menu.push({control:'button',text:'undo (Ctrl+Z)',onclick:()=>restore('undo')});tool.menu.push({control:'button',text:'redo (Ctrl+Y)',onclick:()=>restore('redo')});tool.menu.pop({control:'group'});}
 window.addEventListener('load',()=>{ready=true;reset();const refresh=refreshGameData;refreshGameData=function(){const r=refresh.apply(this,arguments);schedule();return r;};const load=on_game_data_change;on_game_data_change=function(){if(restoring)return load.apply(this,arguments);loading=true;try{return load.apply(this,arguments);}finally{loading=false;reset();}};const template=Bitsy2.setTemplate;Bitsy2.setTemplate=function(){const r=template.apply(this,arguments);reset();return r;};
 document.addEventListener('pointerdown',()=>{if(!isPlayMode){flush();gesture=true;}},true);window.addEventListener('pointerup',()=>{gesture=false;schedule();},true);window.addEventListener('pointercancel',()=>{gesture=false;schedule();},true);window.addEventListener('blur',()=>{gesture=false;schedule();});
 document.addEventListener('keydown',e=>{if(isPlayMode||!(e.ctrlKey||e.metaKey)||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable=true]'))return;const k=e.key.toLowerCase();if(k==='z'||k==='y'){e.preventDefault();restore(k==='y'||e.shiftKey?'redo':'undo');}},true);});
 return {create,menu};
})();
if(typeof module!=='undefined')module.exports=ShitsyHistory;
