/* NPC category only. Native sprite records remain the storage and rendering format. */
var Bitsy2NPCEditor = (() => {
  'use strict';
  let ids = new Set();
  let settings = Object.create(null);
  const defaults = () => ({mode:'stationary', interval:500, movementDialog:'', contact:'none', contactDialog:''});
  function normalize(value) {
    const v = value || {}, d = defaults();
    if (['stationary','wander','patrol','chase','stalker','flee','script'].includes(v.mode)) d.mode=v.mode;
    if (Number.isFinite(Number(v.interval))) d.interval=Math.max(100,Math.min(10000,Math.round(Number(v.interval))));
    if (['none','dialogue','death','script'].includes(v.contact)) d.contact=v.contact;
    for (const k of ['movementDialog','contactDialog']) if (typeof v[k]==='string' && /^[a-z0-9]+$/.test(v[k])) d[k]=v[k];
    for(const k of ['patrolRoute','proximityAudio'])if(typeof v[k]==='string')d[k]=v[k];
    for(const k of ['patrolPause','detectionRange','searchSteps','audioRange','audioInterval'])if(Number.isFinite(Number(v[k])))d[k]=Math.max(0,Math.min(60000,Number(v[k])));
    if(v.lineOfSight)d.lineOfSight=true;
    for(const k of ['safeRooms','blockedExits'])if(Array.isArray(v[k]))d[k]=v[k].filter(x=>typeof x==='string');
    if(v.overrides&&typeof v.overrides==='object'){d.overrides={};for(const [id,o] of Object.entries(v.overrides))if(/^[a-z0-9]+$/.test(id)&&o&&typeof o==='object'){const clean={};for(const k of ['movementDialog','contactDialog','interval'])if(Object.prototype.hasOwnProperty.call(o,k))clean[k]=normalize({[k]:o[k]})[k];d.overrides[id]=clean;}}
    return d;
  }
  function getSettings(id) { return normalize(settings[id]); }
  function setSettings(id, value) { if (isNPC(id)) settings[id]=normalize(value); }

  const isNPC = id => ids.has(id);
  const list = npc => sortedSpriteIdList().filter(id => id !== 'A' && isNPC(id) === npc);
  function load(data) {
    ids = new Set(); settings = Object.create(null);
    const m = data.match(/^# BITSY2_NPC_TYPES ([^\r\n]+)$/m);
    if (m) try { const a = JSON.parse(m[1]); if (Array.isArray(a)) a.forEach(id => { if (typeof id === 'string' && id !== 'A' && sprite[id] && !Bitsy2Sprites.isInstance(id)) ids.add(id); }); } catch(e) { console.warn('Invalid NPC metadata', e); }
    const config = data.match(/^# BITSY2_NPC_SETTINGS ([^\r\n]+)$/m);
    if (config) try { const values=JSON.parse(config[1]); for (const id of ids) if (Object.prototype.hasOwnProperty.call(values,id)) setSettings(id,values[id]); } catch(e) { console.warn('Invalid NPC settings',e); }
  }
  function metadata(data) {
    ids = new Set([...ids].filter(id => sprite[id] && !Bitsy2Sprites.isInstance(id)));
    for (const id of Object.keys(settings)) if (!ids.has(id)) delete settings[id];
    return ids.size ? data.replace(/(^# BITSY VERSION [^\r\n]+\r?\n)/m, (_,s) => s+'# BITSY2_NPC_TYPES '+JSON.stringify([...ids])+'\n# BITSY2_NPC_SETTINGS '+JSON.stringify(settings)+'\n') : data;
  }
  const oldLoad = loadWorldFromGameData;
  loadWorldFromGameData = function(data) { const r = oldLoad.apply(this,arguments); load(data); return r; };
  const oldSerialize = serializeWorld;
  serializeWorld = function() { return metadata(oldSerialize.apply(this,arguments)); };
  const oldModeName = getCurPaintModeStr;
  getCurPaintModeStr = function() { return drawing && drawing.type === TileType.Sprite && isNPC(drawing.id) ? 'NPC' : oldModeName.apply(this,arguments); };
  const oldFind = openFindToolWithCurrentPaintCategory;
  openFindToolWithCurrentPaintCategory = function() { if (drawing && drawing.type === TileType.Sprite && isNPC(drawing.id)) openFindTool('NPC','paintPanel'); else oldFind.apply(this,arguments); };
  function updateRadio() { if (drawing && drawing.type === TileType.Sprite) document.getElementById(isNPC(drawing.id) ? 'paintOptionNPC' : 'paintOptionSprite').checked = true; }
  function select(id) {
    drawing = sprite[id]; spriteIndex = sortedSpriteIdList().indexOf(id);
    paintTool.curDrawingFrameIndex = 0; paintTool.reloadDrawing(); on_paint_sprite_ui_update();
    events.Raise('select_drawing', {id:drawing.id,type:drawing.type});
  }
  function create(imageData, npc = true, config) {
    const id = nextSpriteId(); makeSprite(id,imageData); if (npc) { ids.add(id); if(config) setSettings(id,config); } select(id); refreshGameData();
  }
  function open() { const a = list(true); if (a.length) select(a[0]); else create(); }
  const oldSprite = on_paint_sprite;
  on_paint_sprite = function() { const a = list(false); if (a.length) select(a[0]); else create(undefined,false); };
  const oldUI = on_paint_sprite_ui_update;
  on_paint_sprite_ui_update = function() { oldUI.apply(this,arguments); updateRadio(); };
  const oldReload = reloadSprite;
  reloadSprite = function() { oldReload.apply(this,arguments); updateRadio(); };
  function cycle(delta) {
    const npc = drawing && (isNPC(drawing.id) || (!sprite[drawing.id] && document.getElementById("paintOptionNPC").checked));
    const a = list(!!npc); if (!a.length) { if (npc) on_paint_avatar(); else create(undefined,false); return; }
    const i = a.indexOf(drawing.id); select(a[i < 0 ? (delta > 0 ? 0 : a.length-1) : (i+delta+a.length)%a.length]);
  }
  nextSprite = function() { cycle(1); };
  prevSprite = function() { cycle(-1); };
  const oldNew = newDrawing;
  newDrawing = function() { if (drawing && isNPC(drawing.id) && drawing.type === TileType.Sprite) create(); else oldNew.apply(this,arguments); };
  const oldDuplicate = duplicateDrawing;
  duplicateDrawing = function() { if (drawing && drawing.type === TileType.Sprite && isNPC(drawing.id)) create(copyDrawingData(getDrawingImageSource(drawing)),true,getSettings(drawing.id)); else oldDuplicate.apply(this,arguments); };
  // Native paint-card controls. No runtime or interpreter hooks in this increment.
  let panel;
  function refreshProperties() {
    if (!panel) return;
    const active = drawing && drawing.type === TileType.Sprite && isNPC(drawing.id);
    panel.hidden = !active;
    if (!active) return;
    const config = getSettings(drawing.id);
    panel.querySelector('[data-npc="interval"]').value=config.interval;
    for (const key of ['movementDialog','contactDialog']) {
      const select=panel.querySelector('[data-npc="'+key+'"]');
      select.replaceChildren(new Option('none',''));
      for (const id of sortedDialogIdList()) if (id !== titleDialogId && dialog[id]) select.add(new Option(dialog[id].name || 'dialog '+id,id));
      if (config[key] && !dialog[config[key]]) select.add(new Option('missing dialog '+config[key],config[key]));
      select.value=config[key];
    }
  }
  function initProperties() {
    const anchor=document.getElementById('animationOuter');
    if (!anchor || panel) return;
    panel=document.createElement('div'); panel.className='controlBox'; panel.hidden=true;
    panel.classList.add('b2-npc-scripts');
    panel.innerHTML=`<div>NPC scripts</div>
      <div class="b2-npc-script-row"><label>movement script <select data-npc="movementDialog"></select></label><button type="button" data-npc-edit="movementDialog">edit</button><button type="button" data-npc-new="movementDialog">new</button></div>
      <div><label>movement interval (ms) <input data-npc="interval" type="number" min="100" max="10000" step="50" style="width:80px"></label></div>
      <div class="b2-npc-script-row"><label>contact script <select data-npc="contactDialog"></select></label><button type="button" data-npc-edit="contactDialog">edit</button><button type="button" data-npc-new="contactDialog">new</button></div>
      <small>Use dialog above for interaction. Move, chase, wander, flee and wait run during play. Contact scripts run once when the player comes within one tile. Patrol uses x,y waypoints separated by semicolons. Stalk follows ordinary exits across rooms; optionally specify comma-separated safe room IDs.</small>`;
    anchor.insertAdjacentElement('beforebegin',panel);
    for (const el of panel.querySelectorAll('[data-npc]')) el.addEventListener('change',()=>{
      if (!drawing || !isNPC(drawing.id)) return;
      const config=getSettings(drawing.id); config[el.dataset.npc]=el.value; if(el.dataset.npc==='movementDialog') config.mode=el.value?'script':'stationary'; if(el.dataset.npc==='contactDialog') config.contact=el.value?'script':'none'; setSettings(drawing.id,config); refreshGameData(); refreshProperties();
    });
    for (const el of panel.querySelectorAll('[data-npc-edit]')) el.onclick=()=>{
      if (!drawing || !isNPC(drawing.id)) return;
      const id=getSettings(drawing.id)[el.dataset.npcEdit]; if(id && dialog[id]) { alwaysShowDrawingDialog = document.getElementById('dialogAlwaysShowDrawingCheck').checked = false; openDialogTool(id,'paintPanel',true); }
    };
    for (const el of panel.querySelectorAll('[data-npc-new]')) el.onclick=()=>{
      if (!drawing || !isNPC(drawing.id)) return;
      const key=el.dataset.npcNew, id=nextAvailableDialogId(), config=getSettings(drawing.id);
      dialog[id]={src:' ',name:(drawing.name || 'NPC '+drawing.id)+' '+(key==='movementDialog'?'movement':'contact')}; config[key]=id; if(key==='movementDialog') config.mode='script'; else config.contact='script'; setSettings(drawing.id,config);
      refreshGameData(); events.Raise('new_dialog',{id}); alwaysShowDrawingDialog = document.getElementById('dialogAlwaysShowDrawingCheck').checked = false; openDialogTool(id,'paintPanel',true); refreshProperties();
    };
    const advanced=document.createElement('details');advanced.innerHTML='<summary>advanced NPC configuration</summary>';panel.appendChild(advanced);
    advanced.ontoggle=()=>{if(advanced.open)renderAdvanced();};
    function renderAdvanced(){if(!advanced.open||!drawing||!isNPC(drawing.id))return;const root=drawing.id,c=getSettings(root);while(advanced.children.length>1)advanced.lastChild.remove();
      const add=(tag,text,parent=advanced)=>{const e=document.createElement(tag);e.textContent=text||'';parent.appendChild(e);return e;};
      const save=()=>{setSettings(root,c);refreshGameData();};
      const input=(label,key,def,type='number')=>{const l=add('label',label+' '),i=add('input','',l);i.type=type;i.value=c[key]??def;i.onchange=()=>{c[key]=type==='number'?Number(i.value):i.value;save();};};
      input('Detection range (0 = always tracks)','detectionRange',0);input('Search steps','searchSteps',8);input('Patrol pause (ms)','patrolPause',0);input('Footstep audio asset','proximityAudio','','text');input('Audio range','audioRange',5);input('Audio interval (ms)','audioInterval',1000);
      const los=add('label','Require line of sight '),ck=add('input','',los);ck.type='checkbox';ck.checked=!!c.lineOfSight;ck.onchange=()=>{c.lineOfSight=ck.checked;save();};
      for(const [label,key,options] of [['Safe rooms','safeRooms',Object.keys(room).map(id=>[id,room[id].name||id])],['Blocked exits','blockedExits',Object.entries(room).flatMap(([id,r])=>(r.exits||[]).map(e=>[id+':'+e.x+','+e.y,(r.name||id)+' → '+(room[e.dest.room]?.name||e.dest.room)+' ('+e.x+','+e.y+')']))]]){const l=add('label',label),sel=add('select','',l);sel.multiple=true;sel.size=4;for(const [id,name] of options){const op=new Option(name,id);op.selected=(c[key]||[]).includes(id);sel.add(op);}sel.onchange=()=>{c[key]=Array.from(sel.selectedOptions,o=>o.value);save();};}
      const refresh=add('button','refresh for current room / placements');refresh.onclick=renderAdvanced;add('strong','Patrol route (used by patrol action with empty route)');const route=add('div',c.patrolRoute||'No waypoints');const grid=add('canvas');grid.width=grid.height=192;grid.style.cssText='width:192px;max-width:100%;image-rendering:pixelated;cursor:crosshair';const ctx=grid.getContext('2d');const rid=roomTool.getSelected();function draw(){const points=(c.patrolRoute||'').split(';').filter(Boolean).map(t=>t.split(',').map(Number));for(let y=0;y<16;y++)for(let x=0;x<16;x++){ctx.fillStyle=isWall(x,y,rid)?'#6965a6':'#e9e7fa';ctx.fillRect(x*12,y*12,11,11);}ctx.strokeStyle='#da7040';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x*12+6,y*12+6):ctx.moveTo(x*12+6,y*12+6));ctx.stroke();points.forEach(([x,y],i)=>{ctx.fillStyle='#da7040';ctx.fillRect(x*12+2,y*12+2,8,8);ctx.fillStyle='white';ctx.font='8px sans-serif';ctx.fillText(i+1,x*12+3,y*12+9);});route.textContent=c.patrolRoute||'No waypoints';}draw();grid.onclick=e=>{const b=grid.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*16/b.width),y=Math.floor((e.clientY-b.top)*16/b.height);if(x<0||x>15||y<0||y>15||isWall(x,y,rid))return;c.patrolRoute=[c.patrolRoute,x+','+y].filter(Boolean).join('; ');draw();save();};const clear=add('button','clear route');clear.onclick=()=>{c.patrolRoute='';draw();save();};
      add('strong','Individual placement overrides');const instances=Object.values(sprite).filter(s=>s.room!=null&&Bitsy2Sprites.master(s)?.id===root);const pick=add('select');for(const s of instances)pick.add(new Option((room[s.room]?.name||s.room)+' '+s.x+','+s.y,s.id));const overrides=add('div');function show(){overrides.replaceChildren();const id=pick.value;if(!id)return;const o=(c.overrides||{})[id]||{};for(const k of ['movementDialog','contactDialog']){const l=add('label',k+' ',overrides),sel=add('select','',l);sel.add(new Option('inherit','@'));sel.add(new Option('none',''));for(const d of sortedDialogIdList())if(d!==titleDialogId)sel.add(new Option(dialog[d].name||d,d));sel.value=o[k]??'@';sel.onchange=()=>{c.overrides??={};c.overrides[id]??={};if(sel.value==='@')delete c.overrides[id][k];else c.overrides[id][k]=sel.value;save();};}}pick.onchange=show;show();
    }
    events.Listen('select_drawing',renderAdvanced);
    refreshProperties();
  }
  if (typeof window !== 'undefined') window.addEventListener('load',()=>setTimeout(()=>{
    initProperties(); events.Listen('select_drawing',refreshProperties); events.Listen('game_data_change',refreshProperties); events.Listen('dialog_update',refreshProperties);
    const reload=paintTool.reloadDrawing; paintTool.reloadDrawing=function(){ const result=reload.apply(this,arguments); refreshProperties(); return result; };
  },0));
  return {open,isNPC,list,select,getSettings,setSettings};
})();
