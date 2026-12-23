const $=s=>document.querySelector(s);
function waves(){
 const el=$('canvas'),w=el.clientWidth,h=el.clientHeight,d=Math.min(devicePixelRatio,2),ctx=el.getContext('2d');
 el.width=w*d;el.height=h*d;ctx.scale(d,d);
 let seed=343;const R=()=>((seed=seed*16807%2147483647)/2147483647);
 const mobile=w<=760;
 for(const side of [0,1]){
 ctx.save();if(side){ctx.translate(w,0);ctx.scale(-1,1)}
 const span=w*(mobile?.54:.44);
 for(let k=0;k<3;k++){
 let colors=side?['#6944ed','#de73d7','#486cff']:['#5659ed','#40bdeb','#9968f5'];
 let g=ctx.createLinearGradient(0,0,span,0);g.addColorStop(0,colors[k]);g.addColorStop(.44,colors[k]+'bc');g.addColorStop(.84,colors[k]+'30');g.addColorStop(1,colors[k]+'00');
 ctx.fillStyle=ctx.strokeStyle=g;
 const curve=(u,v)=>h*((mobile?.82:.56)+.22*u+(mobile?.11:.21)*Math.sin(6.3*u+v*1.45+k*.81+(side?.42:-.35))+(mobile?.055:.155)*v*(1-u)+.05*k-.09);
 for(let j=0;j<74;j++){
 const v=j/74-.5;ctx.beginPath();
 for(let i=0;i<=160;i++){let u=i/160;ctx.lineTo(u*span,curve(u,v))}
 ctx.globalAlpha=mobile?.13:.26;ctx.lineWidth=.55;ctx.stroke();
 }
 for(let j=0;j<(mobile?4500:17000);j++){
 let u=R(),v=(R()+R()+R()-1.5)*.72,r=R()**4*1.35+.32;
 let y=curve(u,v)+(R()-.5)*R()**4*h*.33;
 ctx.globalAlpha=(.2+R()*.74)*(mobile?.52:1);ctx.beginPath();ctx.arc(u*span,y,r,0,7);ctx.fill();
 }
 }
 ctx.restore()
 }
}
waves();let timer;window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(waves,120)});
function choose(id,init,fn){
 const buttons=[...document.querySelectorAll('#'+id+' button')];
 buttons.forEach((b,i)=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(i,b.textContent)});
 buttons[init].click()
}
choose('turns',0,i=>{
 let [day,label,why,col]=[
 ['15','Progress · Q = +0.9','The agent finds the birthday in the contact record. It now has the date it needs to calculate the reminder.','#5242bc'],
 ['09','Critical error · Q = −0.6','The calendar accepts April 9, but that leaves only six days before the birthday. The API reports success even though the date is wrong.','#b33a25'],
 ['08','Recovery · Q = +0.7','The agent moves the existing reminder to April 8, exactly seven days before the birthday. Updating it avoids a duplicate event.','#067461']][i];
 $('.trace').style.setProperty('--accent',col);$('#day').textContent=day;$('#outcome').textContent=label;$('#explain').textContent=why;
});
choose('models',1,(i,name)=>{
 const values=[[[36,50,58],[38,50,57],[38,47,54.5],[37.3,49,56.5]],[[50.9,64.9,74],[55,65,72],[51.6,62.5,70],[52.5,64.1,72]],[[55,68,76],[58,68,75],[54,65,73],[55.7,67,74.7]]][i];
 $('#bars').innerHTML=values.map((r,j)=>'<div class="row"><b>'+['AppWorld','ALFWorld','Sokoban','Mean'][j]+'</b><div class="group">'+r.map((n,k)=>'<i aria-label="'+['Vanilla GRPO','Skill-SD','VIVID'][k]+' '+n+' percent" style="width:'+n+'%"><span>'+n.toFixed(1)+'%</span></i>').join('')+'</div></div>').join('');
 $('#summary').textContent='On '+name+', VIVID improves mean pass@1 by '+(values[3][2]-values[3][1]).toFixed(1)+' percentage points over Skill-SD.'
});
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('pre').textContent);$('#copy').textContent='Copied!'}catch{getSelection().selectAllChildren($('pre'));$('#copy').textContent='Selected · copy manually'}setTimeout(()=>$('#copy').textContent='Copy BibTeX',2300)}
let adv=-1;
function update(){
 const f=Number($('#fork').value),bonus=1+.2*f,w=1.5*.6*bonus;
 $('#fvalue').textContent='Fork score '+f.toFixed(3)+' · Turn weight '+w.toFixed(3);
 $('#math').textContent=(adv<0?'−1':adv?'1':'0')+' × 1.5 × |−0.6| × '+bonus.toFixed(4).replace(/0+$/,'').replace(/\.$/,'')+' ≈ '+(adv*w).toFixed(3);
 $('#meaning').textContent=adv<0?'Below the group mean, the wrong date receives negative credit. Keeping the minus sign on Q would reverse the penalty.':adv===0?'At the group mean, every multiplier gives zero. The judge cannot create a learning signal here by scaling the advantage.':'Above the group mean, the wrong date still receives positive credit. This is a limitation of sharing the rollout’s direction across turns.';
}
choose('advantages',0,i=>{adv=i-1;update()});$('#fork').onchange=update;
const scores=[64.7,68,72,71,66.7];
$('#ratios').innerHTML=scores.map((s,i)=>'<button aria-label="'+2*i+' successful, '+(8-2*i)+' failed or partial, pass at one '+s+' percent">'+2*i+' / '+(8-2*i)+'<span class="dots">'+Array.from({length:8},(_,k)=>'<i class="'+(k<2*i?'ok':'fail')+'"></i>').join('')+'</span><b>'+s.toFixed(1)+'%</b></button>').join('');
choose('ratios',2,i=>{const diff=scores[i]-66.7;$('#ratioText').textContent=i===4?'Eight successes give the reference score of 66.7%.':2*i+' successful and '+(8-i*2)+' failed or partial attempts score '+Math.abs(diff).toFixed(1)+' points '+(diff>0?'above':'below')+' success-only retrieval.'});
const tests=[
[[['Full VIVID',72],['Successes only',66.7],['Final outcome labels only',65.5],['Compressed summaries',65]],'Retaining turns matters even when the policy has access to memory. Summaries lose more ground here than removing failed examples.'],
[[['Full VIVID',72],['Retrieval only',68.8],['Weighting only',67.5],['Judge-free retrieval',64.5]],'Retrieval changes which actions the policy samples. Weighting changes how much those actions count. Combining them beats either one alone, but removing retrieval also removes prompt context.'],
[[['Full VIVID',72],['Signed multiplier',68.8],['Prefix-only judge',68.2],['Scrambled labels',54.9]],'The prefix-only judge cannot see the outcome. Hindsight adds 3.8 points here. Scrambling the labels keeps the judge calls but drops below judge-free retrieval, suggesting that where each label lands matters.']];
choose('studies',0,i=>{
 const [rows,why]=tests[i];$('#ablation').innerHTML='<div class="test">Configuration<b>Pass@1</b><span>Δ pts</span></div>'+rows.map(([label,score])=>'<div class="test">'+label+'<b>'+score.toFixed(1)+'%</b><span>'+(score===72?'—':'−'+(72-score).toFixed(1))+'</span></div>').join('')+'<p>'+why+'</p>';
});
