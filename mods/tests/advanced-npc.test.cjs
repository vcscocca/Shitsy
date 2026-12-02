const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const c={console,isPlayerEmbeddedInEditor:false,bitsy:{MAP_SIZE:16,log(){}},state:{room:'0'},isGameLoaded:true,isNarrating:false,isEnding:false,isDialogMode:false,dialogBuffer:null,transition:null,drawRoom(){},isWall:(x,y,r)=>x===3&&y===2&&r==='0'};
vm.createContext(c);const read=f=>fs.readFileSync(f,'utf8');vm.runInContext(read('mods/runtime/npc.js')+'\nvar rt=Bitsy2NPCRuntimeSource();',c);vm.runInContext(read('editor/script/engine/script.js').replace('if (typeof Bitsy2NPCActions !== "undefined") Bitsy2NPCActions.register(functionMap);','rt.register(functionMap);'),c);c.scriptInterpreter=new c.Script().CreateInterpreter();
const metadata='# BITSY2_NPC_TYPES ["b"]\n# BITSY2_NPC_SETTINGS {"b":{"movementDialog":"m","interval":100}}\n';
function setup(src){c.curGameData=metadata;c.room={'0':{exits:[{x:4,y:2,dest:{room:'1',x:1,y:2}}]},'1':{exits:[{x:1,y:2,dest:{room:'0',x:4,y:2}},{x:6,y:2,dest:{room:'2',x:1,y:2}}]},'2':{exits:[]}};c.sprite={A:{id:'A',room:'0',x:10,y:10},b:{id:'b',room:'0',x:2,y:2}};c.player=()=>c.sprite.A;c.dialog={m:{src}};c.state.room='0';c.scriptInterpreter.ResetEnvironment();}
const tick=(n=1)=>{for(let i=0;i<n;i++)c.rt.tick(100);};
setup('{npcPatrol "2,2; 4,2"}');tick(4);assert.equal(c.sprite.b.x,4);assert.equal(c.sprite.b.y,2);tick(4);assert.equal(c.sprite.b.x,2);assert.equal(c.sprite.b.y,2);
setup('{npcStalk}');Object.assign(c.sprite.A,{room:'2',x:4,y:2});c.state.room='2';tick(30);assert.equal(c.sprite.b.room,'2');assert.equal(Math.abs(c.sprite.b.x-4)+Math.abs(c.sprite.b.y-2),1);
setup('{npcStalk "1"}');Object.assign(c.sprite.A,{room:'2',x:4,y:2});c.state.room='2';tick(30);assert.equal(c.sprite.b.room,'0');assert.equal(c.sprite.b.x,2);
setup('{npcStalk}');c.room['0'].exits[0].dlg='locked';Object.assign(c.sprite.A,{room:'1',x:4,y:2});c.state.room='1';tick(30);assert.equal(c.sprite.b.room,'0');
setup('{npcChase}');Object.assign(c.sprite.A,{room:'1',x:4,y:2});c.state.room='1';tick(30);assert.equal(c.sprite.b.x,2);
console.log('Patrol looping, wall avoidance, offscreen multi-room stalking, safe rooms, scripted-door restrictions and ordinary chase isolation passed');
function options(o){c.curGameData=metadata.replace('{"movementDialog":"m","interval":100}',JSON.stringify({movementDialog:'m',interval:100,...o}));}
setup('{npcStalk}');options({blockedExits:['0:4,2']});Object.assign(c.sprite.A,{room:'1',x:4,y:2});c.state.room='1';tick(30);assert.equal(c.sprite.b.room,'0');
setup('{npcPatrol}');options({patrolRoute:'2,2; 4,2',patrolPause:300});tick(3);assert.equal(c.sprite.b.x,2);tick(5);assert.equal(c.sprite.b.x,4);
setup('{npcStalk}');options({overrides:{b:{movementDialog:''}}});tick(10);assert.equal(c.sprite.b.x,2);assert.equal(c.sprite.b.y,2);
setup('{npcStalk}');options({detectionRange:8,lineOfSight:true});Object.assign(c.sprite.A,{x:2,y:5});tick(2);assert.equal(c.sprite.b.y,4);Object.assign(c.sprite.A,{room:'2',x:10,y:10});tick(1);assert.equal(c.sprite.b.room,'0');
console.log('Advanced settings: restricted exits, visual-route fallback, patrol pause, instance override and local detection passed');
