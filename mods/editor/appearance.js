(function(root){
'use strict';
const fields=['bg','panel','control','accent','text','border','field'];
const presets={
 'Shitsy Dark':['#191920','#252530','#343440','#8176bd','#e3e1ef','#53536a','#1e1e28'],
 'Shitsy Crimson':['#141316','#211d22','#352830','#a82e3b','#efedef','#63434a','#1a171b'],
 'Classic Bitsy':['#ccccff','#ffffff','#e8e8ff','#6767b2','#514e87','#aaa6d5','#eeeeee'],
 'Game Boy':['#18241b','#283b29','#374c30','#799e51','#d0e2a3','#647b50','#1d2c20'],
 'Midnight':['#101722','#1c2839','#293950','#518bc9','#d7e6f5','#435d7b','#15202e'],
 'AMOLED':['#000000','#141414','#242424','#8c8c8c','#eeeeee','#555555','#101010']};
const key='shitsy.appearance.v1', valid=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const theme=n=>Object.fromEntries(fields.map((k,i)=>[k,presets[n][i]]));
function normalize(v){if(!v||typeof v!=='object'||!v.colors||!fields.every(k=>valid(v.colors[k])))throw Error('Invalid theme colors');return {name:Object.hasOwn(presets,v.name)&&fields.every(k=>theme(v.name)[k]===v.colors[k])?v.name:'Custom',colors:Object.fromEntries(fields.map(k=>[k,v.colors[k]])),scale:Math.min(140,Math.max(75,Number(v.scale)||100))};}
function lum(h){const a=h.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function ink(h){return (lum(h)+.05)/.05>=1.05/(lum(h)+.05)?'#000000':'#ffffff';}
if(typeof module!=='undefined'&&module.exports){module.exports={fields,presets,normalize,theme,ink};return;}
let state={name:'Shitsy Dark',colors:theme('Shitsy Dark'),scale:100};try{const raw=localStorage.getItem(key);if(raw)state=normalize(JSON.parse(raw));}catch(e){}
function apply(){const el=document.documentElement;for(const k of fields)el.style.setProperty('--sh-'+k,state.colors[k]);el.style.setProperty('--sh-selected-text',ink(state.colors.accent));el.style.fontSize=state.scale+'%';el.classList.toggle('sh-light',lum(state.colors.panel)>.5);}
function save(){apply();try{localStorage.setItem(key,JSON.stringify(state));return true;}catch(e){return false;}}
apply();
if(typeof defaultPanelPrefs!=='undefined'&&!defaultPanelPrefs.workspace.some(p=>p.id==='appearancePanel'))defaultPanelPrefs.workspace.push({id:'appearancePanel',visible:false,position:13});
function init(){const host=document.getElementById('shitsyAppearance');if(!host)return;const make=(tag,text,parent=host)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent.appendChild(e);return e;};const title=make('strong','Shitsy · Small engine. Big mistakes.');make('div','Editor colors only. Your game palettes are unaffected.').className='sh-note';const sel=make('select');sel.setAttribute('aria-label','Theme preset');for(const n of [...Object.keys(presets),'Custom']){const opt=make('option',n,sel);opt.value=n;}const controls={};let error;
function update(){sel.value=state.name;for(const k of fields){controls[k][0].value=state.colors[k];controls[k][1].value=state.colors[k];}scale.value=state.scale;scaleLabel.textContent=state.scale+'%';error.textContent=save()?'':'Preference storage unavailable; changes are session-only.';}
sel.onchange=()=>{if(sel.value==='Custom')state.name='Custom';else state={...state,name:sel.value,colors:theme(sel.value)};update();};
for(const k of fields){const row=make('div');row.className='sh-row';const label=make('label',({bg:'Workspace',panel:'Panels',control:'Controls',accent:'Selection accent',text:'Text',border:'Borders',field:'Input fields'})[k],row);const color=make('input',null,row);color.type='color';color.id='sh-color-'+k;label.htmlFor=color.id;const hex=make('input',null,row);hex.type='text';hex.className='sh-hex';hex.setAttribute('aria-label',label.textContent+' hex');controls[k]=[color,hex];function change(v){if(!valid(v)){error.textContent='Use a six-digit hex color, e.g. #A82E3B.';return;}state.colors[k]=v;state.name='Custom';update();}color.oninput=()=>change(color.value);hex.onchange=()=>change(hex.value);}
const row=make('div');row.className='sh-row';make('span','UI scale',row);const scale=make('input',null,row);scale.type='range';scale.min=75;scale.max=140;scale.step=5;scale.setAttribute('aria-label','UI scale');const scaleLabel=make('span','',row);scale.oninput=()=>{state.scale=Number(scale.value);update();};const actions=make('div');actions.className='sh-row';const button=(name,fn)=>{const b=make('button',name,actions);b.type='button';b.onclick=fn;return b;};button('Reset default',()=>{state={name:'Shitsy Dark',colors:theme('Shitsy Dark'),scale:100};update();});button('Export theme',()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='shitsy-theme.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});const file=make('input');file.type='file';file.accept='.json,application/json';file.hidden=true;button('Import theme',()=>file.click());file.onchange=async()=>{try{if(file.files[0].size>65536)throw Error('Theme file too large');state=normalize(JSON.parse(await file.files[0].text()));update();}catch(e){error.textContent='Could not import theme: '+e.message;}finally{file.value='';}};error=make('div');error.className='sh-error';error.setAttribute('role','status');make('div','Based on Bitsy by Adam Le Doux and contributors.').className='sh-note';update();}
window.addEventListener('DOMContentLoaded',init);
})(typeof globalThis!=='undefined'?globalThis:this);
