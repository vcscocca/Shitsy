/* Native Game menu project files. Browser storage remains a recovery fallback. */
var Bitsy2Projects=(()=>{
 let name='',last='',busy=false,loading=false,autosave=false;
 function data(){return JSON.stringify({format:'bitsy2-project',version:1,data:serializeWorld(),template:Bitsy2.getTemplate()});}
 function detach(){if(loading)return;name='';last='';if(window.Bitsy2Files)window.Bitsy2Files.detach().catch(console.warn);}
 async function save(as=false,quiet=false){if(busy||isPlayMode)return;busy=true;try{const raw=data();if(quiet&&raw===last)return;const result=await Bitsy2Files.save(raw,as);if(result){name=result.name;last=raw;gameTool.menu.update();}}catch(e){if(!quiet)alert('Project save failed: '+e.message);else console.warn(e);}finally{busy=false;}}
 async function open(){if(busy||isPlayMode||!confirm('Open another project? Save your current work first.'))return;busy=true;try{const r=await Bitsy2Files.open();if(!r)return;const p=JSON.parse(r.raw);if(p.template)Bitsy2Template.extract(p.template);loading=true;Bitsy2.setTemplate(p.template);Store.set('game_data',p.data);on_game_data_change();name=r.name;last=data();}catch(e){alert('Project load failed: '+e.message);}finally{loading=false;busy=false;gameTool.menu.update();}}
 function menu(tool){if(!window.Bitsy2Files)return;tool.menu.push({control:'group',text:name||'local project',direction:'column',icon:'shitsy_save',expandable:true,open:true});for(const [text,onclick] of [['open project',open],['save project',()=>save()],['save project as…',()=>save(true)]])tool.menu.push({control:'button',text,onclick});tool.menu.push({control:'toggle',id:'b2AutoSave',text:'autosave every minute',checked:autosave,onclick:e=>{autosave=e.target.checked;Store.set('bitsy2.autosave',autosave);}});tool.menu.pop({control:'group'});}
 window.addEventListener('load',()=>{autosave=!!Store.get('bitsy2.autosave',false);setInterval(()=>{if(autosave&&name&&!busy&&!isPlayMode)save(false,true);},60000);});
 return {menu,detach,save};
})();
