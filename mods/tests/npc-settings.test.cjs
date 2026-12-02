const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const sprite={A:{id:'A',type:'AVA'},a:{id:'a',type:'SPR'}};let n=0;const radios={paintOptionNPC:{},paintOptionSprite:{}};
const c={getCurPaintModeStr:()=>"sprite",openFindToolWithCurrentPaintCategory(){},openFindTool(id){c.filter=id},sprite,spriteIndex:0,drawing:sprite.a,TileType:{Sprite:'SPR'},Bitsy2Sprites:{isInstance:()=>false},sortedSpriteIdList:()=>Object.keys(sprite),nextSpriteId:()=>String(++n),makeSprite:(id,art)=>sprite[id]={id,type:'SPR',art},paintTool:{reloadDrawing(){c.reloadSprite();}},on_paint_sprite_ui_update(){},reloadSprite(){},on_paint_sprite(){},on_paint_avatar(){c.drawing=sprite.A},newDrawing(){},duplicateDrawing(){},nextSprite(){},prevSprite(){},copyDrawingData:a=>a,getDrawingImageSource:d=>d.art,refreshGameData(){},events:{Raise(){}},document:{getElementById:id=>radios[id]},loadWorldFromGameData(){},serializeWorld:()=> 'Test\n# BITSY VERSION 8.15\n',console};
vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/../editor/npc.js','utf8'),c);const api=c.Bitsy2NPCEditor;api.open();assert.equal(c.drawing.id,'1');assert(api.isNPC('1'));c.newDrawing();assert(api.isNPC('2'));c.prevSprite();assert.equal(c.drawing.id,'1');c.on_paint_sprite();assert.equal(c.drawing.id,'a');c.nextSprite();assert.equal(c.drawing.id,'a');const data=c.serializeWorld();c.loadWorldFromGameData(data);assert(api.isNPC('1'));assert(api.isNPC('2'));delete sprite['1'];assert(!c.serializeWorld().includes('["1"'));c.loadWorldFromGameData('plain');assert(!api.isNPC('2'));console.log('NPC category, creation, navigation and metadata passed');

api.open();assert.equal(c.getCurPaintModeStr(),"NPC");c.openFindToolWithCurrentPaintCategory();assert.equal(c.filter,"NPC");assert(!api.list(false).includes(c.drawing.id));c.on_paint_sprite();assert.equal(c.getCurPaintModeStr(),"sprite");
c.on_paint_sprite(); api.open(); const id=c.drawing.id;
assert.equal(api.getSettings(id).mode,'stationary');
api.setSettings(id,{mode:'chase',interval:250,contact:'death',movementDialog:'a'});
const saved=c.serializeWorld(); c.loadWorldFromGameData(saved);
assert.equal(api.getSettings(id).mode,'chase'); assert.equal(api.getSettings(id).interval,250); assert.equal(api.getSettings(id).contact,'death');
api.select(id); c.duplicateDrawing(); const dup=c.drawing.id; assert.equal(api.getSettings(dup).mode,'chase');
api.setSettings(dup,{mode:'wander',interval:10,contact:'invalid'}); assert.equal(api.getSettings(dup).interval,100); assert.equal(api.getSettings(dup).contact,'none'); assert.equal(api.getSettings(id).mode,'chase');
c.loadWorldFromGameData('plain'); assert.equal(api.getSettings(id).mode,'stationary'); console.log('NPC settings round trip, duplicate independence, validation and reset passed');
