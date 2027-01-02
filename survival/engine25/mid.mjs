// mid.mjs <часть> [доли=.6] [с] [по] — моменты для контрольного листа: доля внутри каждого плана
globalThis.location={search:''};const[,,p,f='.6',a=0,b=999]=process.argv;const m=await import(`./src/${{b:'ep15',d:'ep16',e:'ep17',f:'ep18'}[p[0]]||'ep14'}_${p}.js`);console.log(m.SHOTS.slice(a,b).flatMap(s=>f.split('/').map(q=>(s.a+(s.b-s.a)*q).toFixed(2))).join(','));process.exit();
