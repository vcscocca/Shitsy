/* Native Game menu release actions. */
var ShitsyRelease=(()=>{
 let busy=false;
 async function pack(kind){if(busy||isPlayMode)return;busy=true;try{let payload={kind};if(kind!=='editor'){refreshGameData();const title=getTitle()||'My Game';let html=Bitsy2.makeHTML().replace(/<script>\(function runtime\(token\)\{[\s\S]*?\)\(["\'][a-z0-9]+["\']\);<\/script>\s*/gi,'');if(/<script\b[^>]*\bsrc\s*=\s*["']https?:/i.test(html)&&!confirm('This game uses a remote script. The desktop game may require internet access. Continue?'))return;payload={kind,title,html};if(kind==='developer'){payload.html=Bitsy2Dev.inject(html);payload.token=Bitsy2Dev.session();}}const result=await Bitsy2Files.packageWindows(payload);if(result)alert('Windows package created:\n'+result.path+'\nKeep the entire folder together.');}catch(e){alert('Windows packaging failed: '+e.message);}finally{busy=false;}}
 function menu(tool){ShitsyHistory.menu(tool);if(!window.Bitsy2Files?.packageWindows)return;tool.menu.push({control:'group',text:'Windows distribution',expandable:true,open:false});for(const [text,kind] of [['export Windows game','game'],['export developer Windows game','developer'],['package Shitsy for Windows','editor']])tool.menu.push({control:'button',text,onclick:()=>pack(kind)});tool.menu.pop({control:'group'});}
 return {menu};
})();
