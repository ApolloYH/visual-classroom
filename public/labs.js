;(() => {
'use strict';
const css = `
.cs408{font:inherit;color:#172d40;font-size:14px;line-height:1.48;font-variant-numeric:tabular-nums;container-type:inline-size;min-width:0}
.cs408 *{box-sizing:border-box}
.cs408 button{appearance:none;font:inherit;color:inherit;border:1px solid #d6e1e5;border-radius:8px;background:white;padding:6px 12px;min-height:34px;line-height:1.3;cursor:pointer;box-shadow:none;margin:0;white-space:nowrap;display:inline-flex;align-items:center;justify-content:center;text-align:center;width:auto}
.cs408 button:focus-visible,.cs408 summary:focus-visible{outline:3px solid #cf5c34;outline-offset:2px}
.cs408 button:hover:not(:disabled){border-color:#3459db;color:#3459db;background:#f4f8fa;transform:none}
.cs408 button[aria-pressed=true],.cs408 .go{background:#3459db;color:white;font-weight:650;border-color:#3459db}
.cs408 button:disabled{opacity:.45;cursor:default}
.cs408 .opts,.cs408 .controls,.cs408 .rail,.cs408 .split,.cs408 .badges,.cs408 .row{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.cs408 .opts,.cs408 .controls,.cs408 .split{justify-content:space-between}
.cs408 .opts{margin-bottom:9px}
.cs408 .controls{padding:10px 0;border-top:1px solid #d6e1e5;margin-top:10px}
.cs408 .muted{color:#476476;font-size:13px}
.cs408 .mono{font-family:ui-monospace,Consolas,monospace}
.cs408 .teal{color:#3459db}.cs408 .fire{color:#ac4823}
.cs408 .lead{margin:7px 0 10px;line-height:1.6}
.cs408 .pair,.cs408 .graph{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}
.cs408 .graph{grid-template-columns:1.36fr 1fr;align-items:center}
.cs408 .panel{background:#f4f8fa;border-radius:12px;border:1px solid #d6e1e5;padding:13px;min-width:0}
.cs408 .title{font-size:16px;font-weight:700}
.cs408 .matrix{border-collapse:collapse;width:100%;font:inherit;text-align:center;background:none;margin:0;display:table;table-layout:fixed;min-width:0}
.cs408 .matrix th,.cs408 .matrix td{font:inherit;font-size:13px;padding:5px 1px;text-align:center;border:none;border-bottom:1px solid #d6e1e5;background:none;color:#172d40}
.cs408 .matrix th{color:#476476;font-weight:600}
.cs408 .matrix tr:last-child td{border-bottom:0}
.cs408 .matrix tr.hi td{background:#e6ecff;color:#1e3a9e;font-weight:bold}
.cs408 svg{max-width:100%;display:block;width:100%;height:auto}
.cs408 .chip{display:inline-flex;align-items:center;justify-content:center;min-width:30px;min-height:29px;line-height:1.25;padding:3px 7px;font-weight:650;color:#355567;background:white;border:1px solid #d6e1e5;border-radius:7px}
.cs408 .hit{background:#e6ecff;color:#1e3a9e;border-color:#b4c5f8}
.cs408 .miss{background:#ffebe1;color:#9b3d1a;border-color:#e8b099}
.cs408 .accent{color:white;background:#3459db;border-color:#3459db}
.cs408 .call{border-left:3px solid #3459db;background:#f4f8fa;padding:8px 12px;margin-top:8px;border-radius:0 8px 8px 0}
.cs408 details{font:inherit;border:1px solid #d6e1e5;background:#fff;border-radius:10px;padding:9px 12px;margin:0}
.cs408 summary{cursor:pointer;font:inherit;font-weight:650;color:#172d40;display:list-item}
.cs408 details[open] summary{margin-bottom:6px}
.cs408 .rail{gap:4px;flex-wrap:nowrap;margin:6px 0 12px}
.cs408 .rail button{flex:1;min-width:0;font-size:14px;padding:5px 0}
.cs408 .rail .past{border-color:#b8c8f8;background:#ebf0ff;color:#1e3a9e}
.cs408 .page{display:grid;grid-template-columns:105px 1fr minmax(135px,1.1fr) 100px;align-items:center;gap:9px;padding:11px 2px;border-bottom:1px solid #d6e1e5}
.cs408 .page:last-child{border:0}
.cs408 .num{font-size:21px;font-weight:700;color:#172d40}
.cs408 .minor{font-size:12px;font-weight:500;color:#476476}
.cs408 .grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:11px 0}
.cs408 .grid4 .chip{display:flex;flex-direction:column;gap:4px;min-height:65px;padding:6px 0}
.cs408 .grid4 .chip>strong{font-size:19px}
.cs408 .grid4 .miss .minor{color:#9b3d1a}
.cs408 .flow{padding:6px 8px;border-radius:7px;background:white;margin:6px 0;font-size:13px}
.cs408 .slot{height:5px;border-radius:3px;background:#e6eef1;margin-top:6px;overflow:hidden}
.cs408 .slot div{background:#3459db;height:100%;border-radius:3px}
@container(max-width:700px){
.cs408 .page{grid-template-columns:67px 1fr 82px;padding:8px 0;gap:5px}
.cs408 .page .ex{grid-area:2/1/3/4}
.cs408 .page .badges{gap:4px}
.cs408 .graph{grid-template-columns:1fr;gap:8px}
.cs408 .graph svg{max-height:220px}
.cs408 button{padding:6px 8px;font-size:13px}
.cs408 .panel{padding:10px}
.cs408 .opts{gap:5px}
}
@container(max-width:540px){
.cs408 .pair{grid-template-columns:1fr;gap:8px}
.cs408 .grid4{margin:7px 0}
.cs408 .grid4 .chip{min-height:48px;gap:2px}
.cs408 .controls .row{gap:4px}
.cs408 .rail{gap:2px}
.cs408 .rail button{border-radius:5px;font-size:12px}
.cs408 .chip{min-width:23px;padding:3px 5px}
.cs408 .title{font-size:15px}
.cs408 .page .title{font-size:14px}
.cs408 .num{font-size:18px}
.cs408 .graph .matrix td,.cs408 .graph .matrix th{padding:3px 1px}
}
`;
const chip = (name,cl='')=>`<span class="chip ${cl}">${name}</span>`;
const tabs=(choices,which)=>`<div class="row">${choices.map((v,i)=>`<button type="button" data-mode="${i}" aria-pressed="${i===which}">${v}</button>`).join('')}</div>`;
const rail=(items,n)=>`<div class="rail">${items.map((v,i)=>`<button type="button" aria-label="跳到第 ${i+1} 步，访问 ${v}" data-jump="${i+1}" class="${i<n-1?'past':''}" aria-pressed="${i===n-1}">${v}</button>`).join('')}</div>`;
function mount(el,build){
  let n=0, mode=0, last=0;
  el.innerHTML=`<section class="cs408"><style>${css}</style><div data-box></div></section>`;
  const box=el.querySelector('[data-box]');
  function update(){
    const spec=build(mode);
    last=spec.last;
    n=Math.max(0,Math.min(last,n));
    box.innerHTML=`<div class="opts">${tabs(spec.modes,mode)}<span class="muted">${spec.label}</span></div>
      <div aria-live="polite">${spec.draw(n)}</div>
      <div class="controls"><div class="muted">第 <b>${n}</b> / ${last} 步<div class="slot"><div style="width:${100*n/last}%"></div></div></div>
      <div class="row"><button type="button" data-step="start" ${n?'':'disabled'}>重置</button><button type="button" data-step="back" ${n?'':'disabled'}>上一步</button><button type="button" data-step="next" class="go" ${n===last?'disabled':''}>下一步</button><button type="button" data-step="end" ${n===last?'disabled':''}>到最后</button></div></div>
      <details><summary>想一想 · ${spec.q}</summary><div>${spec.a}</div></details>`;
  }
  box.addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn||btn.disabled||!box.contains(btn))return;
    const d=btn.dataset;
    const focus=btn.matches(':focus-visible');
    let key='';
    if('mode' in d){mode=+d.mode;key='mode'}
    if('jump' in d){n=+d.jump;key='jump'}
    if('step' in d){n=({start:0,back:n-1,next:n+1,end:last})[d.step];key='step'}
    if(!key)return;
    update();
    if(focus)(box.querySelector(`[data-${key}="${d[key]}"]:not(:disabled)`)||box.querySelector('[data-step]:not(:disabled)'))?.focus({preventScroll:true});
  });
  update();
}
const xy={S:[34,119],A:[251,36],B:[128,203],C:[251,203],D:[374,203],T:[468,119]};
const edges=[['S','A',8],['S','B',1],['A','T',2],['B','C',1],['C','A',2],['C','D',1],['D','T',2]];
function graphTrace(weighted){
  const queue=['S'],seen=[],parent={},dist={S:0},states=[];
  function save(note){
    const chain=[];
    for(let p=seen.includes('T')?'T':seen.at(-1);p;p=parent[p])chain.unshift(p);
    states.push({q:[...queue],s:[...seen],d:{...dist},p:{...parent},chain,note});
  }
  save('从 S 开始。先预测经过最少边的路线，再预测权重总和最小的路线。');
  while(queue.length){
    const u=queue.shift();seen.push(u);
    const changed=[];
    if(u==='T'){save('T 已取出，目标确定。沿前驱指针反向还原路径。');break}
    for(const [a,v,w] of edges){
      if(a!==u||seen.includes(v))continue;
      const value=dist[u]+(weighted?w:1);
      if(value>=(dist[v]??Infinity))continue;
      changed.push(v+' '+(dist[v]??'∞')+' → '+value);
      parent[v]=u;dist[v]=value;
      if(!queue.includes(v))queue.push(v);
    }
    if(weighted)queue.sort((a,b)=>dist[a]-dist[b]);
    save(`取出 ${u}。${changed.length?'更新 '+changed.join('，')+'。':'已有路径更优或相等，无需更新。'}`);
  }
  return states;
}
function graphSVG({s,q,chain}){
  const lines=edges.map(([u,v,w])=>{
    const [x,y]=xy[u],[a,b]=xy[v],angle=Math.atan2(b-y,a-x),c=Math.cos(angle),d=Math.sin(angle);
    const on=chain[chain.indexOf(u)+1]===v&&chain.includes(u),stroke=on?'#3459db':'#819aaa';
    const z=a-c*25,k=b-d*25;
    return `<line x1="${x+22*c}" y1="${y+22*d}" x2="${z}" y2="${k}" stroke="${stroke}" stroke-width="${on?4:2}"/><path d="M0,0 L-12,-6 L-12,6 Z" fill="${stroke}" transform="translate(${z},${k}) rotate(${angle*180/Math.PI})"/><circle cx="${(x+a)/2}" cy="${(y+b)/2}" r="13" fill="white"/><text x="${(x+a)/2}" y="${(y+b)/2+6}" fill="#172d40" font-size="17">${w}</text>`;
  }).join('');
  const nodes=Object.entries(xy).map(([v,[x,y]])=>{
    const done=s.includes(v),waiting=q.includes(v);
    return `<circle cx="${x}" cy="${y}" r="21" fill="${done?'#3459db':waiting?'#ffebe1':'white'}" stroke="${done?'#3459db':waiting?'#cf5c34':'#b4c7cd'}" stroke-width="2"/><text x="${x}" y="${y+7}" font-size="20" fill="${done?'white':'#172d40'}">${v}</text>`;
  }).join('');
  return `<svg viewBox="0 0 502 239" role="img" aria-label="带权有向图，橙色为待处理结点，蓝色为已取出结点。当前路径 ${chain.join('到')}" text-anchor="middle" font-weight="bold">${lines+nodes}</svg>`;
}
globalThis.renderGraph=el=>mount(el,m=>{
  const states=graphTrace(m);
  return {modes:['BFS · 最少边','Dijkstra · 最小权重'],label:'起点 S → 终点 T · 同一步数切换比较',last:states.length-1,
    q:'哪条路线经过的边最少，哪条路线成本最低？',a:'按边数，S → A → T 只走 2 条边，权重和为 10。按成本，S → B → C → D → T 走 4 条边，权重和为 5。BFS 按层扩展，Dijkstra 每次取出暂定距离最小的结点，这里所有边权均为非负数。',
    draw:n=>{
      const r=states[n],total=r.chain.slice(1).reduce((acc,v,i)=>acc+edges.find(([a,b])=>a===r.chain[i]&&b===v)[2],0);
      return `<div class="graph"><div class="panel">${graphSVG(r)}<div class="row muted"><b class="teal">● 已取出</b> <b class="fire">○ 待处理</b> · 边上数字是权重</div></div>
      <div><div class="badges">${m?'优先队列':'先进先出队列'} ${r.q.map(v=>chip(v+(m?' · '+r.d[v]:''),'miss')).join('')||'空'}</div>
      <table class="matrix"><thead><tr><th>顶点</th><th>${m?'权重和':'边数'}</th><th>前驱</th><th>状态</th></tr></thead><tbody>${Object.keys(xy).map(v=>`<tr class="${v===r.s.at(-1)?'hi':''}"><td>${v}</td><td>${r.d[v]??'∞'}</td><td>${r.p[v]??'–'}</td><td>${r.s.includes(v)?'已取出':r.q.includes(v)?'待处理':'未发现'}</td></tr>`).join('')}</tbody></table></div></div>
      <div class="call">${r.note} ${r.chain.length?`<b class="teal">${r.chain.join(' → ')}</b> · ${r.chain.length-1} 条边，权重和 ${total}`:''}</div>`;
    }};
});
const pageRefs=[1,2,3,4,1,2,5,1,2,3,4,5];
function pageState(refs,n,k,policy){
  const slots=Array(k).fill(null),age=slots.slice();
  let faults=0,index=-1,hit=false,old=null;
  for(let i=0;i<n;i++){
    index=slots.indexOf(refs[i]);hit=index>=0;old=null;
    if(!hit){
      faults++;
      index=slots.indexOf(null);
      if(index<0){
        if(policy==='OPT'){
          const next=slots.map(p=>{const j=refs.indexOf(p,i+1);return j<0?Infinity:j});
          index=next.indexOf(Math.max(...next));
        }else index=age.indexOf(Math.min(...age));
      }
      old=slots[index];slots[index]=refs[i];
    }
    if(!hit||policy==='LRU')age[index]=i;
  }
  return {slots,index,hit,faults,old};
}
globalThis.renderPages=el=>mount(el,m=>{
  const k=3+m;
  return {modes:['3 个页框','4 个页框'],label:'初始为空 · 点击页号可跳步',last:pageRefs.length,
    q:'多给 FIFO 一个页框，缺页次数就一定会下降吗？',a:'本例中 FIFO 从 3 个页框的 9 次缺页增加到 4 个页框的 10 次，这就是 Belady 异常。同一序列下 LRU 从 10 次降到 8 次，OPT 从 7 次降到 6 次。OPT 需要知道未来的访问序列，这里用它作理论对照。',
    draw:n=>`<div class="lead">${n?'当前访问页 <strong class="teal">'+pageRefs[n-1]+'</strong>':'从左到右访问下面的页号'} · 三种算法同步执行，方框对应固定的物理页框。</div>
    ${rail(pageRefs,n)}
    <div class="panel">${[['FIFO','最早装入'],['LRU','最久未用'],['OPT','未来最晚用']].map(([policy,name])=>{
      const r=pageState(pageRefs,n,k,policy);
      return `<div class="page"><div><b class="title">${policy}</b><div class="minor">${name}</div></div>
      <div class="badges">${r.slots.map((p,i)=>chip(p??'–',i===r.index?r.hit?'hit':'miss':'')).join('')}</div>
      <div class="ex">${!n?'等待访问':r.hit?'<b class="teal">命中</b> · 页框不变':'<b class="fire">缺页</b> · '+(r.old===null?'使用空页框':'淘汰页 '+r.old)}</div>
      <div>缺页 <span class="num">${r.faults}</span> 次</div></div>`;
    }).join('')}</div>
    <div class="call">切换页框数可保留访问进度。FIFO 在命中时保留原装入顺序，LRU 则更新最近访问时间。OPT 若有多个页不再被使用，优先替换靠左的页框。</div>`
  };
});
const cacheRefs=[[0,4,0,4,0,4,8,0,4,8],[0,2,6,0,2,6,0,2,6]];
function cacheState(refs,n,ways){
  const sets=4/ways,lines=Array(4).fill(null),age=lines.slice();
  let index=-1,hit=false,hits=0,old=null;
  for(let i=0;i<n;i++){
    const b=refs[i],base=b%sets*ways;
    index=lines.indexOf(b);hit=index>=0;old=null;
    if(hit)hits++;
    else{
      const bucket=lines.slice(base,base+ways);
      const oldest=Math.min(...age.slice(base,base+ways));
      index=base+(bucket.includes(null)?bucket.indexOf(null):age.slice(base,base+ways).indexOf(oldest));
      old=lines[index];lines[index]=b;
    }
    age[index]=i;
  }
  return {lines,index,hit,hits,old,sets};
}
globalThis.renderCache=el=>mount(el,m=>{
  const refs=cacheRefs[m];
  return {modes:['两个热点块','三个块循环'],label:'总容量均为 4 行 · 点击块号可跳步',last:refs.length,
    q:'相同容量下，两路组相联的命中率一定更高吗？',a:'两个热点块 0、4 在直接映射中抢同一行，两路组相联可以同时保留它们。切换到“三个块循环”，0、2、6 全部映射到同一个两路组，按 LRU 替换时次次未命中。直接映射却能一直保留块 0，产生两次命中。',
    draw:n=>`<div class="lead">输入是主存块号，初始缓存为空。组号 = 块号 mod 组数，标记 Tag = ⌊块号 / 组数⌋。</div>
      ${rail(refs,n)}
      <div class="pair">${[1,2].map(ways=>{
        const r=cacheState(refs,n,ways),b=refs[n-1];
        return `<div class="panel"><div class="split"><b class="title">${ways===1?'直接映射':'两路组相联 · LRU'}</b><span>命中 <b class="num">${r.hits}</b> / ${n}</span></div>
        <div class="muted">${r.sets} 组 × ${ways} 路 · ${n?'块 '+b+' → 第 '+b%r.sets+' 组，Tag '+Math.floor(b/r.sets):'等待访问'}</div>
        <div class="grid4">${r.lines.map((v,i)=>chip(`<span class="minor">${Math.floor(i/ways)} 组${ways===2?' · '+i%ways+' 路':''}</span><strong>${v===null?'–':'块 '+v}</strong><span class="minor">${v===null?'空行':'Tag '+Math.floor(v/r.sets)}</span>`,i===r.index?(r.hit?'hit':'miss'):'')).join('')}</div>
        ${n?(r.hit?'<b class="teal">命中</b> · 使用已缓存的块':'<b class="fire">未命中</b> · '+(r.old===null?'装入空行':'替换块 '+r.old)):'灰色空行还没有有效数据。'}</div>`;
      }).join('')}</div>
      <div class="call">直接映射的每一组只有一行。两路组相联先在目标组内查找，若两行都被占用且未命中，就替换组内最久未使用的块。</div>`
  };
});
function netTrace(lost,sr){
  const acknowledged=new Set(),buffer=new Set(),states=[];
  let expected=0,retried=0;
  const save=(line,ack,active=-1,failed=false)=>states.push({line,ack,active,failed,expected,retried,acked:[...acknowledged],held:[...buffer].sort()});
  save('发送窗口中共有 4 帧。','等待第一帧抵达');
  function send(i,retry){
    if(retry)retried++;
    const name=(retry?'重传':'发送')+'帧 '+i;
    if(!retry&&i===lost){save(name+' → 丢失','没有收到确认',i,true);return}
    const prior=expected;
    if(sr){
      buffer.add(i);acknowledged.add(i);
      while(buffer.has(expected)){buffer.delete(expected);expected++}
    }else{
      if(i===expected)expected++;
      for(let j=0;j<expected;j++)acknowledged.add(j);
    }
    const effect=prior===expected?(sr?'暂存乱序帧':'丢弃乱序帧'):(expected===prior+1?'交付帧 '+prior:'连续交付 '+prior+' 至 '+(expected-1));
    save(name+' → '+effect,'← ACK '+(sr?i:expected)+(sr?'，确认帧 '+i:'，下一帧期待 '+expected),i);
  }
  for(let i=0;i<4;i++)send(i,false);
  const retryList=[0,1,2,3].filter(i=>!acknowledged.has(i));
  save('帧 '+lost+' 超时','待重传 '+retryList.join('、'));
  for(const i of retryList)send(i,true);
  return states;
}
globalThis.renderNet=el=>mount(el,m=>{
  const lost=m+1,ts=[netTrace(lost,false),netTrace(lost,true)];
  return {modes:['丢失帧 1','丢失帧 2'],label:'序号 0–7 · 发送窗口 4 · 仅发 0–3 帧',last:ts[0].length-1,
    q:'为什么相同的一次丢帧会引起不同数量的重传？',a:'GBN 接收窗口为 1，丢弃后续乱序帧。SR 接收窗口为 4，保存并分别确认乱序帧。因此丢失帧 '+lost+' 时，GBN 重传 '+(4-lost)+' 帧，SR 只重传 1 帧。两种协议的 ACK 编号约定不同，比较时请观察实际确认了哪些帧。',
    draw:n=>`<div class="lead">只丢一次数据帧，确认均能返回。每步合并一次发送及其确认，全部首发完成后才触发超时。</div>
      <div class="pair">${ts.map((seq,sr)=>{
        const r=seq[Math.min(n,seq.length-1)],idle=n>=seq.length;
        return `<div class="panel"><div class="split"><b class="title">${sr?'SR · 选择重传':'GBN · 回退 N 帧'}</b><span>重传 <b class="num">${r.retried}</b> 帧</span></div>
        <div class="grid4">${[0,1,2,3].map(i=>chip(`<strong>${i}</strong><span class="minor">${r.acked.includes(i)?'已确认':r.failed&&i===r.active?'丢失':i>=n?'待发送':'待确认'}</span>`,r.acked.includes(i)?'hit':i<n?'miss':'')).join('')}</div>
        <div class="flow"><b class="${r.failed?'fire':'teal'}">${idle?'本轮已完成':r.line}</b><div>${idle?'无需继续重传':r.ack}</div></div>
        <div>已交付　${r.expected?Array.from({length:r.expected},(_,i)=>i).join('、'):'–'}</div><div>乱序缓存　${r.held.join('、')||'–'}</div></div>`;
      }).join('')}</div>
      <div class="call">本例约定 GBN 的 ACK 表示下一个期待的序号，SR 的 ACK 表示本次收到的帧号。框内显示发送方的确认状态。</div>`
  };
});
})();

;
const soft=v=>{let m=Math.max(...v),q=v.map(x=>Math.exp(x-m)),s=q.reduce((a,b)=>a+b,0);return q.map(a=>a/s)}
const fix=(x,n=2)=>Number(x).toFixed(n),sum=a=>a.reduce((x,y)=>x+y,0),dot=(a,b)=>sum(a.map((v,i)=>v*b[i]))
function localLab(el,idx){
let b=(t,s,act)=>`<button type="button" class="ctl ${s?'chosen':''}" data-opt="${act}">${t}</button>`,
range=(k,t,lo,hi,v,step)=>`<label class="slider">${t} <b id="num${k}">${v}</b><input aria-label="${t}" data-slider="${k}" type="range" min="${lo}" max="${hi}" step="${step}" value="${v}"></label>`,
qa=(q,a)=>`<details class="test"><summary>${q}</summary><p>${a}</p></details>`,
state=idx==0?{u:.65,f:.95,step:7}:idx==1?{causal:1,q:2}:idx==2?{temp:1,k:5,p:1}:{row:1,col:1,type:0,stride:1},
update,layout
function paint(){
el.innerHTML=`<div class="mydemo">${layout()}<div id="result"></div></div>`
el.querySelectorAll('[data-slider]').forEach(o=>o.oninput=()=>{let k=o.dataset.slider; state[k]=+o.value; el.querySelector('#num'+k).textContent=o.value;update()})
update()
}
let result=(h)=>{el.querySelector('#result').innerHTML=h;el.querySelectorAll('[data-opt]').forEach(o=>o.onclick=()=>{let [k,v]=o.dataset.opt.split(':'); if(k=='cell'){state.row=Math.floor(v/3);state.col=v%3}else {state[k]=+v;if(k=='stride'){state.row=0;state.col=0}}paint()})}
if(idx==0){
layout=()=>`<p class="desc">假设首词留下强度为 1 的信号，后面不再写入新信息。比较普通循环的隐藏状态与 LSTM 的记忆元，向右追踪这份信号。</p><div class="sliders">${range('u','循环权重 u',0,1.5,state.u,.05)}${range('f','遗忘门 f',0,1,state.f,.01)}${range('step','经过的步数',1,12,state.step,1)}</div>`
update=()=>{let {u,f,step}=state,x=1,y=1,cols=''
for(let i=0;i<=step;i++){
 if(i){x=Math.tanh(u*x);y=f*y}
 cols+=`<div class="barpair"><div><i style="height:${x*100}%;background:#d46738"></i><i style="height:${y*100}%"></i></div><small>${i}</small></div>`
}
result(`<div class="twocols"><div class="metric">普通 RNN　hₜ = tanh(u · hₜ₋₁)<strong style="color:#b65027">${fix(x,4)}</strong></div><div class="metric">LSTM 记忆通路　cₜ = f · cₜ₋₁<strong>${fix(y,4)}</strong></div></div><div class="barchart">${cols}</div><p class="caption">横轴为步数，纵轴为信号值（0 至 1）。橙色为 h，蓝色为 c。这是标量示例，固定遗忘门并令输入门写入量为零，省略 LSTM 输出门。柱高表示状态值，非梯度。</p>${qa('把 f 设为 1，记忆元和模型输出都会保持不变吗？','在没有新写入的假设下，记忆元保持不变。隐藏输出还取决于输出门，仍可能发生变化。') }`)}
}
if(idx==1){
const words=['小猫','趴在','窗边','看','小鸟'],qv=[[1,0],[.5,1],[.5,1.5],[2,0],[1,-1]],kv=[[1,.5],[0,1],[.5,2],[1,0],[2,-1]],vv=[1,0,2,1,3]
layout=()=>`<p class="desc">选择一个查询词，观察它可以读取哪些位置。每行是一个查询，每列是一个键。颜色越深，权重越大。</p><div class="tabline">${b('因果掩码',state.causal,'causal:1')}${b('双向可见',!state.causal,'causal:0')}<span class="sep"></span>${words.map((w,i)=>b(w,state.q==i,'q:'+i)).join('')}</div>`
update=()=>{let {causal,q}=state,score=qv.map((r,i)=>kv.map((k,j)=>causal&&j>i?-Infinity:dot(r,k)/Math.sqrt(2))),a=score.map(soft)
let head=words.map(t=>'<b>'+t+'</b>').join('')
let grid=a.map((row,i)=>`<button class="attrow ${q===i?'on':''}" data-opt="q:${i}"><b>${words[i]}</b>${row.map((x,j)=>x?`<span style="background:rgba(52,89,219,${.06+.94*x});color:${x>.53?'white':'#12353a'}">${fix(100*x,1)}%</span>`:'<span class="masked">×</span>').join('')}</button>`).join('')
result(`<div class="splitviz"><div><div class="attrow"><b>Q ＼ K</b>${head}</div>${grid}</div><div class="metric"><b>当前查询　${words[q]}　[${qv[q]}]</b><p>打分 = Q · K / √2</p><div class="kvline"><b>键</b><b>K</b><b>打分</b><b>V</b></div>${kv.map((k,i)=>`<div class="kvline"><span>${words[i]}</span><span>[${k}]</span><span>${isFinite(score[q][i])?fix(score[q][i]):'−∞'}</span><span>${vv[i]}</span></div>`).join('')}<p>按本行权重对 V 加权求和</p><strong>${fix(dot(a[q],vv),3)}</strong></div></div><p class="caption">Q、K 和标量 V 为手设示例。× 表示打分设为负无穷，归一化后权重为 0。权重按行归一化，显示值有舍入。</p>${qa('去掉掩码后，为什么已可见位置的权重也会变化？','Softmax 的分母增加了新位置的贡献。即使原来的打分不变，每一项分到的权重也会变。')}`)}
}
if(idx==2){
let words=['散步','旅行','看海','读书','睡觉'],logits=[2.8,2.1,1.65,.95,.25]
layout=()=>`<p class="desc">“周末我们去……”　候选分数保持固定。调整温度与截断条件，比较筛选前后的概率。</p><div class="sliders">${range('temp','温度 T',.1,2.5,state.temp,.1)}${range('k','Top-k',1,5,state.k,1)}${range('p','Top-p',.05,1,state.p,.05)}</div>`
update=()=>{let {temp,k,p}=state,a=soft(logits.map(x=>x/temp)),q=soft(logits.map((x,i)=>i<k?x/temp:-Infinity)),s=0,f=q.map(x=>{let keep=s<p-1e-10;s+=x;return keep?x:0}),z=sum(f);f=f.map(x=>x/z)
result(`<div class="probline"><b>词元</b><b>分数</b><b>温度调整后</b><b>截断并归一化</b></div>${words.map((w,i)=>`<div class="probline"><b>${w}</b><span>${logits[i]}</span>${[a[i],f[i]].map((x,j)=>`<div class="meter"><i style="width:${100*x}%;background:${j?'#7d9cf5':'#fabd93'}"></i><b>${fix(100*x,2)}%</b></div>`).join('')}</div>`).join('')}<p class="caption">保留 ${f.filter(x=>x>0).length} 个候选。示例按分数从高到低排列，先做 Softmax(logits / T)，取前 k 个并重新归一化，再取累计概率达到 p 的最短前缀，最后归一化。不同系统的顺序可能不同。</p>${qa('把 k 调成 1，再改变温度，最终概率还会改变吗？','不会。此例最高分唯一，正温度保留原有排序，截断到一个候选后它的概率为 100%。')}`)}
}
if(idx==3){
const a=[[0,0,1,1,1],[0,0,1,1,1],[0,0,1,1,1],[0,0,0,1,1],[0,0,0,1,1]],ks=[[-1,0,1,-1,0,1,-1,0,1],[-1,-1,-1,0,0,0,1,1,1],Array(9).fill(1/9)]
layout=()=>`<p class="desc">点击任意输出格，查看它在输入上对应的感受野。换核或改变步幅，看看边缘响应出现在什么位置。</p><div class="tabline">${['垂直边缘','水平边缘','均值平滑'].map((tt,i)=>b(tt,i==state.type,'type:'+i)).join('')}<span class="sep"></span>${[1,2].map(i=>b('步幅 '+i,i==state.stride,'stride:'+i)).join('')}</div>`
update=()=>{let {type,stride,row,col}=state,k=ks[type],n=1+Math.floor(2/stride),tile=(r,c)=>k.map((_,i)=>a[r+Math.floor(i/3)][c+i%3]),area=tile(row,col),mat=(n,cells)=>`<div class="pixelmap" style="grid-template-columns:repeat(${n},1fr)">${cells.join('')}</div>`,out=[]
for(let r=0;r<=2;r+=stride)for(let c=0;c<=2;c+=stride)out.push(b(fix(dot(tile(r,c),k),type==2?2:0),r==row&&c==col,'cell:'+(3*r+c)))
result(`<div class="conv"><div><h4>输入 · 5 × 5</h4>${mat(5,a.flat().map((x,i)=>`<span style="background:${x?'#aecada':'#edf3f6'}" class="${Math.abs(Math.floor(i/5)-row-1)<2&&Math.abs(i%5-col-1)<2?'bordered':''}">${x}</span>`))}</div><div><h4>卷积核 · 3 × 3</h4>${mat(3,k.map(x=>'<span>'+ (type==2?'1/9':x)+'</span>'))}</div><div><h4>输出 · ${n} × ${n}</h4>${mat(n,out)}</div></div><div class="formula">${area.map((x,i)=>x+'×'+(type==2?'(1/9)':k[i]<0?'(−1)':k[i])).join(' + ')} = <b>${fix(dot(area,k),type==2?3:0)}</b></div><p class="caption">橙框标记当前窗口。采用 CNN 常用的互相关计算，核不翻转，无填充、无偏置。结果按需舍入。</p>${qa('步幅改为 2，为什么输出边长只有 2？','窗口左上角在每个方向只能从下标 0 或 2 出发。边长为 ⌊(5−3)/2⌋ + 1 = 2。')}`)}
}
paint()
}

;
;(()=>{
// Yang et al., arXiv:2412.06464v1, Eq. (8). S has shape [d_v,d_k].
// Transpose S to compare with Transformers' torch_recurrent_gated_delta_rule.
const keys=[[1,0],[0,1]], events=[[0,[1,0]],[1,[1,1]],[0,[0,1]]];
const mul=(s,q)=>s.map(([x,y])=>x*q[0]+y*q[1]);
function deltaStep(old,k,v,alpha,beta){
  const faded=old.map(row=>row.map(x=>alpha*x)), predicted=mul(faded,k);
  const correction=v.map((x,i)=>beta*(x-predicted[i]));
  const change=correction.map(x=>k.map(y=>x*y));
  const next=faded.map((row,i)=>row.map((x,j)=>x+change[i][j]));
  return {old,faded,predicted,correction,change,next};
}
function deltaTrace(t,gates){
  let s=[[0,0],[0,0]],frame;
  for(let j=0;j<=t;j++){
    const [key,v]=events[j];
    frame=deltaStep(s,keys[key],v,...gates[j]);s=frame.next;
  }
  return frame;
}
const num=n=>String(Math.round(100*n)/100).replace('-','−');
const vec=v=>'['+v.map(num).join(', ')+']ᵀ';
const initial=()=>[[1,1],[1,1],[.8,.75]];
globalThis.renderDelta=function renderDelta(el){
  let t=2,read=0,gates=initial();
  el.innerHTML=`
  <div class="gdn-lab">
   <style>
   .gdn-lab{container-type:inline-size;display:block;color:#172d40;background:white;font:inherit;line-height:1.55;font-size:15px;max-width:100%;font-variant-numeric:tabular-nums}
   .gdn-lab *{box-sizing:border-box}
   .gdn-lab .gd-body{display:grid;gap:13px;min-width:0}
   .gdn-lab button{font:inherit;color:#172d40;font-weight:600;font-size:14px;cursor:pointer;background:#fff;border:1px solid #bdd0d5;border-radius:9px;padding:6px 10px;line-height:1.45;min-height:36px}
   .gdn-lab button:hover{background:#eef3ff;border-color:#3459db}
   .gdn-lab button[aria-pressed=true]{color:white;background:#3459db;border-color:#3459db}
   .gdn-lab :is(button,input,summary):focus-visible{outline:3px solid #c6522f;outline-offset:2px}
   .gdn-lab .gd-title,.gdn-lab .gd-read,.gdn-lab .gd-status{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
   .gdn-lab .gd-title{justify-content:space-between;flex-wrap:nowrap;line-height:1.5}
   .gdn-lab .gd-title strong{font-size:17px}
   .gdn-lab .gd-title button{white-space:nowrap;border:0;color:#3459db;padding:2px 5px}
   .gdn-lab .gd-steps,.gdn-lab .gd-sliders{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
   .gdn-lab .gd-steps button{padding:8px 3px}
   .gdn-lab .gd-steps span{display:block;font-size:13px;font-weight:400}
   .gdn-lab .gd-sliders{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
   .gdn-lab .gd-sliders label{display:grid;grid-template-columns:auto auto;align-items:center;font-size:14px;min-width:0}
   .gdn-lab .gd-sliders b{justify-self:end;color:#2646b8}
   .gdn-lab input[type=range]{grid-column:1/-1;accent-color:#3459db;display:block;width:100%;margin:2px 0 0;height:23px;min-width:0;cursor:pointer}
   .gdn-lab .gd-eq{display:grid;grid-template-columns:1fr 8% 1fr 5% 1fr 5% 1fr;align-items:center;text-align:center;font-weight:650;margin:0 auto;max-width:860px}
   .gdn-lab .gd-op{margin-top:39px;color:#526878;font-size:clamp(13px,2.3cqw,18px);white-space:nowrap}
   .gdn-lab .gd-mat{display:grid;gap:3px;grid-template-columns:repeat(2,minmax(0,1fr));min-width:0}
   .gdn-lab .gd-mat .gd-head{grid-column:1/-1;font-size:14px;margin-bottom:1px}
   .gdn-lab .gd-mat small{font-size:12px;color:#526878;font-weight:500;line-height:1.15}
   .gdn-lab .gd-cell{display:grid;place-items:center;min-width:0;border-radius:5px;min-height:clamp(32px,6cqw,45px);line-height:1.3;white-space:nowrap;font-size:clamp(13px,2.45cqw,18px);transition:background-color .15s}
   .gdn-lab .gd-picked{box-shadow:inset 0 0 0 2px #3459db}
   .gdn-lab .gd-before{display:none}
   .gdn-lab .gd-status{justify-content:center;gap:5px 16px;font-size:14px;background:#f2f6f8;border-radius:8px;padding:8px}
   .gdn-lab .gd-status span{white-space:nowrap}
   .gdn-lab .gd-read{gap:7px;padding:0 2px}
   .gdn-lab .gd-read b{color:#2646b8;font-size:16px;margin-left:6px}
   .gdn-lab .gd-read button{min-width:54px}
   .gdn-lab .gd-why{padding:8px 12px;border-left:3px solid #3459db;background:#eef3ff;font-size:14px}
   .gdn-lab .gd-fine,.gdn-lab details{font-size:13px;color:#526878}
   .gdn-lab summary{color:#3459db;cursor:pointer;font-weight:650}
   .gdn-lab .gd-fine a{color:#2646b8;text-decoration:underline}
   @container (max-width:525px){
     .gdn-lab .gd-body{gap:10px}
     .gdn-lab .gd-eq{grid-template-columns:1fr 6% 1fr 6% 1fr}
     .gdn-lab .gd-eq .gd-old,.gdn-lab .gd-eq .gd-times{display:none}
     .gdn-lab .gd-before{display:block;font-size:13px;text-align:center;color:#526878;margin-bottom:7px}
     .gdn-lab .gd-title strong{font-size:15px}
     .gdn-lab .gd-sliders{gap:12px}
     .gdn-lab .gd-steps{gap:5px}
     .gdn-lab .gd-status{gap:3px 8px;font-size:13px;padding:5px}
     .gdn-lab .gd-read b{font-size:14px;margin:0}
     .gdn-lab .gd-read{gap:4px}
     .gdn-lab .gd-read button{padding:5px 4px;min-width:46px}
     .gdn-lab .gd-mat .gd-head{font-size:13px}
     .gdn-lab .gd-op{font-size:15px}
   }
   @container (max-width:345px){
     .gdn-lab .gd-cell{font-size:11px}
     .gdn-lab .gd-sliders label,.gdn-lab .gd-steps button{font-size:13px}
     .gdn-lab .gd-steps span,.gdn-lab .gd-fine,.gdn-lab .gd-mat .gd-head{font-size:12px}
     .gdn-lab .gd-title strong,.gdn-lab .gd-why{font-size:13px}
   }
   </style>
   <div class="gd-body">
    <div class="gd-title"><strong>改写 A 时，B 也会变吗？</strong><button type="button" data-gd-reset>从头演示</button></div>
    <div class="gd-steps" role="group" aria-label="选择写入步骤">
     ${events.map(([i,v],j)=>`<button type="button" data-gd-step="${j}">${j+1} · ${j==2?'改写':'写入'} ${'AB'[i]}<span>v = ${vec(v)}</span></button>`).join('')}
    </div>
    <div class="gd-sliders">${['保留比例 α','纠错比例 β'].map((name,i)=>`<label>${name}<b data-gd-value="${i}"></b><input type="range" min="0" max="1" step="0.05" aria-label="本步${name}" data-gd-gate="${i}"></label>`).join('')}</div>
    <div data-gd-board></div>
    <div class="gd-status" data-gd-status></div>
    <div class="gd-read" role="group" aria-label="查询刚更新的矩阵">
     <button type="button" data-gd-read="0">读 A</button><button type="button" data-gd-read="1">读 B</button>
     <b data-gd-result aria-live="polite"></b>
    </div>
    <div class="gd-why" data-gd-why></div>
    <div class="gd-fine">滑条只调当前步，后续步骤自动重算。数值最多显示两位小数。这是单头二维算例，不代表 Qwen3.5 实测结果。
     <details><summary>查看公式与简化条件</summary>
      约定 k（写入键）、v（目标值）和 q（查询）均为列向量。键 A = [1, 0]ᵀ，键 B = [0, 1]ᵀ，分别选中第一、二列。初态为零。<br>
      ① 整体衰减 M = αS旧。② 计算纠错量 δ = β(v − Mk)。③ 更新 S新 = M + δkᵀ。④ 读出 o = S新q。<br>
      这里让两个键正交，因此定向纠错不影响另一列。一般情况下，其他键与写入键不正交时也会受影响。为便于观察，门值允许取极限 0 和 1，省去投影、卷积、查询缩放和输出门控。
      <a target="_blank" rel="noopener noreferrer" href="https://arxiv.org/html/2412.06464v1#S3.SS1">论文式 (8)</a> · <a target="_blank" rel="noopener noreferrer" href="https://github.com/huggingface/transformers/blob/main/src/transformers/models/qwen3_5/modeling_qwen3_5.py">Qwen3.5 实现（状态转置存放）</a>
     </details>
    </div>
   </div>
  </div>`;
  const one=s=>el.querySelector('[data-gd-'+s+']');
  const set=(what,j)=>[...el.querySelectorAll('[data-gd-'+what+']')].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)));
  const mat=(m,title,style='')=>`<div class="gd-mat ${style}"><div class="gd-head">${title}</div><small>A</small><small>B</small>${m.flat().map((x,i)=>{
    const highlight=style==='gd-new'&&i%2===read;
    const color=x>0?'52,89,219':'198,82,47';
    return `<span class="gd-cell ${highlight?'gd-picked':''}" style="background:${Math.abs(x)<1e-10?'#eff3f6':'rgba('+color+','+(.06+.29*Math.min(1,Math.abs(x)))+')'}">${num(x)}</span>`;
  }).join('')}</div>`;
  function draw(){
    const [key,v]=events[t], [a,b]=gates[t];
    const {old,faded,predicted,correction,change,next}=deltaTrace(t,gates);
    set('step',t);set('read',read);
    gates[t].forEach((n,i)=>{
      one('gate="'+i+'"').value=n;
      one('value="'+i+'"').textContent=n.toFixed(2);
    });
    one('board').innerHTML=`
     <div class="gd-before">原矩阵　A ${vec(mul(old,keys[0]))}　B ${vec(mul(old,keys[1]))}</div>
     <div class="gd-eq">${mat(old,'原矩阵','gd-old')}<div class="gd-op gd-times">×α →</div>${mat(faded,'保留 M')}<div class="gd-op">+</div>${mat(change,'纠错 δkᵀ')}<div class="gd-op">=</div>${mat(next,'更新后 S','gd-new')}</div>`;
    one('status').innerHTML=`<span>键 k = ${vec(keys[key])}</span><span>预测 Mk = ${vec(predicted)}</span><span>δ = β(v − Mk) = ${vec(correction)}</span>`;
    one('result').textContent='q = '+ 'AB'[read]+'，Sq = '+vec(mul(next,keys[read]));
    const before=vec(mul(old,keys[1])), after=vec(mul(next,keys[1]));
    one('why').textContent=t===0?'起点是零矩阵。拖动 α，看看空记忆能保留什么。再拖动 β，观察第一列写入了多少。':
      t===1?'这次写入 B，只给第二列加纠错量。切换到「读 A」，调低 α，观察第一列是否减弱。':
      'B 的读数为 '+before+' → '+after+'。本例中，α 同时影响两列，β 只改变 A 的纠错量。'+(a===1?'试试只调 β，看看 B。':'试试把 α 调到 1。');
  }
  el.querySelectorAll('[data-gd-step]').forEach((button,i)=>button.onclick=()=>{t=i;read=events[t][0];draw()});
  el.querySelectorAll('[data-gd-read]').forEach((button,i)=>button.onclick=()=>{read=i;draw()});
  el.querySelectorAll('[data-gd-gate]').forEach((input,i)=>input.oninput=()=>{gates[t][i]=+input.value;draw()});
  one('reset').onclick=()=>{gates=initial();t=0;read=0;draw()};
  draw();
};
})();

;
const getSchem=()=>globalThis.__db.specs.map(([title,n,unit,count,k,shared,plain,dim,note,source])=>({title,n,unit,count,k,shared,plain,dim,note,source}))
globalThis.labState={mixIndex:0,tok:0,cacheT:13}
function routeData(m,t){
 let logits=Array.from({length:m.count},(_,j)=>({j,z:2.2*Math.sin((j+3)*(t+1)*2.178)+1.7*Math.cos((j+1)*.85+t*1.66)+Math.sin((j+8)*.215)}))
 let top=logits.slice().sort((a,b)=>b.z-a.z).slice(0,m.k),weights=soft(top.map(x=>x.z))
 return top.map(({j},i)=>[j,weights[i]])
}
function moeLab(el){
 const schem=getSchem();let m=schem[globalThis.labState.mixIndex],top=routeData(m,globalThis.labState.tok),sel=new Set(top.map(x=>x[0]))
 el.innerHTML=`<div class="rowhead"><select aria-label="专家设置" onchange="globalThis.labState.mixIndex=+this.value;loadLab()">${schem.map((x,i)=>x.count?opt(i,x.title,globalThis.labState.mixIndex):'').join('')}</select><div class="tabline">${['今天','下雨','了'].map((t,i)=>`<button class="ctl ${globalThis.labState.tok==i?'chosen':''}" onclick="globalThis.labState.tok=${i};loadLab()">${t}</button>`).join('')}</div></div>
 <p class="desc">切换示例词元。蓝色格子代表这次选中的专家，编号从 1 开始。模型决定专家池大小与选取数量，分数由演示程序构造。</p>
 <div class="expertpanel"><div><h3>${m.count} 个路由专家　·　选 ${m.k} 个</h3><div class="exgrid" style="--cols:${m.count>256?32:m.count>32?16:8}">${Array.from({length:m.count},(_,j)=>`<span title="专家 ${j+1}" class="${sel.has(j)?'active':''}">${m.count<=32?j+1:''}</span>`).join('')}</div>${m.shared?'<div class="shared">另有 1 个共享专家，每次参与计算</div>':'<div class="mutednote">此示例不设共享专家</div>'}</div><div><h3>路由权重示例</h3>${top.map(([j,w])=>`<div class="exrow"><span>E${j+1}</span><div><i style="width:${w/top[0][1]*100}%"></i></div><span>${fix(100*w,1)}%</span></div>`).join('')}<p class="caption">条长相对最大项。选中项用 Softmax 归一化，共享支路单列。真实模型的分组、缩放或门控规则可能不同。</p></div></div>
 <details class="test"><summary>每个词元只选少数专家，是否只需要保存这些专家？</summary><p>下一个词元可能选择不同专家。全部权重仍要在设备、主存或分布式存储中可用。实际路由需读取运行日志。</p></details>`
}
function memLab(el){
 el.innerHTML=`<p class="desc">固定 Qwen3.5-35B-A3B 全注意力层的每头维度和 KV 头数。对照假想的 40 层全注意力方案与实际 10 层门控全注意力部分。</p><label class="slider">单条序列长度 <b id="nTokens"></b><input aria-label="长度指数" type="range" min="10" max="18" step="1" value="${globalThis.labState.cacheT}" id="ctxSlide"></label><div id="membars"></div><div class="formula">单层 KV 字节数 = 词元数 × 2（K 和 V）× 2 个 KV 头 × 256 维 × 2 字节</div><p class="caption">BF16，批量为 1，只计算完整保存历史键值的部分。另 30 层 Gated DeltaNet 需要循环矩阵状态和卷积缓冲。本图未计入这些状态、权重、工作区及分配开销，不能据此推断总显存节省 75%。</p><details class="test"><summary>长度翻倍后，哪项也一定翻倍？</summary><p>在此设定下全注意力历史 KV 的字节数翻倍。逐词解码的递推状态尺寸由模型设定，与已处理的序列长度无关。</p></details>`
 let update=()=>{let n=2**globalThis.labState.cacheT;$('nTokens').textContent=n.toLocaleString()+' tokens';$('membars').innerHTML=[[40,'假设全部 40 层使用全注意力'],[10,'实际 10 层全注意力的历史 KV']].map(([a,t])=>`<div class="ram"><div class="rowhead"><b>${t}</b><b>${fix(a*n*2048/2**20,0)} MiB</b></div><div><i style="background:${a==40?'#bf663a':'#3459db'};width:${100*a/40*n/262144}%"></i></div></div>`).join('')+'<p class="caption">横轴固定为 0 至 20,480 MiB。</p>'}
 $('ctxSlide').oninput=e=>{globalThis.labState.cacheT=+e.target.value;update()};update()
}
globalThis.localLab=localLab;
globalThis.moeLab=moeLab;
globalThis.memLab=memLab;
globalThis.__labsLoaded=true;
