const assert=require('node:assert/strict');const a=require('../editor/appearance.js');
for(const n of Object.keys(a.presets)){const colors=a.theme(n);assert.equal(a.normalize({name:n,colors,scale:100}).name,n);assert.equal(Object.keys(colors).length,7);}
assert.equal(a.ink('#ffffff'),'#000000');assert.equal(a.ink('#000000'),'#ffffff');assert.equal(a.ink('#a82e3b'),'#ffffff');
assert.equal(a.normalize({name:'Shitsy Dark',colors:a.theme('Shitsy Crimson'),scale:900}).name,'Custom');assert.equal(a.normalize({colors:a.theme('Shitsy Crimson'),scale:900}).scale,140);assert.throws(()=>a.normalize({colors:{bg:'red'}}));console.log('All theme preset, contrast, scale and import validation tests passed');
