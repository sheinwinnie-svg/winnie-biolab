"use strict";

// Tabs: one active experiment at a time.
const $ = id => document.getElementById(id);
const tabs = Array.from(document.querySelectorAll("[data-tab]"));
function openTab(name) {
  tabs.forEach(tab => {
    const active = tab.dataset.tab === name;
    tab.setAttribute("aria-selected", String(active));
    $(tab.dataset.tab).hidden = !active;
  });
  if (name === "ecg") drawECG();
}
tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => openTab(tab.dataset.tab));
  tab.addEventListener("keydown", e => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    next.focus(); openTab(next.dataset.tab);
  });
});
document.querySelectorAll("[data-open]").forEach(link => link.addEventListener("click", e => {
  e.preventDefault(); openTab(link.dataset.open); $("lab").scrollIntoView({behavior:"smooth"});
}));

// Pet weight: arithmetic only, not clinical advice.
function weightStats(previous, current) {
  if (!Number.isFinite(previous) || !Number.isFinite(current) || previous <= 0 || current <= 0) throw Error("請輸入大於零的有效體重。");
  return {delta:current-previous, percent:(current-previous)/previous*100, pounds:current*2.2046226218};
}
function signed(n) {return (n>=0?"+":"")+n.toFixed(2);}
function updatePet() {
  const previous = Number($("oldWeight").value), current = Number($("newWeight").value);
  const r = weightStats(previous,current);
  $("petResultName").textContent = ($("petName").value.trim() || "寵物")+" · 本次體重";
  $("petWeight").textContent = current.toFixed(2)+" kg";
  $("petChange").textContent = signed(r.delta)+" kg";
  $("petPct").textContent = signed(r.percent)+"%";
  $("petPound").textContent = "約 "+r.pounds.toFixed(2)+" lb";
}
$("petForm").addEventListener("submit", e=>{e.preventDefault();updatePet();});

// DNA: normalize, validate and count; unknown N is excluded from GC denominator.
function analyzeDNA(raw) {
  const lines = raw.trim().split(/\r?\n/);
  if (lines.filter(line=>line.trim().startsWith(">")).length>1) throw Error("請一次輸入一筆 FASTA 序列。");
  const sequence = lines.filter(line=>!line.trim().startsWith(">")).join("").replace(/\s/g,"").toUpperCase();
  if (!sequence || !/^[ATGCN]+$/.test(sequence)) throw Error("請輸入有效 DNA 序列，只接受 A、T、G、C、N。");
  if(sequence.length>1000000) throw Error("教學版最多支援 100 萬個鹼基。");
  const counts={A:0,T:0,G:0,C:0,N:0};
  for(const base of sequence) counts[base]++;
  const known=sequence.length-counts.N;
  const pair={A:"T",T:"A",G:"C",C:"G",N:"N"};
  return {length:sequence.length,counts,gc:known ? 100*(counts.G+counts.C)/known:null,reverse:[...sequence].reverse().map(b=>pair[b]).join("")};
}
function updateDNA(){
  try{
    const r=analyzeDNA($("sequence").value);
    $("dnaError").textContent="";
    $("dnaLength").textContent=r.length+" bp"; $("gc").textContent=r.gc===null?"無法計算":r.gc.toFixed(1)+"%";
    $("bases").replaceChildren();
    const colors={A:"#259b83",T:"#85b66e",G:"#447eaa",C:"#c88d58",N:"#87958b"};
    for(const [base,count] of Object.entries(r.counts)){
      const row=document.createElement("div");row.className="base";
      const label=document.createElement("b");label.textContent=base;
      const track=document.createElement("div");track.className="track";
      const bar=document.createElement("span");bar.style.width=(count/r.length*100)+"%";bar.style.background=colors[base];
      const number=document.createElement("span");number.textContent=count;
      track.append(bar);row.append(label,track,number);$("bases").append(row);
    }
    $("reverse").textContent=r.reverse;
  }catch(error){$("dnaError").textContent=error.message;$("dnaLength").textContent="—";$("gc").textContent="—";$("bases").replaceChildren();$("reverse").textContent="";}
}
$("dnaForm").addEventListener("submit", e=>{e.preventDefault();updateDNA();});
$("sample").addEventListener("click",()=>{$("sequence").value=">demo_sequence\nATGGCTAGCTACGATCGTACCGTTAAGCGT";updateDNA();});

// Canvas helper: use device pixel ratio for crisp charts.
function surface(canvas){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return null;
  const dpr=Math.min(window.devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  const ctx=canvas.getContext("2d");ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  return {ctx,w,h};
}
function grid(ctx,w,h,step,color){ctx.strokeStyle=color;ctx.lineWidth=1;ctx.beginPath();for(let x=0;x<w;x+=step){ctx.moveTo(x,0);ctx.lineTo(x,h);}for(let y=0;y<h;y+=step){ctx.moveTo(0,y);ctx.lineTo(w,y);}ctx.stroke();}

// Conceptual helix visualization.
function drawHelix(){
  const s=surface($("helix"));if(!s)return;const {ctx,w,h}=s;
  grid(ctx,w,h,25,"#ffffff0a");
  const n=40,points=[];const amp=Math.min(w*.17,70);
  for(let i=0;i<n;i++){const t=i/(n-1),x=w*.12+w*.76*t,cy=h*.75-h*.5*t,p=t*Math.PI*5.2;points.push({x,y1:cy+Math.sin(p)*amp,y2:cy-Math.sin(p)*amp,depth:Math.cos(p)});}
  for(const color of ["#a9e9c9","#65b4b2"]){ctx.beginPath();points.forEach((p,i)=>{const y=color==="#a9e9c9"?p.y1:p.y2;i?ctx.lineTo(p.x,y):ctx.moveTo(p.x,y);});ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.stroke();}
  points.forEach((p,i)=>{ctx.beginPath();ctx.moveTo(p.x,p.y1);ctx.lineTo(p.x,p.y2);ctx.strokeStyle=i%2?"#5eb7a965":"#d4f4c967";ctx.lineWidth=2;ctx.stroke();for(const [y,color] of [[p.y1,"#b5f3cc"],[p.y2,"#70c1c3"]]){ctx.beginPath();ctx.arc(p.x,y,3.5+p.depth*1.2,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}});
}
function drawDNApreview(){
  const s=surface($("dnaPreview"));if(!s)return;const {ctx,w,h}=s;
  const seq="ATGGCTAGCTACGATCGTACCGTTAAGCGT";
  const col={A:"#247c69",T:"#6f9a55",G:"#346e93",C:"#ae723a"};
  ctx.font="bold 16px monospace";const step=Math.min(30,(w-34)/10);
  for(let i=0;i<seq.length;i++){const x=17+(i%10)*step,y=25+Math.floor(i/10)*36;ctx.fillStyle=col[seq[i]]+"25";ctx.fillRect(x,y,step-4,27);ctx.fillStyle=col[seq[i]];ctx.fillText(seq[i],x+5,y+19);}
}

// ECG: synthetic Gaussian components (not measured signal).
const gaussian=(x,center,width,amplitude)=>amplitude*Math.exp(-0.5*((x-center)/width)**2);
function wave(t,bpm){const period=60/bpm;const p=((t%period)+period)%period/period;return gaussian(p,.16,.033,.14)+gaussian(p,.36,.012,-.14)+gaussian(p,.40,.014,1)+gaussian(p,.44,.015,-.24)+gaussian(p,.70,.078,.27);}
let running=true, offset=0, lastTime;
function plotECG(canvas,bpm,shift,labels){
  const s=surface(canvas);if(!s)return;const {ctx,w,h}=s;
  grid(ctx,w,h,16,"#295051");grid(ctx,w,h,80,"#3c6662");
  ctx.beginPath();for(let x=0;x<=w;x++){const t=x/w*6+shift,y=h*.63-wave(t,bpm)*h*.43;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}
  ctx.strokeStyle="#8ef0bd";ctx.lineWidth=2;ctx.stroke();
  if(labels){const period=60/bpm;const first=Math.ceil(shift/period)*period;ctx.font="12px system-ui";ctx.fillStyle="#d9f6e7";[["P",.16],["QRS",.40],["T",.70]].forEach(([label,p])=>{const x=(first+p*period-shift)/6*w;if(x>=0&&x<w-26)ctx.fillText(label,x+3,h*.12+(label==="QRS"?0:22));});}
}
function drawECG(){if(!$("ecg").hidden)plotECG($("ecgCanvas"),Number($("bpm").value),offset,true);}
function updateBPM(){const bpm=Number($("bpm").value);$("bpmValue").textContent=bpm;$("bpmLabel").textContent=bpm;$("rr").textContent=Math.round(60000/bpm)+" ms";drawECG();}
$("bpm").addEventListener("input",updateBPM);
$("pause").addEventListener("click",()=>{running=!running;$("pause").textContent=running?"暫停動畫":"播放動畫";});
function frame(t){if(lastTime!==undefined&&running&&!$("ecg").hidden)offset+=Math.min((t-lastTime)/1000,.1);lastTime=t;drawECG();requestAnimationFrame(frame);}
function resize(){drawHelix();drawDNApreview();plotECG($("ecgPreview"),70,0,false);drawECG();}
window.addEventListener("resize",resize);
updatePet();updateDNA();updateBPM();resize();requestAnimationFrame(frame);
