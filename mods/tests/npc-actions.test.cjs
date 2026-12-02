const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const c={isPlayerEmbeddedInEditor:false,console:{warn(){},log(){}},bitsy:{log(){}}};vm.createContext(c);
for(const f of ['mods/editor/npc-actions.js','editor/script/engine/script.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const m=new c.Script(), i=m.CreateInterpreter(),u=m.CreateUtils();
for(const [name,label,desc,args,params] of c.Bitsy2NPCActions.actions){
 const block=u.CreateFunctionBlock(name,args), text=block.Serialize();
 const tree=i.Parse(text,'test'); assert.equal(tree.children[0].children[0].name,name); assert.equal(tree.Serialize(),text);
 let done=false;i.Interpret(text,()=>done=true);assert(done);
}
console.log('All eight NPC/player actions serialize, parse, and return safely in the real interpreter.');
