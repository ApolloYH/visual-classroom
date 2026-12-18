'use strict';
const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ext=' target="_blank" rel="noreferrer noopener"'
const opt=(i,t,x)=>`<option value="${i}" ${x==i?'selected':''}>${esc(t)}</option>`
const labnames=['RNN 与记忆','因果注意力','温度与采样','二维卷积','BFS 与 Dijkstra','页面置换','Cache 映射','GBN 与 SR','Gated DeltaNet','MoE 路由','KV 缓存']
const labtitle=['首词的信息还能留下多少？','当前词元能看到哪几个位置？','从固定分数到下一个词元','每一格特征值来自哪里？','最少边数与最小权重','FIFO、LRU 与 OPT','直接映射与两路组相联','一帧丢失后要重发几帧？','递推状态怎样改写旧记忆？','一个词元会被送到哪些专家？','序列长度如何影响历史 KV？']
const order=[0,6,2,4,8],names={0:'资源目录',6:'模型图谱',2:'LLM 演进',4:'动手操作',8:'AI 日报'}
const dogSample='assets/dog.webp'
let db=null,plates={},spec={},all=[],modelList=[],idxs={}
const by=k=>db.items[k]
let screenID=0,cat='现代模型',lang='',medium='',term='',labIndex=0,flashTimer,resultList=[],mf='全部',ms='',mq='',filterOrigin=''
const alias={A27:'冒泡排序 选择排序 插入排序 快速排序 快排 归并排序 基数排序 计数排序',L16:'QKV',L21:'注意力',L26:'生成采样',L27:'bbycroft 3D GPT',A14:'深度优先 广度优先',X21:'长短期记忆网络 循环神经网络',F19:'扩散 Stable Diffusion',V13:'卷积神经网络',O9:'缺页 FIFO LRU OPT',B7:'高速缓存',Q1:'千问',C55:'报文 TCP UDP 网络协议',U1:'dilum'}
const clean=s=>String(s).normalize('NFKC').toLowerCase().replace(/通义千问|通义|千问/g,'qwen').replace(/智谱(?:清言)?/g,'glm').replace(/月之暗面/g,'kimi').replace(/混合专家/g,'moe').replace(/深度求索/g,'deepseek').replace(/[×]/g,'x').replace(/[^a-z0-9\u3400-\u9fff]/g,'')
function matchesTerm(r,q){
 if(!q.trim())return true
 if(idxs[r.id]&&['llm','大语言模型','cv','408'].includes(q.trim().toLowerCase()))return cats[({'llm':'LLM','大语言模型':'LLM','cv':'CV','408':'408'})[q.trim().toLowerCase()]].includes(r.id)
 return q.toLowerCase().replace(/(qwen|千问)[- ]?35b[- ]?a3b/gi,'qwen 35ba3b').split(/\s+/).every(w=>r.key.includes(clean(w)))
}

// Self-contained illustrations for the three subjects
const art=(()=>{
 const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const num=n=>Math.round(n*10)/10
 const points=pts=>pts.map(p=>p.map(num).join(',')).join(' ')
 const poly=(a,fill,stroke='none',w=1,attr='')=>'<polygon points="'+points(a)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'" '+attr+'/>'
 const line=(pts,c,w=1,a=1,more='')=>'<polyline points="'+points(pts)+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" '+more+'/>'
 const dot=(x,y,r,c,a=1)=>'<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(r)+'" fill="'+c+'" opacity="'+a+'"/>'
 const path=(d,c,w=1,a=1,more='')=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'" '+more+'/>'
 const svg=(box,s,cls='')=>'<svg aria-hidden="true" class="'+cls+'" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg" fill="none" stroke-linejoin="round" stroke-linecap="round">'+s+'</svg>'
 const grad=(id,cl,attr='x2="1" y2="1"')=>'<linearGradient id="'+id+'" '+attr+'>'+cl.map((v,i)=>'<stop offset="'+i/(cl.length-1)+'" stop-color="'+v[0]+'" stop-opacity="'+(v[1]??1)+'"/>').join('')+'</linearGradient>'
 const plus=(x,y,r,c,a=1,w=1)=>path('M'+(x-r)+' '+y+'h'+2*r+'M'+x+' '+(y-r)+'v'+2*r,c,w,a)
 function rand(seed){return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}}
 function llm(){
  let rng=rand(74),s='<defs>'+grad('surface',[['#639eff',.86],['#2337ba',.78],['#788bff',.82],['#5cdfff',.86]],'x1=".18" y1="0" x2=".8" y2="1"')+grad('ledge',[['#8cedff'],['#226dff'],['#4954f8'],['#50d3ff']])+grad('cap',[['#a9e5ff'],['#578aff'],['#4854e9'],['#9eecff']])+grad('tensorWall',[['#4da0ff'],['#2d46da'],['#102a95']])+'<radialGradient id="halo"><stop stop-color="#60dbff" stop-opacity=".9"/><stop offset="1" stop-color="#35aaff" stop-opacity="0"/></radialGradient><radialGradient id="bloom"><stop stop-color="#fff"/><stop offset=".25" stop-color="#acfbff" stop-opacity=".75"/><stop offset="1" stop-color="#5acbff" stop-opacity="0"/></radialGradient></defs>'
  let cx=262,cy=166
  const proj=(u,v,z)=>[cx+u-v,cy+.456*(u+v)-z]
  const plane=(r,z)=>[proj(-r,-r,z),proj(r,-r,z),proj(r,r,z),proj(-r,r,z)]
  const sparkle=(x,y,r)=>dot(x,y,6*r,'url(#bloom)',.7)+dot(x,y,r,'#fff')+plus(x,y,r*3.4,'#c4f9ff',.9,.8)
  s+=dot(cx,cy,191,'url(#halo)',.4)
  s+=rep(2,j=>rep(25,i=>{let d=(i-12)*20;return line([-300,300].map(k=>j?proj(d,k,-65):proj(k,d,-65)),'#a5c2ff',i%4?.5:.8,i%4?.12:.22)}))
  for(let i=0;i<52;i++){
    let x=50+rng()*431,y=rng()*326
    s+=i%7===0?plus(x,y,2.7,'#b5dfff',.7):dot(x,y,rng()*.94+.3,'#c0e4ff',.72)
  }
  for(let i=0;i<22;i++){
   const a=i%2?-1:1,b=(i%4<2?1:-1),n=10+rng()*112,d=22+rng()*60
   const p=[proj(a*38,b*n*.6,-34),proj(a*(d+34),b*n*.6,-34),proj(a*(d+34),b*(n+25),-34),proj(a*(220+rng()*110),b*(n+25),-34)]
   s+=line(p,i%4===0?'#60e8ff':'#97baff',i%4===0?1.1:.7,.48)+dot(...p[2],1.5,'#a3edff',.9)+dot(...p[1],2,'#85dcff',.8)
  }
  s+=rep(3,i=>'<ellipse cx="262" cy="215" rx="'+(155+18*i)+'" ry="'+(69+8*i)+'" stroke="#a8ccff" stroke-opacity="'+(.42-.09*i)+'" stroke-width=".8" stroke-dasharray="'+(i===1?'2 4':'400 32 60 16')+'"/>')
  for(let j=0;j<4;j++){
    let z=-59+j*35,r=64,top=plane(r,z),bt=plane(r,z-7)
    s+=poly(plane(r,z-11),'#071970','none',1,'opacity=".38"')
    s+=poly([top[1],top[2],top[3],bt[3],bt[2],bt[1]],'url(#ledge)','#a8f2ff',.95)
    s+=poly([top[1],top[2],bt[2],bt[1]],'#1244d5','#a6ffff',.7,'fill-opacity=".65"')
    s+=poly(top,'url(#surface)','#c5f7ff',1.3)+poly(plane(60,z),'none','#a7caff',.55)
    s+=line([top[1],top[2],top[3]],'#a0e8ff',2,.84)
    s+=rep(2,h=>rep(15,i=>{let u=(i-7)*8;return line([-60,60].map(v=>h?proj(u,v,z):proj(v,u,z)),'#b3f8ff',.55,.53)}))
    s+=rep(8,i=>rep(8,k=>{
     let u=i*15-52.5,v=k*15-52.5,p=proj(u,v,z),h=rng()
     let m=poly([proj(u-5,v-5,z),proj(u+5,v-5,z),proj(u+5,v+5,z),proj(u-5,v+5,z)],h>.78?'#bffbff':h>.35?'#4ea9ff':'#151e9f','#e2fdff',.45,'opacity="'+(.3+h*.64)+'"')
     if(j<3&&h>.36)m+=line([p,proj(u,v,z+35)],'#9ce8ff',.65,h*.7)+dot(...proj(u,v,z+12*h),1,'#eaffff')
     return m
    }))
    s+=rep(3,i=>sparkle(...top[i+1],i===1?1.9:1.15))
  }
  for(let a of [-1,1])for(let b of [-1,1]){
    s+=line([proj(a*70,b*70,-85),proj(a*70,b*70,150)],'#d3ffff',.8,.6,'stroke-dasharray="2 4"')
  }
  for(let t=0;t<40;t++){
    let u=(rng()-.5)*113,v=(rng()-.5)*113,h=32+rng()*85
    s+=line([proj(u,v,47),proj(u,v,47+h)],'#9be9ff',.78,.42)+dot(...proj(u,v,47+h),1.35,'#ddfcff',.92)
  }
  // floating tensor
  let faces=[[0,40],[1,40],[2,40]]
  for(let [face,r] of faces){
   const point=(x,y)=>face===0?proj(x,r,90-y*.9):face===1?proj(r,x,90-y*.9):proj(x,y,126)
   s+=poly([point(-r,-r),point(r,-r),point(r,r),point(-r,r)],['url(#tensorWall)','#3349c5','url(#cap)'][face],'#c8ffff',1.2,'fill-opacity=".9"')
   for(let i=0;i<8;i++)for(let k=0;k<8;k++){
     let a=i*10-r+.8,b=k*10-r+.8,v=rng()
     s+=poly([point(a,b),point(a+8.4,b),point(a+8.4,b+8.4),point(a,b+8.4)],v>.79?'#e2ffff':v>.52?'#60e2ff':'#3349ed','#c1e7ff',.42,'fill-opacity="'+(.08+v*.78)+'"')
   }
   s+=line([point(-r,-r),point(r,-r),point(r,r)],'#ebffff',1.1)
  }
  s+=sparkle(...proj(40,40,126),2)+sparkle(...proj(-40,40,126),1.4)
  for(let i=0;i<24;i++){
   let k=i%2?1:-1,x=cx+k*(100+rng()*104),y=16+rng()*270
   s+=line([[x,y],[x,y-12-rng()*77]],'#89dfff',.7,.53)+((i%5===1)?sparkle(x,y,1.45):dot(x,y,1.35,'#83f8ff'))
  }
  return svg('0 0 478 320',s,'hero-art')
 }
 function vision(){
  let s='<defs>'+grad('topo',[['#b2f3df'],['#43c7b8'],['#058681']],'x2="0" y2="1"')+'</defs>'
  let f=(x,k,c,w)=>Math.exp(-Math.pow((x-c)/w,2))
  let ridge=(x,t)=>99+t*46-57*f(x,t,139-48*t,35+6*t)-30*f(x,t,197+33*t,24)-15*f(x,t,44+17*t,21)-10*Math.sin(x*.066+t*7)-11*Math.sin(x*.029-t*5)-4*Math.sin(x*.21+t*6)-1.6*Math.sin(x*.47+t)
  s+=dot(159,63,44,'#abebda')+dot(159,63,34,'#dcfaf2')
  for(let i=0;i<=34;i++){
    let t=i/34,pts=Array.from({length:79},(_,i)=>[i*3,ridge(i*3,t)])
    s+=poly([...pts,[240,166],[0,166]],'url(#topo)','none',1,'opacity=".24"')
    s+=line(pts,i%5?'#24a393':'#007e79',i%5?.56:1,.73)
  }
  for(let x=0;x<240;x+=4){
    s+=line(Array.from({length:35},(_,i)=>[x,ridge(x,i/34)]),'#d5fff5',.5,.56)
    for(let k=0;k<13;k++)s+=dot(x,ridge(x,k/13),.67,'#effffe',.86)
  }
  s+=path('M68 38v-13h13m84 0h13v13m0 59v13h-13m-84 0H68V97','#087e79',2.1)
  s+='<rect x="87" y="42" width="44" height="45" stroke="white" stroke-width="1.3"/><rect x="148" y="68" width="45" height="31" stroke="#fcffff" stroke-width="1.2"/>'
  s+=plus(110,64,5,'white',1,1.5)+plus(170,83,4,'white',1,1.5)
  return svg('0 0 236 146',s,'subject-art')
 }
 function cs(){
  let s='',rng=rand(34)
  let p=(x,y,z)=>[137+x-y,92+.48*(x+y)-z]
  for(let i=0;i<29;i++){
   let u=(rng()-.5)*138,v=(i%2?1:-1)*(52+rng()*56),q=[p(u*.5,0,0),p(u*.5,v*.65,0),p(u,v*.65,0),p(u,v,0)]
   if(i%3===1)q=[p(0,u,0),p(v*.7,u,0),p(v*.7,u*.8,0),p(v*1.62,u*.8,0)]
   s+=line(q,'#e58748',1,.63)+dot(...q[3],2.1,'#ed8b41')
  }
  function box(x,y,z,r,h,t='#ffb85f',l='#fa8c43',b='#e76426'){
   let pt=(i,j,k)=>p(x+i*r,y+j*r,z+k*h)
   return poly([pt(1,-1,0),pt(1,1,0),pt(1,1,1),pt(1,-1,1)],b,'#fff5e2',.75)+poly([pt(-1,1,0),pt(1,1,0),pt(1,1,1),pt(-1,1,1)],l,'#fff4df',.75)+poly([pt(-1,-1,1),pt(1,-1,1),pt(1,1,1),pt(-1,1,1)],t,'#fff7ea',.85)
  }
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   let u=i*22-22,v=j*22-22
   s+=box(u,v,0,10,19)
   if(i+j<4)s+=box(u,v,21,10,19,(i+j)%2?'#ffcc83':'#ffe0a4','#ff9b50','#f07124')
   if(i+j<3)s+=box(u,v,42,10,19,'#ffb55e','#f58335','#e16526')
  }
  s+=box(22,22,48,10,19,'#ffcf7c','#ff9c50','#ee6d29')+box(-55,7,5,7,14)+box(24,-50,3,7,14)+box(3,58,2,7,14)
  s+=line([p(22,22,21),p(22,22,48)],'#e77429',1,.9,'stroke-dasharray="2 3"')
  return svg('0 0 236 146',s,'subject-art')
 }
 return {posters:[llm(),vision(),cs()]}
})()

// Compact teaching diagrams, keyed by catalog item. All geometry uses a 320 x 156 viewBox.
const folio=(()=>{
 const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const ink='#21334d',dim='#63738a',blue='#3563bf',teal='#007c75',red='#c94e3a',nut='#a25d1c',white='#fff',light='#dee8fa',mint='#d1eee6',sand='#ffebcf',grey='#e3e9f0',rule='#b5c2d4'
 const R=(x,y,w,h,c,b='none',rad=4,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rad}" fill="${c}" stroke="${b}" opacity="${opacity}"/>`
 const C=(x,y,r,c,b='none',sw=1)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${b}" stroke-width="${sw}"/>`
 const L=(x,y,a,b,c=rule,w=1.6,dash='')=>`<path d="M${x} ${y}L${a} ${b}" fill="none" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`
 const P=(d,c=dim,w=1.6,fill='none')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`
 const T=(x,y,t,s=12,c=ink,weight=500,anchor='middle')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="${anchor}" fill="${c}" font-weight="${weight}">${esc(String(t))}</text>`
 const fit=(s,w,size=13)=>Math.min(size,w/Math.max(1,[...s].reduce((n,c)=>n+(/[^\x00-\xff]/.test(c)?1:.62),0)))
 const arrow=(x,y,a,b,c=dim,w=1.5)=>{
   const deg=Math.atan2(b-y,a-x)*180/Math.PI
   return L(x,y,a,b,c,w)+`<path d="M-6 -3.4L0 0 -6 3.4" fill="none" stroke="${c}" stroke-width="${w}" transform="translate(${a},${b}) rotate(${deg})"/>`
 }
 const block=(x,y,w,h,s,bg=white,fg=ink,b=rule,size=13)=>R(x,y,w,h,bg,b,5)+T(x+w/2,y+h/2+4,s,fit(s,w-(s.length===1?4:9),size),fg,600)
 const bottom=(s,c=dim)=>T(160,140,s,fit(s,287,12),c,550)
 const lineplot=(points,c,w=2)=>P('M'+points.map(p=>p.join(' ')).join(' L'),c,w)
 const net=(x,y,w,h,n,fn)=>rep(n*n,i=>{let a=i%n,b=Math.floor(i/n);return R(x+a*w/n,y+b*h/n,w/n-1.5,h/n-1.5,fn(a,b), 'none',1.4)})
 const stack=(x,y,w,h,n,c,edge)=>rep(n,i=>R(x-i*4,y+i*4,w,h,i===n-1?c:white,edge,3))
 function picture(r,expanded=false){
 const k=r.id, row=spec[k]
 if(!row)throw Error('Missing figure for '+k)
 const [type,title,raw='',extra='']=row,fields=raw.split(/(?<! )\//),n=fields.length
 const seed=Array.from(k).reduce((v,c)=>v*7+c.charCodeAt(0),3)%1801
 let value=seed+57
 const rng=()=>((value=(value*16807)%2147483647)/2147483647)
 const tones=[[blue,light,'#f5f8fd'],[teal,mint,'#f3faf8'],['#6156b1','#e7e4fa','#f8f7fd'],['#a05e24',sand,'#fdf9f2']]
 const [accent,pale,paper]=tones[seed%4]
 let d='',bg=paper
 const node=(x,y,t,on=false,rad=12)=>k==='A23'?C(x,y,rad,on?red:ink)+T(x,y+4,t,12,white,600):C(x,y,rad,on?accent:white,on?accent:dim,1.5)+T(x,y+4,t,Math.min(12,rad),on?white:ink,600)
 const chain=(items,y=54,span=280,x=20,h=38)=>{
  const len=items.length,gap=len>3?16:22,w=(span-gap*(len-1))/len
  return items.map((a,i)=>{
    let left=x+i*(w+gap)
    return (i?arrow(left-gap+3,y+h/2,left-4,y+h/2):'')+block(left,y,w,h,a,i===len-1?accent:i===0?pale:white,i===len-1?white:ink,i===0||i===len-1?accent:rule)
  }).join('')
 }
 const header=(s)=>T(160,27,s,fit(s,288,13),ink,600)
 const graph=(xy,edges,labels,marked=[],arrows=false,rad=12)=>{
  return edges.map(([a,b,w])=>{
   const [x,y]=xy[a],[u,v]=xy[b],len=Math.hypot(x-u,y-v),isOn=marked.includes(a+':'+b)
   const dx=(u-x)/len*(rad+2),dy=(v-y)/len*(rad+2)
   return (arrows?arrow:L)(x+dx,y+dy,u-dx,v-dy,isOn?accent:'#96a9c0',isOn?2.8:1.4)+(w?T((x+u)/2,(y+v)/2-5,w,10,dim):'')
  }).join('')+xy.map(([x,y],i)=>node(x,y,labels[i]||'',marked.includes(i),rad)).join('')
 }
 if(type==='flow'){
  d=header(title)+chain(fields,55,284,18,36)
  if(extra)d+=P('M52 97v12h216V97',rule,1.3)+T(160,132,extra,fit(extra,285,12),dim)
 }else if(type==='compare'){
  const pair=extra.split('/')
  d=header(title)+chain(fields,43,280,20,33)+chain(pair,93,280,20,33)
 }else if(type==='fork'||type==='merge'){
  d=header(title)
  const inverse=type==='merge',ends=fields.slice(1),h=ends.length===3?28:34
  d+=block(inverse?202:22,65,96,38,fields[0],accent,white,accent)
  ends.forEach((s,i)=>{
   const y=84+(i-(ends.length-1)/2)*(h+9)
   d+=(inverse?arrow(126,y,198,84):arrow(122,84,194,y))+block(inverse?22:198,y-h/2,100,h,s,i%2?mint:pale,ink,i%2?teal:accent)
  })
 }else if(type==='layers'){
  d=header(title)
  const w=252,h=Math.min(28,95/n)
  fields.forEach((s,i)=>{
   const y=36+i*(h+4)
   d+=R(35,y,w,h,white,rule,4)+R(35,y,7,h,[accent,teal,blue,nut][i%4],'none',3)+T(160,y+h/2+4,s,fit(s,215,12),ink,550)
   if(i<n-1)d+=arrow(23,y+h/2,23,y+h*1.45+4,dim,1.3)
  })
 }else if(type==='tokens'){
  d=header(title)+chain(fields,47,286,17,31)
  const second=extra.split('/')
  d+=arrow(160,83,160,96,dim)
  const w=Math.min(100,282/second.length)
  second.forEach((s,i)=>{let x=160-w*second.length/2+i*w;d+=block(x+2,102,w-4,28,s,i%2?mint:light,ink,i%2?teal:blue,13)})
 }else if(type==='history'){
  const w=264/(n-1)
  d=L(28,77,292,77,rule,2.5)
  fields.forEach((t,i)=>{
   const x=28+w*i,up=i%2===0,xx=Math.min(273,Math.max(47,x)),[year,name]=t.split('~')
   d+=C(x,77,6,white,accent,3)+L(x,up?68:86,x,up?55:99,accent)+T(xx,up?26:116,year,11.5,accent,600)+T(xx,up?44:134,name,fit(name,90,12.5),ink,650)
  })
 }else if(type==='attn'||type==='mask'){
  const m=type==='mask'?9:6
  const scale=['#edf1f8','#dce6f7','#bacfef','#8aa9e1','#507ace','#234eaa']
  function mat(x,mode){
   return net(x,19,102,102,m,(a,b)=>{
    if(mode==='窗口')return a<=b&&b-a<3?teal:grey
    if(mode==='分块')return Math.floor(a/3)===Math.floor(b/3)&&a<=b?accent:grey
    if(mode==='因果')return a<=b?blue:grey
    if(mode==='双向')return Math.abs(b-a)<2?blue:'#9db7e5'
    if(mode==='稀疏')return a<=b&&(a===0||b-a<2||b%3===a%3)?teal:grey
    if(mode==='对角块')return a>b?grey:Math.floor(a/3)===Math.floor(b/3)?'#df9441':'#93cbbf'
    if(mode==='首列'&&a===0)return '#1e469b'
    return scale[(a===(b+(mode===fields[0]?2:4))%m)?5:Math.floor(rng()*4)]
   })
  }
  d=mat(37,fields[0])+mat(182,fields[1])+T(88,140,fields[0],12,dim,600)+T(233,140,fields[1],12,dim,600)
 }else if(type==='route'){
  const [amount,top]=fields.map(Number),cols=amount===256?16:amount>8?8:4,rows=amount/cols
  const sz=Math.min(26,111/rows,149/cols),left=220-sz*cols/2,y=72-sz*rows/2
  const marked=new Set()
  while(marked.size<top)marked.add(Math.floor(rng()*amount))
  d=block(13,56,50,30,'词元',white,ink,rule,12)+arrow(66,71,80,71)+block(84,47,45,48,'路由',light,blue,blue,12)
  d+=[...marked].map(i=>L(130,71,left+(i%cols+.5)*sz,y+(Math.floor(i/cols)+.5)*sz,teal,1.3)).join('')
  d+=rep(amount,i=>R(left+i%cols*sz+1,y+Math.floor(i/cols)*sz+1,sz-2,sz-2,marked.has(i)?teal:'#dce4ef','none',Math.min(3,sz/5)))+bottom(title)
 }else if(type==='load'){
  d=header(title)+rep(16,i=>{const h=15+Math.floor(rng()*65);return R(31+16*i,117-h,11,h,h>63?teal:blue,'none',2)})+L(23,117,291,117,dim)+L(23,57,291,57,red,1.5,'5 4')+bottom(raw)
 }else if(type==='gate'){
  d=header(title)+block(16,49,66,34,fields[0],pale,ink,accent)+arrow(85,66,116,66)+node(133,66,'×',true,13)+arrow(148,66,186,66)+node(202,66,'+',true,13)+arrow(219,66,239,66)+block(243,49,61,34,fields[1],white,ink,accent)
  d+=arrow(133,106,133,83)+arrow(202,106,202,83)+block(102,109,62,26,fields[2],mint,teal,teal,11)+block(171,109,62,26,fields[3],light,blue,blue,11)
 }else if(type==='heads'){
  const count=+fields[0],factor=+fields[1],width=252/count
  d=T(20,44,'Q',12,ink,650)+T(20,116,'KV',12,ink,650)
  for(let i=0;i<count;i++){
   const x=41+i*width,w=width*factor,xx=41+Math.floor(i/factor)*w
   d+=R(x+1,26,width-2,26,Math.floor(i/factor)%2?teal:blue,'none',2)+L(x+width/2,54,xx+w/2,99,dim,1)
   if(i%factor===0)d+=R(xx+3,100,w-6,20,Math.floor(i/factor)%2?mint:light,'none',2)
  }
  d+=bottom(title)
 }else if(type==='cache'){
  d=header(title)
  fields.forEach((s,i)=>{
   const y=39+i*31
   d+=T(83,y+15,s,fit(s,70,11.5),ink,550,'end')+rep(9,j=>R(95+j*22,y,18,20,j<3+i*2?blue:j===3+i*2?teal:grey,'none',3))
  })
 }else if(type==='rec'){
  d=header(title)
  for(let i=0;i<4;i++){
   let x=47+75*i
   d+=block(x-21,62,42,30,fields[0]+(i+1),pale,ink,accent,13)+arrow(x,111,x,96)+T(x,132,(fields[i+1]||'x'+(i+1)),12,ink)
   if(i<3)d+=arrow(x+24,77,x+50,77,accent,2)
  }
 }else if(type==='model'){
  d=header(title)
  const cols=fields.length
  let w=264/cols
  fields.forEach((s,i)=>{
   const x=28+i*w
   d+=stack(x+9,48,w-19,40,4,[light,mint,sand,grey][i%4],[blue,teal,nut,dim][i%4])+T(x+w/2-6,85,s,fit(s,w-32,12),ink,600)
  })
  d+=bottom(extra)
 }else if(type==='prob'){
  d=header(title)
  fields.forEach((s,i)=>{
   const [label,p]=s.split('~'),y=43+i*24
   d+=T(78,y+11,label,12,ink,500,'end')+R(89,y,157,14,grey,'none',3)+R(89,y,157*(+p/100),14,i===0?teal:blue,'none',3)+T(257,y+11,p+'%',11,dim,550,'start')
  })
 }else if(type==='vec'){
  d=arrow(24,117,293,117)+arrow(49,138,49,14)
  const vs=[[122,68],[203,96],[251,32]]
  vs.forEach(([x,y],i)=>{d+=arrow(49,117,x,y,[blue,teal,red][i],2.5)+T(x,y-9,fields[i],12,ink,550)})
  d+=bottom(title)
 }else if(type==='nn'){
  const sizes=fields.map(Number),gap=239/(n-1)
  const pt=(i,j)=>[40+i*gap,69+19*(j-(sizes[i]-1)/2)]
  for(let i=1;i<n;i++)d+=rep(sizes[i],b=>rep(sizes[i-1],a=>L(...pt(i-1,a),...pt(i,b),rng()<.2?accent:'#c4d0df',1)))
  sizes.forEach((len,i)=>{d+=rep(len,j=>C(...pt(i,j),6.3,i===0?white:i===n-1?teal:pale,i===n-1?teal:accent,1.3))})
  d+=bottom(title)


 }else if(type==='tree'||type==='bst'||type==='huff'){
  const xy=[[160,22],[88,65],[232,65],[48,109],[128,109],[192,109],[272,109]]
  const links=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]]
  if(type==='huff')links.forEach(([a,b],i)=>{d+=T((xy[a][0]+xy[b][0])/2+(i%2===0?-10:10),(xy[a][1]+xy[b][1])/2,'01'[i%2],11,dim,600)})
  d+=graph(xy,links,fields,extra?extra.split(',').map(Number):[0],false,14)+bottom(title)
 }else if(type==='graph'||type==='dag'||type==='path'){
  const xy=[[31,72],[105,24],[105,110],[215,24],[215,110],[288,72]]
  const edges=[[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]]
  const marked=extra.split(',').filter(Boolean).flatMap(j=>[edges[j].join(':'),...edges[j]])
  d=graph(xy,edges,fields,marked,type==='dag',13)+bottom(title)
 }else if(type==='array'||type==='sort'||type==='window'||type==='hash'){
  const m=Math.min(34,267/n),start=160-m*n/2
  d=header(title)
  const range=extra.split(',').map(Number)
  fields.forEach((s,i)=>{
   const x=start+i*m,active=i>=range[0]&&i<=range[1],h=type==='sort'?Math.max(9,Number(s)*7):31
   d+=R(x+1,104-h,m-2,h,active?accent:active===false&&type==='sort'?pale:white,active?accent:rule,3)
   d+=T(x+m/2,122,type==='sort'?s:i,11,dim)
   if(type!=='sort')d+=T(x+m/2,93,s,fit(s,m-6,13),active?white:ink,600)
  })
  if(type!=='sort'){
   const a=start+range[0]*m,b=start+(range[1]+1)*m
   d+=P('M'+a+' 66v-8H'+b+'v8',accent,2)+T((a+b)/2,50,range.length===2&&range[0]===range[1]?'↓':(extra.split(',')[2]||''),11,accent,600)
  }
 }else if(type==='stack'){
  d=header(title)
  fields.forEach((v,i)=>{d+=block(93,115-i*23,134,21,v,i===n-1?accent:white,i===n-1?white:dim,i===n-1?accent:rule,12)})
  d+=P('M86 42V140H234V42',dim,1.7)+arrow(50,45,50,93,blue,2)+arrow(269,93,269,45,teal,2)
 }else if(type==='ring'){
  const active=Number(fields[0])
  d=rep(10,i=>{
    let a=i*.62832-Math.PI/2
    return C(108+55*Math.cos(a),78+55*Math.sin(a),13,i<active?accent:white,i<active?accent:rule)+T(108+55*Math.cos(a),82+55*Math.sin(a),i,11,i<active?white:ink,600)
  })+P('M79 76a29 29 0 1 1 44 26',dim,1.6)+P('M124 94l-2 10 10 -1',dim,1.6)
  d+=T(243,54,title,fit(title,108,13),ink,600)+T(243,83,fields[1],13,accent,600)+T(243,107,fields[2],13,dim)
 }else if(type==='grid'||type==='queens'||type==='maze'||type==='matrix'){
  const m=type==='queens'?4:8,side=112/m
  const board=type==='maze'?'0010000000100111000001001111010000000000010111110100000000001110':''
  for(let i=0;i<m*m;i++){
   const x=i%m,y=Math.floor(i/m),v=type==='matrix'?x<=y:type==='grid'?(x===y||x===y+1):(x+y)%2===1
   const isPath=type==='maze'&&raw.split(',').includes(String(i))
   d+=R(26+x*side,22+y*side,side-1.5,side-1.5,board[i]==='1'?dim:isPath?teal:v?pale:white,rule,1.5)
   if(type==='queens'&&[1,3,0,2][y]===x)d+=T(26+x*side+13.5,43+y*side,'♛',19,accent)
  }
  d+=T(228,67,title,fit(title,135,14),ink,650)+T(228,93,extra,fit(extra,132,12),accent,600)
 }else if(type==='gantt'){
  const rows=raw.split('/'),t=rows[0].length,w=218/t
  d=header(title)
  rows.forEach((s,i)=>{
   const y=43+i*26
   d+=T(58,y+13,extra.split(',')[i]||'P'+(i+1),11,dim,600,'end')
   d+=rep(s.length,j=>R(68+j*w,y,w-1.4,18,[grey,blue,teal,'#db9241','#8267be'][+s[j]],'none',2))
  })
  const y=44+26*n
  d+=L(68,y,286,y,rule)+rep(t+1,j=>L(68+j*w,y,68+j*w,y+4,dim,1)+T(68+j*w,y+17,j,10,dim))
 }else if(type==='stages'){
  d=header(title)
  for(let i=0;i<3;i++){
   d+=T(41,59+i*31,'I'+(i+1),12,ink)
   const j=i+(i>0&&extra==='wait'?1:0)
   fields.forEach((s,p)=>{d+=block(56+j*31+p*32,42+i*31,30,24,s,[light,mint,sand,grey,light][p],ink,white,10)})
   if(i===1&&extra==='wait')d+=block(87,73,29,24,'停','#fde3e0',red,red,11)
  }
 }else if(type==='memory'){
  d=header(title)
  const labels=extra.split(',')
  const x=[22,126,230]
  fields.forEach((str,i)=>{
    d+=T(x[i]+34,48,labels[i],11,dim)
    d+=rep(str.length,j=>{let size=82/str.length;return R(x[i],54+j*size,68,size-2,[white,blue,teal,'#e49a49','#816cc5',grey][+str[j]],rule,2)})
    if(i)d+=arrow(x[i]-30,95,x[i]-6,95)
  })
 }else if(type==='bits'){
  d=header(title)
  const m=fields[0].length,sz=Math.min(27,270/m)
  fields.forEach((s,i)=>{
   const a=160-sz*s.length/2
   d+=rep(s.length,j=>block(a+j*sz+1,43+i*32,sz-2,25,s[j],s[j]==='1'?accent:white,s[j]==='1'?white:ink,s[j]==='1'?accent:rule,12))
  })
  if(extra)d+=bottom(extra)
 }else if(type==='wave'){
  d=header(title)
  fields.forEach((s,i)=>{
   const y=48+i*31,w=204/s.length
   d+=T(78,y+11,extra.split(',')[i],11,dim,600,'end')
   d+=P(Array.from(s,(v,j)=>(j===0?'M':'L')+(88+j*w)+' '+(y+16*(1-Number(v)))+'h'+w).join(' '),[blue,teal,nut][i],2)
  })
 }else if(type==='seq'){
  d=T(42,25,extra.split(',')[0]||'发送端',12,ink,600)+T(278,25,extra.split(',')[1]||'接收端',12,ink,600)+L(42,33,42,139,dim,1.4,'4 4')+L(278,33,278,139,dim,1.4,'4 4')
  const step=96/n
  fields.forEach((s,i)=>{
   const back=s.startsWith('<'),y=39+i*step,c=back?teal:blue
   if(s.includes('丢失')){
    const end=y+step*.5
    d+=L(43,y,220,end,red,1.8,'5 3')+L(216,end-4,224,end+4,red,2.3)+L(216,end+4,224,end-4,red,2.3)+R(106,y-1,107,16,paper,'none',2)+T(160,y+11,s,11,red,600)
    return
   }
   d+=arrow(back?277:43,y,back?43:277,y+step*.66,c,1.8)+R(103,y+step*.3-9,114,18,paper,'none',3)+T(160,y+step*.3+4,s.replace('<',''),fit(s,107,11),c,600)
  })
 }else if(type==='circuit'){
  d=header(title)
  d+=rep(3,i=>L(46,52+34*i,289,52+34*i,dim,1.5)+T(30,56+34*i,'q'+i,12,dim))
  fields.forEach((s,i)=>{
   const x=73+51*i,y=52+34*(i%3)
   if(s==='CX')d+=L(x,52,x,120,accent,2)+C(x,52,4,accent)+C(x,120,10,white,accent,2)+L(x,110,x,130,accent)+L(x-10,120,x+10,120,accent)
   else d+=block(x-17,y-13,34,26,s,pale,ink,accent,12)
  })
 }else if(type==='logic'){
  d=header(title)+L(53,53,103,53,teal,2)+L(53,96,103,96,blue,2)+T(38,58,'A',14,teal,600)+T(38,101,'B',14,blue,600)
  d+=P('M103 37H145A38 38 0 0 1 145 113H103Z',accent,2,pale)+T(141,80,fields[0],13,accent,650)+arrow(184,75,225,75)+T(255,80,fields[1],12,ink,650)+bottom(extra)
 }else if(type==='disk'){
  d=rep(5,i=>C(91,79,57-i*10,i%2?white:pale,rule))+C(91,79,12,white,dim)+P('M147 125L68 46l11 -4 74 70Z',dim,1.5,white)+C(151,120,8,accent)
  d+=T(232,57,title,fit(title,129,14),ink,650)+T(232,83,fields[0],12,accent,600)+T(232,105,fields[1],12,dim,550)


 }else if(type==='plot'||type==='scatter'||type==='loss'){
  const mode=raw
  d=rep(4,j=>L(31,22+30*j,289,22+30*j,grey,1))+L(31,15,31,118,dim,1.2)+L(31,118,293,118,dim,1.2)
  const path=(fn,c,w=2.6)=>lineplot(Array.from({length:81},(_,j)=>[33+3.16*j,114-91*Math.max(-.01,Math.min(1,fn(j/80)))]),c,w)
  if(mode==='complex')d+=path(x=>x*x,red)+path(x=>x,teal)+path(x=>Math.log(1+x*24)/7,blue)
  if(mode==='train')d+=path(x=>.81*Math.exp(-5*x)+.05,teal)+path(x=>.78*Math.exp(-4*x)+.1+.52*x*x,red)
  if(mode==='double')d+=path(x=>.1+.69*Math.exp(-8*x)+.78*Math.exp(-Math.pow((x-.56)*13,2)),blue)
  if(mode==='sigmoid')d+=path(x=>1/(1+Math.exp(-12*(x-.5))),teal)+path(x=>Math.max(0,2*x-1),blue)
  if(mode==='diag')d+=path(x=>Math.exp(-((x-.5)**2)*23),accent)+path(x=>.63*Math.exp(-((x-.5)**2)*9),teal)
  if(mode==='cwnd')d+=lineplot([[35,110],[51,105],[67,95],[83,75],[99,35],[116,27],[117,75],[138,65],[160,55],[182,45],[205,35],[225,25],[226,70],[253,59],[283,48]],accent,2.6)
  if(mode==='cost')d+=path(x=>x*.7,teal)+path(x=>x*x,red)+path(x=>.18,blue)
  if(mode==='pr')d+=path(x=>.95-.83*x**3,teal)
  if(mode==='coils')d+=path(x=>.5+.39*Math.cos(x*23),blue)+path(x=>.5+.34*Math.sin(x*11.5),teal)
  if(mode==='groups'||mode==='project'||mode==='circle'||mode==='fit'||mode==='split'){
   d+=rep(66,i=>{
    const g=i%3,p=i*1.7,x=rng(),y=rng(),f=mode==='fit'
    const x1=f?36+244*x:mode==='circle'?157+Math.cos(p)*(25+g*30+x*16):[77,162,239][g]+(x-.5)*73
    const y1=f?110-76*x+(y-.5)*(i%8===0?93:18):mode==='circle'?65+Math.sin(p)*(11+g*14+y*8):[81,37,88][g]+(y-.5)*47
    return C(x1,y1,2.65,f?i%8===0?red:blue:[blue,teal,nut][g])
   })
   if(mode==='fit')d+=path(x=>.03+.86*x,teal)
   if(mode==='split')d+=path(x=>.76-.68*Math.sin(x*3.14),dim,2)
   if(mode==='project')d+=arrow(43,102,271,26,ink,2)
  }
  d+=bottom(title)
 }else if(type==='valley'){
  d=rep(5,i=>`<ellipse cx="170" cy="68" rx="${114-i*22}" ry="${46-i*9}" fill="none" stroke="${i<3?rule:accent}" transform="rotate(-15 170 68)"/>`)
  const pts=raw==='momentum'?[[41,92],[75,51],[103,106],[128,64],[155,78],[175,60],[171,69]]:[[61,35],[83,101],[109,51],[128,93],[141,60],[155,77],[170,68]]
  d+=lineplot(pts,teal,2)+pts.map(([x,y])=>C(x,y,3.2,teal,white)).join('')+bottom(title)
 }else if(type==='kernel'){
  const m=5,first=fields[0],second=fields[1]
  const dot=(x,y,w,b)=>net(x,y,w,w,b,(a,i)=>((a+2*i+seed)%5<2)?'#96b7e6':'#dae7f7')
  d=dot(26,30,90,m)+R(27+(seed%2)*18,31+18,51,51,'none',red,1)+arrow(125,75,144,75)
  d+=net(152,54,45,45,3,(x,y)=>x===y?teal:mint)+arrow(204,75,222,75)+dot(230,44,62,3)
  d+=T(71,138,first,12,dim,500)+T(174,138,second,12,teal,600)+T(261,138,extra,12,dim,500)
 }else if(type==='photo'||type==='noisy'){
  const image=(id,x,y,w,h,attr='')=>`<image href="${id==='dog'?dogSample:plates[id].src[0]}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" ${attr}/>`
  const kind=raw
  if(type==='noisy'){
   const levels=kind==='add'?[0,.34,.64,1]:[1,.68,.31,0]
   d=rep(4,i=>{
    const x=13+75*i,y=38
    return image('dog',x,y,69,69)+rep(22*22,j=>R(x+j%22*3.14,y+Math.floor(j/22)*3.14,3.3,3.3,['#ece6df','#505c70','#a2a995','#ddb4ae','#344147'][Math.floor(rng()*5)],'none',0,levels[i])) 
   })+bottom(title)
  }else if(['detect','box','overlap','focus','segment','patch','transform','heat','stereo','match','edge','corners'].includes(kind)){
   d=image('dog',26,18,116,116)+image('dog',178,18,116,116,kind==='transform'?'transform="translate(472 0) scale(-1 1)"':'')+arrow(149,76,171,76)
   if(kind==='segment')d+=C(61,91,5,white,teal,2)
   if(kind==='detect'||kind==='overlap'||kind==='box'){
    const box=(x,y,w,h,name,col)=>R(x,y,w,h,'none',col,0)+R(x-1,y-11,name.length*6+6,11,col,'none',1)+T(x+1,y-2,name,8,white,600,'start')
    d+=box(196,62,31,66,'dog','#1075d8')+box(195,45,69,58,'bike','#dc392d')
    if(kind==='overlap')d+=R(45,63,36,63,'none','#f28a2e',0)+R(43,60,32,68,'none',blue,0)+R(47,67,30,60,'none',teal,0)
    if(kind==='box')d+=rep(6,i=>L(178,18+19.33*i,294,18+19.33*i,white,.45)+L(178+19.33*i,18,178+19.33*i,134,white,.45))
   }
   if(kind==='patch'||kind==='focus'||kind==='heat'){
    d+=rep(36,j=>R(178+19.33*(j%6),18+19.33*Math.floor(j/6),19.33,19.33,kind==='patch'?'none':([13,19,25].includes(j)?'#ef4924':'#172556'),kind==='heat'?'none':white,0,kind==='patch'?1:.45))
   }
   if(kind==='segment')d+=P('M196 126l2-20 -1-12 5-16 7-6 1-11 9 1 5 9 -5 11 4 14 -6 9 6 17 -8 5Z','#bafce3',2,'#17aa94b5')
   if(kind==='stereo'||kind==='match')d+=rep(4,j=>{const x=[51,102,71,67][j],y=[55,85,111,73][j];return L(x,y,x+152,y,[white,'#fed754','#80fcdb',white][j],1.2)+C(x,y,3,teal,white)+C(x+152,y,3,teal,white)})
   if(kind==='edge'||kind==='corners'){
    d+=R(178,18,116,116,'#152135','none',0,.85)+P('M187 85l15 -31 26 35 12 -34h-34l21 34 32 -2 -19 -32M198 123l3-24 -3 -12 8-15v-12l10 4 5 8 -7 11 5 14 -6 9 8 15Z',white,1.2)+C(213,88,17,'none',white)+C(250,89,17,'none',white)
    if(kind==='corners')d+=rep(6,i=>C(178+[10,24,50,62,81,17][i],18+[67,36,71,37,69,106][i],3,'#ffb764'))
   }
  }
  if(kind==='gray'||kind==='blur'){
   const effect='fx'+k+(expanded?'full':'tile'),op=kind==='gray'?'<feColorMatrix type="saturate" values="0"/>':'<feGaussianBlur stdDeviation="2.4"/>'
   const pic=kind==='gray'?'J6':'J24'
   d=`<defs><filter id="${effect}">${op}</filter></defs>`+image(pic,24,20,116,116)+arrow(148,77,172,77)+image(pic,180,20,116,116,`filter="url(#${effect})"`)
  }
  if(kind==='scene')d=image('F29',10,9,300,138)+R(16,112,92,26,'#0b1937','none',4,.87)+T(62,129,'3D · Gaussian',11,white)
  if(kind==='lab')d=image('J6',16,26,135,99)+image('J4',163,26,141,99)+bottom('真实场景　·　特征表示')
  if(kind==='class')d=image('J24',27,19,118,118)+arrow(153,78,188,78)+block(194,59,101,38,'狐狸 · fox',mint,teal,teal)
  if(kind==='mask'||kind==='prompt'){
   d=image('dog',25,18,116,116)+image('dog',177,18,116,116)+arrow(149,76,169,76)
   d+=P('M195 126l2-20 -1-12 5-16 7-6 1-11 9 1 5 9 -5 11 4 14 -6 9 6 17 -8 5Z','#cae9ff',2,'#2f69dccc')
   if(kind==='prompt')d+=block(34,26,55,23,'dog',white,blue,blue,11)
   else d+=R(43,60,33,66,'none','#ffc83a',0)+C(61,85,5,blue,white,2)
  }
 }else if(type==='pose'){
  d=rep(2,i=>{
   const x=i*147,y=0
   const a=[[88+x,52],[64+x,61],[112+x,61],[45+x,85],[131+x,45],[59+x,106],[120+x,24],[74+x,99],[101+x,99],[64+x,124],[116+x,124]]
   return C(88+x,31,15,i===0?rule:pale,i===0?rule:accent,1.5)+[[0,1],[0,2],[1,3],[2,4],[3,5],[4,6],[1,7],[2,8],[7,8],[7,9],[8,10]].map(([a1,b])=>L(...a[a1],...a[b],i===0?rule:accent,i===0?13:2.2)).join('')+a.map(pt=>C(...pt,i?4.5:5,i?teal:rule,i?white:rule)).join('')
  })+arrow(148,77,172,77)
 }else if(type==='hog'){
  d=rep(25,i=>{
    const x=44+(i%5)*23,y=31+Math.floor(i/5)*23,a=(Math.floor(i/5)+i%5)*.49
    return R(x-11,y-11,22,22,white,rule,1)+L(x-8*Math.cos(a),y-8*Math.sin(a),x+8*Math.cos(a),y+8*Math.sin(a),accent,2.3)
  })+arrow(159,77,186,77)+rep(8,i=>{let h=[14,25,63,59,24,15,36,12][i];return R(199+12*i,107-h,9,h,teal,'none',1)})+T(245,127,'方向直方图',12,dim)
 }else if(type==='guide'||type==='retrieve'){
  const query=type==='retrieve'?'dog + bike':k==='F19'?'a fox':'a bicycle'
  const sample=type==='retrieve'?dogSample:plates[k==='F19'?'J24':'F29'].src[0]
  d=block(12,41,113,32,query,white,ink,rule)+arrow(133,57,169,57,teal,2)+T(69,98,raw,12,dim,500)
  d+=`<image x="182" y="13" width="126" height="126" href="${sample}" preserveAspectRatio="xMidYMid slice"/>`
  if(type==='guide')d+=L(22,116,116,116,rule,3)+L(22,116,85,116,accent,3)+C(85,116,6,white,accent,2)
 }else if(type==='gaussian'){
  d=rep(7,i=>`<ellipse cx="${51+i*36}" cy="${64+10*Math.sin(i)}" rx="33" ry="${13+i*2}" transform="rotate(${-53+i*19} ${51+i*36} ${64+10*Math.sin(i)})" fill="${[teal,blue,nut][i%3]}" fill-opacity=".24" stroke="${[teal,blue,nut][i%3]}"/>`)+bottom(title)
 }else if(type==='arm'){
  const pts=k==='G6'?[[56,117],[80,44],[158,65],[216,30],[264,61]]:[[65,39],[139,70],[182,119]]
  d=P('M26 117H290',rule,1.5)+P('M80 111Q155 -36 281 61',rule,1.1)
  if(k==='G6')d+=R(31,108,50,9,dim)+C(267,61,15,white,red,2)
  d+=pts.slice(1).map((p,i)=>L(...pts[i],...p,accent,8)).join('')+pts.map(p=>C(...p,7,white,teal,2.5)).join('')+bottom(title)
 }else if(type==='road'){
  d=R(42,0,236,156,'#304253','none',0)+L(55,0,55,156,white,2)+L(265,0,265,156,white,2)+rep(2,i=>L(125+i*70,0,125+i*70,156,white,1.3,'11 9'))
  d+=[[91,50],[160,107],[230,32],[230,122]].map(([x,y],i)=>R(x-14,y-23,28,46,i===1?'#9cf0d4':'#deeeff','none',5)+R(x-11,y-14,22,10,dim,'none',2)+R(x-18,y-28,36,56,'none',i===1?'#4bffc6':'#77baff',1)).join('')+arrow(160,72,160,31,'#9cf0d4',2)

 }else if(type==='clip'){
  const labels=fields.length===3?fields:['狗','车','鸟']
  d=header(title)+rep(3,i=>T(131+i*49,51,labels[i],12,dim,600)+T(80,74+i*25,labels[i],12,ink,550)+rep(3,j=>R(109+j*49,58+i*25,45,22,i===j?teal:grey,'none',3)+T(131+j*49,73+i*25,i===j?'✓':'·',14,i===j?white:dim,600)))
 }else if(type==='digit'&&k!=='Z86'){
  const handwriting=[
   'M29 14C14 14 5 54 18 57C33 62 46 12 28 15',
   'M14 26Q22 20 30 13L21 56',
   'M11 26C22 4 49 10 29 31L9 53Q22 49 40 54',
   'M12 20C38 4 45 22 22 33C50 26 30 71 9 52',
   'M24 11L8 39L42 37M33 21L27 59'
  ]
  d=header(title)+rep(5,i=>{
   let path=handwriting[i]
   if(k==='F16'){
    const u=14+i*5.3,v=15+i*3.4
    path='M30 13 C17 12 5 52 18 56 C34 62 45 '+u+' 28 '+v+' Q23 '+(v+1)+' '+(21-i*2.1)+' '+(v+4+i*1.6)
   }
   return R(19+i*58,42,51,71,ink,'none',5)+'<g transform="translate('+(19+i*58)+' 42)">'+P(path,'#ebf3ff',5.5)+'</g>'
  })+bottom(raw)
 }else if(type==='digit'){
  const digits=['01110100011001110101110011000101110','01110100010000101110100001000011111','01110100010000100110000011000101110','10001100011000111111000010000100001','01110100011000101110100011000101110']
  d=header(title)+rep(5,i=>{let map=digits[(i+seed)%5];return R(19+i*58,42,51,71,ink,'none',4)+rep(35,j=>map[j]==='1'?R(27+i*58+j%5*7,53+Math.floor(j/5)*7,7,7,'#eff5fa','none',1):'')})+bottom(raw)
 }else if(type==='sound'){
  d=header(title)+rep(88,i=>{let h=5+Math.abs(Math.sin(i/8)*Math.cos(i/14))*(rng()*53+32);return R(28+i*3,74-h/2,2,h,i<41?blue:teal,'none',1)})+bottom(raw)
 }else if(type==='geometry'){
  d=P('M39 108L113 41 185 80Z',dim,1.5,pale)+L(39,108,192,22,dim,1,'3 3')+L(185,80,192,22,dim,1,'3 3')+L(113,41,192,22,dim,1,'3 3')
  d+=P('M192 22L267 49 267 113Z',teal,1.4,'#007c7516')+C(192,22,4,teal)+C(113,41,4,accent)+C(39,108,4,accent)+C(185,80,4,accent)+bottom(title)
 }else if(type==='flowfield'){
  const moons=raw==='moons'
  d=rep(130,i=>{
   const a=rng()*Math.PI*(moons?1:2),t=i%2,c=t?teal:blue
   const x=moons?209+t*42+41*Math.cos(a):232+45*Math.cos(a)
   const y=moons?60+t*19+(t?1:-1)*37*Math.sin(a):70+43*Math.sin(a)
   return C(54+(rng()+rng()-1)*45,71+(rng()+rng()-1)*48,1.9,c)+C(x+(rng()-.5)*11,y+(rng()-.5)*11,1.95,c)
  })+arrow(105,71,148,71,dim,2)+bottom(title)
 }else if(type==='docs'){
  d=rep(3,i=>{
   const x=29+i*92
   return R(x,23,77,97,white,rule,4)+R(x+8,34,45,5,[blue,teal,nut][i],'none',2)+rep(4,j=>R(x+8,47+j*6,36+rng()*23,2.6,grey,'none',1))+rep(7,j=>{const h=6+Math.floor(rng()*23);return R(x+8+9*j,107-h,6,h,[light,mint,sand][i], 'none',1)})
  })+bottom(title)
 }else throw Error('Unknown art '+type)
 if(!d)throw Error('No art for '+k)
 if(['prob','route','load','cache'].includes(type)&&k!=='S27')d+=T(309,15,'示例',9.5,dim,500,'end')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 156" role="img" aria-label="${esc(r.t+'示意图，'+title)}" font-family="Inter, -apple-system, BlinkMacSystemFont, PingFang SC, Microsoft YaHei, sans-serif" stroke-linecap="round" stroke-linejoin="round">${R(0,0,320,156,bg,'none',0)}${d}</svg>`
 }
 return {picture}
})()

const days=[
 ['2024.05','V2','多头潜在注意力','2405.04434'],
 ['2024.12','V3','多词元预测','2412.19437'],
 ['2025.01','R1','推理与强化学习','2501.12948']
]
function paperTimeline(){
 const label='DeepSeek 论文首发时间'
 return `<div class="paperTimeline" role="group" aria-label="${label}">${days.map(([date,version,focus,id])=>{
  let body=`<time datetime="${date.replace('.','-')}">${date}</time><i></i><strong>${version}</strong><span>${focus}</span>`
  return `<a href="https://arxiv.org/abs/${id}"${ext} aria-label="${date} DeepSeek-${version}，${focus}，打开原论文">${body}${ico('launch',14)}</a>`
 }).join('')}</div>`
}
function plateFor(r){return plates[r.id]}
function hasPlate(r){return !!plateFor(r)}
function cardArt(r,eager=false){
 const content=hasPlate(r)?plateImage(r,eager):folio.picture(r)
 return `<div class="cardArt" data-for="${esc(r.id)}" aria-hidden="true">${content}</div>`
}
function plateImage(r,eager=false){
 const plate=plateFor(r)
 const alts=({J6:['楼梯间原图','对应的单目深度估计结果'],J4:['DINOv3 特征图一','DINOv3 特征图二'],J30:['图文生成示例一','图文生成示例二'],F29:['3D 高斯泼溅','Mip-NeRF']})[r.id]||[plate.alt]
 const loadAttr=eager?'loading="eager" fetchpriority="high"':'loading="lazy"'
 return `<div class="realPlate ${plate.kind}">${plate.src.map((url,i)=>`<img alt="${esc(alts[i])}" src="${url}" ${loadAttr} decoding="async" draggable="false">`).join('')}</div>`
}
function readPlate(r){
 if(r.id==='W2'){const pl=plateFor(r);const fig=pl?`<figure class="readingPlate">${plateImage(r)}<figcaption>${esc(pl.alt)}　·　${openURL(pl.link,pl.credit)}</figcaption></figure>`:'';return fig+`<section class="paperDetail"><h3>核心论文速览</h3>${paperTimeline()}</section>`}
 if(!hasPlate(r))return `<div class="expandedDiagram">${folio.picture(r,true)}</div>`
 const pl=plateFor(r)
 return `<figure class="readingPlate">${plateImage(r)}<figcaption>${esc(pl.alt)}　·　${openURL(pl.link,pl.credit)}</figcaption></figure>`
}
const brief={
 L27:'沿着三维模型走一遍，看看词元如何经过注意力层，变成下一个词的预测。',
 Q1:'从视觉编码器到语言模型主干，查看线性注意力与全注意力如何交替排列。',
 W2:'沿时间线追踪 DeepSeek 的关键论文，也可以按注意力、强化学习等主题阅读。',
 F2:'改变每个词元选中的专家数量，观察路由权重和容量限制如何影响分配。',
 W1:'并排查看两款模型的结构图，比较注意力、专家数量和激活参数。',
 V13:'换一张图片，逐层查看卷积、激活与池化如何影响分类结果。',
 J6:'对照同一场景的照片与深度图，观察楼梯扶手等细节的远近关系。',
 'T13.3':'用一张猫狗合照练习画框，理解左上角、右下角和宽高坐标的换算。',
 V28:'从纹理、形状到物体，观察卷积网络的不同通道分别对什么特征产生响应。',
 A8:'跟着节点的访问顺序，区分层序遍历和前序、中序、后序遍历。',
 N11:'跟踪客户端与服务器之间的三次报文交换，理解连接是怎样建立的。'
}
function resRow(r,idx=99){
 const heading=esc(r.t)
 return `<article class="resource">
 <a class="resource-open" href="${esc(r.u)}"${ext} aria-label="${heading}，在新标签页打开" aria-describedby="summary-${esc(r.id)}">
 ${cardArt(r,idx<3)}<div class="resText"><h3>${heading} ${ico('launch',16)}</h3><p id="summary-${esc(r.id)}">${esc(brief[r.id]||r.d)}</p></div></a>
 <div class="resMeta"><span>${mediaName(r.m)}</span><i></i><span>${showLang(r.l)}</span>${likeButton(r.id)}<button aria-label="查看${heading}的详情" onclick="detail(${attr(r.id)})">详情 ${ico('right',13)}</button></div>
 </article>`
}
function pageEntries(rows){
 return `<div class="resultsGrid ${view} entries">${rows.map((r,i)=>resRow(r,i)).join('')}</div>`
}


function fitSearch(){
 $('query').placeholder=screenID===6?'搜索全部资源':window.innerWidth<370?'搜索资源':window.innerWidth<1160?'搜索资源或模型':'搜索资源、模型或知识点'
}
fitSearch()
window.addEventListener('resize',fitSearch)
const paths={
 undo:'M3 4v6h6M3.5 10A8.5 8.5 0 1 1 4 16',
 source:'M3 6a9 3 0 1 0 18 0 9 3 0 1 0-18 0v12a9 3 0 0 0 18 0V6M3 12a9 3 0 0 0 18 0',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 atlas:'M12 2 2.5 7.5 12 13l9.5-5.5L12 2ZM2.5 7.5V17L12 22l9.5-5V7.5M12 13v9M7 5l10 5.4v4.4',
 time:'M3 12h5l3-8 4 16 3-8h3',
 history:'M3.5 11a8.5 8.5 0 1 1 2.1 7M3.5 5v6h6M12 7v5l3 2',
 lab:'M9 3h6M10 3v6l-6 10a1.5 1.5 0 0 0 1 2h14a1.5 1.5 0 0 0 1-2L14 9V3M7.5 14h9',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 arrow:'M4 12h16m-7-7 7 7-7 7',down:'M12 4v16m-6-6 6 6 6-6',
 launch:'M5 19 19 5M6 5h13v13',back:'M20 12H4m7-7-7 7 7 7',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.35M3 12h.35M3 19h.35',
 close:'M5 5l14 14M5 19 19 5', more:'M6 9l6 6 6-6',left:'m14 6-6 6 6 6',right:'m10 6 6 6-6 6',
 all:'M3 4h6l2 2h10v14H3zM3 10h18', file:'M5 3h9l5 5v13H5zM14 3v6h5M8 13h8M8 17h6',
 layers:'m2 7 10-5 10 5-10 5L2 7Zm0 5 10 5 10-5M2 17l10 5 10-5',
 image:'M3 4h18v16H3zM3 17l5-5 3 3 4-5 6 7M10 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0Z',
 cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3M2 15h3m14-6h3m-3 6h3',
 books:'M3 4h4v16H3zM10 4h3v16h-3zM15 5l3-1 4 15-3 1z',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 export:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
 play:'M9 7 17 12 9 17zM22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
 cursor:'m4 3 16 7-7 2 5 6-3 2-5-6-2 7L4 3Z',
 check:'M4 12l5 5L20 6', bookmark:'M5 3h14v18l-7-5-7 5z',
 heart:'M12 20.5s-7.5-4.7-9.2-9C1.5 8.1 3.7 4.8 7.1 4.8c2 0 3.7 1.1 4.9 2.7 1.2-1.6 2.9-2.7 4.9-2.7 3.4 0 5.6 3.3 4.3 6.7-1.7 4.3-9.2 9-9.2 9Z',
 flame:'M12 2.5c1.2 3.1 4.8 4.9 4.8 9.2a4.8 4.8 0 1 1-9.6 0c0-1.6.6-3 1.4-4.2.2 1.4 1 2.2 1.8 2.4-.5-2.6.2-5.4 1.6-7.4Z',
 news:'M4 5.5A1.5 1.5 0 0 1 5.5 4h11A1.5 1.5 0 0 1 18 5.5V18a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2V5.5ZM18 8h2.5v10a2 2 0 0 1-2 2M8 8.5h6M8 12.5h6M8 16.5h4'
}
function ico(k,n=18){return `<svg class="icon" aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
const groups=[
 {id:'LLM',name:'大语言模型',icon:'layers',items:['现代模型','语言模型','训练与推理'],desc:'模型架构、注意力机制与训练推理'},
 {id:'CV',name:'计算机视觉',icon:'image',items:['计算机视觉','生成与多模态'],desc:'图像处理、视觉网络与多模态'},
 {id:'408',name:'计算机基础',icon:'cpu',items:['数据结构','组成原理','操作系统','计算机网络'],desc:'数据结构、计组、操作系统与网络'},
 {id:'拓展',name:'更多资源',icon:'books',items:['机器学习','算法拓展','前沿方向','教学素材']}
]
const subjects=groups.flatMap(g=>g.items)
let cats={}
const uniq=arr=>[...new Set(arr)]
const labels={'语言模型':'语言模型基础','计算机视觉':'视觉基础与架构','组成原理':'计算机组成原理'}
const titleOf=g=>labels[g]||groups.find(x=>x.id===g)?.name||g
const picks={
 '现代模型':['L27','Q1','W2','F2','W1','Q8','S2','W3','W11','Q4','S3','W15'],
 '语言模型':['L26','L21','L14','L16','L23','L15','L27','X21','L4'],
 '训练与推理':['F3','F7','F15','L32','L30','F6','X40','F9'],
 '计算机视觉':['T13.3','J6','V28','V13','T13.9','V20','V26','V1','V2','V27','V23','V11','V12'],
 '生成与多模态':['J25','F26','F17','F19','F22','F16','F24'],
 '数据结构':['A8','A36','A2','A27','A14','A3','A12'],
 '机器学习':['X1','X2'],
 '组成原理':['B7','B11','B1','B2'],
 '操作系统':['C18','O6','O9','O8'],
 '计算机网络':['C55','N11','N5','N13']
}
// picks group aggregation runs in initCatalog()
const chipLabels={'三维拆解与架构对照':'三维与架构','混合专家 MoE':'MoE','Qwen 系列':'Qwen','DeepSeek 系列':'DeepSeek','线性注意力与门控':'线性注意力','Llama 与 GPT-OSS':'Llama / GPT-OSS','Gemma 与循环架构':'Gemma','Kimi、GLM 与 MiniMax':'Kimi / GLM / MiniMax','卷积、池化与感受野':'卷积与池化','像素、滤波与传统特征':'像素与滤波','数据增广与迁移学习':'数据增广','目标检测与评估':'目标检测','分割与姿态估计':'分割与姿态','自注意力与多头注意力':'自注意力','RNN、LSTM 与 GRU':'循环网络','分词、词元与 BPE':'分词与词元','模型发展与全景图':'模型发展','统计与神经语言模型':'统计语言模型'}
const focusOrder=['三维拆解与架构对照','Qwen 系列','DeepSeek 系列','混合专家 MoE','线性注意力与门控','Llama 与 GPT-OSS']
let topic='',page=1,view='grid',filtersOpen=false,expandTopics=false,atlasPage=1,searchPrev=null,sortByHot=true
let likeCounts={},likedSet=new Set(),likesReady=false
function getVisitorId(){
 try{
  let id=localStorage.getItem('visiolab_vid')
  if(!id){id=(crypto.randomUUID?crypto.randomUUID():String(Math.random()).slice(2)+Date.now());localStorage.setItem('visiolab_vid',id)}
  return id
 }catch{return 'anon'}
}
function likeButton(id,full=false){
 const liked=likedSet.has(id),cnt=likeCounts[id]||0
 return `<button type="button" class="like-btn ${liked?'liked':''}" data-like="${esc(id)}" aria-pressed="${liked}" aria-label="${liked?'取消点赞':'点赞推荐'}，当前 ${cnt} 赞" title="${liked?'已点赞（点击取消）':'觉得好用？点个赞'}" onclick="toggleLike(${attr(id)})">${ico('heart',full?15:13)}<span>${full?(cnt?cnt+' 赞':'点赞推荐'):(cnt||'')}</span></button>`
}
function syncLikeButtons(id){
 const liked=likedSet.has(id),cnt=likeCounts[id]||0
 document.querySelectorAll(`[data-like="${CSS.escape(id)}"]`).forEach(btn=>{
  const full=btn.closest('.rd-buttons')!==null
  btn.classList.toggle('liked',liked)
  btn.setAttribute('aria-pressed',String(liked))
  btn.setAttribute('aria-label',`${liked?'取消点赞':'点赞推荐'}，当前 ${cnt} 赞`)
  const sp=btn.querySelector('span')
  if(sp)sp.textContent=full?(cnt?cnt+' 赞':'点赞推荐'):(cnt||'')
 })
}
function loadLikes(){
 fetch('/api/likes',{headers:{'x-visitor-id':getVisitorId()}})
  .then(r=>r.ok?r.json():null)
  .then(data=>{
   if(!data||!data.counts)return
   likeCounts=data.counts
   likedSet=new Set(data.mine||[])
   likesReady=true
   if(screenID===0){
    if(sortByHot)draw()
    else document.querySelectorAll('[data-like]').forEach(el=>syncLikeButtons(el.dataset.like))
   }
  }).catch(()=>{})
}
async function toggleLike(id){
 const wasLiked=likedSet.has(id),prevCount=likeCounts[id]||0
 if(wasLiked){likedSet.delete(id);likeCounts[id]=Math.max(0,prevCount-1)}
 else{likedSet.add(id);likeCounts[id]=prevCount+1}
 syncLikeButtons(id)
 try{
  const res=await fetch('/api/likes/'+encodeURIComponent(id),{method:'POST',headers:{'x-visitor-id':getVisitorId()}})
  if(!res.ok)throw new Error('HTTP '+res.status)
  const data=await res.json()
  if(data.liked)likedSet.add(id);else likedSet.delete(id)
  likeCounts[id]=data.count
  syncLikeButtons(id)
 }catch{
  if(wasLiked)likedSet.add(id);else likedSet.delete(id)
  likeCounts[id]=prevCount
  syncLikeButtons(id)
  flash('点赞服务暂不可用，请稍后再试')
 }
}
function toggleHotSort(){
 sortByHot=!sortByHot;page=1;draw()
 if(sortByHot&&!likesReady)loadLikes()
}
function openSubmitModal(){
 const d=$('submitDialog')
 if(!d)return
 const form=$('submitForm'),msg=$('submitMsg')
 if(msg)msg.hidden=true
 if(form&&cat&&cat!=='全部'&&!groups.some(g=>g.id===cat)){
  const sel=form.querySelector('select[name=category]')
  if(sel&&[...sel.options].some(o=>o.value===cat))sel.value=cat
 }
 if(!d.open)d.showModal()
 loadSubmissions()
}
async function loadSubmissions(){
 const box=$('recentSubList'),cnt=$('subCount')
 if(!box)return
 box.innerHTML='<p class="sub">正在加载社区推荐…</p>'
 try{
  const res=await fetch('/api/submissions')
  if(!res.ok)throw new Error('HTTP '+res.status)
  const {submissions=[]}=await res.json()
  if(cnt)cnt.textContent=submissions.length?`最近 ${submissions.length} 条`:'暂无投稿'
  box.innerHTML=submissions.length?submissions.map(s=>`<div class="sub-item"><div class="sub-item-top"><a href="${esc(s.url)}"${ext}>${esc(s.title)} ${ico('launch',12)}</a><span class="sub-badge">${esc(s.category)} · ${showLang(s.language)}</span></div><p>${esc(s.description)}</p><small>${s.submitter?esc(s.submitter)+' 推荐 · ':''}${esc((s.created_at||'').slice(0,10))}</small></div>`).join(''):'<p class="sub">还没有社区投稿，欢迎成为第一位推荐者！</p>'
 }catch{
  if(cnt)cnt.textContent=''
  box.innerHTML='<p class="sub">本地静态预览模式暂未连接社区数据库。</p>'
 }
}
async function submitResource(e){
 e.preventDefault()
 const form=$('submitForm'),btn=$('submitBtn'),msg=$('submitMsg')
 const fd=new FormData(form)
 const payload=Object.fromEntries(fd.entries())
 btn.disabled=true;btn.textContent='提交中…';msg.hidden=true;msg.classList.remove('err')
 try{
  const res=await fetch('/api/submissions',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(payload)})
  const data=await res.json().catch(()=>({}))
  if(!res.ok)throw new Error(data.error||'提交失败，请检查表单内容')
  form.reset()
  msg.textContent='提交成功！已写入社区清单，感谢你的分享。'
  msg.hidden=false
  loadSubmissions()
 }catch(err){
  msg.textContent=err.message||'提交失败，请稍后重试'
  msg.classList.add('err')
  msg.hidden=false
 }finally{
  btn.disabled=false;btn.textContent='提交推荐'
 }
}
const pageSize=12
const navIcons={0:'grid',6:'atlas',2:'history',4:'lab',8:'news'}
const langs=['含中文','英文','中英双语','仅中文'],formats=['交互','动画','图解','实验','视频','工具','合集','素材','音频'],origins=['课堂','核心','补充','拓展']
const attr=s=>esc(JSON.stringify(s))
const openURL=(u,t,cl='')=>`<a href="${esc(u)}" class="${cl}"${ext}>${esc(t)} ${ico('launch',14)}</a>`
function tabs(){
 $('categoryStatus').textContent=''
 let tabID=screenID
 $('tabs').innerHTML=order.map(i=>`<button class="${i===tabID?'active':''}" ${i===tabID?'aria-current="page"':''} onclick="go(${i})">${ico(navIcons[i],17)}<span>${names[i]}</span></button>`).join('')
 $('query').value=screenID===0?term:''
 $('erase').hidden=!$('query').value
 document.body.dataset.screen=screenID
 fitSearch()
}
function home(){cat='现代模型';clearParams();go(0)}
function go(n,fromHash=false){
 if($('reader')?.open)$('reader').close()
 screenID=n;tabs()
 ;({0:browse,2:historyPart,4:labs,6:modelIndex,8:dailyPart})[n]()
 if(!fromHash)syncHash(true)
 window.scrollTo(0,0)
}
function clearParams(){term=medium=lang=filterOrigin=topic='';page=1;expandTopics=filtersOpen=false;searchPrev=null}
function navTo(g){
 cat=g;clearParams()
 if(screenID!==0)go(0)
 else {tabs();draw()}
 alignShelf()
}
function alignShelf(){if($('directory'))$('directory').scrollIntoView({block:'start'})}
function jumpToResults(){if($('directory').getBoundingClientRect().top<0)alignShelf()}
function subjectStrip(){
 let eyebrow=i=>`<div class="subject-key"><b>${groups[i].id}</b><i></i><span>${cats[groups[i].id].length} 项资源</span></div>`
 return `<section class="subjects" aria-label="按学科浏览">
 <div class="primary introbox">${art.posters[0]}<div class="hero-type">${eyebrow(0)}<h1>大语言模型</h1><p><span>从 Transformer 架构</span><span>到大模型训练与推理</span></p>
 <div class="hero-buttons"><button class="enter" onclick="navTo('LLM')">浏览资源 ${ico('arrow',17)}</button></div></div></div>
 ${[1,2].map(i=>`<button class="subject mini s${i}" onclick="navTo('${groups[i].id}')">${art.posters[i]}<div class="hero-type">${eyebrow(i)}<h2>${groups[i].name} ${ico('arrow',21)}</h2><p>${groups[i].desc}</p></div></button>`).join('')}
 </section>`
}
function dropdown(label,selected,values,fn){return `<select aria-label="${label}" onchange="${fn}"><option value="">${esc(label)}</option>${values.map(x=>opt(x,x,selected)).join('')}</select>`}
function browse(){
 $('app').innerHTML=subjectStrip()+`<section id="directory"><aside id="side" aria-label="学科分类"></aside><section class="listing"><div id="results"></div></section></section>`
 draw()
}
function buildSide(){
 const item=(k,txt)=>`<button class="sideitem ${cat===k?'sel':''}" onclick="navTo(${attr(k)})" aria-pressed="${cat===k}">${txt}<small>${cats[k].length}</small></button>`
 $('side').innerHTML=`<div class="sidenav">${item('全部',ico('grid',17)+'全部资源')}${groups.map((g,i)=>`<section class="sidegroup tone${i}"><button onclick="navTo('${g.id}')" class="sgtitle ${g.id===cat?'picked':''}">${ico(g.icon,17)}${g.name}<small>${i===3?'':g.id}</small></button>${g.items.map(k=>item(k,titleOf(k))).join('')}</section>`).join('')}</div>
`
}

function categoryPicker(title){
 return `<h2 class="shelf-name"><b>${esc(title)}</b><button id="categoryTrigger" type="button" aria-label="${esc(title)}，切换资源分类" aria-haspopup="dialog" aria-expanded="false" aria-controls="categoryDialog" aria-describedby="categoryCount" onclick="openCategories(event.detail===0)" onkeydown="categoryKey(event)">${esc(title)}<i>${ico('more',16)}</i></button></h2>`
}
const categoryDialog=$('categoryDialog')
const categoryList=$('categoryList')
function categoryKey(e){
 if(['ArrowDown','ArrowUp'].includes(e.key)&&!e.altKey&&!e.metaKey&&!e.ctrlKey){
   e.preventDefault();openCategories(true)
 }
}
function renderCategories(){
 let i=0
 const option=(k,heading=false,group=null)=>{
   const label=k==='全部'?'全部资源':titleOf(k)
   const icon=heading?ico(group?.icon||'grid',17):''
   const sub=heading&&group&&group.id!=='拓展'?group.id:''
   const name=label+(sub?' '+sub:'')+(heading&&group?'，全部':'')
   return `<div class="cat-option ${heading?'cat-parent':'cat-sub'}" id="catOption${i++}" role="option" aria-selected="${cat===k}" data-category="${esc(k)}" aria-label="${esc(name)}，${cats[k].length} 项资源">
     ${heading?`<i>${icon}</i>`:''}<span class="cat-text">${esc(label)}</span>${sub?`<small>${sub}</small>`:''}
     <span class="cat-count">${cats[k].length}</span><span class="cat-mark">${ico('check',16)}</span>
   </div>`
 }
 categoryList.innerHTML=option('全部',true)+groups.map((g,i)=>`<div class="cat-group tone${i}" role="group" aria-label="${g.name}">${option(g.id,true,g)}${g.items.map(k=>option(k)).join('')}</div>`).join('')
}
function setActiveCategory(option,scroll=true){
 if(!option)return
 categoryList.querySelector('.pointed')?.classList.remove('pointed')
 option.classList.add('pointed')
 categoryList.setAttribute('aria-activedescendant',option.id)
 if(scroll){
  const a=option.getBoundingClientRect(),b=categoryList.getBoundingClientRect()
  if(a.top<b.top+6)categoryList.scrollTop+=a.top-b.top-6
  else if(a.bottom>b.bottom-6)categoryList.scrollTop+=a.bottom-b.bottom+6
 }
}
function sizeCategoryMenu(){
 const trigger=$('categoryTrigger')
 if(!trigger||!categoryDialog.open)return
 if(window.innerWidth>855){categoryDialog.close();return}
 categoryDialog.removeAttribute('style')
 categoryDialog.removeAttribute('data-anchor')
 if(window.innerWidth<=540)return
 const r=trigger.getBoundingClientRect(),margin=14,gap=9
 const below=window.innerHeight-r.bottom-gap-margin,above=r.top-margin-gap
 if(Math.max(below,above)<325)return
 const under=below>=Math.min(405,above)
 const size=Math.min(550,under?below:above)
 const xpos=Math.min(Math.max(margin,r.left-4),window.innerWidth-categoryDialog.offsetWidth-margin)
 categoryDialog.dataset.anchor=under?'below':'above'
 categoryDialog.style.left=xpos+'px'
 categoryDialog.style.maxHeight=size+'px'
 if(under)categoryDialog.style.top=(r.bottom+gap)+'px'
 else categoryDialog.style.bottom=(window.innerHeight-r.top+gap)+'px'
}
function openCategories(keyboard){
 if(categoryDialog.open)return
 document.querySelectorAll('.exporter[open]').forEach(x=>x.open=false)
 renderCategories()
 const current=categoryList.querySelector('[aria-selected=true]')
 $('categoryTrigger').setAttribute('aria-expanded','true')
 categoryDialog.classList.toggle('key-user',keyboard)
 categoryList.scrollTop=0
 setActiveCategory(current,false)
 categoryDialog.showModal()
 sizeCategoryMenu()
 categoryList.focus({preventScroll:true})
 categoryList.scrollTop=0
 if(current.getBoundingClientRect().bottom>categoryList.getBoundingClientRect().bottom-7){
  const dy=current.getBoundingClientRect().top-categoryList.getBoundingClientRect().top
  categoryList.scrollTop=dy-(categoryList.clientHeight-current.offsetHeight)/2
 }
}
function chooseCategory(option){
 if(!option)return
 const key=option.dataset.category
 const change=key!==cat||term||topic||lang||medium||filterOrigin
 categoryDialog.close()
 if(change){
   navTo(key)
   $('categoryStatus').textContent=`已切换到${key==='全部'?'全部资源':titleOf(key)}，共 ${cats[key].length} 项资源`
 }
 $('categoryTrigger')?.focus({preventScroll:true})
}
categoryList.addEventListener('click',e=>chooseCategory(e.target.closest('[role=option]')))
categoryList.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
 const opts=Array.from(categoryList.querySelectorAll('[role=option]'))
 const i=opts.findIndex(x=>x.classList.contains('pointed'))
 if(e.key==='Enter'||e.key===' '){
   e.preventDefault()
   if(!e.repeat)chooseCategory(opts[i])
   return
 }
 const pageStep=Math.max(1,Math.floor(categoryList.clientHeight/(opts[i]?.offsetHeight||44))-1)
 const dest={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:opts.length-1,PageUp:i-pageStep,PageDown:i+pageStep}
 if(!Object.hasOwn(dest,e.key))return
 e.preventDefault()
 categoryDialog.classList.add('key-user')
 setActiveCategory(opts[Math.min(Math.max(dest[e.key],0),opts.length-1)])
})
categoryDialog.addEventListener('pointerdown',()=>categoryDialog.classList.remove('key-user'))
categoryDialog.addEventListener('keydown',e=>{
 if(e.key==='Tab')categoryDialog.classList.add('key-user')
 if(e.key==='Escape'){e.preventDefault();categoryDialog.close()}
})
categoryDialog.addEventListener('click',e=>{
 if(e.target!==categoryDialog)return
 const r=categoryDialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)categoryDialog.close()
})
categoryDialog.addEventListener('close',()=>{
 if(categoryDialog.open)return
 const trigger=$('categoryTrigger')
 trigger?.setAttribute('aria-expanded','false')
 if(trigger&&trigger.getClientRects().length)trigger.focus({preventScroll:true})
 else if(screenID===0)$('side')?.querySelector('.sel,.picked')?.focus({preventScroll:true})
})
window.addEventListener('resize',()=>{
 if(!categoryDialog.open)return
 sizeCategoryMenu()
 if(categoryDialog.open)setActiveCategory(categoryList.querySelector('.pointed'))
})

function toolsBar(){
 return `<details class="exporter"><summary title="导出当前结果" aria-label="导出当前结果">${ico('export',16)}<span>导出</span></summary><div class="export-menu"><button onclick="downloadList(false);this.closest('details').open=false">${ico('file',15)} 导出 CSV</button><button onclick="downloadList(true);this.closest('details').open=false">${ico('bookmark',15)} 导出书签</button></div></details>`
}
function switchView(mode){view=mode;draw()}
function chooseFilter(k,v){if(k===0)lang=v;if(k===1)medium=v;if(k===2)filterOrigin=v;page=1;draw()}
function resetFilters(){lang=medium=filterOrigin='';page=1;draw()}
function selectTopic(k){topic=k;page=1;expandTopics=false;draw();jumpToResults()}
function matchesFilters(r){
 return (!filterOrigin||filterOrigin===r.orig)&&(!lang||(lang==='含中文'?r.l.includes('中'):r.l===({'英文':'英','中英双语':'中英','仅中文':'中'})[lang]))&&r.m.includes(medium)
}
function topicSet(){
 let g=groups.find(g=>g.id===cat)
 if(cat==='全部'||g)return Object.fromEntries((g?g.items:groups.map(g=>g.id)).map(k=>[k,cats[k]]))
 if(cat==='现代模型')return Object.fromEntries(uniq([...focusOrder,...Object.keys(db.topics[cat])]).map(k=>[k,db.topics[cat][k]]))
 return db.topics[cat]
}
function topicsBar(options){
 let keys=cat==='全部'?groups.map(g=>g.id):Object.keys(options)
 let max=cat==='现代模型'?(window.innerWidth<370?2:window.innerWidth<460?3:window.innerWidth<560?4:5):keys.some(k=>(chipLabels[k]||k).length>9)?3:5
 let first=keys.slice(0,max)
 if(topic&&!first.includes(topic))first[max-1]=topic
 const choice=(k,title)=>`<button class="chip ${k===topic?'chosen':''}" aria-pressed="${k===topic}" onclick="selectTopic(${attr(k)})" title="${esc(k==='三维拆解与架构对照'?'三维与架构':k||'全部主题')}">${esc(title)}</button>`
 return `<div class="subjecttabs">${choice('','全部') }${(expandTopics?keys:first).map(k=>choice(k,chipLabels[k]||titleOf(k))).join('')}${keys.length>max?`<button class="chip unfold" onclick="expandTopics=!expandTopics;draw()" aria-expanded="${expandTopics}">${expandTopics?'收起':'更多'}${ico('more',14)}</button>`:''}</div>`
}
function toolbar(title,count){
 let n=[lang,medium,filterOrigin].filter(Boolean).length
 return `<div class="shelfrow"><div class="shelf-title">${categoryPicker(title)}<span id="categoryCount" aria-live="polite">${count} 项资源</span></div>
 <div class="shelftools"><button type="button" class="toggleFilter ${sortByHot?'on':''}" title="${sortByHot?'当前按点赞量降序展示（点击切回默认精选）':'按社区点赞热度排序'}" aria-label="按社区点赞热度排序" aria-pressed="${sortByHot}" onclick="toggleHotSort()">${ico('flame',15)}<span>${sortByHot?'按赞排序':'精选排序'}</span></button><button class="toggleFilter ${n||filtersOpen?'on':''}" title="筛选资源" aria-label="筛选资源" aria-expanded="${filtersOpen}" onclick="filtersOpen=!filtersOpen;draw()">${ico('tune',16)}<span>筛选</span>${n?' ('+n+')':''}</button>
 ${count?toolsBar():''}<div class="viewmode">${['grid','list'].map((m,i)=>`<button class="${view===m?'on':''}" aria-pressed="${view===m}" title="${i?'列表':'卡片'}视图" aria-label="${i?'列表':'卡片'}视图" onclick="switchView('${m}')">${ico(m,17)}</button>`).join('')}</div></div></div>
 ${filtersOpen?`<div class="filterrow">${dropdown('全部语言',lang,langs,'chooseFilter(0,this.value)')}${dropdown('全部形式',medium,formats,'chooseFilter(1,this.value)')}${dropdown('全部来源',filterOrigin,origins,'chooseFilter(2,this.value)')}<button onclick="resetFilters()">清空筛选</button></div>`:''}`
}
const showLang=l=>({'英':'英文','中':'中文','中英':'中英双语'})[l]||l
const mediaName=s=>s.split('/').join(' · ')
function nearby(r){
 const labsById={Q8:8,Q9:8,Q4:8,Q1:8,F2:9,S3:9,W11:9,L26:2,L16:1,L18:1,X21:0,F6:10,L32:10,V11:3,V12:3,V13:3,X19:3,A14:4,A16:4,O9:5,B7:6,N5:7}
 let n=labsById[r.id]
 if(n!==undefined)return `<button class="companion" onclick="openLab(${n})">${ico('lab',16)} ${labnames[n]}</button>`
 return ''
}
function detail(id){
 let r=by(id),other=all.filter(a=>a.u===r.u&&a.id!==id)
 $('reader').innerHTML=`<div class="dialog-top"><span>${esc(titleOf(r.g))}　/　${showLang(r.l)}　/　${mediaName(r.m)}</span><button aria-label="关闭" onclick="$('reader').close()">${ico('close',18)}</button></div>
 <h2 id="readtitle">${esc(r.t)}</h2><p class="rd-source">${esc(r.n)}</p>${readPlate(r)}<p class="rd-summary">${esc(r.d)}</p>
 ${r.x?.length?`<section class="rd-other"><h3>相关链接</h3>${r.x.map(([n,u])=>openURL(u,n,'xref')).join('')}</section>`:''}
 ${other.length?`<section class="rd-other"><h3>同一网站的其他讲解</h3>${other.map(x=>`<button onclick="detail(${attr(x.id)})">${esc(x.t)} ${ico('right',14)}</button>`).join('')}</section>`:''}
 <div class="rd-buttons">${likeButton(r.id,true)}${nearby(r)}${openURL(r.u,'打开原站','mainAction')}</div>`
 if(!$('reader').open)$('reader').showModal()
 $('reader').scrollTop=0
}
function pagination(cur,count,size,fn){
 const last=Math.ceil(count/size)
 if(last<2)return ''
 let pages=uniq([1,cur-1,cur,cur+1,last].filter(x=>x>0&&x<=last)).sort((a,b)=>a-b)
 const btn=(k,label,txt)=>`<button aria-label="${label}" ${k<1||k>last?'disabled':''} ${k===cur?'aria-current="page"':''} onclick="${fn}(${k})">${txt}</button>`
 return `<nav class="pager" aria-label="结果分页">${btn(cur-1,'上一页',ico('left',15))}${pages.map((x,i)=>(i&&x>pages[i-1]+1?'<span>…</span>':'')+btn(x,'第 '+x+' 页',x)).join('')}${btn(cur+1,'下一页',ico('right',15))}</nav>`
}
function flip(n){page=n;draw();alignShelf()}
function routeToAtlas(){mf='全部';mq=term;ms='';atlasPage=1;go(6)}
function draw(){
 if(screenID!==0)return
 buildSide()
 const opts=topicSet()
 if(!Object.hasOwn(opts,topic))topic=''
 const q=term.trim()
 document.querySelector('.subjects').hidden=!!q
 let source=topic?opts[topic]:cats[cat],valid=new Set(source)
 let rr=uniq([...(topic?[]:picks[cat]||[]),...source]).filter(k=>valid.has(k)).map(by).filter(r=>matchesFilters(r)&&matchesTerm(r,q))
 if(q&&clean(q)&&cat==='全部')rr.sort((a,b)=>Number(clean(b.t).includes(clean(q)))-Number(clean(a.t).includes(clean(q))))
 if(sortByHot)rr.sort((a,b)=>(likeCounts[b.id]||0)-(likeCounts[a.id]||0))
 resultList=rr
 let related=modelsLoaded&&q&&cat==='全部'&&clean(q)?atlasMatches(q).length:0
 let suggest=q&&cat==='全部'&&clean(q)?(modelsLoaded?(related?`<button class="related" onclick="routeToAtlas()">${ico('atlas',16)} 模型图谱中另有 ${related.toLocaleString()} 项匹配结果 ${ico('arrow',15)}</button>`:''):`<button class="related" onclick="routeToAtlas()">${ico('atlas',16)} 在 3,500+ 模型图谱中继续搜索“${esc(q)}” ${ico('arrow',15)}</button>`):''
 const title=cat==='全部'?(q?'搜索结果':'全部资源'):titleOf(cat)
 const empty=`<div class="nothing">${ico('search',28)}<h3>没有匹配的资源</h3><p>试试更短的关键词，或清空筛选条件。</p><button onclick="navTo('全部')">查看全部资源</button></div>`
 $('results').innerHTML=toolbar(title,rr.length)+topicsBar(opts)+suggest+
 (rr.length?pageEntries(rr.slice((page-1)*pageSize,page*pageSize))+pagination(page,rr.length,pageSize,'flip'):empty)
 syncHash()
}
function universalSearch(value){
 if(screenID!==0){if(searchPrev){cat=searchPrev.cat;page=searchPrev.page;topic=searchPrev.topic}term='';searchPrev=null}
 if(!value.trim()){
   if(searchPrev){cat=searchPrev.cat;topic=searchPrev.topic;page=searchPrev.page;lang=searchPrev.lang;medium=searchPrev.medium;filterOrigin=searchPrev.filterOrigin}
   else{cat='现代模型';page=1;topic=''}
   term='';searchPrev=null
 }else{
   if(!term.trim())searchPrev={cat,topic,page,lang,medium,filterOrigin}
   term=value;cat=({'llm':'LLM','大语言模型':'LLM','cv':'CV','408':'408'})[value.trim().toLowerCase()]||'全部';page=1;topic=lang=medium=filterOrigin='';expandTopics=filtersOpen=false
 }
 if(screenID!==0)go(0)
 else draw()
 $('erase').hidden=!value
 window.scrollTo(0,0)
}
function clearSearch(){$('query').value='';universalSearch('');$('query').focus()}
document.addEventListener('keydown',e=>{
 if(e.isComposing||$('reader').open||categoryDialog.open||$('atlasPicker')?.open)return
 if((e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))||((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k')){
  e.preventDefault()
  const target=screenID===6?$('mquery'):$('query')
  if(screenID===6)window.scrollTo(0,0)
  target.focus();target.select()
 }
 if(e.key==='Escape'){
  document.querySelectorAll('.exporter[open]').forEach(x=>x.open=false)
  if(e.target===$('query')&&$('query').value){e.preventDefault();clearSearch()}
 }
})
document.addEventListener('click',e=>{
 document.querySelectorAll('.exporter[open]').forEach(el=>{if(!el.contains(e.target))el.open=false})
 if(e.target===$('reader')||e.target===$('submitDialog')){let b=e.target.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)e.target.close()}
})



// Model names are indexed once so filtering also works from a local file.
const familyOrder=['Qwen','DeepSeek','Llama','Kimi','GPT','GLM','Gemma','MiniMax','Mistral','Mixtral','Phi','Nemotron']
let fams=[],atlasData=[],modelsLoaded=false,modelsPromise=null
const atlasQuick=['Qwen','DeepSeek','35B-A3B','Llama','GPT-OSS','GLM','Gemma','Kimi','MiniMax','Mixtral','RWKV','Whisper','DINO','ViT']
const modelName=r=>r.t.split('/').pop()
const modelKey=r=>modelName(r).toLowerCase().replace(/[- _()]/g,'')
const modelTerm=s=>s.normalize('NFKC').toLowerCase().replace(/(\d+(?:\.\d+)?)\s*([bmk])\s*[- ]?\s*a\s*(\d+(?:\.\d+)?)\s*b\b/g,'$1$2-a$3b').replace(/通义千问|通义|千问/g,'qwen').replace(/深度求索/g,'deepseek').replace(/智谱(?:清言)?/g,'glm').replace(/月之暗面/g,'kimi').replace(/混合专家/g,'moe')
const isSize=key=>/^\d+(?:\.\d+)?[bmk](?:a\d+(?:\.\d+)?b)?$/.test(key)
const tokenKey=text=>{
 const t=text.replace(/[-_ ]/g,'')
 return isSize(t)?t:clean(text)
}
const atlasTokens=s=>uniq(modelTerm(s).replace(/(qwen)(?=35b[\s-]*a3b)/g,'qwen ').split(/[\s,，、]+/).map(tokenKey).filter(Boolean))
function ensureModels(){
 if(modelsLoaded)return Promise.resolve()
 if(modelsPromise)return modelsPromise
 modelsPromise=fetch('data/models.json').then(res=>{
  if(!res.ok)throw new Error('HTTP '+res.status)
  return res.json()
 }).then(payload=>{
  const sources=payload.sources||db.sources
  modelList=payload.models.map(([t,u,s,g,tag],i)=>({id:'model'+i,t,u,s,g,n:sources[s],m:s==0?'图解':'结构图',l:'英',a:tag,d:tag||['架构图解','参数与显存','组件导览','架构差异','模块结构图'][s]}))
  fams=[...new Set(modelList.map(r=>r.g))].sort((a,b)=>a.localeCompare(b,'en'))
  atlasData=modelList.map(r=>{
   const fields=[r.t,r.g,r.a,r.n,r.d].map(clean)
   const params=Array.from(r.t.toLowerCase().matchAll(/(?:^|[^\d.])(\d+(?:\.\d+)?[bmk](?!pw)(?:[-_ ]*a\d+(?:\.\d+)?b)?)/g),m=>tokenKey(m[1]))
   return {r,fields,params}
  })
  modelsLoaded=true
 }).catch(err=>{modelsPromise=null;throw err})
 return modelsPromise
}
function atlasMatches(q,family='全部',source=''){
 const words=atlasTokens(q)
 if(q.trim()&&!words.length)return []
 return atlasData.filter(({r,fields,params})=>(family==='全部'||family===r.g)&&(!source||r.n===source)&&words.every(word=>isSize(word)?params.some(p=>p===word||p.startsWith(word+'a')):fields.some(f=>f.includes(word)))).map(x=>x.r)
}
const familyRank=g=>familyOrder.includes(g)?familyOrder.indexOf(g):g==='其他'?1000:99
function groupedModels(rows,words){
 const bins=new Map()
 for(const row of rows){
   const key=modelKey(row)
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(row)
 }
 const normalize=words.map(clean).join('')
 const collate=new Intl.Collator('en',{numeric:true,sensitivity:'base'})
 const groups=Array.from(bins.values(),links=>{
   const r=links[0],name=modelName(r),nm=clean(name),g=r.g
   const score=!normalize?0:nm===normalize?0:nm.startsWith(normalize)?1:words.every(x=>nm.includes(clean(x)))?2:3
   return {name,g,links,score,community:links.every(x=>x.s===4)}
 })
 const familyScores=new Map()
 for(const {g,score} of groups){
   const q=normalize&&clean(g)===normalize?-1:score
   familyScores.set(g,Math.min(familyScores.get(g)??4,q))
 }
 return groups.sort((a,b)=>familyScores.get(a.g)-familyScores.get(b.g)||familyRank(a.g)-familyRank(b.g)||collate.compare(a.g,b.g)||a.score-b.score||a.community-b.community||collate.compare(a.name,b.name))
}
function atlasHighlight(value,tokens){
 if(!tokens.length)return esc(value)
 const positions=[],runs=[]
 let normalized=''
 for(let i=0;i<value.length;i++){
  const v=clean(value[i])
  if(v){positions.push(i);normalized+=v}
 }
 for(const token of tokens.map(clean)){
  const pos=normalized.indexOf(token)
  if(pos>=0)runs.push([positions[pos],positions[pos+token.length-1]+1])
 }
 let end=0,html=''
 for(let [l,h] of runs.sort((a,b)=>a[0]-b[0])){
  if(h<=end)continue
  if(l>end)html+=esc(value.slice(end,l))
  html+='<mark>'+esc(value.slice(Math.max(l,end),h))+'</mark>'
  end=h
 }
 return html+esc(value.slice(end))
}
function modelIndex(){
 const pickerButton=(id,label,icon)=>`<button type="button" id="${id}" class="atlasFilter" aria-label="${label}" aria-haspopup="dialog" aria-controls="atlasPicker" aria-expanded="false" onclick="openAtlasPicker('${id}')">${ico(icon,16)}<span>${label}</span>${ico('more',16)}</button>`
 $('app').innerHTML=header('MODEL ATLAS','模型图谱')+`
 <section id="atlasFinder" role="search" aria-label="搜索模型图谱">
  <div id="modfilters">
   <div class="modelSearch">${ico('search',20)}
    <input id="mquery" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="搜索模型、参数量或仓库名" aria-label="搜索模型图谱" aria-keyshortcuts="/" aria-controls="modellist" value="${esc(mq)}">
    <button id="atlasClear" type="button" aria-label="清空模型搜索" onclick="clearAtlasText()" hidden>${ico('close',16)}</button>
    <kbd aria-hidden="true">/</kbd>
   </div>
   ${pickerButton('family','全部系列','layers')}${pickerButton('sourceFilter','全部来源','source')}
   <button type="button" id="atlasReset" class="ctl" onclick="resetAtlas()" aria-label="重置模型搜索和筛选">${ico('undo',16)}重置</button>
  </div>
  <div class="atlasShortcuts" role="group" aria-label="快捷搜索">
   <span>快捷搜索</span>
   <div id="quickTerms">${atlasQuick.map((t,i)=>`<button type="button" aria-pressed="false" onclick="quickModel(${i})">${t}</button>`).join('')}</div>
   <button id="quickMore" aria-expanded="false" aria-controls="quickTerms" onclick="toggleQuickTerms()"><span>更多</span>${ico('more',14)}</button>
  </div>
 </section>
 <div id="modellist"></div>
 <dialog id="atlasPicker" aria-labelledby="atlasPickName">
  <div class="pickTop"><h3 id="atlasPickName"></h3><button aria-label="关闭筛选菜单" onclick="closeAtlasPicker()">${ico('close',16)}</button></div>
  <div class="pickSearch">${ico('search',16)}<input id="familySearch" type="search" placeholder="搜索系列" aria-label="搜索系列" autocomplete="off" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="atlasOptions"></div>
  <div id="atlasOptions" role="listbox" aria-labelledby="atlasPickName"></div>
  <div id="noFamily" role="status" hidden>未找到匹配系列</div>
 </dialog>`
 const search=$('mquery')
 const update=()=>{if(mq!==search.value){mq=search.value;drawModels()}}
 search.addEventListener('compositionend',update)
 search.addEventListener('input',e=>{if(!e.isComposing)update()})
 search.addEventListener('keydown',e=>{
  if(e.isComposing)return
  if(e.key==='Escape'&&search.value){e.preventDefault();clearAtlasText()}
  if(e.key==='Enter'){e.preventDefault();update();$('modellist').scrollIntoView({block:'start'});$('atlasStatus').focus({preventScroll:true})}
 })
 installAtlasPicker()
 if(modelsLoaded){drawModels(true)}else{$('modellist').innerHTML='<div class="boot-state" role="status">正在按需加载 3,500+ 模型图谱…</div>';ensureModels().then(()=>{if(screenID===6)drawModels(true)}).catch(()=>{$('modellist').innerHTML='<div class="boot-state err">模型图谱加载失败，请刷新重试。</div>'})}
}
function quickModel(i){
 const text=atlasQuick[i]
 mq=clean(mq)===clean(text)?'':text
 $('mquery').value=mq
 drawModels()
}
function toggleQuickTerms(){
 const b=$('quickMore'),open=b.getAttribute('aria-expanded')!=='true'
 b.setAttribute('aria-expanded',open)
 b.querySelector('span').textContent=open?'收起':'更多'
 $('quickTerms').classList.toggle('showAll',open)
}
function clearAtlasText(){
 mq='';$('mquery').value='';drawModels();$('mquery').focus()
}
function resetAtlas(){
 mf='全部';ms=''
 clearAtlasText()
 $('atlasFinder').scrollIntoView({block:'nearest'})
}
function turnModels(n){atlasPage=n;drawModels(true);$('modellist').scrollIntoView({block:'start'});$('atlasStatus').focus({preventScroll:true})}
function syncAtlasFilters(){
 $('atlasClear').hidden=!mq
 $('atlasReset').disabled=!(mq||mf!=='全部'||ms)
 for(const [id,title,val] of [['family','全部系列',mf==='全部'?'':mf],['sourceFilter','全部来源',ms]]){
  const b=$(id)
  b.querySelector('span').textContent=val||title
  b.classList.toggle('selected',!!val)
  b.setAttribute('aria-label',val?(id==='family'?'系列，':'来源，')+val:title)
  b.title=val||title
 }
 const key=clean(modelTerm(mq))
 for(const b of $('quickTerms').children)b.setAttribute('aria-pressed',String(!!key&&clean(b.textContent)===key))
}
function drawModels(preserve=false){
 if(!preserve)atlasPage=1
 syncAtlasFilters()
 const q=mq.trim(),tokens=atlasTokens(q)
 const rr=atlasMatches(q,mf,ms),sets=groupedModels(rr,tokens)
 resultList=sets.flatMap(x=>x.links)
 atlasPage=Math.min(Math.max(1,atlasPage),Math.max(1,Math.ceil(sets.length/40)))
 const start=(atlasPage-1)*40
 let family=''
 const link=r=>{
  const publisher=r.s===4&&r.t.includes('/')?' · '+r.t.split('/')[0]:''
  return `<span class="entry"><a href="${esc(r.u)}"${ext} title="${esc(r.t)}" aria-label="${esc(r.t+'，'+r.n)}">${esc(r.n+publisher)} ${ico('launch',13)}</a></span>`
 }
 let content=sets.slice(start,start+40).map(({g,name,links})=>{
  const title=g===family?'':`<h3 class="mfhead">${esc(g)}</h3>`
  family=g
  const tags=uniq(links.map(r=>r.a).filter(Boolean)).join(' · ')
  return title+`<div class="modelrow"><div><b>${atlasHighlight(name,tokens)}</b>${tags?`<small>${atlasHighlight(tags,tokens)}</small>`:''}</div><div class="actions">${links.map(link).join('')}</div></div>`
 }).join('')
 const related=q&&tokens.length?all.filter(r=>matchesTerm(r,q)).length:0
 const suggest=related?`<button class="suggest" onclick="universalSearch(mq)">相关资源 ${related} ${ico('arrow',14)}</button>`:''
 const nothing=`<div class="nothing">${ico('search',27)}<h3>没有匹配的图谱</h3><button onclick="resetAtlas()">清空搜索与筛选</button></div>`
 $('modellist').innerHTML=`<div class="atlasBar"><div><h2 id="atlasStatus" tabindex="-1" role="status" aria-live="polite">${rr.length.toLocaleString('en-US')} 个图谱页</h2>${suggest}</div>${rr.length?toolsBar():''}</div>`+
 (content?`<div class="atl">${content}</div>`+pagination(atlasPage,sets.length,40,'turnModels'):nothing)
 syncHash()
}


function setAtlasFocus(option,scroll=true){
 const list=$('atlasOptions'),target=$('atlasPicker').dataset.mode==='family'?$('familySearch'):list
 list.querySelector('.pointed')?.classList.remove('pointed')
 if(!option){target.removeAttribute('aria-activedescendant');return}
 option.classList.add('pointed')
 target.setAttribute('aria-activedescendant',option.id)
 if(scroll)option.scrollIntoView({block:'nearest'})
}
function listAtlasOptions(){
 const isFamily=$('atlasPicker').dataset.mode==='family',list=$('atlasOptions')
 const needle=isFamily?clean(modelTerm($('familySearch').value)):''
 const current=isFamily?mf:ms,allKey=isFamily?'全部':''
 const matches=atlasMatches(mq,isFamily?'全部':mf,isFamily?ms:'')
 const counts=new Map()
 for(const r of matches){const key=isFamily?r.g:r.n;counts.set(key,(counts.get(key)||0)+1)}
 const labels=(isFamily?fams:db.sources).filter(k=>counts.has(k)||k===current)
 const values=needle?labels.filter(v=>clean(v).includes(needle)):[allKey,...labels]
 if(isFamily)values.sort((a,b)=>a===b?0:a===allKey?-1:b===allKey?1:((counts.get(b)||0)-(counts.get(a)||0))||a.localeCompare(b,'en'))
 list.innerHTML=values.map((value,i)=>{
   const title=value!==allKey?value:isFamily?'全部系列':'全部来源'
   const count=value===allKey?matches.length:counts.get(value)||0
   return `<div id="atlasOp${i}" role="option" aria-selected="${value===current}" data-key="${esc(value)}"><span>${esc(title)}</span><small>${count.toLocaleString('en-US')}</small>${ico('check',16)}</div>`
 }).join('')
 $('noFamily').hidden=!!values.length
 list.scrollTop=0
 const selected=list.querySelector('[aria-selected="true"]')
 setAtlasFocus(selected||list.firstElementChild)
}
function positionAtlasPicker(){
 const d=$('atlasPicker')
 if(!d?.open)return
 d.removeAttribute('style')
 if(innerWidth<600||innerHeight<460)return
 const box=$(d.dataset.mode).getBoundingClientRect()
 const above=box.top-20,below=innerHeight-box.bottom-20
 if(Math.max(above,below)<250)return
 const under=below>=Math.min(330,above)
 d.style.maxHeight=Math.min(under?below:above,430)+'px'
 d.style.margin='0'
 d.style.left=Math.max(12,Math.min(innerWidth-d.offsetWidth-12,box.right-d.offsetWidth))+'px'
 d.style.right='auto'
 d.style.top=under?(box.bottom+8)+'px':'auto'
 d.style.bottom=under?'auto':(innerHeight-box.top+8)+'px'
}
function openAtlasPicker(mode){
 const d=$('atlasPicker'),isFamily=mode==='family'
 if(d.open)return
 d.dataset.mode=mode
 $('atlasPickName').textContent=isFamily?'选择系列':'选择来源'
 $('familySearch').value=''
 $('familySearch').parentNode.hidden=!isFamily
 $('atlasOptions').tabIndex=isFamily?-1:0
 $('atlasOptions').removeAttribute('aria-activedescendant')
 $(mode).setAttribute('aria-expanded','true')
 d.showModal()
 listAtlasOptions()
 positionAtlasPicker()
 const target=isFamily?$('familySearch'):$('atlasOptions')
 target.focus({preventScroll:true})
 $('atlasOptions').querySelector('.pointed')?.scrollIntoView({block:'nearest'})
}
function closeAtlasPicker(){
 const d=$('atlasPicker')
 if(!d?.open)return
 d.close()
 const b=$(d.dataset.mode)
 b.setAttribute('aria-expanded','false')
 b.focus({preventScroll:true})
}
function chooseAtlasOption(item){
 if(!item)return
 if($('atlasPicker').dataset.mode==='family')mf=item.dataset.key
 else ms=item.dataset.key
 closeAtlasPicker()
 drawModels()
}
function installAtlasPicker(){
 const d=$('atlasPicker'),list=$('atlasOptions'),input=$('familySearch')
 input.addEventListener('input',e=>{if(!e.isComposing)listAtlasOptions()})
 input.addEventListener('compositionend',listAtlasOptions)
 d.addEventListener('click',e=>{
   if(e.target!==d)return
   const b=d.getBoundingClientRect()
   if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeAtlasPicker()
 })
 d.addEventListener('cancel',e=>{e.preventDefault();closeAtlasPicker()})
 list.addEventListener('click',e=>chooseAtlasOption(e.target.closest('[role=option]')))
 d.addEventListener('keydown',e=>{
  if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
  if(e.key==='Escape'){e.preventDefault();closeAtlasPicker();return}
  if(e.target!==input&&e.target!==list)return
  const active=list.querySelector('.pointed')
  if(e.key==='Enter'||(e.target===list&&e.key===' ')){
   e.preventDefault();if(!e.repeat)chooseAtlasOption(active);return
  }
  if(!active)return
  const opts=Array.from(list.children),i=opts.indexOf(active)
  const dest={ArrowDown:i+1,ArrowUp:i-1,PageUp:i-7,PageDown:i+7}
  if(e.target===list)Object.assign(dest,{Home:0,End:opts.length-1})
  if(Object.hasOwn(dest,e.key)){
   e.preventDefault();setAtlasFocus(opts[Math.min(opts.length-1,Math.max(0,dest[e.key]))])
  }
 })
}
window.addEventListener('resize',positionAtlasPicker)


function flash(t){$('notice').hidden=false;$('notice').textContent=t;clearTimeout(flashTimer);flashTimer=setTimeout(()=>$('notice').hidden=true,2300)}
function header(ey,t){return `<section id="guide"><div class="eyebrow">${ey}</div><h2>${t}</h2></section>`}
function downloadList(book){
let s,fn
if(book){s='<!DOCTYPE NETSCAPE-Bookmark-file-1>\n<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">\n<TITLE>视界课 · 书签</TITLE><H1>视界课 · VisioLab 书签</H1>\n<DL><p>\n<DT><H3>视界课 · VisioLab</H3>\n<DL><p>\n'+resultList.map(r=>`<DT><A HREF="${esc(r.u)}">${esc(r.t+' · '+r.n)}</A>`).join('\n')+'\n</DL><p>\n</DL><p>';fn='视界课书签.html'}
else{s='\uFEFF'+[['方向','主题','资源名称','网址','形式','语言','演示建议','使用说明'],...resultList.map(r=>[r.g,r.t,r.n,r.u,r.m,r.l,r.d,r.a])].map(row=>row.map(x=>'"'+String(x).replaceAll('"','""')+'"').join(',')).join('\r\n');fn='视界课资源.csv'}
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([s],{type:book?'text/html;charset=utf-8':'text/csv;charset=utf-8'}));a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function link(id,name='',cls=''){if(id[0]=='@'){let k=+id.slice(1);return `<button class="minilink" onclick="openLab(${k})">离线 · ${labnames[k]}</button>`}
let r=by(id);return `<a class="minilink ${cls}" title="${esc(r.n)}" href="${esc(r.u)}"${ext}>${esc(name||r.t)} ↗</a>`}
function links(st){return st.split(' ').map(id=>link(id)).join('')}
function historyPart(){
$('app').innerHTML=header('LLM TIMELINE','LLM 演进')+
`<div class="tabline">${links('L13 D3 D5')}</div><div class="timeline">${db.time.map(([y,t,p,ids,u])=>`<div class="timeRow"><div class="year">${y}</div><div><h3>${t}</h3><p>${p}</p><div class="actions">${links(ids)}${u=='-'?'':`<a class="minilink light" href="${u.startsWith('https')?u:'https://arxiv.org/abs/'+u}"${ext}>原始文献 ↗</a>`}${y=='1997'?`<a class="minilink light" href="https://pubmed.ncbi.nlm.nih.gov/11032042/"${ext}>遗忘门论文 ↗</a>`:''}</div></div></div>`).join('')}</div>`
}
function openLab(n){labIndex=n;go(4)}
function labMenu(){
 const sections=[['LLM','layers',[0,1,2,8,9,10]],['CV','image',[3]],['408','cpu',[4,5,6,7]]]
 return `<div class="tabline labchooser">${sections.map(([name,icon,ids],j)=>`<div class="tone${j}"><b>${ico(icon,16)} ${name}</b>${ids.map(i=>`<button class="chipkey ${i===labIndex?'chosen':''}" aria-pressed="${i===labIndex}" onclick="openLab(${i})">${labnames[i]}</button>`).join('')}</div>`).join('')}</div>`
}
let labsPromise=null
function ensureLabs(){
 if(globalThis.__labsLoaded)return Promise.resolve()
 if(labsPromise)return labsPromise
 labsPromise=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src='labs.js'
  s.onload=resolve
  s.onerror=()=>{labsPromise=null;reject(new Error('Failed to load labs.js'))}
  document.head.appendChild(s)
 })
 return labsPromise
}
function resetLab(){
 if(globalThis.labState){globalThis.labState.mixIndex=0;globalThis.labState.tok=0;globalThis.labState.cacheT=13}
 loadLab()
}
function labs(){
 const resetBtn=labIndex===8?'':`<button class="ctl" onclick="resetLab()">复位</button>`
 $('app').innerHTML=header('HANDS-ON','动手操作')+labMenu()+`<div class="sheet" id="project"><div class="push"><h2>${labtitle[labIndex]}</h2><div class="actions">${resetBtn}<button class="ctl dark" onclick="zoom()">切换全屏</button></div></div><div id="lab"><div class="boot-state" role="status">正在加载交互实验…</div></div></div><div class="actions"><span class="sub">继续探索</span>${links(['X21 L8 L7','L16 L18 X32','L26 X38','X19 V13 V12','A14 A16 A36','O9 O10 O8','B7 B6 F7','N5 H6 N11 N12','Q4 Q8 Q9 P14','Q2 F2 S15','F6 E2 Q1'][labIndex])}</div>`
 loadLab()
}
function loadLab(){
 ensureLabs().then(()=>{
  if(screenID!==4)return
  let el=$('lab');if(!el)return;el.innerHTML='';el.className=''
  if(labIndex===8){globalThis.renderDelta(el);return}
  if(labIndex===9){globalThis.moeLab(el);return}
  if(labIndex===10){globalThis.memLab(el);return}
  if(labIndex<4)globalThis.localLab(el,labIndex)
  else [globalThis.renderGraph,globalThis.renderPages,globalThis.renderCache,globalThis.renderNet][labIndex-4](el)
 }).catch(()=>{const el=$('lab');if(el)el.innerHTML='<div class="boot-state err">交互实验加载失败，请刷新重试。</div>'})
}
async function zoom(){try{if(document.fullscreenElement)await document.exitFullscreen();else await $('project').requestFullscreen()}catch{flash('此窗口不支持全屏，可在桌面浏览器中打开讲义。')}}
if(window.addEventListener)window.addEventListener("scroll",()=>{$("backTop").hidden=window.scrollY<540},{passive:true})

let dailyDate='',dailyFilter='全部',dailyCache=new Map(),dailyGenerating=false
function dailyPart(){
 $('app').innerHTML=`<div class="daily-top"><div><div class="eyebrow">AI DAILY</div><h2>AI 前沿日报</h2></div><div class="daily-controls"><select id="dailyDateSelect" aria-label="选择日报日期" onchange="switchDailyDate(this.value)"></select><button id="dailyGenBtn" type="button" class="ctl" onclick="triggerDailyGenerate()">${ico('undo',14)} 刷新今日</button></div></div><div id="dailyBody"><div class="boot-state" role="status">正在加载 AI 前沿日报…</div></div>`
 loadDaily(dailyDate)
}
function switchDailyDate(d){
 dailyDate=d;dailyFilter='全部';syncHash(true);loadDaily(d)
}
async function loadDaily(date='',bypass=false){
 const key=date||'latest'
 if(!bypass&&dailyCache.has(key)){renderDaily(dailyCache.get(key));return}
 try{
  const url=date?'/api/daily?date='+encodeURIComponent(date):'/api/daily'
  const res=await fetch(url)
  if(!res.ok)throw new Error('HTTP '+res.status)
  const payload=await res.json()
  dailyCache.set(key,payload)
  if(payload.edition?.date){dailyDate=payload.edition.date;dailyCache.set(payload.edition.date,payload)}
  if(screenID===8)renderDaily(payload)
 }catch{
  const box=$('dailyBody')
  if(box)box.innerHTML='<div class="boot-state err">AI 日报暂未连接后端服务，请稍后刷新重试。</div>'
 }
}
async function triggerDailyGenerate(){
 if(dailyGenerating)return
 const btn=$('dailyGenBtn')
 dailyGenerating=true
 if(btn){btn.disabled=true;btn.textContent='AI 正在抓取与撰写…'}
 flash('正在并发抓取 18 个官方/媒体信源并由 Workers AI 撰写日报…')
 try{
  const res=await fetch('/api/daily/generate',{method:'POST'})
  const data=await res.json().catch(()=>({}))
  if(!res.ok)throw new Error(data.error||'生成失败')
  dailyCache.clear()
  dailyDate=data.date||''
  flash(data.skipped?'今日日报已在 6 小时内更新过，已为你加载最新版':'今日 AI 日报生成完成（'+data.itemCount+' 条热点）')
  await loadDaily(dailyDate,true)
 }catch(err){
  flash(err.message||'日报生成失败，请稍后重试')
 }finally{
  dailyGenerating=false
  if(btn){btn.disabled=false;btn.innerHTML=ico('undo',14)+' 刷新今日'}
 }
}
function selectDailyFilter(f){
 dailyFilter=f
 const key=dailyDate||'latest'
 if(dailyCache.has(key))renderDaily(dailyCache.get(key))
}
function renderDaily(payload){
 const sel=$('dailyDateSelect'),box=$('dailyBody')
 if(!box)return
 const editions=payload.editions||[]
 if(sel){
  sel.hidden=!editions.length
  sel.innerHTML=editions.map(e=>`<option value="${esc(e.date)}" ${e.date===payload.edition?.date?'selected':''}>${esc(e.date)}（${e.item_count} 条）</option>`).join('')
 }
 const ed=payload.edition,items=payload.items||[],sources=payload.sources||[]
 if(!ed||!items.length){
  box.innerHTML=`<div class="daily-empty"><h3>今天还没有生成 AI 日报</h3><p>系统每天早 08:00（北京时间）自动抓取 18 个头部官方与媒体 RSS，由 Cloudflare Workers AI 自动提炼中文日报。</p><button type="button" class="mainAction" onclick="triggerDailyGenerate()">立即生成今日首期日报</button></div>`
  return
 }
 const filterKeys=['全部','T1 官方',...uniq(items.map(x=>x.category))]
 const visible=items.filter(x=>dailyFilter==='全部'||(dailyFilter==='T1 官方'?x.tier==='T1':x.category===dailyFilter))
 const modelShort=(ed.model||'').split('/').pop()||'Workers AI'
 const timeLabel=(ed.generated_at||'').replace('T',' ').slice(0,16)+' UTC'
 box.innerHTML=`
  <section class="daily-hero">
   <div class="daily-meta">
    <span class="daily-date-pill">${esc(ed.date)}</span>
    <span>已扫描 ${ed.source_count||18} 个信源 · 精选 ${ed.item_count} 条</span>
    <span class="daily-model">模型：${esc(modelShort)} · ${esc(timeLabel)}</span>
   </div>
   <h3>${esc(ed.headline)}</h3>
   ${ed.overview?.length?`<ul class="daily-overview">${ed.overview.map(line=>`<li>${esc(line)}</li>`).join('')}</ul>`:''}
  </section>
  <div class="subjecttabs daily-tabs">${filterKeys.map(k=>`<button type="button" class="chip ${k===dailyFilter?'chosen':''}" aria-pressed="${k===dailyFilter}" onclick="selectDailyFilter(${attr(k)})">${esc(k)}</button>`).join('')}</div>
  <div class="daily-list">
   ${visible.map(it=>`<article class="daily-card">
    <div class="daily-rank">${String(it.rank).padStart(2,'0')}</div>
    <div class="daily-content">
     <div class="daily-card-top">
      <span class="daily-cat">${esc(it.category)}</span>
      <span class="daily-tier ${it.tier==='T1'?'t1':'t2'}">${it.tier==='T1'?'T1 官方':'T2 媒体'} · ${esc(it.source_name)}</span>
      ${it.published_at?`<time class="daily-time">${esc(it.published_at.slice(0,10))}</time>`:''}
      ${likeButton(it.id)}
     </div>
     <h4><a href="${esc(it.url)}"${ext}>${esc(it.title)} ${ico('launch',14)}</a></h4>
     ${it.orig_title&&it.orig_title!==it.title?`<p class="daily-orig">${esc(it.orig_title)}</p>`:''}
     <p class="daily-sum">${esc(it.summary)}</p>
    </div>
   </article>`).join('')}
  </div>
  ${sources.length?`<details class="daily-sources"><summary>查看每日监控的 ${sources.length} 个公开 AI 信源（对齐 AIHOT）</summary><div class="daily-src-grid">${sources.map(s=>`<span class="daily-src-tag ${s.tier==='T1'?'t1':''}"><b>${esc(s.tier)}</b> ${esc(s.name)}</span>`).join('')}</div></details>`:''}`
}

let suppressHash=false
function buildHash(){
 if(screenID===2)return '#timeline'
 if(screenID===4)return '#labs/'+labIndex
 if(screenID===8)return dailyDate?'#daily/'+dailyDate:'#daily'
 if(screenID===6){
  const p=new URLSearchParams()
  if(mq.trim())p.set('q',mq.trim())
  if(mf&&mf!=='全部')p.set('f',mf)
  if(ms)p.set('s',ms)
  if(atlasPage>1)p.set('p',String(atlasPage))
  const qs=p.toString()
  return qs?'#atlas?'+qs:'#atlas'
 }
 const p=new URLSearchParams()
 if(term.trim()){p.set('q',term.trim())}
 else if(cat&&cat!=='现代模型'){p.set('cat',cat)}
 if(topic)p.set('topic',topic)
 if(lang)p.set('lang',lang)
 if(medium)p.set('m',medium)
 if(filterOrigin)p.set('orig',filterOrigin)
 if(page>1)p.set('p',String(page))
 const qs=p.toString()
 return qs?'#'+qs:''
}
function syncHash(push=false){
 if(suppressHash||!db)return
 const target=buildHash()
 if(location.hash!==target){
  try{
   const url=target||location.pathname+location.search
   if(push)history.pushState(null,'',url)
   else history.replaceState(null,'',url)
  }catch{}
 }
}
function applyHash(){
 if(!db)return
 suppressHash=true
 const raw=location.hash.replace(/^#/,'')
 if(raw==='timeline'){
  go(2,true)
 }else if(raw.startsWith('daily')){
  const d=raw.split('/')[1]||''
  dailyDate=/^\d{4}-\d{2}-\d{2}$/.test(d)?d:''
  dailyFilter='全部'
  go(8,true)
 }else if(raw.startsWith('labs')){
  const idx=Number(raw.split('/')[1])
  labIndex=Number.isInteger(idx)&&idx>=0&&idx<labnames.length?idx:0
  go(4,true)
 }else if(raw.startsWith('atlas')){
  const qs=raw.includes('?')?raw.slice(raw.indexOf('?')+1):''
  const p=new URLSearchParams(qs)
  mq=p.get('q')||''
  mf=p.get('f')||'全部'
  ms=p.get('s')||''
  atlasPage=Math.max(1,Number(p.get('p'))||1)
  go(6,true)
 }else{
  const p=new URLSearchParams(raw)
  const q=p.get('q')||''
  const c=p.get('cat')||''
  term=q
  cat=q?'全部':(c&&cats[c]?c:'现代模型')
  topic=p.get('topic')||''
  lang=p.get('lang')||''
  medium=p.get('m')||''
  filterOrigin=p.get('orig')||''
  page=Math.max(1,Number(p.get('p'))||1)
  filtersOpen=Boolean(lang||medium||filterOrigin)
  go(0,true)
  const itemId=p.get('item')
  if(itemId&&db.items[itemId])detail(itemId)
 }
 suppressHash=false
}
window.addEventListener('hashchange',applyHash)
window.addEventListener('popstate',applyHash)

function initCatalog(data){
 db=data
 globalThis.__db=data
 plates=data.plates||{}
 spec=data.spec||{}
 all=Object.values(db.items)
 idxs={}
 for(let [g,blocks] of Object.entries(db.topics)){
  for(let [t,ids] of Object.entries(blocks)){
   for(let id of ids){
    idxs[id]=(idxs[id]||'')+g+(t==='三维拆解与架构对照'?'三维与架构':t)
   }
  }
 }
 for(let g of ['数据结构','组成原理','操作系统','计算机网络']){
  for(let id of Object.values(db.topics[g]).flat())idxs[id]+='408'
 }
 for(let r of all){
  r.key=clean([r.t,r.u,r.n,r.g,r.m,r.d,r.a,idxs[r.id]||'',alias[r.id]||'',r.orig||'',r.x?.map(x=>x[0]).join('')||''].join(' '))
  if(r.id==='C55'&&db.protocol)r.key+=clean(db.protocol.map(p=>p[0]).join(' '))
 }
 cats=Object.fromEntries(subjects.map(g=>[g,[...new Set(Object.values(db.topics[g]).flat())]]))
 for(const g of groups)cats[g.id]=uniq(g.items.flatMap(k=>cats[k]))
 cats['全部']=uniq(subjects.flatMap(k=>cats[k]))
 for(const g of groups)picks[g.id]=[0,1,2,3].flatMap(i=>g.items.map(k=>(picks[k]||cats[k])[i])).filter(Boolean)
 picks.LLM=uniq(['L27','L21','W2',...picks.LLM])
 picks.CV=uniq(['T13.3','J6','V28',...picks.CV])
 picks['408']=uniq(['A8','A36','N11',...picks['408']])
 picks['全部']=[...picks['现代模型'].slice(0,3),...picks.CV.slice(0,3),...picks['408'].slice(0,3)]
 applyHash()
 loadLikes()
}

fetch('data/catalog.json')
 .then(res=>{if(!res.ok)throw new Error('HTTP '+res.status);return res.json()})
 .then(initCatalog)
 .catch(err=>{
  console.error(err)
  $('app').innerHTML='<div class="boot-state err">资源目录加载失败，请刷新页面重试。</div>'
 })
