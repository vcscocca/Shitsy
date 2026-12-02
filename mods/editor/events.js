/* Native room-card event/checkpoint configuration. Dialogs use the existing editor. */
var Bitsy2Events=(()=>{
 let data={triggers:[],death:null,persistent:false},panel=null;
 const oldLoad=loadWorldFromGameData;
 loadWorldFromGameData=function(text){const r=oldLoad.apply(this,arguments);data={triggers:[],death:null,persistent:false};try{const m=text.match(/^# BITSY2_EVENTS ([^\r\n]+)$/m);if(m){const parsed=JSON.parse(m[1]);if(Array.isArray(parsed.triggers))data=parsed;}}catch(e){console.warn(e);}render();return r;};
 const active=()=>!!(data.death||data.persistent||data.triggers.length);
 const oldSerialize=serializeWorld;
 serializeWorld=function(){const s=oldSerialize.apply(this,arguments);return active()?s.replace(/(^# BITSY VERSION [^\r\n]+\r?\n)/m,(_,a)=>a+'# BITSY2_EVENTS '+JSON.stringify(data)+'\n'):s;};
 function changed(){refreshGameData();render();roomTool.menu.update();}
 function edit(id){if(id&&dialog[id]){alwaysShowDrawingDialog=document.getElementById('dialogAlwaysShowDrawingCheck').checked=false;openDialogTool(id,'roomPanel',true);}}
 function newDialog(name,src){const id=nextAvailableDialogId();dialog[id]={name,src};events.Raise('new_dialog',{id});return id;}
 function render(){if(!panel||panel.hidden)return;panel.replaceChildren();
 const add=(tag,text,parent=panel)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.appendChild(e);return e;};
 const button=(text,fn,parent=panel)=>{const b=add('button',text,parent);b.type='button';b.onclick=fn;return b;};
 const check=(text,value,fn,parent=panel)=>{const l=add('label','',parent),i=add('input','',l);i.type='checkbox';i.checked=value;i.onchange=()=>fn(i.checked);l.append(' '+text);};
 const select=(label,values,value,fn,parent=panel)=>{const l=add('label',label+' ',parent),e=add('select','',l);for(const [k,v] of values)e.add(new Option(v,k));e.value=value||'';e.onchange=()=>fn(e.value);};
 const dialogs=()=>[['','none'],...sortedDialogIdList().filter(id=>id!==titleDialogId).map(id=>[id,dialog[id].name||'dialog '+id])];
 add('strong','death state');
 if(!data.death||!room[data.death.room])button('create death room',()=>{const id=nextRoomId(),r=createRoomData(id);r.name='death state';r.tilemap=Array.from({length:bitsy.MAP_SIZE},()=>Array(bitsy.MAP_SIZE).fill('0'));room[id]=r;data.death={room:id,x:8,y:8,dialog:newDialog('death dialogue','You died.\n{respawnPlayer}')};changed();roomTool.select(id);});
 else{select('death room',sortedRoomIdList().map(id=>[id,room[id].name||'room '+id]),data.death.room,v=>{data.death.room=v;changed();});button('edit death room',()=>roomTool.select(data.death.room));button('choose spawn tile',()=>{roomTool.select(data.death.room);roomTool.onNextClick((id,x,y)=>{if(id===data.death.room&&!isWall(x,y,id)){Object.assign(data.death,{x,y});changed();}});});select('death dialogue',dialogs(),data.death.dialog,v=>{data.death.dialog=v;changed();});button('edit death dialogue',()=>edit(data.death.dialog));button('disable death room',()=>{data.death=null;changed();});}
 add('strong','checkpoints & events');check('persistent checkpoint (exported game)',data.persistent,v=>{data.persistent=v;changed();});
 function create(kind,action,id,x,y){const t={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),kind,action,room:id,x,y,once:false,dialog:''};if(action==='script')t.dialog=newDialog('event '+(room[id].name||id),' ');data.triggers.push(t);changed();}
 for(const [kind,action,label] of [['room','save','save on room entry'],['tile','save','save on tile'],['room','script','room entry event'],['tile','script','tile event']])button('+ '+label,()=>{if(kind==='room')create(kind,action,roomTool.getSelected());else roomTool.onNextClick((id,x,y)=>create(kind,action,id,x,y));});
 for(const t of data.triggers){const row=add('div','');row.className='controlBox b2-events';add('span',(room[t.room]?.name||'room '+t.room)+' · '+t.kind+(t.kind==='tile'?' '+t.x+','+t.y:'')+' · '+t.action,row);check('once',t.once,v=>{t.once=v;changed();},row);if(t.action==='script'){select('dialog',dialogs(),t.dialog,v=>{t.dialog=v;changed();},row);button('edit script',()=>edit(t.dialog),row);}button('remove',()=>{data.triggers=data.triggers.filter(a=>a!==t);changed();},row);}
 }
 function toggle(){if(!panel){panel=document.createElement('div');panel.className='controlBox b2-events';roomTool.mainElement.appendChild(panel);panel.hidden=true;}panel.hidden=!panel.hidden;render();}
 return {active,toggle,triggers:()=>data.triggers.slice()};
})();
