/* Shared sprite artwork, stored as backwards-compatible Bitsy metadata. */
var Bitsy2Sprites = (() => {
  'use strict';
  const prefix='# BITSY2_SPRITE_LINKS ';
  let links=Object.create(null);
  const copy=x=>JSON.parse(JSON.stringify(x));
  const exists=id=>Object.prototype.hasOwnProperty.call(sprite,id);
  const root=id=>links[id]||id;
  function prune(){for(const id of Object.keys(links))if(!exists(id)||!exists(links[id])||id==='A'||links[id]==='A'||id===links[id])delete links[id];}
  function sync(){prune();for(const id of Object.keys(links)){
    const a=sprite[links[id]],b=sprite[id],art=renderer.GetDrawingSource(a.drw);
    if(!art)continue;
    if(JSON.stringify(renderer.GetDrawingSource(b.drw))!==JSON.stringify(art))renderer.SetDrawingSource(b.drw,copy(art));
    b.animation.isAnimated=art.length>1;b.animation.frameCount=art.length;
    if(b.animation.frameIndex>=art.length)b.animation.frameIndex=0;
  }}
  function load(data){links=Object.create(null);const line=data.match(/^# BITSY2_SPRITE_LINKS ([^\r\n]+)$/m);if(line){try{const parsed=JSON.parse(line[1]);for(const id of Object.keys(parsed))if(/^[0-9a-z]+$/.test(id)&&typeof parsed[id]==='string'&&/^[0-9a-z]+$/.test(parsed[id])&&!parsed[parsed[id]])links[id]=parsed[id];}catch(e){console.warn('Invalid sprite links',e);}}
    else { // Explicit migration for the original Maze's Spook artwork, not arbitrary identical sprites.
      const ids=Object.keys(sprite),master=ids.find(id=>sprite[id].name==='spook');
      if(master){const art=JSON.stringify(renderer.GetDrawingSource(sprite[master].drw));for(const id of ids)if(id!==master&&/^spook(?:[1-6]|[a-d])$/.test(sprite[id].name||'')&&JSON.stringify(renderer.GetDrawingSource(sprite[id].drw))===art)links[id]=master;}
    }
    sync();
  }
  function metadata(data){if(!Object.keys(links).length)return data;return data.replace(/(^# BITSY VERSION [^\r\n]+\r?\n)/m,(_,s)=>s+prefix+JSON.stringify(links)+'\n');}
  function master(d){return d&&d.type===TileType.Sprite&&exists(root(d.id))?sprite[root(d.id)]:d;}
  function isInstance(id){return !!links[id];}
  function place(d,id,x,y){d=master(d);const occupied=getSpriteAt(x,y,id);if(occupied==='A')return false;if(occupied){if(isInstance(occupied)){delete links[occupied];delete sprite[occupied];}else Object.assign(sprite[occupied],{room:null,x:-1,y:-1});return true;}
    if(isWall(x,y,id))return false;
    let s=d;if(s.room!==null&&s.room!==undefined){const newId=nextSpriteId();makeSprite(newId,copy(renderer.GetDrawingSource(s.drw)));const n=sprite[newId];n.name=(s.name||s.id)+'__'+newId;n.col=s.col;n.bgc=s.bgc;n.dlg=s.dlg;n.blip=s.blip;links[newId]=s.id;s=n;}
    Object.assign(s,{room:id,x,y});return true;
  }
  function count(id){return Object.keys(links).filter(k=>links[k]===id&&exists(k)).length;}
  function removeChildren(id){for(const k of Object.keys(links))if(links[k]===id){delete sprite[k];delete links[k];}}
  function mazeRuntime(html){ // Only patch the recognizable original Maze AI list. All other custom scripts stay untouched.
    const re=/var spookNames = \["spook", "spook2", "spook3", "spook4", "spook1", "spook5", "spook6", "spooka", "spookb", "spookc", "spookd"\];/;
    // Keep the original source list as a marker so subsequent exports can regenerate it.
    const marker=/\/\* BITSY2_SPOOK_IDS_START \*\/[\s\S]*?\/\* BITSY2_SPOOK_IDS_END \*\//;
    if(!re.test(html)&&!marker.test(html))return html;
    const names=/^spook(?:[1-6]|[a-d])?$/;
    const ids=Object.keys(sprite).filter(id=>{const s=sprite[id],m=sprite[root(id)];return s.room!=null&&(names.test(s.name||'')||names.test(m.name||''));});
    const text='/* BITSY2_SPOOK_IDS_START */ var spookNames = '+JSON.stringify(ids)+'; /* BITSY2_SPOOK_IDS_END */';
    return marker.test(html)?html.replace(marker,()=>text):html.replace(re,()=>text);
  }
  const originalLoad=loadWorldFromGameData;
  loadWorldFromGameData=function(data){const result=originalLoad.apply(this,arguments);load(data);return result;};
  const originalSerialize=serializeWorld;
  serializeWorld=function(){sync();return metadata(originalSerialize.apply(this,arguments));};
  return {master,isInstance,place,count,removeChildren,mazeRuntime,sync};
})();
