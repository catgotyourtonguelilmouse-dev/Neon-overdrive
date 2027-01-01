let dash=[],buildings=[],windows=[],traffic=[],windowCounts=[0,0],active=false;
const lanes=[-3.4,0,3.4];let seed=7919;
function random(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function matrix(out,index,x,y,z,sx,sy,sz,ry=0){
 const o=index*16,c=Math.cos(ry),s=Math.sin(ry);
 out[o]=c*sx;out[o+1]=0;out[o+2]=-s*sx;out[o+3]=0;
 out[o+4]=0;out[o+5]=sy;out[o+6]=0;out[o+7]=0;
 out[o+8]=s*sz;out[o+9]=0;out[o+10]=c*sz;out[o+11]=0;
 out[o+12]=x;out[o+13]=y;out[o+14]=z;out[o+15]=1;
}
function buildFrame(playerX,playerZ,time){
 const dashMatrices=new Float32Array(dash.length*16);
 for(let i=0;i<dash.length;i++){const d=dash[i];matrix(dashMatrices,i,d.x,.04,d.z,1,1,1);}
 const buildingMatrices=new Float32Array(buildings.length*16);
 for(let i=0;i<buildings.length;i++){const b=buildings[i];matrix(buildingMatrices,i,b.x,b.h/2,b.z,b.w,b.h,b.w);}
 const windowMatrices0=new Float32Array(windowCounts[0]*16),windowMatrices1=new Float32Array(windowCounts[1]*16),wi=[0,0];
 for(const win of windows){const b=buildings[win.buildingIndex],ci=win.colorIndex;const out=ci===0?windowMatrices0:windowMatrices1;matrix(out,wi[ci]++,b.x-b.side*(b.w/2+.025),win.y,b.z,1,1,b.w*.55);}
 const trafficMatrices=new Float32Array(traffic.length*16),trafficStates=new Float32Array(traffic.length*3);let collision=false;
 for(let i=0;i<traffic.length;i++){
  const c=traffic[i],m=i*16,q=i*3;trafficStates[q]=c.x;trafficStates[q+1]=c.z;trafficStates[q+2]=c.rotation;
  matrix(trafficMatrices,i,c.x,0,c.z,.9,.9,.9,c.rotation);
  if(Math.abs(c.z-playerZ)<2.6&&Math.abs(c.x-playerX)<1.55)collision=true;
 }
 const transfer=[dashMatrices.buffer,buildingMatrices.buffer,windowMatrices0.buffer,windowMatrices1.buffer,trafficMatrices.buffer,trafficStates.buffer];
 postMessage({type:'frame',dashMatrices,buildingMatrices,windowMatrices0,windowMatrices1,trafficMatrices,trafficStates,collision},transfer);
}
onmessage=(event)=>{
 const m=event.data||{};
 if(m.type==='init'){
  dash=(m.dash||[]).map(d=>({x:d.x,z:d.z}));
  buildings=(m.buildings||[]).map(b=>({...b}));
  windows=(m.windows||[]).map(w=>({...w}));
  windowCounts=[0,0];for(const w of windows)windowCounts[w.colorIndex]++;
  traffic=(m.traffic||[]).map(c=>({...c}));
  postMessage({type:'ready'});return;
 }
 if(m.type==='pause'){active=false;return;}
 if(m.type==='resetTraffic'){
  traffic=(m.traffic||traffic).map(c=>({...c}));return;
 }
 if(m.type==='step'){
  active=true;const move=Math.max(0,Math.min(8,Number(m.move)||0)),time=Number(m.time)||0;
  for(const d of dash){d.z+=move;if(d.z>12)d.z-=312;}
  for(const b of buildings){b.z+=move;if(b.z>22)b.z-=336;}
  for(const c of traffic){
   c.z+=move*1.12;c.rotation=Math.sin(time*.0007+c.z*.03)*.012;
   if(c.z>12){c.z=-260-random()*70;c.x=lanes[Math.floor(random()*lanes.length)];}
  }
  buildFrame(Number(m.playerX)||0,Number(m.playerZ)||3,time);
 }
};