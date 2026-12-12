const { chromium } = require('playwright');
(async()=>{
const [,, url, out, w = 2000, h = 1250] = process.argv;
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('file://' + process.cwd() + '/' + url); await p.waitForTimeout(300); await p.screenshot({ path: out }); await b.close();
})();
