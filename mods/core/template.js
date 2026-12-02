(function(root){
  const pattern = /(<script\b[^>]*\bid\s*=\s*["']exportedGameData["'][^>]*>)([\s\S]*?)(<\/script\s*>)/i;
  function extract(html){ const m=html.match(pattern); if(!m) throw Error('No exportedGameData script found'); return m[2].replace(/^\r?\n/,'').replace(/\r\n/g,'\n'); }
  function replace(html,data){ extract(html); if(/<\/script/i.test(data)) throw Error('Game data contains a closing script tag'); return html.replace(pattern,(_,a,b,c)=>a+'\n'+data+'\n'+c); }
  const api={extract,replace}; if(typeof module!=='undefined') module.exports=api; else root.Bitsy2Template=api;
})(typeof window==='undefined'?globalThis:window);
