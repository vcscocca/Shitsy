/* Runtime is embedded into standalone games, not run in the editor. */
var Bitsy2NPCRuntimeSource = function() {
  'use strict';
  const actions = ['npcMove','npcChase','npcWander','npcFlee','npcWait','npcPatrol','npcStalk'];
  let records = new Map(), worldRef = null, elapsed = 0, deathRequested = false;
  let config={}, checkpoint=null, previousRoom=null, previousTile=null, fired=new Set(), queue=[], inDeath=false, request=null, saveKey=null;
  const copy=x=>JSON.parse(JSON.stringify(x));
  function snapshot(){
    return {actors:Object.fromEntries(Object.entries(sprite).map(([id,s])=>[id,{room:s.room,x:s.x,y:s.y,inventory:copy(s.inventory||{})}])),rooms:Object.fromEntries(Object.entries(room).map(([id,r])=>[id,copy(r)])),vars:Object.fromEntries(scriptInterpreter.GetVariableNames().map(k=>[k,scriptInterpreter.GetVariable(k)])),fired:[...fired]};
  }
  function save(){if(inDeath)return;checkpoint=snapshot();if(config.persistent)try{localStorage.setItem(saveKey,JSON.stringify(checkpoint));}catch(e){console.warn('Persistent checkpoint unavailable',e);}}
  function restore(){if(!checkpoint)return false;const c=checkpoint;if(!c.actors||!c.actors.A||!room[c.actors.A.room])return false;
    for(const [id,v] of Object.entries(c.actors))if(sprite[id])Object.assign(sprite[id],copy(v));
    for(const [id,v] of Object.entries(c.rooms))if(room[id])Object.assign(room[id],copy(v));
    for(const k of scriptInterpreter.GetVariableNames())if(!Object.prototype.hasOwnProperty.call(c.vars,k))scriptInterpreter.SetVariable(k,undefined);
    for(const [k,v] of Object.entries(c.vars))scriptInterpreter.SetVariable(k,v);
    fired=new Set(c.fired);inDeath=false;queue=[];request=null;deathRequested=false;
    state.room=player().room;initRoom(state.room);drawRoom(room[state.room],{redrawAll:true});
    previousRoom=state.room;previousTile=state.room+':'+player().x+','+player().y;
    for(const r of records.values()){r.busy=false;r.pending=null;r.touching=false;r.patrolIndex=0;r.patrolRoute=null;r.lastSeen=null;r.search=0;r.soundAt=0;r.pauseUntil=0;r.roamGoal=null;r.next=elapsed+r.interval;}
    return true;
  }
  function die(){if(typeof window!=="undefined"&&window.Bitsy2DebugFlags?.invincible)return;const d=config.death;if(!d||!room[d.room]){startNarrating('You died.',true);return;}
    inDeath=true;queue=[];Object.assign(player(),{room:d.room,x:d.x,y:d.y});state.room=d.room;initRoom(d.room);drawRoom(room[d.room],{redrawAll:true});
    if(d.dialog&&dialog[d.dialog])startDialog(dialog[d.dialog].src,d.dialog);
  }
  function eventsTick(){
    if(request){const action=request;request=null;if(action==='save')save();else if(!restore()&&action==='respawn'){reset_cur_game();}return true;}
    if(inDeath)return true;
    const p=player(),tile=p.room+':'+p.x+','+p.y,entered=p.room!==previousRoom,moved=tile!==previousTile;
    previousRoom=p.room;previousTile=tile;
    for(const t of config.triggers||[]){if(t.room!==p.room||(t.once&&fired.has(t.id)))continue;if(t.kind==='room'?!entered:!moved||t.x!==p.x||t.y!==p.y)continue;
      if(t.once)fired.add(t.id);queue.push(t);}
    if(queue.length){const t=queue.shift();if(t.action==='save')save();else if(t.dialog&&dialog[t.dialog])startDialog(dialog[t.dialog].src,t.dialog);return true;}return false;
  }
  const dirs = {left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
  const steps = Object.values(dirs);
  const dist = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  function metadata(data,name,fallback) {
    const m = data.match(new RegExp('^# BITSY2_'+name+' ([^\\r\\n]+)$','m'));
    try { return m ? JSON.parse(m[1]) : fallback; } catch (_) { return fallback; }
  }
  function reset() {
    records = new Map(); worldRef = sprite; elapsed = 0; deathRequested = false;
    const data = typeof curGameData === 'string' ? curGameData : document.getElementById('exportedGameData').textContent;
    config=metadata(data,'EVENTS',{});previousRoom=null;previousTile=null;fired=new Set();queue=[];inDeath=false;request=null;checkpoint=null;
    let hash=2166136261;for(let i=0;i<data.length;i++)hash=Math.imul(hash^data.charCodeAt(i),16777619);saveKey='bitsy2.checkpoint.'+(hash>>>0);
    if(config.persistent)try{const saved=JSON.parse(localStorage.getItem(saveKey));if(saved&&saved.actors&&saved.rooms&&saved.vars&&Array.isArray(saved.fired))checkpoint=saved;}catch(_){}
    const types = metadata(data,'NPC_TYPES',[]), settings=metadata(data,'NPC_SETTINGS',{}), links=metadata(data,'SPRITE_LINKS',{});
    if (!Array.isArray(types)) return;
    for (const id of Object.keys(sprite)) {
      const root = links[id] || id, config = settings[root] && {...settings[root], ...(settings[root].overrides||{})[id]};
      if (id === 'A' || !types.includes(root) || !config ) continue;
      const src=dialog[config.movementDialog] && dialog[config.movementDialog].src;
      const interval=Math.max(100,Math.min(10000,Number(config.interval)||500));
      const r={id,interval,next:interval,pending:null,busy:false,room:null,script:'__b2_npc_'+id,valid:true, touching:false, contactDialog:config.contactDialog, contact:config.contact, movement:!!src,offscreen:false,patrolIndex:0,patrolRoute:null, opts:config, lastSeen:null, search:0, soundAt:0};
      records.set(id,r);
      if(!src)continue;
      try {
        const tree=scriptInterpreter.Parse(src,r.script);
        // Movement runs in the gameplay interpreter but cannot open dialogue, change rooms, or end the game.
        const allowed=new Set([...actions,'say','br','item']);
        function inspect(node){ if(node.type==='function'&&node.name==='npcStalk')r.offscreen=true; if(node.type==='undefined'||(node.type==='function'&&!allowed.has(node.name)))r.valid=false; if(node.args)for(const a of node.args)a.VisitAll({Visit:inspect}); }
        tree.VisitAll({Visit:inspect});
        if(!r.valid) { console.warn('Bitsy 2: unsupported movement script for NPC '+id); continue; }
        scriptInterpreter.Compile(r.script,src); records.set(id,r);
      } catch(e){console.warn('Bitsy 2: NPC script could not compile',id,e);}
    }
  }
  function free(s,x,y) {
    return x>=0 && y>=0 && x<bitsy.MAP_SIZE && y<bitsy.MAP_SIZE && !isWall(x,y,s.room) && !Object.keys(sprite).some(id=>{const t=sprite[id];return t!==s&&t.room===s.room&&t.x===x&&t.y===y;});
  }
  function move(s,dx,dy) { const x=s.x+dx,y=s.y+dy; if(!free(s,x,y))return false; s.x=x;s.y=y;return true; }
  function choices(s){return steps.filter(([dx,dy])=>free(s,s.x+dx,s.y+dy));}
  function chase(s,p) {
    if(dist(s,p)<=1)return false;
    // BFS to a walkable tile next to the player. Never walk through actors or walls.
    const queue=[{x:s.x,y:s.y,first:null}], seen=new Set([s.x+','+s.y]);
    for(let i=0;i<queue.length;i++){
      const n=queue[i];if(n.first&&dist(n,p)===1)return move(s,...n.first);
      for(const step of steps){const x=n.x+step[0],y=n.y+step[1],key=x+','+y;if(seen.has(key)||!free(s,x,y))continue;seen.add(key);queue.push({x,y,first:n.first||step});}
    }
    return false;
  }
  // Route through actual walkable tiles and permitted exits, not the editor's visual layout.
  // Scripted exits may be locked by arbitrary dialogue: conservatively exclude them.
  function routeStep(s,goal,forbidden,across,blocked=new Set()) {
    const key=(r,x,y)=>r+':'+x+','+y;
    const q=[{room:s.room,x:s.x,y:s.y,first:null}], seen=new Set([key(s.room,s.x,s.y)]);
    const occupied=new Set(Object.values(sprite).filter(t=>t!==s&&t.room!=null).map(t=>key(t.room,t.x,t.y)));
    const walkable=(r,x,y)=>!!room[r]&&!forbidden.has(r)&&x>=0&&y>=0&&x<bitsy.MAP_SIZE&&y<bitsy.MAP_SIZE&&!isWall(x,y,r)&&!occupied.has(key(r,x,y));
    function enqueue(n,r,x,y){const k=key(r,x,y);if(seen.has(k)||!walkable(r,x,y))return;seen.add(k);const step={room:r,x,y};q.push({...step,first:n.first||step});}
    for(let i=0;i<q.length;i++){
      const n=q[i];if(goal(n))return n.first;
      for(const [dx,dy] of steps)enqueue(n,n.room,n.x+dx,n.y+dy);
      if(across)for(const e of room[n.room].exits||[]){if(blocked.has(n.room+':'+e.x+','+e.y)||e.x!==n.x||e.y!==n.y||e.dlg||(e.property&&e.property.locked)||!e.dest)continue;enqueue(n,e.dest.room,e.dest.x,e.dest.y);}
    }
    return null;
  }
  function applyStep(s,step){if(!step)return false;Object.assign(s,step);return true;}
  function patrol(s,r,raw){
    const route=String(raw||'').trim();
    if(r.patrolRoute!==route){r.patrolRoute=route;r.patrolIndex=0;}
    const points=route.split(';').map(v=>v.trim().match(/^(\d+)\s*,\s*(\d+)$/)).filter(Boolean).map(m=>({x:Number(m[1]),y:Number(m[2])})).filter(p=>p.x<bitsy.MAP_SIZE&&p.y<bitsy.MAP_SIZE&&!isWall(p.x,p.y,s.room));
    if(!points.length)return false;
    r.patrolIndex%=points.length;
    if(dist(s,points[r.patrolIndex])===0){r.patrolIndex=(r.patrolIndex+1)%points.length;if(r.opts.patrolPause>0){r.pauseUntil=elapsed+r.opts.patrolPause;return false;}}
    const p=points[r.patrolIndex];return applyStep(s,routeStep(s,n=>n.room===s.room&&dist(n,p)===0,new Set(),false));
  }
  function visible(s,p,r){
    if(s.room!==p.room||dist(s,p)>r.opts.detectionRange)return false;
    if(!r.opts.lineOfSight)return true;
    let x=s.x,y=s.y,dx=Math.abs(p.x-x),dy=-Math.abs(p.y-y),sx=x<p.x?1:-1,sy=y<p.y?1:-1,err=dx+dy;
    while(x!==p.x||y!==p.y){const e=2*err;if(e>=dy){err+=dy;x+=sx;}if(e<=dx){err+=dx;y+=sy;}if(isWall(x,y,s.room))return false;}return true;
  }
  function stalk(s,p,raw,r){
    const o=r.opts, forbidden=new Set([...String(raw||'').split(',').map(v=>v.trim()).filter(Boolean),...(o.safeRooms||[])]), blocked=new Set(o.blockedExits||[]);
    if(config.death)forbidden.add(config.death.room);
    if(forbidden.has(s.room))return false;
    if(!o.detectionRange){if(forbidden.has(p.room))return false;return applyStep(s,routeStep(s,n=>n.room===p.room&&dist(n,p)===1,forbidden,true,blocked));}
    if(!forbidden.has(p.room)&&visible(s,p,r)){r.roamGoal=null;r.lastSeen={room:p.room,x:p.x,y:p.y};r.search=Number(o.searchSteps)||8;}
    if(r.lastSeen){const g=r.lastSeen;const step=routeStep(s,n=>n.room===g.room&&dist(n,g)<=(visible(s,p,r)?1:0),forbidden,true,blocked);if(step)return applyStep(s,step);if(visible(s,p,r))return false;r.lastSeen=null;}
    if(r.search>0)r.search--; // search locally, then resume wandering through allowed exits
    const exits=(room[s.room].exits||[]).filter(e=>!e.dlg&&!e.property?.locked&&!forbidden.has(e.dest.room)&&!blocked.has(s.room+':'+e.x+','+e.y));
    if(!r.search){if(!r.roamGoal&&exits.length&&Math.random()<0.35)r.roamGoal={...exits[Math.floor(Math.random()*exits.length)].dest};if(r.roamGoal){const g=r.roamGoal,step=routeStep(s,n=>n.room===g.room&&n.x===g.x&&n.y===g.y,forbidden,true,blocked);if(step)return applyStep(s,step);r.roamGoal=null;}}
    const a=choices(s);return a.length?move(s,...a[Math.floor(Math.random()*a.length)]):false;
  }
  function proximity(r,s){const o=r.opts,p=player();if(!o.proximityAudio||elapsed<r.soundAt)return;const near=s.room===p.room?dist(s,p)<=(o.audioRange||5):(room[s.room].exits||[]).some(e=>e.dest.room===p.room);if(!near)return;r.soundAt=elapsed+Math.max(250,o.audioInterval||1000);if(typeof Bitsy2AudioRuntime!=='undefined'&&Bitsy2AudioRuntime.play)Bitsy2AudioRuntime.play(o.proximityAudio,false);}
  function execute(name,env,args,done) {
    const s=env.GetObject && env.GetObject(), r=s&&records.get(s.id);
    if(!r||!r.busy||sprite[s.id]!==s){done(null);return;}
    const p=player(); let moved=false;
    if(name==='npcMove'){const d=dirs[String(args[0]).toLowerCase()];if(d)moved=move(s,...d);}
    else if(name==='npcChase'&&s.room===p.room)moved=chase(s,p);
    else if(name==='npcPatrol')moved=patrol(s,r,args[0]||r.opts.patrolRoute);
    else if(name==='npcStalk')moved=stalk(s,p,args[0],r);
    else if(name==='npcWander'){const a=choices(s);if(a.length)moved=move(s,...a[Math.floor(Math.random()*a.length)]);}
    else if(name==='npcFlee'){const a=choices(s).sort((a,b)=>dist({x:s.x+b[0],y:s.y+b[1]},p)-dist({x:s.x+a[0],y:s.y+a[1]},p));if(a.length&&dist({x:s.x+a[0][0],y:s.y+a[0][1]},p)>dist(s,p))moved=move(s,...a[0]);}
    else if(name==='npcWait'){r.pending={at:elapsed+Math.max(0,Math.min(60000,Number(args[0])||0)),done};return;}
    if(moved)proximity(r,s);
    if(moved&&room[state.room])drawRoom(room[state.room],{redrawAll:true});
    done(moved);
  }
  function register(map){
    for(const name of ['saveGame','loadSave','respawnPlayer'])map[name]=(env,args,done)=>{request=name==='saveGame'?'save':name==='loadSave'?'load':'respawn';done(null);};
    map.setRoomTile=(env,args,done)=>{const [rid,x,y,id]=[String(args[0]),Number(args[1]),Number(args[2]),String(args[3])];if(room[rid]&&Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<bitsy.MAP_SIZE&&y<bitsy.MAP_SIZE&&(id==='0'||tile[id])){room[rid].tilemap[y][x]=id;if(state.room===rid)drawRoom(room[rid],{redrawAll:true});}done(null);};
    map.killPlayer=(env,args,done)=>{deathRequested=true;done(null);};
    for(const name of actions)map[name]=(env,args,done)=>execute(name,env,args,done);
    // Native visual builder inserts line breaks between actions. Suppress only NPC movement text.
    for(const name of ['say','br']){const original=map[name];map[name]=function(env,args,done){const s=env.GetObject&&env.GetObject();const r=s&&records.get(s.id);if(r&&r.busy&&sprite[s.id]===s)done(null);else original(env,args,done);};}
  }
  function tick(dt){
    if(!isGameLoaded||!scriptInterpreter)return;
    if(worldRef!==sprite)reset();
    if(isNarrating||isEnding||isDialogMode||(dialogBuffer&&dialogBuffer.IsActive())||(transition&&transition.IsTransitionActive()))return;
    if(deathRequested){deathRequested=false;if(!inDeath)die();return;}
    if(eventsTick())return;
    // Trigger once per approach, including stationary NPCs. No trigger for ordinary sprites.
    function contact(r,s){
      const p=player(), touching=s.room===p.room&&s.x>=0&&s.y>=0&&dist(s,p)<=1;
      if(!touching){r.touching=false;return false;}
      if(r.touching)return false;
      r.touching=true;
      const id=r.contactDialog;
      if(id&&dialog[id]){startDialog(dialog[id].src,id);return true;}
      if(r.contact==='death'){deathRequested=true;return true;}
      if(r.contact==='dialogue'&&s.dlg&&dialog[s.dlg]){startDialog(dialog[s.dlg].src,s.dlg);return true;}
      return false;
    }
    for(const r of records.values()){const s=sprite[r.id];if(s&&contact(r,s))return;}
    if(typeof window!=="undefined"&&window.Bitsy2DebugFlags?.freeze)return;
    elapsed+=Math.max(0,Math.min(250,Number(dt)||16));
    for(const r of records.values()){
      const s=sprite[r.id];if(!s||(!r.offscreen&&s.room!==state.room)||!room[s.room]||s.x<0||s.y<0)continue;
      if(r.pending){if(elapsed>=r.pending.at){const p=r.pending;r.pending=null;p.done(null);}continue;}
      if(!r.movement||!r.valid||r.busy||elapsed<r.next||elapsed<(r.pauseUntil||0))continue;
      r.busy=true;
      try{scriptInterpreter.Run(r.script,()=>{r.busy=false;r.next=elapsed+r.interval;},s);}catch(e){r.busy=false;r.next=Infinity;console.warn('Bitsy 2 NPC movement failed',r.id,e);}
      if(contact(r,s))return;
    }
  }
  function install(){const previous=window.startExportedGame;window.startExportedGame=function(){const result=previous.apply(this,arguments);const update=bitsy._update;bitsy._update=function(dt){const result=update.apply(this,arguments);try{tick(dt);}catch(e){console.warn('Bitsy 2 NPC tick failed',e);records.clear();worldRef=sprite;}return result;};return result;};}
  return {register,install,tick};
};
