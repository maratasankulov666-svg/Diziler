// СЦЕНОГРАФИЯ эпизода 10: план кончается НА СЛОВЕ сценария, жесты привязаны к словам. s('последние слова',{set,mood,fx},(l,d,t,a)=>…); a('слово'[,1 конец][,номер]) — местное время слова.
const N=w=>w.toLowerCase().replace(/[^a-z0-9]/g,'');
export const stage=(W,END)=>{const X=W.map(w=>N(w[2])),S=[];let i=0,ta=0;
 const find=(q,from,to=X.length)=>{for(let j=from;j<=to-q.length;j++)if(q.every((w,k)=>X[j+k]==w))return j;return-1};
 const s=(ph,o,f)=>{const q=ph.split(' ').map(N).filter(Boolean),i0=i,a0=ta;let j=find(q,i);if(j<0)throw Error('нет слов: '+ph+' (после '+X.slice(i,i+6).join(' ')+')');if(j-i>60)throw Error('далеко: '+ph);const e=j+q.length;let b=e<W.length?Math.max(W[e-1][1]-.02,W[e][0]-(o.pre??.08)):END;if(o.len)b=a0+o.len;if(o.end)b=Math.min(b,W[e-1][1]+o.end);i=o.end||o.len?i:e;if(!(o.end||o.len))i=e;else i=e;ta=b;
  const a=(w,end=0,n=0)=>{let k=i0-1;const qq=w.split(' ').map(N);do{k=find(qq,k+1)}while(n-->0&&k>=0);if(k<0||k>e+8)throw Error('нет слова '+w+' в плане «'+ph+'»');return(end?W[k+qq.length-1][1]:W[k][0])-a0};
  const fx=(o.fx||[]).map(([n,w,...r])=>{let v=w;if(typeof w=='string'){const m=w.match(/^(.*?)([+-][\d.]+)?$/);v=a(m[1])+(+m[2]||0)}return[n,+(a0+v).toFixed(3),...r]});
  const marks=o.marks&&Object.fromEntries(Object.entries(o.marks).map(([p,w])=>[p,+(a0+a(w)-.08).toFixed(3)]));S.push({b,ph,fx,marks,set:o.set,mood:o.mood,room:o.room,town:o.town,f:(l,d,t)=>({...o,fx:undefined,...f(l,d,t,a)})})};
 return{S,s,left:()=>X.slice(i).join(' ')}};
