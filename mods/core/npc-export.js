/* Install runtime only in generated/preview HTML containing NPC metadata. */
var Bitsy2NPCExport = (()=>{
  const marker='/* BITSY2_NPC_RUNTIME_REGISTER */';
  function has(data){return /^# BITSY2_NPC_TYPES \[[^\]\r\n]+\]/m.test(data)||/^# BITSY2_EVENTS /m.test(data)||/\{(?:killPlayer|saveGame|loadSave|respawnPlayer|setRoomTile)\b/.test(data);}
  function inject(html){
    const data=Bitsy2Template.extract(html);
    // Re-exporting previously modified HTML must not stack hooks.
    html=html.replace(/<script id="bitsy2-npc-runtime">[\s\S]*?<\/script>\s*/g,'').replace(/<script id="bitsy2-npc-install">[\s\S]*?<\/script>\s*/g,'').replace(/\/\* BITSY2_NPC_RUNTIME_REGISTER \*\/[^\r\n]*\r?\n/g,'');
    if(!has(data))return html;
    const anchor=/(functionMap\["blip"\]\s*=\s*blipFunc;)/;
    if(!anchor.test(html)||!/<head\b[^>]*>/i.test(html)||!/<\/body>/i.test(html))throw Error('NPC runtime requires a compatible Bitsy 8.x export');
    html=html.replace(anchor,(_,a)=>a+'\n'+marker+' Bitsy2NPCRuntime.register(functionMap);\n');
    html=html.replace(/<head\b[^>]*>/i,a=>a+'\n<script id="bitsy2-npc-runtime">var Bitsy2NPCRuntime = ('+Bitsy2NPCRuntimeSource.toString()+')();</script>\n');
    return html.replace(/<\/body>/i,'<script id="bitsy2-npc-install">Bitsy2NPCRuntime.install();</script>\n</body>');
  }
  return {has,inject};
})();
