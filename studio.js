'use strict';
const $=id=>document.getElementById(id);
const formats={
 social:{w:1080,h:1080,label:'Social',spec:'1:1'},
 web:{w:1920,h:1080,label:'Web',spec:'16:9'},
 poster:{w:1600,h:2400,label:'Poster',spec:'2:3'},
 label:{w:1200,h:1800,label:'Brand label',spec:'4 × 6 in'},
 card:{w:1050,h:600,label:'Business card',spec:'3.5 × 2 in'},
 backdrop:{w:2400,h:1350,label:'Event backdrop',spec:'16:9'},
 banner:{w:960,h:2400,label:'Roll-up banner',spec:'2:5'},
 ad:{w:2550,h:3300,label:'Print ad',spec:'8.5 × 11 in'},
 sticker:{w:900,h:900,label:'Packaging sticker',spec:'3 × 3 in'}
};
// The five photography examples and seven illustrations in the published brand guide,
 // plus two complementary logistics photographs from Nash's public site.
const imageGroups={
 photography:[
  {id:'courier',label:'Street in motion',detail:'Motorcycle courier',source:'Nash guide'},
  {id:'warehouse',label:'Human scale',detail:'Warehouse worker',source:'Nash guide'},
  {id:'van',label:'Night delivery',detail:'Van / long exposure',source:'Nash guide'},
  {id:'cyclist',label:'City cyclist',detail:'Signal in motion',source:'Nash guide'},
  {id:'rail',label:'Aerial rail',detail:'Infrastructure from above',source:'Nash guide'},
  {id:'drone',label:'First mile',detail:'Drone delivery at sunrise',source:'Nash site'},
  {id:'fulfillment',label:'Fulfillment',detail:'Pallet and worker from above',source:'Nash site'}
 ],
 illustration:[
  {id:'hopper',label:'Nighthawks',detail:'Hopper · courier scooter',source:'Nash guide'},
  {id:'arnolfini',label:'Arnolfini portrait',detail:'Van Eyck · sidewalk robot',source:'Nash guide'},
  {id:'vangogh',label:'Starry Night',detail:'Van Gogh · delivery drone',source:'Nash guide'},
  {id:'turner',label:'Classical ruins',detail:'Turner · courier',source:'Nash guide'},
  {id:'paris',label:'Paris street',detail:'Raffaëlli · package runner',source:'Nash guide'},
  {id:'generalstore',label:'General store',detail:'Vintage engraving · rovers',source:'Nash guide'},
  {id:'venice',label:'Venice canals',detail:'Cross-hatch etching · drone',source:'Nash guide'}
 ]
};
const imageOptions=Object.values(imageGroups).flat();
const imageIds=new Set(imageOptions.map(o=>o.id));
const directions={optics:'Optical field',typography:'Type in motion',network:'Network',signal:'Signal',...Object.fromEntries(imageOptions.map(o=>[o.id,o.label]))};
function directionName(id){let category=Object.entries(imageGroups).find(([,opts])=>opts.some(o=>o.id===id));return category?category[0][0].toUpperCase()+category[0].slice(1)+' / '+directions[id]:directions[id]}
function initDirections(){
 for(const [group,options] of Object.entries(imageGroups)){
  const container=$(group+'-options');
  for(const option of options){
   const b=document.createElement('button');b.type='button';b.className='direction direction-option';b.dataset.direction=option.id;
   const im=document.createElement('img');im.src='assets/'+option.id+'.webp';im.alt='';im.loading='lazy';
   const copy=document.createElement('span'),name=document.createElement('b'),detail=document.createElement('small');
   name.textContent=option.label;detail.textContent=option.detail+' · '+option.source;copy.append(name,detail);b.append(im,copy);container.append(b);
  }
  $(group+'-group').addEventListener('toggle',()=>{if($(group+'-group').open){for(const other of Object.keys(imageGroups)){if(other!==group)$(other+'-group').open=false}}});
 }
}
function updateDirectionGroups(id){
 for(const [group,options] of Object.entries(imageGroups)){
  const active=options.find(o=>o.id===id),current=$(group+'-current');
  $(group+'-group').classList.toggle('active-direction',!!active);
  $(group+'-thumb').src='assets/'+(active||options[0]).id+'.webp';
  current.textContent=active?active.label:('7 images · '+(group==='photography'?'Nash imagery':'Nash brand guide'));
 }
}
const studies=['Field','Split','Monument','Frame','Centered','Asymmetric'];
// Fixed, anonymous action names only. No brief text, file names, image data or measurements.
const analyticsEvents = new Set([
 'recompose','replace-copy','disrupt-all','resolve-all','resolve-partial','manual-edit',
 'inspect-artboard','inspect-upload','export-inspection','export-png','export-campaign',
 'format-gallery-open',
 ...Object.keys(formats).map(k=>'format-'+k),
 ...studies.map(k=>'study-'+k.toLowerCase()),
 ...Object.keys(directions).map(k=>'direction-'+k)
]);
const analyticsSeen=new Set(),analyticsPending=new Set();
function flushStudioAnalytics(){
 if(typeof window.goatcounter?.count!=='function')return;
 for(const action of analyticsPending){
  analyticsPending.delete(action);
  try{window.goatcounter.count({path:'continuum-studio/'+action,title:'Continuum Studio · '+action,referrer:'',event:true});}catch(_){/* Analytics must never interrupt the studio. */}
 }
}
function trackStudio(action){
 if(!analyticsEvents.has(action)||analyticsSeen.has(action))return;
 analyticsSeen.add(action);analyticsPending.add(action);flushStudioAnalytics();
}
$('studio-counter')?.addEventListener('load',flushStudioAnalytics);
const names={headline:'Headline',message:'Supporting copy',cta:'Call to action',logo:'Official logo',art:'Artwork / graphic'};
const elements=['art','headline','message','cta','logo'];
const breaks=['color','pair','type','spacing','logo','voice'];
const state={theme:'dark',direction:'optics',format:'social',study:0,seed:1,crop:.5,corrected:false,overrides:{},locks:{},appliedBrief:{objective:'awareness',audience:'operators'},generatedCopy:{headline:'The plan will change. So will we.',message:'Stay ahead of the next delivery exception, not behind the last one.'}};
const colors={ink:'#01051E',navy:'#0B1F3A',line:'#314868',steel:'#B1C4DC',light:'#E5EDF6',white:'#F8FAFC',signal:'#C9FF00',olive:'#193000'};
const img={};let ready=false,queued=false,correctTimer,composeCount=0,editMode=false,selected='headline',history=[],drag=null,inspectorData=null,inspectorUrl=null;
const objectiveLabels={awareness:'BRAND AWARENESS',product:'PRODUCT LAUNCH',event:'EVENT PROMOTION',lead:'DEMAND GENERATION'};
const audienceLabels={operators:'OPERATORS',retail:'RETAIL',enterprise:'ENTERPRISE',partners:'PARTNERS'};
const shortDirections={optics:'OPTICAL',typography:'TYPE',network:'NETWORK',signal:'SIGNAL'};
const folioDirection=id=>shortDirections[id]||(imageGroups.photography.some(o=>o.id===id)?'PHOTO':'ILLUSTRATION');
const copyBanks={
 awareness:{headline:['The plan will change. So will we.','The world moves. Your delivery adapts.','Find the next best move.'],cta:'Discover Nash',body:{operators:'Stay ahead of the next delivery exception, not behind the last one.',retail:'Keep the promise to your customers as conditions change.',enterprise:'Bring changing delivery conditions into a clearer view.',partners:'Keep every partner moving toward the same outcome.'}},
 product:{headline:['Your next move, already in motion.','More ways to deliver. One clear decision.','See the opportunity inside the exception.'],cta:'See it in action',body:{operators:'Connect delivery decisions, execution and learning as conditions shift.',retail:'Coordinate delivery options around the promise made to your customer.',enterprise:'See how delivery decisions adapt across a changing network.',partners:'Make the next decision with the context your network needs.'}},
 event:{headline:['Let’s talk about what moves next.','Meet us where delivery gets complicated.','A conversation about the next mile.'],cta:'Join the conversation',body:{operators:'Explore what it takes to hold a delivery plan together when the world changes.',retail:'Let’s talk about the realities of delivering on the modern customer promise.',enterprise:'Bring your most difficult logistics questions. We will bring ours.',partners:'Meet the people thinking differently about the delivery network.'}},
 lead:{headline:['Your network. Its next best move.','The next exception is an opportunity.','Make every delivery decision count.'],cta:'Talk to Nash',body:{operators:'Bring us a delivery challenge. See what changes when the whole network is in view.',retail:'Let’s explore how your delivery network can adapt to real customer demand.',enterprise:'Explore the next best outcome across your existing delivery operation.',partners:'Let’s find a better way to coordinate the moving parts of your network.'}}
};
function loadImage(name,path){return new Promise((resolve,reject)=>{let im=new Image();im.onload=()=>{img[name]=im;resolve()};im.onerror=()=>reject(new Error('Unable to load '+path));im.src=path;})}
const font=(size,weight=500,family='Host Grotesk')=>weight+' '+size+'px "'+family+'",Arial,sans-serif';
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2))}
function cover(ctx,image,x,y,w,h,focus=.5){let s=Math.max(w/image.width,h/image.height),sw=w/s,sh=h/s,sx=(image.width-sw)*focus,sy=(image.height-sh)*focus;ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h)}
function wrap(ctx,text,width){let words=text.split(/\s+/).filter(Boolean),lines=[],line='';for(const word of words){if(ctx.measureText(word).width>width){if(line){lines.push(line);line=''}let part='';for(const ch of word){if(part&&ctx.measureText(part+ch).width>width){lines.push(part);part=ch}else part+=ch}line=part;continue}let next=line?line+' '+word:word;if(line&&ctx.measureText(next).width>width){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines}
function block(ctx,text,x,y,w,maxH,size,min,weight,family,color,leading=1.02){if(!text)return y;let lines;for(;size>min;size-=2){ctx.font=font(size,weight,family);lines=wrap(ctx,text,w);if(lines.length*size*leading<=maxH)break}ctx.font=font(size,weight,family);lines=wrap(ctx,text,w);const max=Math.max(1,Math.floor(maxH/(size*leading)));if(lines.length>max){lines=lines.slice(0,max);let s=lines[max-1];while(s&&ctx.measureText(s+'…').width>w)s=s.slice(0,-1);lines[max-1]=s+'…'}ctx.fillStyle=color;ctx.textBaseline='top';lines.forEach((l,i)=>ctx.fillText(l,x,y+i*size*leading));return y+lines.length*size*leading}
function rand(seed){let t=seed>>>0;return()=>{t+=0x6D2B79F5;let z=Math.imul(t^t>>>15,t|1);z^=z+Math.imul(z^z>>>7,z|61);return ((z^z>>>14)>>>0)/4294967296}}
function optical(ctx,W,H,s,cx,cy,R,dark,accent,flood){
  const randn=rand(s.seed*87+21);
  ctx.save();let g=ctx.createRadialGradient(cx,cy,0,cx,cy,R*1.65);g.addColorStop(0,dark?'#01051e':'#E5EDF6');g.addColorStop(.3,dark?'#172542':'#ADC0D9');g.addColorStop(.58,dark?'#3c5b801e':'#B1C4DC80');g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // A continuously warped set of parametric lines: a lens field, not a stock AI image.
  const count=64,steps=180,angle=-.28+(s.seed-1)*.045;let rot=(x,y)=>[cx+x*Math.cos(angle)-y*Math.sin(angle),cy+x*Math.sin(angle)+y*Math.cos(angle)];
  for(let j=0;j<count;j++){let f=j/(count-1),r=R*(.26+f*.95),a=.49+.22*Math.sin(f*Math.PI),swing=.34+(s.seed/12)*.28;ctx.beginPath();
    for(let k=0;k<=steps;k++){let t=k/steps*2*Math.PI;let wobble=1+.15*Math.cos(3*t+f*3.7)+.08*Math.sin(5*t-f*4);let x=r*Math.cos(t)*wobble + R*.22*Math.pow(Math.sin(t),2);let y=r*a*Math.sin(t)*wobble + R*swing*Math.sin(t+f*2)*.23;let p=rot(x,y);if(k===0)ctx.moveTo(...p);else ctx.lineTo(...p)}
    let gradient=ctx.createLinearGradient(cx-R,cy-R*.65,cx+R,cy+R*.7);
    if(dark){gradient.addColorStop(0,'rgba(38,80,143,.12)');gradient.addColorStop(.36,'rgba(91,141,193,.45)');gradient.addColorStop(.65,'rgba(212,231,255,.62)');gradient.addColorStop(.83,'rgba(120,72,161,.4)');gradient.addColorStop(1,'rgba(43,83,135,.08)')}
    else{gradient.addColorStop(0,'rgba(49,72,104,.06)');gradient.addColorStop(.46,'rgba(49,72,104,.48)');gradient.addColorStop(.72,'rgba(90,116,152,.26)');gradient.addColorStop(1,'rgba(90,116,152,.04)')}
    ctx.strokeStyle=flood?accent:gradient;ctx.lineWidth=Math.max(.65,W/1800)*(j%8===0?1.6:.8);ctx.stroke()
  }
  ctx.globalAlpha=.34;for(let i=0;i<180;i++){let a=randn()*Math.PI*2,r=R*(.65+randn()*.8),p=rot(r*Math.cos(a),.72*r*Math.sin(a));ctx.fillStyle=dark?'#B1C4DC':'#314868';ctx.fillRect(p[0],p[1],W/900,W/900)}ctx.globalAlpha=1;
  // Single resolved node: the signal earns its place.
  let p=rot(R*.57,-R*.25);ctx.strokeStyle=dark?'#B1C4DC':'#314868';ctx.lineWidth=W/1400;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[0]+R*.3,p[1]-R*.23);ctx.lineTo(p[0]+R*.49,p[1]-R*.23);ctx.stroke();ctx.fillStyle=accent;ctx.beginPath();ctx.arc(...p,Math.max(4,W/200),0,Math.PI*2);ctx.fill();ctx.restore()
}
function download(blob,name){let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)}
let table;function crc32(bytes){if(!table){table=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?0xedb88320^(c>>>1):c>>>1;table[n]=c>>>0}}let c=0xffffffff;for(let v of bytes)c=table[(c^v)&255]^(c>>>8);return(c^0xffffffff)>>>0}
function zip(files){let out=[],central=[],offset=0,encoder=new TextEncoder();const u16=(v,p,n)=>v.setUint16(p,n,true),u32=(v,p,n)=>v.setUint32(p,n,true);for(const file of files){let name=encoder.encode(file.name),data=file.data,crc=crc32(data),local=new Uint8Array(30+name.length),lv=new DataView(local.buffer);u32(lv,0,0x04034b50);u16(lv,4,20);u32(lv,14,crc);u32(lv,18,data.length);u32(lv,22,data.length);u16(lv,26,name.length);local.set(name,30);let cent=new Uint8Array(46+name.length),cv=new DataView(cent.buffer);u32(cv,0,0x02014b50);u16(cv,4,20);u16(cv,6,20);u32(cv,16,crc);u32(cv,20,data.length);u32(cv,24,data.length);u16(cv,28,name.length);u32(cv,42,offset);cent.set(name,46);out.push(local,data);central.push(cent);offset+=local.length+data.length}let csize=central.reduce((n,x)=>n+x.length,0),end=new Uint8Array(22),ev=new DataView(end.buffer);u32(ev,0,0x06054b50);u16(ev,8,files.length);u16(ev,10,files.length);u32(ev,12,csize);u32(ev,16,offset);return new Blob([...out,...central,end],{type:'application/zip'})}
const clone=x=>JSON.parse(JSON.stringify(x));
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const box=(x,y,w,h,align='left',size=100)=>({x,y,w,h,align,size});
function brief(){return {objective:$('objective').value,audience:$('audience').value,headline:$('headline').value.trim(),message:$('message').value.trim(),cta:$('cta-preset').value==='none'?'':$('cta').value.trim(),ctaMode:$('cta-preset').value}}
function snapshot(){return {...clone(state),...brief(),violations:Object.fromEntries(breaks.map(k=>[k,$('break-'+k).checked]))}}
function setCTA(value,mode){$('cta').value=value;let opt=[...$('cta-preset').options].find(o=>o.value===value);$('cta-preset').value=mode==='none'?'none':opt?value:'custom';$('cta').hidden=$('cta-preset').value!=='custom'}
function setBrief(b){for(let k of ['objective','audience','headline','message'])$(k).value=b[k];setCTA(b.cta,b.ctaMode)}
function remember(){history.push(snapshot());if(history.length>60)history.shift();$('undo').disabled=false}
function undo(){if(!history.length)return;const s=history.pop();for(const k of Object.keys(state))state[k]=clone(s[k]);setBrief(s);for(const k of breaks)$('break-'+k).checked=s.violations[k];$('variation').value=state.seed;$('crop').value=Math.round(state.crop*100);$('resolution-log').textContent='Previous state restored.';$('compose-status').textContent='Previous state restored.';render()}
function editedCopy(k){return $(k).value.trim()!==state.generatedCopy[k]}
function compose(replace=false){let b=brief(),p=copyBanks[b.objective],next={headline:p.headline[(++composeCount)%p.headline.length],message:p.body[b.audience]},updated=[],preserved=[];
 for(let k of ['headline','message']){if(state.locks[k]||(!replace&&editedCopy(k))){preserved.push(names[k]);continue}$(k).value=next[k];state.generatedCopy[k]=next[k];updated.push(names[k])}
 state.appliedBrief={objective:b.objective,audience:b.audience};
 $('compose-status').textContent=(replace?'Replacement applied. Undo restores your edits. ':'Brief applied. ')+(updated.length?'Updated '+updated.join(' and ').toLowerCase()+'. ':'')+(preserved.length?'Preserved '+preserved.join(' and ').toLowerCase()+'. ':'')+'CTA unchanged. '+objectiveLabels[b.objective]+' / '+audienceLabels[b.audience]+'.';
 changed(replace?'Edited copy replaced. Undo is available.':'Brief recomposed. Artwork labels and copy updated.');render();trackStudio(replace?'replace-copy':'recompose');}
function baseLayout(format,s,study=s.study){
 const f=formats[format],wide=f.w/f.h>1.3;
 let H,M,C,A;
 if(wide){
  switch(study){
  case 0:H=box(.065,.19,.43,.32,'left',105);M=box(.065,.55,.41,.20);C=box(.065,.86,.27,.075);A=box(.52,.07,.42,.73);break;
  case 1:H=box(.54,.14,.39,.30,'left',95);M=box(.54,.49,.38,.19);C=box(.54,.73,.27,.075);A=box(.055,.06,.43,.74);break;
  case 2:H=box(.065,.15,.85,.36,'left',135);M=box(.065,.57,.48,.16);C=box(.065,.85,.28,.075);A=box(.61,.56,.33,.25);break;
  case 3:H=box(.07,.48,.53,.23,'left',100);M=box(.64,.49,.29,.23);C=box(.07,.85,.28,.075);A=box(.055,.065,.89,.35);break;
  case 4:H=box(.15,.13,.70,.25,'center',112);M=box(.23,.63,.54,.15,'center');C=box(.36,.82,.28,.075,'center');A=box(.21,.39,.58,.22);break;
  default:H=box(.46,.15,.47,.30,'right',110);M=box(.46,.52,.47,.18,'right');C=box(.065,.86,.29,.075);A=box(.055,.12,.36,.66);break;
  }
 }else{
  switch(study){
  case 0:H=box(.07,.115,.86,.22,'left',112);M=box(.07,.74,.83,.12);C=box(.07,.88,.42,.065);A=box(.05,.34,.90,.38);break;
  case 1:H=box(.07,.135,.52,.32,'left',105);M=box(.07,.56,.47,.25);C=box(.07,.88,.42,.065);A=box(.60,.10,.35,.70);break;
  case 2:H=box(.06,.105,.88,.46,'left',145);M=box(.065,.62,.51,.20);C=box(.065,.88,.42,.065);A=box(.61,.60,.34,.23);break;
  case 3:H=box(.065,.49,.87,.23,'left',102);M=box(.065,.74,.82,.12);C=box(.065,.89,.42,.06);A=box(.05,.085,.90,.38);break;
  case 4:H=box(.09,.12,.82,.23,'center',116);M=box(.13,.73,.74,.12,'center');C=box(.28,.87,.44,.06,'center');A=box(.15,.36,.70,.33);break;
  default:H=box(.32,.105,.60,.31,'right',112);M=box(.32,.62,.60,.20,'right');C=box(.065,.88,.42,.065);A=box(.055,.11,.23,.71);break;
  }
 }
 // Physical formats have their own reading order, artwork footprint and copy scale.
 // These variations preserve the current study while adapting to the actual object.
 if(!wide&&format!=='social'&&format!=='sticker'){
  const portrait={
   poster:[
    [box(.065,.105,.87,.25,'left',132),box(.065,.775,.85,.105,'left',115),box(.065,.89,.46,.05),box(.05,.35,.90,.405)],
    [box(.065,.12,.54,.34,'left',120),box(.065,.58,.46,.23,'left',110),box(.065,.89,.44,.05),box(.60,.085,.35,.76)],
    [box(.065,.105,.87,.42,'left',166),box(.065,.79,.84,.09,'left',110),box(.065,.89,.46,.05),box(.05,.54,.90,.24)],
    [box(.065,.55,.87,.23,'left',130),box(.065,.79,.84,.09,'left',110),box(.065,.89,.46,.05),box(.05,.08,.90,.45)],
    [box(.09,.11,.82,.25,'center',140),box(.13,.775,.74,.105,'center',110),box(.28,.895,.44,.045,'center'),box(.05,.36,.90,.40)],
    [box(.32,.11,.61,.34,'right',125),box(.32,.64,.60,.225,'right',112),box(.065,.89,.46,.05),box(.05,.085,.25,.77)]
   ],
   label:[
    [box(.065,.56,.87,.19,'left',122),box(.065,.76,.84,.105,'left',105),box(.065,.88,.45,.055),box(.05,.08,.90,.46)],
    [box(.065,.13,.52,.33,'left',115),box(.065,.53,.46,.26),box(.065,.88,.45,.055),box(.60,.08,.35,.76)],
    [box(.065,.105,.87,.36,'left',146),box(.065,.775,.84,.09),box(.065,.88,.45,.055),box(.05,.48,.90,.28)],
    [box(.065,.54,.87,.20,'left',126),box(.065,.755,.84,.10),box(.065,.88,.45,.055),box(.05,.08,.90,.44)],
    [box(.10,.12,.80,.25,'center',115),box(.12,.74,.76,.125,'center'),box(.28,.89,.44,.05,'center'),box(.10,.39,.80,.33)],
    [box(.33,.12,.60,.30,'right',112),box(.33,.57,.60,.27,'right'),box(.065,.88,.45,.055),box(.05,.08,.25,.76)]
   ],
   banner:[
    [box(.07,.095,.86,.235,'left',145),box(.07,.775,.86,.085,'left',125),box(.07,.88,.50,.055),box(.05,.34,.90,.415)],
    [box(.07,.095,.86,.24,'left',140),box(.07,.70,.82,.155,'left',120),box(.07,.88,.50,.055),box(.14,.35,.81,.33)],
    [box(.065,.085,.87,.37,'left',177),box(.07,.78,.85,.08),box(.07,.88,.50,.055),box(.05,.46,.90,.30)],
    [box(.07,.56,.86,.215,'left',148),box(.07,.785,.85,.075,'left',117),box(.07,.88,.50,.055),box(.05,.075,.90,.47)],
    [box(.08,.095,.84,.23,'center',148),box(.10,.77,.80,.09,'center',120),box(.27,.88,.46,.05,'center'),box(.05,.34,.90,.415)],
    [box(.30,.10,.63,.32,'right',140),box(.30,.64,.63,.21,'right',120),box(.07,.88,.50,.055),box(.05,.075,.23,.78)]
   ],
   ad:[
    [box(.065,.50,.87,.235,'left',135),box(.065,.75,.84,.105,'left',112),box(.065,.885,.45,.055),box(.05,.075,.90,.405)],
    [box(.065,.12,.52,.34,'left',130),box(.065,.54,.46,.27,'left',115),box(.065,.885,.45,.055),box(.60,.075,.35,.78)],
    [box(.065,.10,.87,.36,'left',165),box(.065,.77,.84,.09,'left',112),box(.065,.885,.45,.055),box(.05,.48,.90,.27)],
    [box(.065,.52,.87,.23,'left',134),box(.065,.765,.84,.09,'left',112),box(.065,.885,.45,.055),box(.05,.075,.90,.425)],
    [box(.09,.11,.82,.255,'center',145),box(.15,.76,.70,.10,'center',110),box(.27,.885,.45,.055,'center'),box(.05,.38,.90,.36)],
    [box(.33,.11,.60,.32,'right',126),box(.33,.59,.60,.265,'right',112),box(.065,.885,.45,.055),box(.05,.075,.25,.78)]
   ]
  };
  [H,M,C,A]=portrait[format][study];
 }
 if(format==='backdrop'){
  // An event backdrop reads at distance: stronger central headline and a wide field.
  if(study===0){H=box(.07,.115,.86,.26,'center',149);M=box(.07,.45,.29,.25,'left',111);C=box(.07,.855,.28,.075);A=box(.38,.38,.56,.48)}
  else {H.size*=1.15;M.size*=1.06}
 }
 if(format==='card'){
  // Compact card starts with a deliberately square graphic, not a stretched web crop.
  if(study===0){H=box(.065,.17,.51,.34,'left',110);M=box(.065,.54,.51,.23,'left',102);C=box(.065,.85,.38,.075);A=box(.61,.13,.33,.58)}
  else {H.size*=.88;M.size*=.92}
 }
 if(format==='sticker'){H.size*=.91;M.size*=.94}
 let lw=wide?.155:.21,lh=lw*f.w/f.h*410/1760;
 const L=box(.94-lw,.94-lh,lw,lh,'right');
 if(imageIds.has(s.direction))A=box(0,0,1,1);
 if(digitalFormat(format))C.align='center';
 let out={headline:H,message:M,cta:C,logo:L,art:A};
 if(s.violations?.spacing){H.x=.012;H.w=Math.min(.98,H.w+.13);H.size*=1.5;M.x=.015;M.y=H.y+H.h*.66;C.x=.01;C.y=.93}
 if(s.violations?.logo){L.h*=1.8;L.x=.95-L.w;L.y=.94-L.h}
 return out
}
function layoutFor(format,s,study=s.study,preview=false){let base=baseLayout(format,s,study),custom=s.overrides[format]||{};for(let k of elements){if(custom[k]&&(!preview||s.locks[k]))base[k]=clone(custom[k])}return base}
function visible(k,s){return k!=='cta'||!!s.cta}
const digitalFormat=f=>f==='social'||f==='web';
const toPx=(b,W,H)=>({x:b.x*W,y:b.y*H,w:b.w*W,h:b.h*H});
function textBlock(ctx,str,b,px,baseSize,weight,family,col,leading=1.08){let {x,y,w,h}=px;if(!str||w<=0||h<=0)return;let size=baseSize*(b.size||100)/100,min=Math.max(7,baseSize*.24),lines=[];for(;size>min;size-=Math.max(1,baseSize*.015)){ctx.font=font(size,weight,family);lines=wrap(ctx,str,w);if(lines.length*size*leading<=h)break}ctx.font=font(size,weight,family);lines=wrap(ctx,str,w);let max=Math.max(1,Math.floor(h/(size*leading)));if(lines.length>max){lines=lines.slice(0,max);let last=lines[max-1];while(last&&ctx.measureText(last+'…').width>w)last=last.slice(0,-1);lines[max-1]=last+'…'}ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.fillStyle=col;ctx.textBaseline='top';ctx.textAlign=b.align||'left';let tx=b.align==='right'?x+w:b.align==='center'?x+w/2:x;lines.forEach((l,i)=>ctx.fillText(l,tx,y+i*size*leading));ctx.restore()}
function graphic(ctx,W,H,s,dark,accent){const rng=rand(s.seed*33+13),mid=Math.min(W,H),line=dark?'#B1C4DC':'#314868',dim=dark?'#5A7498':'#B1C4DC';ctx.save();
 if(s.direction==='optics'){
  // Rotate the optical field inside genuinely tall art regions instead of leaving wasted space.
  if(H/W>1.32){ctx.translate(W,0);ctx.rotate(Math.PI/2);optical(ctx,H,W,s,H*.54,W*.53,Math.min(H*.56,W*.95),dark,accent,s.violations.color)}
  else optical(ctx,W,H,s,W*.55,H*.52,Math.min(W*.60,H*.93),dark,accent,s.violations.color)
 }
 else if(img[s.direction]){cover(ctx,img[s.direction],0,0,W,H,s.crop)}
 else if(s.direction==='network'){
  let pts=Array.from({length:18+s.seed},()=>[W*(.07+.86*rng()),H*(.09+.82*rng())]);ctx.lineWidth=Math.max(1,mid*.0025);ctx.strokeStyle=dim;ctx.globalAlpha=.7;for(let i=0;i<pts.length;i++){let neighbors=pts.map((p,j)=>[j,Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1])]).sort((a,b)=>a[1]-b[1]).slice(1,4);for(let [j] of neighbors){ctx.beginPath();ctx.moveTo(...pts[i]);ctx.lineTo(...pts[j]);ctx.stroke()}}
  ctx.globalAlpha=1;for(let i=0;i<pts.length;i++){ctx.fillStyle=i===3?accent:line;ctx.beginPath();ctx.arc(...pts[i],mid*(i===3?.012:.005),0,Math.PI*2);ctx.fill()}ctx.strokeStyle=accent;ctx.lineWidth=mid*.004;ctx.beginPath();ctx.moveTo(...pts[1]);ctx.quadraticCurveTo(W*.55,H*.08,...pts[3]);ctx.stroke()
 }else if(s.direction==='signal'){
  let x=W*.57,y=H*.48,R=mid*.32;ctx.strokeStyle=dim;ctx.lineWidth=mid*.003;for(let i=1;i<5;i++){ctx.beginPath();ctx.arc(x,y,R*i/4,0,Math.PI*2);ctx.stroke()}ctx.beginPath();ctx.moveTo(x-R*1.25,y);ctx.lineTo(x+R*1.25,y);ctx.moveTo(x,y-R*1.25);ctx.lineTo(x,y+R*1.25);ctx.stroke();ctx.fillStyle=accent;ctx.beginPath();ctx.arc(x,y,mid*.025,0,Math.PI*2);ctx.fill();ctx.fillStyle=line;ctx.font=font(mid*.035,500,'Geist Mono');ctx.fillText('01 / RESOLVED',Math.max(mid*.04,x-R),Math.min(H-mid*.04,y+R*1.20))
 }else if(s.direction==='typography'){
  ctx.translate(W*.5,H*.5);ctx.rotate(-.14);ctx.font=font(mid*1.20,600);ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeStyle=dim;ctx.lineWidth=Math.max(1,mid*.003);ctx.strokeText('MOVE',0,0);ctx.globalAlpha=.24;ctx.strokeText('MOVE',0,-mid*.48);ctx.strokeText('MOVE',0,mid*.48);ctx.globalAlpha=1;ctx.fillStyle=accent;ctx.fillRect(mid*.36,-mid*.05,mid*.022,mid*.095)

 }
 ctx.restore()
}
// Use a coherent, feathered tonal field, aligned with the actual reading order
// rather than placing individual shadow boxes behind the type.
function imageScrim(ctx,W,H,layout,s,dark){
 const rgb=dark?'1,5,30':'248,250,252',strength=dark?.83:.94;
 const Ht=layout.headline,M=layout.message;
 const sameSide=Math.abs((Ht.x+Ht.w/2)-(M.x+M.w/2))<.17;
 const sideLayout=sameSide&&Ht.w<.65&&M.w<.65;
 const gradient=(horizontal,bands)=>{
  const g=ctx.createLinearGradient(0,0,horizontal?W:0,horizontal?0:H);
  for(let i=0;i<=40;i++){
   const t=i/40;let opacity=.03;
   for(const [lo,hi,feather,weight] of bands){
    const d=t<lo?lo-t:t>hi?t-hi:0,fade=clamp(1-d/feather,0,1);
    opacity=Math.max(opacity,weight*fade*fade*(3-2*fade));
   }
   g.addColorStop(t,'rgba('+rgb+','+opacity.toFixed(3)+')');
  }
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 };
 ctx.save();
 if(sideLayout){
  let lo=Math.min(Ht.x,M.x),hi=Math.max(Ht.x+Ht.w,M.x+M.w);
  if(s.cta){lo=Math.min(lo,layout.cta.x);hi=Math.max(hi,layout.cta.x+layout.cta.w)}
  // Let the shaded area bleed fully to the nearer edge.
  if((lo+hi)/2<.5)lo=0;else hi=1;
  gradient(true,[[lo,hi,.15,strength]]);
  gradient(false,[[0,.065,.11,.96],[.90,1,.14,.85]]);
 }else{
  const bands=[[0,.065,.11,.96],[.92,1,.15,.86]];
  for(const k of ['headline','message','cta','logo']){
   if(!visible(k,s))continue;const b=layout[k];
   bands.push([b.y,b.y+b.h,.15,strength]);
  }
  gradient(false,bands);
 }
 ctx.restore();
}
function renderCanvas(canvas,format,s,scale=1,study=s.study,preview=false){
 let f=formats[format],W=f.w,H=f.h;canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale);let ctx=canvas.getContext('2d');ctx.scale(canvas.width/W,canvas.height/H);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';const v=s.violations,dark=s.theme==='dark',unit=Math.min(W,H)/1080;
 const background=v.color?colors.signal:dark?colors.ink:colors.white,text=v.color?colors.ink:dark?colors.white:colors.ink,secondary=v.color?colors.ink:dark?colors.steel:colors.line,accent=v.pair?(dark?colors.olive:colors.signal):(dark?colors.signal:colors.olive);
 ctx.fillStyle=background;ctx.fillRect(0,0,W,H);let layout=layoutFor(format,s,study,preview),p=toPx(layout.art,W,H);ctx.save();ctx.beginPath();ctx.rect(p.x,p.y,p.w,p.h);ctx.clip();ctx.translate(p.x,p.y);
 if(s.direction==='optics'&&!v.color){
  const layer=document.createElement('canvas'),sx=canvas.width/W,sy=canvas.height/H;
  layer.width=Math.max(1,Math.round(p.w*sx));layer.height=Math.max(1,Math.round(p.h*sy));
  const lc=layer.getContext('2d');lc.scale(layer.width/p.w,layer.height/p.h);graphic(lc,p.w,p.h,s,dark,accent);
  lc.globalCompositeOperation='destination-in';const fade=.095;
  const gx=lc.createLinearGradient(0,0,p.w,0);gx.addColorStop(0,'transparent');gx.addColorStop(fade,'#fff');gx.addColorStop(1-fade,'#fff');gx.addColorStop(1,'transparent');lc.fillStyle=gx;lc.fillRect(0,0,p.w,p.h);
  const gy=lc.createLinearGradient(0,0,0,p.h);gy.addColorStop(0,'transparent');gy.addColorStop(fade,'#fff');gy.addColorStop(1-fade,'#fff');gy.addColorStop(1,'transparent');lc.fillStyle=gy;lc.fillRect(0,0,p.w,p.h);
  ctx.drawImage(layer,0,0,p.w,p.h);
 }else{if(imageIds.has(s.direction)&&v.color)ctx.globalAlpha=.28;graphic(ctx,p.w,p.h,s,dark&&!v.color,accent);ctx.globalAlpha=1;}
 ctx.restore();
 if(imageIds.has(s.direction)&&img[s.direction]&&!v.color)imageScrim(ctx,W,H,layout,s,dark);
 // The small technical folio remains outside the editable campaign objects.
 const briefLabel=objectiveLabels[s.appliedBrief.objective]+' / '+audienceLabels[s.appliedBrief.audience];
 const designLabel=folioDirection(s.direction)+' · '+studies[study].toUpperCase()+' / '+String(s.seed).padStart(2,'0');
 ctx.save();ctx.fillStyle=text;ctx.textBaseline='top';let folioSize=24*unit,stacked=W/H<.5;
 for(let label of [briefLabel,designLabel]){ctx.font=font(folioSize,500,'Geist Mono');while(ctx.measureText(label).width>W*(stacked?.87:.416)&&folioSize>8*unit){folioSize-=unit*.5;ctx.font=font(folioSize,500,'Geist Mono')}}
 ctx.font=font(folioSize,500,'Geist Mono');ctx.textAlign='left';ctx.fillText(briefLabel,W*.065,H*.032);ctx.textAlign=stacked?'left':'right';ctx.fillText(designLabel,W*(stacked?.065:.935),H*(stacked?.048:.032));ctx.restore();
 let title=v.voice?'AI-powered hypergrowth. Synergize everything.':s.headline||'Add a campaign headline.',body=v.voice?'Unlock frictionless end-to-end game-changing digital transformation.':s.message;
 let family=v.type?'Georgia':'Host Grotesk';
 let titleSize=(W/H>1.3?92:83)*unit;if(format==='backdrop')titleSize*=1.10;
 textBlock(ctx,title,layout.headline,toPx(layout.headline,W,H),titleSize,500,family,text,1.03);
 textBlock(ctx,body,layout.message,toPx(layout.message,W,H),(format==='banner'?52:format==='card'?49:format==='backdrop'?42:34)*unit,400,'Host Grotesk',secondary,1.18);
 if(s.cta){let b=layout.cta,q=toPx(b,W,H);if(!digitalFormat(format)){textBlock(ctx,s.cta,b,q,(format==='card'?45:format==='banner'?48:31)*unit,500,'Host Grotesk',accent,1.05)}else{let fs=Math.min(29*unit*(b.size||100)/100,q.h*.5);ctx.font=font(fs,500);let label=s.cta;while(ctx.measureText(label).width+fs*1.4>q.w*.84&&fs>5){fs-=1;ctx.font=font(fs,500)}ctx.save();ctx.strokeStyle=v.pair?accent:text;ctx.lineWidth=Math.max(1,unit*1.3);rr(ctx,q.x,q.y,q.w,q.h,q.h*.5);ctx.stroke();ctx.beginPath();ctx.rect(q.x+q.w*.05,q.y,q.w*.90,q.h);ctx.clip();ctx.fillStyle=text;ctx.textAlign='left';ctx.textBaseline='middle';let tw=ctx.measureText(label).width,ax=b.align==='left'?q.x+q.w*.08:b.align==='right'?q.x+q.w*.92-tw-fs*1.25:q.x+(q.w-tw-fs*1.25)/2,ay=q.y+q.h/2;ctx.fillText(label,ax,ay);
 const arX=ax+tw+fs*.55,arY=ay,ar=fs*.55;ctx.strokeStyle=text;ctx.lineWidth=Math.max(1,fs*.075);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(arX,arY+ar*.5);ctx.lineTo(arX+ar,arY-ar*.5);ctx.moveTo(arX+ar*.35,arY-ar*.5);ctx.lineTo(arX+ar,arY-ar*.5);ctx.lineTo(arX+ar,arY+ar*.15);ctx.stroke();ctx.restore()}}
 let l=img[(dark&&!v.color)?'white':'dark'];if(l){let b=toPx(layout.logo,W,H);ctx.save();if(v.logo){ctx.translate(b.x+b.w/2,b.y+b.h/2);ctx.rotate(-.10);ctx.drawImage(l,-b.w/2,-b.h/2,b.w,b.h)}else ctx.drawImage(l,b.x,b.y,b.w,b.h);ctx.restore()}
}
const jargon=/\b(ai[- ]powered|ai[- ]driven|synerg(?:y|ize|istic)|hypergrowth|game[- ]chang(?:ing|er)|frictionless|revolutionary|unleash|unlock|disruptive|end[- ]to[- ]end)\b/i;
function inside(b,pad=.05){return b.x>=pad-.0001&&b.y>=pad-.0001&&b.x+b.w<=1-pad+.0001&&b.y+b.h<=1-pad+.0001}
function overlap(a,b){return Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)>.004&&Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)>.004}
function geometry(s,format=s.format){let l=layoutFor(format,s),f=formats[format],keys=['headline','message','cta'].filter(k=>visible(k,s)),issues=[],logoIssues=[];
 for(let k of keys){if(!inside(l[k],.05))issues.push(names[k]+' outside 5% safe guide');if(l[k].w<.08||l[k].h<.035)issues.push(names[k]+' too small')}
 for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++)if(overlap(l[keys[i]],l[keys[j]]))issues.push(names[keys[i]]+' overlaps '+names[keys[j]]);
 if(l.art.w<.04||l.art.h<.04||l.art.x>=.95||l.art.y>=.95||l.art.x+l.art.w<=.05||l.art.y+l.art.h<=.05)issues.push('Artwork is essentially outside the canvas or too small');
 if(!inside(l.logo,.05))logoIssues.push('logo outside 5% safe guide');
 let ratio=l.logo.w*f.w/(l.logo.h*f.h),expected=1760/410;if(Math.abs(ratio/expected-1)>.035)logoIssues.push('logo aspect ratio changed');
 if(l.logo.w<.09)logoIssues.push('logo below 9% width');
 for(let k of keys)if(overlap(l[k],l.logo))logoIssues.push('logo overlaps '+names[k]);
 return {issues,logoIssues}
}
function checks(s,format=s.format){let v=s.violations,g=geometry(s,format),badVoice=v.voice||jargon.test(s.headline+' '+s.message+' '+s.cta),badCopy=s.headline.length>78||s.message.length>160||s.cta.length>28||!s.headline||!s.message||(s.ctaMode==='custom'&&!s.cta);return[
 {id:'signal',name:'Signal restraint',section:'§06',pass:!v.color,good:s.theme==='dark'?'Chartreuse isolated to the intervention.':'Olive isolated to the intervention.',bad:'Chartreuse dominates the field. Return it to a single signal.'},
 {id:'pair',name:'Color pairing',section:'§06',pass:!v.pair,good:v.color?'Canvas overridden by signal stress; normal pairing retained.':s.theme==='dark'?'Bright signal on deep blue.':'Olive signal on paper.',bad:'Signal shade conflicts with the canvas weight.'},
 {id:'type',name:'Type hierarchy',section:'§07',pass:!v.type,good:'Host Grotesk leads; Geist Mono labels.',bad:'Unapproved display face. Restore brand typography.'},
 {id:'space',name:'Compositional clarity',section:'§07',pass:!v.spacing&&!badCopy&&!g.issues.length,good:'Text and CTA within the 5% prototype safe guide; no box collisions.',bad:[v.spacing?'Compressed hierarchy.':'',badCopy?'Copy exceeds this template or is incomplete.':'',...g.issues].filter(Boolean).join(' · ')},
 {id:'mark',name:'Lockup integrity',section:'§04, §11',pass:!v.logo&&!g.logoIssues.length,good:'Original proportions; minimum width and safe guide satisfied.',bad:[v.logo?'Wordmark distorted by stress test.':'',...g.logoIssues].filter(Boolean).join(' · ')},
 {id:'voice',name:'Voice & outcome',section:'§14',pass:!badVoice,good:'No flagged buzzwords; outcome over hype.',bad:'Detected hype or technology-first jargon. Return to concrete delivery outcomes.'}
 ]}
function override(format,k,b){state.overrides[format]??={};state.overrides[format][k]=clone(b)}
function correctedGeometry(kind){let s=snapshot(),f=formats[s.format],l=layoutFor(s.format,s),base=baseLayout(s.format,s),skipped=[];function move(k,b){if(s.locks[k]){skipped.push(names[k]+' locked');return false}override(s.format,k,b);l[k]=b;return true}
 function bounded(b,p=.05){let result={...b,w:clamp(b.w,.08,.9),h:clamp(b.h,.035,.9)};result.x=clamp(b.x,p,1-p-result.w);result.y=clamp(b.y,p,1-p-result.h);return result}
 if(kind==='space'){let a=l.art;if(a.w<.04||a.h<.04||a.x>=.95||a.y>=.95||a.x+a.w<=.05||a.y+a.h<=.05)move('art',base.art);let keys=['headline','message','cta'].filter(k=>visible(k,s));for(let k of keys)if(!inside(l[k])||l[k].w<.08||l[k].h<.035)move(k,bounded(l[k]));
  for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){let a=keys[i],b=keys[j];if(overlap(l[a],l[b])){let k=s.locks[b]?a:b;if(s.locks[k]){skipped.push(names[k]+' locked');continue}let next={...l[k]},other=l[k===a?b:a];let candidates=[{...next,y:other.y+other.h+.015},{...next,y:other.y-next.h-.015},{...next,x:other.x+other.w+.015},{...next,x:other.x-next.w-.015},base[k]].filter(q=>inside(q)&&keys.every(n=>n===k||!overlap(q,l[n])));candidates.sort((a,b)=>Math.hypot(a.x-next.x,a.y-next.y)-Math.hypot(b.x-next.x,b.y-next.y));if(candidates.length)move(k,candidates[0]);else skipped.push('No clear space for '+names[k])}}
 }else{let b={...l.logo},ratio=1760/410;b.w=clamp(b.w,.09,.65);b.h=b.w*f.w/f.h/ratio;if(b.h>.8){b.h=.8;b.w=b.h*f.h/f.w*ratio}b.x=clamp(b.x,.05,.95-b.w);b.y=clamp(b.y,.05,.95-b.h);let keys=['headline','message','cta'].filter(k=>visible(k,s));if(keys.some(k=>overlap(b,l[k]))){let candidates=[{...b,x:.95-b.w,y:.95-b.h},{...b,x:.05,y:.95-b.h},{...b,x:.95-b.w,y:.05},base.logo].filter(q=>inside(q)&&keys.every(k=>!overlap(q,l[k])));if(candidates.length)b=candidates[0];else skipped.push('Logo collision needs manual adjustment')}move('logo',b)}
 return skipped
}
function fix(ids){const requested=ids.filter(id=>checks(snapshot()).some(x=>x.id===id&&!x.pass));if(!requested.length)return;remember();let skipped=[];const map={signal:'color',pair:'pair',type:'type',space:'spacing',mark:'logo',voice:'voice'};for(let id of requested){$('break-'+map[id]).checked=false;if(id==='space'||id==='mark'){let g=geometry(snapshot());if(id==='space'?g.issues.length:g.logoIssues.length)skipped.push(...correctedGeometry(id))}
 if(id==='voice'||id==='space'){let b=brief(),p=copyBanks[b.objective];for(let k of ['headline','message','cta']){let invalid=id==='voice'?jargon.test(b[k]):k==='headline'?!b[k]||b[k].length>78:k==='message'?!b[k]||b[k].length>160:b[k].length>28||(b.ctaMode==='custom'&&!b[k]);if(invalid){if(state.locks[k])skipped.push(names[k]+' locked');else if(k==='cta')setCTA(p.cta);else {$(k).value=k==='headline'?p.headline[0]:p.body[b.audience];state.generatedCopy[k]=$(k).value}}}}}
 state.corrected=checks(snapshot()).every(c=>c.pass);render();let remaining=checks(snapshot()).filter(c=>!c.pass);$('resolution-log').textContent=(remaining.length?'PARTIAL RESOLUTION · ':'RESOLVED · ')+requested.map(id=>checks(snapshot()).find(a=>a.id===id).name).join(' / ')+(skipped.length?' · '+[...new Set(skipped)].join(', '):'')+(remaining.length?' · Review remaining flags.':'.');
 $('stage').classList.remove('jolting');void $('stage').offsetWidth;$('stage').classList.add('jolting');$('resolve').classList.add('pulse');clearTimeout(correctTimer);correctTimer=setTimeout(()=>{$('stage').classList.remove('jolting');$('resolve').classList.remove('pulse')},550)
}
function restore(){const failed=checks(snapshot()).filter(c=>!c.pass).map(c=>c.id);if(!failed.length)return;fix(failed);trackStudio(checks(snapshot()).every(c=>c.pass)?'resolve-all':'resolve-partial')}
function changed(message='Inputs changed. Audit updated.'){state.corrected=false;$('resolution-log').textContent=message;updateInspectionFreshness();schedule()}
function schedule(){if(!ready||queued)return;queued=true;requestAnimationFrame(()=>{queued=false;render()})}
function fitArtboard(){let f=formats[state.format],frame=$('artboard-wrap').parentElement,b=frame.getBoundingClientRect();let w=Math.min(b.width,b.height*f.w/f.h),h=w*f.h/f.w;$('artboard-wrap').style.width=w+'px';$('artboard-wrap').style.height=h+'px'}
function updateOverlay(s){const el=$('edit-overlay');el.hidden=!editMode;$('edit-controls').hidden=!editMode;$('edit-mode').setAttribute('aria-pressed',editMode);$('edit-mode').textContent=editMode?'✓ Editing artboard':'Manual edit';$('undo').disabled=!history.length;$('element-select').value=selected;
 if(!editMode)return;let l=layoutFor(s.format,s);if(!visible(selected,s))selected='headline';$('element-select').value=selected;const b=l[selected],locked=!!s.locks[selected];$('lock-element').setAttribute('aria-pressed',locked);$('lock-element').textContent=locked?'Unlock':'Lock';$('locked-summary').textContent=Object.keys(s.locks).filter(k=>s.locks[k]).length?'Locked across variations: '+Object.keys(s.locks).filter(k=>s.locks[k]).map(k=>names[k]).join(', '):'No locked elements. Lock a selection to retain its layout in other studies.';
 for(let k of ['x','y','w','h']){let i=$('geom-'+k);if(document.activeElement!==i)i.value=Math.round(b[k]*1000)/10;i.disabled=locked} $('align').value=b.align||'left';$('type-scale').value=b.size||100;$('type-value').textContent=Math.round(b.size||100)+'%';$('align').disabled=locked||!['headline','message','cta'].includes(selected);$('alignment-help').textContent=locked?'Unlock this element to change alignment.':!['headline','message','cta'].includes(selected)?'Choose a text element to change alignment.':'';$('type-scale').disabled=locked||!['headline','message','cta'].includes(selected);$('element-select').querySelector('[value="cta"]').disabled=!s.cta;
 // Do not destroy the pointer target during an active drag.
 if(!el.children.length||(!drag&&el.querySelectorAll('.edit-box').length!==elements.filter(k=>visible(k,s)).length)){el.replaceChildren();for(let kind of ['safe','vertical','horizontal']){let g=document.createElement('div');g.className='guide '+kind;el.append(g)}
 for(let k of elements){if(!visible(k,s))continue;let n=document.createElement('div');n.className='edit-box';n.dataset.element=k;n.tabIndex=0;n.setAttribute('role','button');n.setAttribute('aria-label','Move '+names[k]);n.innerHTML='<span class="resize-handle" role="presentation"></span>';n.addEventListener('pointerdown',startDrag);n.addEventListener('keydown',keyMove);n.addEventListener('focus',()=>{if(!drag){selected=k;updateOverlay(snapshot())}});el.append(n)}}
 for(let n of el.querySelectorAll('.edit-box')){let k=n.dataset.element,q=l[k];n.classList.toggle('selected',k===selected);n.classList.toggle('locked',!!s.locks[k]);n.style.left=q.x*100+'%';n.style.top=q.y*100+'%';n.style.width=q.w*100+'%';n.style.height=q.h*100+'%';n.title=names[k]+(s.locks[k]?' · LOCKED':'')}
}
function render(full=true){let s=snapshot(),cs=checks(s),passed=cs.filter(x=>x.pass).length,score=Math.round(passed/cs.length*100);renderCanvas($('artwork'),s.format,s);fitArtboard();if(full&&!drag){$('artboard-loading').hidden=true;$('artwork').hidden=false;}
 $('replace-copy').hidden=!['headline','message'].some(k=>editedCopy(k)&&!state.locks[k]);
 if(full&&!drag){for(let i=0;i<studies.length;i++){let c=$('study-'+i);renderCanvas(c,s.format,s,Math.min(.7,680/Math.max(formats[s.format].w,formats[s.format].h)),i,i!==s.study);c.parentElement.style.aspectRatio=formats[s.format].w+'/'+formats[s.format].h;}if($('format-dropdown').open)renderGallery(s)}
 updateInspectionFreshness(s);
 const f=formats[s.format];$('format-label').textContent=f.label.toUpperCase()+' · '+f.w+' × '+f.h;$('current-direction').textContent=directionName(s.direction).toUpperCase()+' · '+studies[s.study].toUpperCase();$('headline-count').textContent=s.headline.length+'/78';$('seed-label').textContent=String(s.seed).padStart(2,'0');$('format-select').value=s.format;$('formats-current').textContent=f.label+' · '+f.spec;$('format-feedback').textContent='Viewing '+f.label+' · Select a format to jump to the artboard.';updateDirectionGroups(s.direction);$('score').textContent=score;$('score-label').textContent=passed===cs.length?'In balance':passed>=3?'Under tension':'Out of balance';$('score-detail').textContent=passed+' of '+cs.length+' checks passed · '+f.label;$('score-ring').style.background='conic-gradient('+(passed===cs.length?(state.corrected?'#C9FF00':'#B1C4DC'):'#F3A68A')+' '+score+'%, #24384f 0)';$('live-state').className='live-state '+(passed===cs.length?(s.corrected?'corrected':''):'friction');$('live-state').innerHTML='<i></i> '+(passed===cs.length?(s.corrected?'RESOLUTION CONFIRMED':'IN EQUILIBRIUM'):'FRICTION DETECTED');
 $('audit-list').replaceChildren(...cs.map(a=>{let n=document.createElement('div');n.className='audit-check'+(a.pass?'':' fail');n.innerHTML='<span class="audit-icon">'+(a.pass?'✓':'!')+'</span><div><h3>'+a.name+' <small>'+a.section+'</small></h3><p>'+(a.pass?a.good:a.bad)+'</p></div>';if(!a.pass){let b=document.createElement('button');b.className='fix';b.textContent='Resolve this issue';b.setAttribute('aria-label','Resolve '+a.name);b.onclick=()=>fix([a.id]);n.lastChild.append(b)}return n}));
 $('resolve').disabled=passed===cs.length;$('quick-resolve').disabled=passed===cs.length;
 for(let [attr,key] of [['format','format'],['direction','direction'],['theme','theme'],['study','study']])document.querySelectorAll('[data-'+attr+']').forEach(b=>{let sel=String(b.dataset[attr])===String(s[key]);b.classList.toggle('selected',sel);b.setAttribute('aria-pressed',sel)});
 updateOverlay(s)
}
function selectStudy(i){if(i===state.study)return;remember();let s=snapshot();for(let f of Object.keys(formats)){let old=layoutFor(f,s);state.overrides[f]={};for(let k of elements)if(state.locks[k])state.overrides[f][k]=old[k]}state.study=i;changed('New composition applied. Locked elements retained.');trackStudio('study-'+studies[i].toLowerCase())}
function lockSelected(){remember();let s=snapshot();if(state.locks[selected])delete state.locks[selected];else{state.locks[selected]=true;for(let f of Object.keys(formats))override(f,selected,layoutFor(f,s)[selected])}changed('Element '+(state.locks[selected]?'locked':'unlocked')+'.')}
function snapValue(n,anchors,tol=.017){if(!$('snap').checked)return n;let close=anchors.reduce((best,x)=>Math.abs(x-n)<Math.abs(best-n)?x:best,anchors[0]);return Math.abs(close-n)<tol?close:n}
function startDrag(e){if(e.button!==0&&e.pointerType==='mouse')return;e.preventDefault();let k=e.currentTarget.dataset.element;selected=k;if(state.locks[k]){updateOverlay(snapshot());return}remember();let initial=layoutFor(state.format,snapshot())[k];drag={k,initial:clone(initial),x:e.clientX,y:e.clientY,rect:$('artboard-wrap').getBoundingClientRect(),resize:e.target.classList.contains('resize-handle'),pointer:e.pointerId};e.currentTarget.setPointerCapture(e.pointerId);updateOverlay(snapshot());e.currentTarget.addEventListener('pointermove',dragMove);e.currentTarget.addEventListener('pointerup',endDrag,{once:true});e.currentTarget.addEventListener('pointercancel',endDrag,{once:true})}
function boundedGeometry(b){b.w=clamp(b.w,.025,1);b.h=clamp(b.h,.025,1);b.x=clamp(b.x,0,1-b.w);b.y=clamp(b.y,0,1-b.h);return b}
function dragMove(e){if(!drag)return;let d=drag,b={...d.initial},dx=(e.clientX-d.x)/d.rect.width,dy=(e.clientY-d.y)/d.rect.height;if(d.resize){b.w=clamp(b.w+dx,.035,Math.max(.035,1-b.x));b.h=clamp(b.h+dy,.025,Math.max(.025,1-b.y));if(d.k==='logo'){let ratio=formats[state.format].w/formats[state.format].h*410/1760;b.w=Math.min(b.w,(1-b.y)/ratio);b.h=b.w*ratio}}else{b.x=clamp(b.x+dx,-.2,1.05);b.y=clamp(b.y+dy,-.2,1.05);b.x=snapValue(b.x,[0,.05,.5-b.w/2,.95-b.w,1-b.w]);b.y=snapValue(b.y,[0,.05,.5-b.h/2,.95-b.h,1-b.h])}override(state.format,d.k,boundedGeometry(b));state.corrected=false;render(false)}
function endDrag(e){if(!drag)return;e.currentTarget.removeEventListener('pointermove',dragMove);drag=null;changed('Manual placement updated. Geometry rechecked.');render()}
function keyMove(e){if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();let k=e.currentTarget.dataset.element;selected=k;if(state.locks[k])return;remember();let b=layoutFor(state.format,snapshot())[k],step=e.shiftKey?.04:.005;if(e.key==='ArrowLeft')b.x-=step;if(e.key==='ArrowRight')b.x+=step;if(e.key==='ArrowUp')b.y-=step;if(e.key==='ArrowDown')b.y+=step;override(state.format,k,boundedGeometry(b));changed('Manual placement updated.')}
function setGeometry(k,value){if(state.locks[selected])return;let b=layoutFor(state.format,snapshot())[selected];remember();b[k]=value;if(['x','y','w','h'].includes(k)){boundedGeometry(b);$('geom-'+k).value=Math.round(b[k]*1000)/10;}override(state.format,selected,b);changed('Manual placement updated. Geometry rechecked.')}
function renderGallery(s=snapshot()){for(let [k,f] of Object.entries(formats))renderCanvas($('mini-'+k),k,s,Math.min(.85,850/Math.max(f.w,f.h)))}
function initGallery(){
 for(let i=0;i<studies.length;i++){let b=document.createElement('button');b.dataset.study=i;b.innerHTML='<span class="study-preview"><canvas id="study-'+i+'" aria-label="'+studies[i]+' layout"></canvas></span><span class="study-name">'+studies[i]+'</span>';b.onclick=()=>selectStudy(i);$('studies').append(b)}
 const groups=[['Landscape',['web','card','backdrop']],['Square',['social','sticker']],['Portrait',['poster','label','ad','banner']]];
 for(const [label,keys] of groups){const group=document.createElement('div');group.className='format-group '+label.toLowerCase();const heading=document.createElement('span');heading.className='format-group-label';heading.textContent=label;const grid=document.createElement('div');grid.className='format-group-grid';group.append(heading,grid);$('contact-sheet').append(group);
  for(const k of keys){const f=formats[k],b=document.createElement('button');b.dataset.format=k;b.innerHTML='<span class="mini-stage" style="aspect-ratio:'+f.w+'/'+f.h+'"><canvas id="mini-'+k+'" aria-label="'+f.label+' preview"></canvas></span><span class="format-name">'+f.label+' <small>'+f.spec+'</small></span>';b.onclick=()=>{if(state.format!==k){remember();state.format=k;changed('Viewing '+f.label+'. Manual edits are format-specific.')}render();trackStudio('format-'+k);$('format-feedback').textContent=f.label+' selected';$('stage').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});$('format-select').focus({preventScroll:true})};grid.append(b)}
 }
 $('format-dropdown').addEventListener('toggle',()=>{if($('format-dropdown').open&&ready){renderGallery();trackStudio('format-gallery-open')}});
}
function png(format,s){return new Promise((res,rej)=>{let c=document.createElement('canvas');renderCanvas(c,format,s);c.toBlob(b=>b?res(b):rej(Error('PNG export failed')),'image/png')})}
async function exportPack(){let button=$('export-pack'),status=$('export-status');button.disabled=true;status.textContent='Preparing a large ZIP (may exceed 30 MB). Rendering 0 / 9…';try{await new Promise(r=>setTimeout(r,40));let s=snapshot(),files=[],i=0,total=0;for(let f of Object.keys(formats)){let b=await png(f,s);files.push({name:'continuum-'+f+'.png',data:new Uint8Array(await b.arrayBuffer())});total+=b.size;status.textContent='Rendered '+(++i)+' / 9 formats · '+(total/1024/1024).toFixed(1)+' MB…';await new Promise(r=>setTimeout(r,20))}let enc=new TextEncoder(),report='CONTINUUM STUDIO V3.3 — Paul Browning\nRule-based prototype; no live AI.\nGuidelines: https://www.nash.ai/brand\n5% safe guide and 9% logo width are prototype heuristics, not official measurements.\n';for(let [k,f] of Object.entries(formats)){report+='\n'+f.label+' · '+f.w+'×'+f.h+' · '+f.spec+'\n'+checks(s,k).map(a=>(a.pass?'PASS':'FAIL')+' '+a.name+' ('+a.section+'): '+(a.pass?a.good:a.bad)).join('\n')+'\n'}report+='\nPhysical formats are raster concepts; verify specs, bleed and color before printing. Nash assets are for this independent concept.';files.push({name:'brief.json',data:enc.encode(JSON.stringify(s,null,2))},{name:'brand-audit.txt',data:enc.encode(report)});const archive=zip(files);download(archive,'continuum-campaign-v3.3.zip');status.textContent='Campaign pack generated · '+(archive.size/1024/1024).toFixed(1)+' MB · 9 PNGs, editable brief and audit.';trackStudio('export-campaign')}catch(e){status.textContent='Export failed: '+e.message}finally{button.disabled=false}}
function luminance(r,g,b){const f=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4};return .2126*f(r)+.7152*f(g)+.0722*f(b)}
const palette=['#F8FAFC','#E5EDF6','#B1C4DC','#5A7498','#314868','#0B1F3A','#01051E','#C9FF00','#193000'];
function measureImage(source,w,h,label){let c=document.createElement('canvas'),scale=Math.min(1,360/Math.max(w,h));c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));let ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0,c.width,c.height);let data=ctx.getImageData(0,0,c.width,c.height).data,p=palette.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),hist=new Uint32Array(10),lum=[],signal=0,total=0,edgeSignal=0,edge=0;
 for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){let i=(y*c.width+x)*4;if(data[i+3]<128)continue;let r=data[i],g=data[i+1],b=data[i+2],nearest=0,min=Infinity;for(let j=0;j<p.length;j++){let d=(r-p[j][0])**2+(g-p[j][1])**2+(b-p[j][2])**2;if(d<min){min=d;nearest=j}}let match=min<=48**2;hist[match?nearest:9]++;total++;lum.push(luminance(r,g,b));let sig=(match&&nearest===7)||(r>=125&&g>=150&&g>=r*.90&&g-b>=65&&r-b>=55&&b<=145);if(sig)signal++;if(x<c.width*.05||y<c.height*.05||x>c.width*.95||y>c.height*.95){edge++;if(sig)edgeSignal++}}
 if(!total)throw Error('No opaque pixels to analyze.');lum.sort((a,b)=>a-b);let contrast=(lum[Math.floor((total-1)*.95)]+.05)/(lum[Math.floor((total-1)*.05)]+.05),pct=n=>Math.round(n/total*1000)/10,sp=pct(signal),formatPct=n=>n>0&&n<.0005*total?'<0.1%':pct(n)+'%',near=pct(total-hist[9]),edgePct=edge?Math.round(edgeSignal/edge*1000)/10:0;
 let items=[{name:'Palette proximity',value:near+'%',detail:'Sampled opaque pixels within RGB distance 48 of a Nash palette color. Photos, antialiasing and textures naturally introduce other colors; this is not a pass/fail certification.',status:'MEASURED'},{name:'Bright chartreuse / near tones',value:formatPct(signal),detail:(sp>8?'High visible share; review whether signal still reads as an intervention. The 8% alert is a studio heuristic. ':'Low visible share; review the accent in context. ')+'Includes exact/near palette color and bright yellow-green pixels, so lighting and compression can shift the result. Sample estimate, not exact color matching.',status:sp>8?'REVIEW':'MEASURED'},{name:'Tonal range (5th–95th percentile)',value:contrast.toFixed(2)+':1',detail:'Global luminance range, not WCAG text/background contrast. Verify individual text and CTA pairings manually.',status:contrast<3?'REVIEW':'MEASURED'},{name:'Chartreuse / near tones at safe edge',value:edgePct+'%',detail:'Bright yellow-green accent within the outer 5% band, using the same near-tone test. This cannot establish logo clear space, text bounds or print bleed.',status:edgePct>8?'REVIEW':'MEASURED'}];return{label,width:w,height:h,samples:total,hist:[...hist].map(pct),items,source:'Nash palette · published brand system §06; prototype RGB tolerance and sampling'}
}
function artworkSignature(s){return JSON.stringify([s.format,s.theme,s.direction,s.study,s.seed,s.crop,s.appliedBrief,s.headline,s.message,s.cta,s.violations,layoutFor(s.format,s)])}
function updateInspectionFreshness(s=snapshot()){const stale=!!(inspectorData?.signature&&inspectorData.signature!==artworkSignature(s));$('inspector-stale').hidden=!stale;$('inspect-export').disabled=stale;$('inspector-summary').classList.toggle('stale',stale);return stale}
function showInspection(d){inspectorData=d;$('inspector-summary').textContent=d.label+' · '+d.width+' × '+d.height+' px · '+d.samples.toLocaleString()+' sampled nontransparent pixels';$('palette-result').replaceChildren();let strip=document.createElement('div');strip.className='palette-strip';let list=document.createElement('div');list.className='palette-list';[...palette,'#A0A0A0'].forEach((color,i)=>{let n=document.createElement('div');n.style.background=color;n.style.flex=d.hist[i]||'0 0 0';n.title=(i===9?'Other':color)+' '+d.hist[i]+'%';if(d.hist[i]>0)strip.append(n);if(d.hist[i]>=.1){let t=document.createElement('span');t.textContent=(i===9?'OTHER':color)+' '+d.hist[i]+'%';list.append(t)}});$('palette-result').append(strip,list);$('inspector-results').replaceChildren(...d.items.map(i=>{let n=document.createElement('div');n.className='inspector-check';let b=document.createElement('b');b.textContent=i.name+' · '+i.value+' · '+i.status;let p=document.createElement('p');p.textContent=i.detail;n.append(b,p);return n}));$('human-review').hidden=false;document.querySelectorAll('#human-review input').forEach(n=>n.checked=false);$('clear-upload').disabled=false;updateInspectionFreshness()}
function clearInspector(){if(inspectorUrl)URL.revokeObjectURL(inspectorUrl);inspectorUrl=null;inspectorData=null;updateInspectionFreshness();$('upload-preview').hidden=true;$('upload-preview').removeAttribute('src');$('upload').value='';$('upload-info').textContent='No artwork selected.';$('inspector-summary').textContent='Measured results appear here. Image inspection is deterministic, not a visual AI judgment.';$('palette-result').replaceChildren();$('inspector-results').replaceChildren();$('human-review').hidden=true;$('clear-upload').disabled=true}
async function inspectFile(file){if(!file)return;if(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>20*1024*1024){$('upload-info').textContent='Choose PNG, JPEG or WebP up to 20 MB.';return}clearInspector();let url=URL.createObjectURL(file),im=new Image();inspectorUrl=url;im.onload=()=>{if(inspectorUrl!==url)return;try{let d=measureImage(im,im.naturalWidth,im.naturalHeight,file.name);$('upload-preview').src=url;$('upload-preview').hidden=false;$('upload-info').textContent=file.name+' · Processed locally.';showInspection(d);trackStudio('inspect-upload')}catch(e){$('upload-info').textContent=e.message}};im.onerror=()=>{if(inspectorUrl===url)$('upload-info').textContent='Unable to decode this file.'};im.src=url}
$('upload').addEventListener('change',e=>inspectFile(e.target.files[0]));for(let evt of ['dragenter','dragover'])$('upload-drop').addEventListener(evt,e=>{e.preventDefault();$('upload-drop').classList.add('drag')});$('upload-drop').addEventListener('dragleave',()=> $('upload-drop').classList.remove('drag'));$('upload-drop').addEventListener('drop',e=>{e.preventDefault();$('upload-drop').classList.remove('drag');inspectFile(e.dataTransfer.files[0])});$('clear-upload').onclick=clearInspector;$('inspect-current').onclick=()=>{clearInspector();const c=$('artwork'),s=snapshot();try{renderCanvas(c,s.format,s);const data=measureImage(c,c.width,c.height,formats[s.format].label+' · '+directionName(s.direction)+' · '+studies[s.study]+' artboard');data.signature=artworkSignature(s);showInspection(data);$('upload-preview').src=c.toDataURL('image/png');$('upload-preview').hidden=false;$('upload-info').textContent='Current '+formats[state.format].label+' artboard · Measured locally.';trackStudio('inspect-artboard')}catch(e){$('upload-info').textContent=e.message}};$('inspect-export').onclick=()=>{if(!inspectorData||updateInspectionFreshness())return;let d=inspectorData,review=[...document.querySelectorAll('#human-review input')].map(n=>(n.checked?'Reviewed: ':'Not reviewed: ')+n.value);let t='CONTINUUM STUDIO · BRAND INSPECTOR\n'+d.label+' '+d.width+'×'+d.height+'\n'+d.source+'\n\n'+d.items.map(i=>i.name+': '+i.value+' ('+i.status+')\n'+i.detail).join('\n\n')+'\n\nHUMAN REVIEW (not machine verified)\n'+review.join('\n');download(new Blob([t],{type:'text/plain'}),'continuum-inspection.txt');trackStudio('export-inspection')};
initDirections();initGallery();for(let id of ['objective','audience','headline','message','cta']){$(id).addEventListener('focus',()=>{remember()});$(id).addEventListener('input',()=>changed());$(id).addEventListener('change',()=>changed())}
$('cta-preset').addEventListener('focus',remember);$('cta-preset').addEventListener('change',e=>{let v=e.target.value;if(v==='none')$('cta').value='';else if(v!=='custom')$('cta').value=v;else if(!$('cta').value)$('cta').value='';$('cta').hidden=v!=='custom';changed()});$('compose').onclick=()=>{remember();compose()};$('replace-copy').onclick=()=>{remember();compose(true);$('compose').focus({preventScroll:true})};for(let k of ['objective','audience'])$(k).addEventListener('change',()=>{$('compose-status').textContent='Brief changed. Recompose to apply the selected objective and audience.'});
document.querySelectorAll('[data-direction]').forEach(b=>b.onclick=()=>{if(state.direction===b.dataset.direction)return;remember();state.direction=b.dataset.direction;changed();trackStudio('direction-'+state.direction);const group=b.closest('.direction-group');if(group){group.open=false;group.querySelector('summary').focus()}});document.querySelectorAll('[data-theme]').forEach(b=>b.onclick=()=>{remember();state.theme=b.dataset.theme;changed()});$('format-select').onchange=e=>{remember();state.format=e.target.value;changed('Viewing '+formats[state.format].label+'. Manual edits are format-specific.');trackStudio('format-'+state.format)};$('variation').oninput=e=>{state.seed=Number(e.target.value);changed()};$('crop').oninput=e=>{state.crop=Number(e.target.value)/100;changed()};for(let k of breaks)$('break-'+k).onchange=()=>changed();
function disrupt(){remember();for(let k of breaks)$('break-'+k).checked=true;changed('Disruptions introduced across campaign.');trackStudio('disrupt-all')} $('break-all').onclick=disrupt;$('quick-break').onclick=disrupt;$('resolve').onclick=restore;$('quick-resolve').onclick=restore;
$('edit-mode').onclick=()=>{editMode=!editMode;updateOverlay(snapshot());if(editMode)trackStudio('manual-edit')};$('element-select').onchange=e=>{selected=e.target.value;updateOverlay(snapshot())};$('lock-element').onclick=lockSelected;$('undo').onclick=undo;$('reset-layout').onclick=()=>{remember();let current=layoutFor(state.format,snapshot());state.overrides[state.format]={};for(let k of elements)if(state.locks[k])state.overrides[state.format][k]=current[k];changed('Current layout reset; locked elements retained.')};
for(let k of ['x','y','w','h'])$('geom-'+k).onchange=e=>{let value=Number(e.target.value);if(Number.isFinite(value))setGeometry(k,clamp(value/100,k==='w'||k==='h'?.025:-.3,1.2))};$('align').onchange=e=>setGeometry('align',e.target.value);$('type-scale').onchange=e=>setGeometry('size',Number(e.target.value));$('export-pack').onclick=exportPack;$('download').onclick=async()=>{try{let s=snapshot();download(await png(s.format,s),'continuum-'+s.format+'.png');$('export-status').textContent='PNG generated · '+formats[s.format].w+' × '+formats[s.format].h+' pixels.';trackStudio('export-png')}catch(e){$('export-status').textContent='Export failed: '+e.message}};
window.addEventListener('resize',()=>{if(ready)fitArtboard()});document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='z'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName)){e.preventDefault();undo()}});
// First paint needs only the default typography and lockup, not all 14 photographs.
for(const option of imageOptions){const button=document.querySelector('[data-direction="'+option.id+'"]');button.disabled=true;button.title='Loading image…';loadImage(option.id,'assets/'+option.id+'.webp').then(()=>{button.disabled=false;button.removeAttribute('title')}).catch(()=>{button.title='Image unavailable — reload to retry';button.querySelector('small').textContent='Image unavailable — reload to retry'})}
for(const id of ['compose','download','export-pack','inspect-current'])$(id).disabled=true;
Promise.allSettled([document.fonts.load('500 60px "Host Grotesk"'),document.fonts.load('500 20px "Geist Mono"'),loadImage('white','assets/logo-white.svg'),loadImage('dark','assets/logo-dark.svg')]).then(results=>{ready=true;render();for(const id of ['compose','download','export-pack','inspect-current'])$(id).disabled=false;if(results.some(r=>r.status==='rejected'))$('export-status').textContent='Some brand assets could not load. Reload before exporting.'});
