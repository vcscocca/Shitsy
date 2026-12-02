/* Shared authoring descriptors. Runtime execution is intentionally deferred. */
var Bitsy2NPCActions = (() => {
  const actions = [
    ['npcMove','move NPC','move NPC _',["left"],[{types:['text'],index:0,name:'direction'}]],
    ['npcChase','chase player','move toward player',[],[]],
    ['npcWander','wander','move randomly',[],[]],
    ['npcFlee','flee player','move away from player',[],[]],
    ['npcStalk','stalk player','stalk player (safe room IDs: _)',[""],[{types:['text'],index:0,name:'safe room IDs, comma separated'}]],
    ['npcPatrol','patrol','patrol route _',[""],[{types:['text'],index:0,name:'waypoints (empty = visual route)'}]],
    ['npcWait','wait','wait _ milliseconds',[500],[{types:['number','variable'],index:0,name:'milliseconds'}]],
    ['setRoomTile','change room tile','set room _ tile _,_ to _',["0",1,1,"0"],[{types:['text'],index:0,name:'room ID'},{types:['number','variable'],index:1,name:'x'},{types:['number','variable'],index:2,name:'y'},{types:['text'],index:3,name:'tile ID'}]],
    ['killPlayer','kill player','trigger death state',[],[]],
    ['respawnPlayer','respawn player','restore checkpoint or restart',[],[]],
    ['saveGame','save game','create checkpoint',[],[]],
    ['loadSave','load checkpoint','restore checkpoint',[],[]],
    ['samSpeak','SAM speak','speak _',["Hello"],[{types:['text'],index:0,name:'text'}]],
    ['audioPlay','play custom sound','play sound _',["sound"],[{types:['text'],index:0,name:'asset'}]],
    ['audioMusic','play custom music','loop music _',["music"],[{types:['text'],index:0,name:'asset'}]],
    ['audioStop','stop custom audio','stop custom audio',[],[]]
  ];
  function register(map) {
    for (const [name] of actions) map[name] = function(env,args,done) { console.warn(name+' is authoring-only in this build'); done(null); };
  }
  function describe(map) {
    for (const [name,label,desc,args,parameters] of actions) map[name]={GetName:()=>label,GetDescription:()=>desc,parameters};
  }
  return {actions,register,describe};
})();
