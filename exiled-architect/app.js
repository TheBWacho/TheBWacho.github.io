/* EA_RUNTIME_SIGNATURE::ELIGRIV
   Hidden non-functional authorship marker for Exiled Architect.
   Safe to keep: does not alter planner behavior.
*/
const EA_ORIGIN_SIGNATURE = Object.freeze({
  creator: "ELIGRIV",
  project: "Exiled Architect",
  seed: "a681054588-b6158db43f",
  fileMode: "single-html-offline"
});

try {
  if (!window.__EA_ELIGRIV__) {
    Object.defineProperty(window, "__EA_ELIGRIV__", {
      value: EA_ORIGIN_SIGNATURE,
      enumerable: false,
      configurable: false,
      writable: false
    });
  }
} catch(e) {}

const canvas=document.getElementById("canvas");
const ctx=canvas.getContext("2d");
const css=getComputedStyle(document.documentElement);

let unit=78;
let triH=Math.sqrt(3)/2*unit;
let mode="square";
let pieces=[]; clearExtraStructureLayers();
let floors=[pieces];
let activeFloor=0;
let history=[];
let zoom=1;
let offset={x:430,y:290};
let mouse={x:0,y:0,wx:0,wy:0};
let panning=false;
let spacePan=false;
let stairRotation=0;
let showLowerFloor=true;
let lowerFloorPreviewOpacity=0.35;
let last={x:0,y:0};
let selectedEdge=null;
let previewInvalid=false;
const EPS=0.9;

function $(id){return document.getElementById(id)}
function clean(n){return Math.round(n*100000)/100000}
function pt(x,y){return{x:clean(x),y:clean(y)}}
function dist(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function add(a,b){return{x:a.x+b.x,y:a.y+b.y}}
function sub(a,b){return{x:a.x-b.x,y:a.y-b.y}}
function mul(v,s){return{x:v.x*s,y:v.y*s}}
function mid(a,b){return{x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
function norm(v){const l=Math.hypot(v.x,v.y)||1;return{x:v.x/l,y:v.y/l}}
function dot(a,b){return a.x*b.x+a.y*b.y}
function snap(v,s){return Math.round(v/s)*s}

function resize(){
  const r=canvas.parentElement.getBoundingClientRect();
  const dpr=window.devicePixelRatio||1;
  canvas.width=r.width*dpr; canvas.height=r.height*dpr;
  canvas.style.width=r.width+"px"; canvas.style.height=r.height+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  draw();
}
window.addEventListener("resize",resize);

function world(x,y){return{x:(x-offset.x)/zoom,y:(y-offset.y)/zoom}}
function updateMouse(e){
  const r=canvas.getBoundingClientRect();
  mouse.x=e.clientX-r.left; mouse.y=e.clientY-r.top;
  const w=world(mouse.x,mouse.y); mouse.wx=w.x; mouse.wy=w.y;
}

function setMode(m){
  mode=m;
  const btnSquare=$("squareBtn");
  const btnTri=$("triBtn");
  const btnStair=$("stairBtn");
  const btnErase=$("eraseBtn");
  const btnPan=$("panBtn");
  if(btnSquare) btnSquare.classList.toggle("active",m==="square");
  if(btnTri) btnTri.classList.toggle("active",m==="tri");
  if(btnStair) btnStair.classList.toggle("active",m==="stair");
  if(btnErase) btnErase.classList.toggle("active",m==="erase");
  if(btnPan) btnPan.classList.toggle("active",m==="pan");
  draw();
}
squareBtn.onclick=()=>setMode("square");
triBtn.onclick=()=>setMode("tri");
stairBtn.onclick=()=>setMode("stair");
eraseBtn.onclick=()=>setMode("erase");
panBtn.onclick=()=>setMode("pan");

function saveHist(){
  const snapshot = {
    pieces: JSON.parse(JSON.stringify(pieces || [])),
    wallPieces: JSON.parse(JSON.stringify(window.wallPieces || [])),
    pillarPieces: JSON.parse(JSON.stringify(window.pillarPieces || []))
  };
  history.push(JSON.stringify(snapshot));
  if(history.length>140)history.shift();
}

function center(poly){
  return {x:poly.reduce((s,p)=>s+p.x,0)/poly.length,y:poly.reduce((s,p)=>s+p.y,0)/poly.length};
}

function makeInitialSquare(){
  const x=snap(mouse.wx,unit), y=snap(mouse.wy,unit), u=unit/2;
  return {type:"square", points:[pt(x-u,y-u),pt(x+u,y-u),pt(x+u,y+u),pt(x-u,y+u)]};
}

function makeInitialTri(){
  const x=snap(mouse.wx,unit/2), y=snap(mouse.wy,triH/3);
  const r=unit/Math.sqrt(3);
  return {type:"tri", points:[pt(x,y-r),pt(x+unit/2,y+r/2),pt(x-unit/2,y+r/2)]};
}

function preparePieceForMode(piece){
  if(!piece) return null;
  if(mode==="stair") return {...piece, type:"stair", rot:stairRotation};
  return piece;
}

function rotatePointAround(point, origin, angle){
  const s=Math.sin(angle), c=Math.cos(angle);
  const x=point.x-origin.x, y=point.y-origin.y;
  return {x:origin.x+x*c-y*s, y:origin.y+x*s+y*c};
}

function edgeNormalOut(poly,a,b){
  const c=center(poly);
  const t=norm(sub(b,a));
  let n={x:t.y,y:-t.x};
  const m=mid(a,b);
  if(dist(add(m,mul(n,unit*0.15)),c)<dist(add(m,mul(n,-unit*0.15)),c)) n=mul(n,-1);
  return n;
}

function edgesOfPiece(piece){
  const p=piece.points;
  const out=[];
  for(let i=0;i<p.length;i++){
    const a=p[i], b=p[(i+1)%p.length];
    out.push({a,b,mid:mid(a,b),len:dist(a,b),normal:edgeNormalOut(p,a,b),piece});
  }
  return out;
}

function edgeKeyFromPoints(a,b){
  const akey=`${Math.round(a.x/EPS)},${Math.round(a.y/EPS)}`;
  const bkey=`${Math.round(b.x/EPS)},${Math.round(b.y/EPS)}`;
  return akey<bkey ? `${akey}|${bkey}` : `${bkey}|${akey}`;
}

function freeEdges(){
  const map=new Map();
  for(const piece of pieces){
    for(const e of edgesOfPiece(piece)){
      const k=edgeKeyFromPoints(e.a,e.b);
      if(!map.has(k))map.set(k,[]);
      map.get(k).push(e);
    }
  }
  return [...map.values()].filter(arr=>arr.length===1).map(arr=>arr[0]);
}

function pointSegmentDistance(p,a,b){
  const ab=sub(b,a);
  const ap=sub(p,a);
  const t=Math.max(0,Math.min(1,dot(ap,ab)/(dot(ab,ab)||1)));
  const proj=add(a,mul(ab,t));
  return {d:dist(p,proj),proj};
}

function sortedEdgesNearMouse(){
  const p={x:mouse.wx,y:mouse.wy};
  return freeEdges().map(e=>{
    const r=pointSegmentDistance(p,e.a,e.b);
    return {...e,score:r.d,proj:r.proj};
  }).sort((a,b)=>a.score-b.score);
}

function buildOnEdge(type,e){
  const a=e.a, b=e.b, n=e.normal;
  if(type==="tri"){
    const apex=add(mid(a,b),mul(n,triH));
    return {type:"tri",points:[pt(a.x,a.y),pt(b.x,b.y),pt(apex.x,apex.y)]};
  }
  const a2=add(a,mul(n,unit));
  const b2=add(b,mul(n,unit));
  return {type:"square",points:[pt(a.x,a.y),pt(b.x,b.y),pt(b2.x,b2.y),pt(a2.x,a2.y)]};
}

function preview(){
  selectedEdge=null;
  previewInvalid=false;
  if(mode!=="square"&&mode!=="tri"&&mode!=="stair")return null;
  if(pieces.length===0)return preparePieceForMode(mode==="tri"?makeInitialTri():makeInitialSquare());

  const near=sortedEdgesNearMouse();
  const limit=unit*1.35;

  for(const e of near.slice(0,28)){
    if(e.score>limit)break;
    const cand=preparePieceForMode(buildOnEdge(mode==="tri"?"tri":"square",e));
    if(!hasAreaOverlap(cand)&&!samePieceExists(cand)){
      selectedEdge=e;
      return cand;
    }
  }

  if(near[0]&&near[0].score<limit){
    const cand=preparePieceForMode(buildOnEdge(mode==="tri"?"tri":"square",near[0]));
    selectedEdge=near[0];
    previewInvalid=hasAreaOverlap(cand)||samePieceExists(cand);
    return cand;
  }

  return preparePieceForMode(mode==="tri"?makeInitialTri():makeInitialSquare());
}

function samePoint(a,b,eps=EPS){return dist(a,b)<eps}
function samePieceExists(piece){
  return pieces.some(p=>{
    if(p.type!==piece.type||p.points.length!==piece.points.length)return false;
    let hits=0;
    for(const a of p.points){
      for(const b of piece.points){
        if(samePoint(a,b,EPS)){hits++;break;}
      }
    }
    return hits===p.points.length;
  });
}

function pointOnSegment(p,a,b,eps=0.65){
  const ab=sub(b,a), ap=sub(p,a);
  const cross=Math.abs(ab.x*ap.y-ab.y*ap.x);
  if(cross>eps*Math.max(1,Math.hypot(ab.x,ab.y)))return false;
  const dp=dot(ap,ab);
  if(dp<-eps)return false;
  if(dp>dot(ab,ab)+eps)return false;
  return true;
}

function pointInPolyStrict(px,py,poly){
  const p={x:px,y:py};
  for(let i=0;i<poly.length;i++){
    if(pointOnSegment(p,poly[i],poly[(i+1)%poly.length]))return false;
  }
  let inside=false;
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const xi=poly[i].x,yi=poly[i].y,xj=poly[j].x,yj=poly[j].y;
    const hit=((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/((yj-yi)||0.000001)+xi);
    if(hit)inside=!inside;
  }
  return inside;
}

function orient(a,b,c){return (b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)}

function properSegmentIntersect(a,b,c,d){
  if(pointOnSegment(a,c,d)||pointOnSegment(b,c,d)||pointOnSegment(c,a,b)||pointOnSegment(d,a,b))return false;
  const o1=orient(a,b,c),o2=orient(a,b,d),o3=orient(c,d,a),o4=orient(c,d,b);
  return (o1>0)!==(o2>0)&&(o3>0)!==(o4>0);
}

function sampleInteriorPoints(poly){
  const c=center(poly);
  return poly.map(v=>add(c,mul(sub(v,c),0.82))).concat([c]);
}

function hasAreaOverlap(piece){
  const p=piece.points;
  for(const other of pieces){
    const q=other.points;

    for(let i=0;i<p.length;i++){
      for(let j=0;j<q.length;j++){
        if(properSegmentIntersect(p[i],p[(i+1)%p.length],q[j],q[(j+1)%q.length]))return true;
      }
    }

    for(const s of sampleInteriorPoints(p)){
      if(pointInPolyStrict(s.x,s.y,q))return true;
    }
    for(const s of sampleInteriorPoints(q)){
      if(pointInPolyStrict(s.x,s.y,p))return true;
    }
  }
  return false;
}

function addPiece(piece){
  if(!piece||hasAreaOverlap(piece)||samePieceExists(piece))return;
  saveHist();
  piece = preparePieceForMode(piece);
  pieces.push(piece);
  stats();
  draw();
}

function hit(wx,wy){
  for(let i=pieces.length-1;i>=0;i--){
    if(pointInPolyStrict(wx,wy,pieces[i].points) || pieces[i].points.some((_,idx)=>pointOnSegment({x:wx,y:wy},pieces[i].points[idx],pieces[i].points[(idx+1)%pieces[i].points.length],1.5)))return i;
  }
  return -1;
}

function distancePointToSegmentForErase(px, py, ax, ay, bx, by){
  const dx = bx - ax;
  const dy = by - ay;
  const l2 = dx*dx + dy*dy;
  if(l2 === 0) return Math.hypot(px-ax, py-ay);

  let t = ((px-ax)*dx + (py-ay)*dy) / l2;
  t = Math.max(0, Math.min(1, t));

  const x = ax + t*dx;
  const y = ay + t*dy;
  return Math.hypot(px-x, py-y);
}

function activeEraseFloor(){
  try{
    if(typeof activeFloor !== "undefined") return activeFloor;
    if(typeof currentFloor !== "undefined") return currentFloor;
  }catch(e){}
  return 0;
}

function hitWallForErase(wx, wy){
  const floor = activeEraseFloor();
  const threshold = 12 / zoom;

  let bestIndex = -1;
  let bestDist = Infinity;

  for(let i=(window.wallPieces || []).length-1; i>=0; i--){
    const wall = window.wallPieces[i];
    if(Number(wall.floor) !== Number(floor)) continue;

    const d = distancePointToSegmentForErase(wx, wy, wall.a.x, wall.a.y, wall.b.x, wall.b.y);
    if(d < threshold && d < bestDist){
      bestDist = d;
      bestIndex = i;
    }
  }

  return bestIndex;
}

function hitPillarForErase(wx, wy){
  const floor = activeEraseFloor();
  const threshold = 16 / zoom;

  for(let i=(window.pillarPieces || []).length-1; i>=0; i--){
    const pillar = window.pillarPieces[i];
    if(Number(pillar.floor) !== Number(floor)) continue;

    if(Math.hypot(wx-pillar.x, wy-pillar.y) <= threshold){
      return i;
    }
  }

  return -1;
}

function erase(wx,wy){
  const pillarIndex = hitPillarForErase(wx, wy);
  if(pillarIndex >= 0){
    saveHist();
    window.pillarPieces.splice(pillarIndex, 1);
    if(typeof stats === "function") stats();
    if(typeof updateMaterialStats === "function") updateMaterialStats();
    if(typeof renderFloorTabs === "function") renderFloorTabs();
    draw();
    return;
  }

  const wallIndex = hitWallForErase(wx, wy);
  if(wallIndex >= 0){
    saveHist();
    window.wallPieces.splice(wallIndex, 1);
    if(typeof stats === "function") stats();
    if(typeof updateMaterialStats === "function") updateMaterialStats();
    if(typeof renderFloorTabs === "function") renderFloorTabs();
    draw();
    return;
  }

  const i=hit(wx,wy);
  if(i>=0){
    saveHist();
    pieces.splice(i,1);
    stats();
    draw();
  }
}

function drawGrid(){
  const r=canvas.getBoundingClientRect();
  const left=-offset.x/zoom-unit*4, top=-offset.y/zoom-unit*4;
  const right=left+r.width/zoom+unit*8, bottom=top+r.height/zoom+unit*8;

  ctx.save();
  ctx.translate(offset.x,offset.y);
  ctx.scale(zoom,zoom);
  ctx.lineWidth=1/zoom;

  ctx.strokeStyle=css.getPropertyValue("--grid2");
  ctx.beginPath();
  for(let x=Math.floor(left/(unit/2))*(unit/2);x<right;x+=unit/2){ctx.moveTo(x,top);ctx.lineTo(x,bottom)}
  for(let y=Math.floor(top/(unit/2))*(unit/2);y<bottom;y+=unit/2){ctx.moveTo(left,y);ctx.lineTo(right,y)}
  ctx.stroke();

  ctx.strokeStyle=css.getPropertyValue("--grid");
  ctx.beginPath();
  for(let x=Math.floor(left/unit)*unit;x<right;x+=unit){ctx.moveTo(x,top);ctx.lineTo(x,bottom)}
  for(let y=Math.floor(top/unit)*unit;y<bottom;y+=unit){ctx.moveTo(left,y);ctx.lineTo(right,y)}
  ctx.stroke();
  ctx.restore();
}

function drawPiece(piece,ghost=false,bad=false,alpha=1){
  ctx.save();
  ctx.translate(offset.x,offset.y);
  ctx.scale(zoom,zoom);

  ctx.globalAlpha=(ghost?0.55:1)*alpha;
  ctx.lineWidth=(ghost?2.4:1.5)/zoom;
  ctx.strokeStyle=bad?css.getPropertyValue("--bad"):(ghost?css.getPropertyValue("--ghost"):css.getPropertyValue("--line"));
  ctx.fillStyle=piece.type==="tri"?css.getPropertyValue("--tri"):css.getPropertyValue("--sq");

  const p=piece.points;
  ctx.beginPath();
  ctx.moveTo(p[0].x,p[0].y);
  for(let i=1;i<p.length;i++)ctx.lineTo(p[i].x,p[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.globalAlpha*=0.22;
  ctx.lineWidth=1/zoom;
  ctx.beginPath();
  const c=center(p);
  for(const v of p){ctx.moveTo(c.x,c.y);ctx.lineTo(v.x,v.y)}
  ctx.stroke();

  if(piece.type==="stair"){
    const c=center(p);

    let axisX=norm(sub(p[1],p[0]));
    let axisY=p[3] ? norm(sub(p[3],p[0])) : {x:-axisX.y,y:axisX.x};

    const rot=((piece.rot||0)%4+4)%4;
    const localRot=(x,y)=>{
      if(rot===1) return {x:-y,y:x};
      if(rot===2) return {x:-x,y:-y};
      if(rot===3) return {x:y,y:-x};
      return {x,y};
    };
    const rp=(x,y)=>{
      const r=localRot(x,y);
      return {
        x:c.x + axisX.x*r.x + axisY.x*r.y,
        y:c.y + axisX.y*r.x + axisY.y*r.y
      };
    };

    ctx.globalAlpha=(ghost?0.82:0.96)*alpha;
    ctx.strokeStyle="#fff7e8";
    ctx.fillStyle="#fff7e8";
    ctx.lineWidth=1.4/zoom;

    for(let i=-3;i<=3;i++){
      const y=i*unit/8;
      const a=rp(-unit*0.38,y), b=rp(unit*0.38,y);
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.lineTo(b.x,b.y);
      ctx.stroke();
    }

    ctx.lineWidth=3/zoom;
    const start=rp(0,unit*0.30);
    const end=rp(0,-unit*0.30);
    ctx.beginPath();
    ctx.moveTo(start.x,start.y);
    ctx.lineTo(end.x,end.y);
    ctx.stroke();

    const left=rp(-unit*0.10,-unit*0.12);
    const right=rp(unit*0.10,-unit*0.12);
    ctx.beginPath();
    ctx.moveTo(end.x,end.y);
    ctx.lineTo(left.x,left.y);
    ctx.lineTo(right.x,right.y);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

function drawSelectedEdge(){
  if(!selectedEdge)return;
  ctx.save();
  ctx.translate(offset.x,offset.y);
  ctx.scale(zoom,zoom);
  ctx.lineWidth=4/zoom;
  ctx.strokeStyle=previewInvalid?css.getPropertyValue("--bad"):css.getPropertyValue("--snap");
  ctx.beginPath();
  ctx.moveTo(selectedEdge.a.x,selectedEdge.a.y);
  ctx.lineTo(selectedEdge.b.x,selectedEdge.b.y);
  ctx.stroke();
  ctx.restore();
}

function draw(){
  const r=canvas.getBoundingClientRect();
  ctx.clearRect(0,0,r.width,r.height);
  drawGrid();
  if(window.drawReferenceLayer && typeof ctx !== "undefined") window.drawReferenceLayer(ctx);

  if(showLowerFloor && activeFloor>0 && floors[activeFloor-1]){
    for(const p of floors[activeFloor-1]) drawPiece(p,false,false,lowerFloorPreviewOpacity);
  }

  for(const p of pieces)drawPiece(p);

  if(mode==="square"||mode==="tri"||mode==="stair"){
    const p=preview();
    if(p)drawPiece(p,true,previewInvalid);
    drawSelectedEdge();
  }

  if(mode==="erase"){
    const pi = (typeof hitPillarForErase === "function") ? hitPillarForErase(mouse.wx, mouse.wy) : -1;
    const wi = (typeof hitWallForErase === "function") ? hitWallForErase(mouse.wx, mouse.wy) : -1;

    if(pi >= 0 && window.pillarPieces && window.drawPillarOnContext){
      const pillar = window.pillarPieces[pi];
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(zoom, zoom);
      ctx.globalAlpha = .75;
      window.drawPillarOnContext(ctx, pillar.x, pillar.y, pillar.variant || "center", {zoom, rotation:pillar.rotation || 0});
      ctx.restore();
    }else if(wi >= 0 && window.wallPieces && window.drawWallSegmentOnContext){
      const wall = window.wallPieces[wi];
      ctx.save();
      ctx.translate(offset.x, offset.y);
      ctx.scale(zoom, zoom);
      window.drawWallSegmentOnContext(ctx, wall.a, wall.b, wall.variant || "wall", {zoom, preview:true});
      ctx.restore();
    }else{
      const i=hit(mouse.wx,mouse.wy);
      if(i>=0)drawPiece(pieces[i],true);
    }
  }
}

canvas.addEventListener("mousemove",e=>{
  updateMouse(e);
  if(panning){
    offset.x+=e.clientX-last.x;
    offset.y+=e.clientY-last.y;
    last={x:e.clientX,y:e.clientY};
  }
  draw();
});

canvas.addEventListener("mousedown",e=>{
  updateMouse(e);
  if(e.button===1 || mode==="pan" || (e.button===0 && spacePan)){
    e.preventDefault();
    panning=true;
    canvas.classList.add("is-panning");
    last={x:e.clientX,y:e.clientY};
    return;
  }
  if(e.button===0){
    if(mode==="erase")erase(mouse.wx,mouse.wy);
    else addPiece(preview());
  }
});
window.addEventListener("mouseup",()=>{
  panning=false;
  canvas.classList.remove("is-panning");
});

canvas.addEventListener("wheel",e=>{
  e.preventDefault();
  updateMouse(e);
  const before=world(mouse.x,mouse.y);
  zoom=Math.max(.25,Math.min(3.5,zoom*(e.deltaY<0?1.1:.9)));
  const after=world(mouse.x,mouse.y);
  offset.x+=(after.x-before.x)*zoom;
  offset.y+=(after.y-before.y)*zoom;
  zoomLabel.textContent=Math.round(zoom*100)+"%";
  draw();
},{passive:false});

function isTypingTarget(target){
  return target && typeof target.closest === "function" && (target.closest("input, textarea, select, button") || target.isContentEditable);
}

window.addEventListener("keydown",e=>{
  const k=e.key.toLowerCase();

  if(k===" " && !isTypingTarget(e.target)){
    e.preventDefault();
    spacePan=true;
    canvas.classList.add("is-space-pan");
    return;
  }

  if(isTypingTarget(e.target)) return;

  const qwertyKeys=["1","2","3","4","5","6","7","8","9"];
  const floorIndex = qwertyKeys.indexOf(e.key);
  if(floorIndex >= 0 && floorIndex < floors.length){
    e.preventDefault();
    switchFloor(floorIndex);
    return;
  }

  if(k==="s")setMode("square");
  if(k==="t")setMode("tri");
  if(k==="a")setMode("stair");
  if(k==="d"){
    e.preventDefault();
    if(typeof toggleSelectionMode === "function"){
      if(!selectionMode) toggleSelectionMode();
      else setMode("select");
    }else{
      setMode("select");
    }
    return;
  }
  if(k==="e")setMode("erase");
  if(k==="r"){
    if(mode==="stair"){
      e.preventDefault();
      stairRotation=(stairRotation+1)%4;
      draw();
    }
    return;
  }
  if(k==="f"){
    e.preventDefault();
    openMaterialQuickPicker();
  }
  if((e.ctrlKey||e.metaKey)&&k==="z"){
    e.preventDefault();
    undo();
  }
});

window.addEventListener("keyup",e=>{
  if(e.key===" "){
    spacePan=false;
    canvas.classList.remove("is-space-pan");
  }
});

function undo(){
  if(!history.length)return;

  const raw = history.pop();
  const snapshot = JSON.parse(raw);

  if(Array.isArray(snapshot)){
    pieces = snapshot;
    window.wallPieces = [];
    window.pillarPieces = [];
  }else{
    pieces = snapshot.pieces || [];
    window.wallPieces = snapshot.wallPieces || [];
    window.pillarPieces = snapshot.pillarPieces || [];
  }

  syncActiveFloor();
  if(typeof stats === "function") stats();
  if(typeof updateMaterialStats === "function") updateMaterialStats();
  if(typeof renderFloorTabs === "function") renderFloorTabs();
  draw();
}
undoBtn.onclick=undo;

clearBtn.onclick=()=>{
  if(!confirm("Clear the whole plan?"))return;
  saveHist();
  pieces=[];
  window.wallPieces = [];
  window.pillarPieces = [];
  stats();
  draw();
};

applyUnit.onclick=()=>{
  const next=Number(unitInput.value);
  if(!next||next<45||next>150)return alert("Choisis entre 45 et 150.");
  const ratio=next/unit;
  saveHist();
  pieces=pieces.map(piece=>({...piece,points:piece.points.map(p=>pt(p.x*ratio,p.y*ratio))}));
  unit=next;
  triH=Math.sqrt(3)/2*unit;
  stats();
  draw();
};

exportBtn.onclick=()=>{
  jsonBox.value=JSON.stringify(currentPlanObject(),null,2);
};

importBtn.onclick=()=>{
  try{
    const data=JSON.parse(jsonBox.value);
    if(!Array.isArray(data.pieces) && !Array.isArray(data.floors))throw new Error();
    clearExtraStructureLayers();
    loadPlanObject(data);
    if(typeof stats === "function") stats();
    if(typeof updateMaterialStats === "function") updateMaterialStats();
    if(typeof renderFloorTabs === "function") renderFloorTabs();
    if(typeof draw === "function") draw();
  }catch{
    alert("JSON invalide.");
  }
};

function stats(){
  const sq=pieces.filter(p=>p.type==="square").length;
  const tr=pieces.filter(p=>p.type==="tri").length;
  const st=pieces.filter(p=>p.type==="stair").length;
  sqCount.textContent=sq;
  trCount.textContent=tr;
  totalCount.textContent=(typeof activeFloorPieceCountWithWalls === "function" ? activeFloorPieceCountWithWalls() : pieces.length);
  renderFloorTabs();
  if(typeof updateMaterialStats === "function") updateMaterialStats();
  if(typeof renderFloorTabs === "function") renderFloorTabs();
}

function syncActiveFloor(){
  floors[activeFloor] = pieces;
}

function floorLabel(index){
  if(typeof translations !== "undefined" && translations[currentLang]){
    if(index === 0) return translations[currentLang].groundFloor || "Ground floor";
    const base = translations[currentLang].floorName || "Floor";
    return `${base} ${index}`;
  }
  return index === 0 ? "Ground floor" : `Floor ${index}`;
}

function renderFloorTabs(){
  if(!document.getElementById("floorTabs")) return;
  syncActiveFloor();
  floorTabs.innerHTML = "";
  floors.forEach((floorPieces, index)=>{
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "floor-tab" + (index === activeFloor ? " active" : "");
    btn.textContent = `${floorLabel(index)} (${floorPieces.length + (typeof wallCountForFloor === "function" ? wallCountForFloor(index) : 0) + (typeof pillarCountForFloor === "function" ? pillarCountForFloor(index) : 0)})`;
    btn.onclick = () => switchFloor(index);
    floorTabs.appendChild(btn);
  });
  if(document.getElementById("floorMeta")){
    const t = (typeof translations !== "undefined" && translations[currentLang]) ? translations[currentLang] : {};
    floorMeta.textContent = `${t.activeFloor || "Active floor"} : ${floorLabel(activeFloor)} · ${(pieces.length + (typeof currentFloorWallCount === "function" ? currentFloorWallCount() : 0))} ${t.piecesWord || "pieces"}`;
  }
}

function switchFloor(index){
  if(index < 0 || index >= floors.length || index === activeFloor) return;
  syncActiveFloor();
  activeFloor = index;
  pieces = floors[activeFloor];
  history = [];
  stats();
  draw();
}

function addFloor(){
  syncActiveFloor();
  floors.push([]);
  activeFloor = floors.length - 1;
  pieces = floors[activeFloor];
  history = [];
  stats();
  draw();
}

function duplicateFloor(){
  syncActiveFloor();
  const copy = JSON.parse(JSON.stringify(pieces));
  floors.splice(activeFloor + 1, 0, copy);
  activeFloor += 1;
  pieces = floors[activeFloor];
  history = [];
  stats();
  draw();
}

function deleteFloor(){
  if(floors.length <= 1){
    pieces = [];
    floors[0] = pieces;
    history = [];
    stats();
    draw();
    return;
  }
  const msg = "Delete this floor?";
  if(!confirm(msg)) return;
  floors.splice(activeFloor, 1);
  activeFloor = Math.max(0, Math.min(activeFloor, floors.length - 1));
  pieces = floors[activeFloor];
  history = [];
  stats();
  draw();
}

addFloorBtn.onclick = addFloor;
duplicateFloorBtn.onclick = duplicateFloor;
deleteFloorBtn.onclick = deleteFloor;

if(typeof lowerFloorToggle !== "undefined" && lowerFloorToggle){
  lowerFloorToggle.onchange = () => {
    showLowerFloor = lowerFloorToggle.checked;
    draw();
  };
}
if(typeof lowerFloorOpacity !== "undefined" && lowerFloorOpacity){
  lowerFloorOpacity.oninput = () => {
    lowerFloorPreviewOpacity = Number(lowerFloorOpacity.value)/100;
    if(typeof lowerFloorOpacityValue !== "undefined" && lowerFloorOpacityValue){
      lowerFloorOpacityValue.textContent = lowerFloorOpacity.value + "%";
    }
    draw();
  };
}

// ==================== LANGUAGE / TRANSLATION ====================
var currentLang = window.currentLang = "en";

window.translations = {
  en: {
    toolsPanelTitle:"Build tools",
    toolsBuildTitle:"Build",
    toolsWallsTitle:"Walls",
    toolsPillarsTitle:"Pillars",
    toolsUtilitiesTitle:"Utilities",

    wallToolTitle:"Walls",
    wallToolText:"W = wall, G = door wall, H = window wall. Hover a foundation edge, then click to place the selected variant.",
    pillarToolTitle:"Pillars",
    pillarToolText:"P = center pillar, O = corner pillar. Center pillar snaps to a piece center; corner pillar snaps to a corner.",

    appTitleText: "Pre-builder of maps for Conan Exiles bases · Credit: Eligriv44",
    squaresLabel:"Squares",
    trianglesLabel:"Triangles",
    totalLabel:"Total",
    zoomLabelText:"Zoom",
    materialsTitle:"Material cost",
    customCosts:"Custom costs",
    resetCosts:"Reset vanilla costs",
    materialNote:"Costs are per foundation and can be edited for private servers.",
    noMaterialCost:"No material cost.",
    appIntroTitle:"Overview",
    appIntroText:"Exiled Architect is a local pre-builder for creating Conan Exiles base plans with square and triangle foundations. Build, test, save, export, and share your layouts easily.",
    square:"Square", triangle:"Triangle", stairs:"Stairs", wallTool:"Wall", doorWallTool:"Door wall", windowWallTool:"Window wall", eraser:"Eraser", forcePlace:"Force place", selectMode:"Select", symmetry:"Symmetry OFF", exportPng:"Export PNG", shareCommunity:"Share community", logoToggle:"Logo ON", downloadApp:"Download App", resetView:"Reset view", pan:"Move", undo:"Undo", clear:"Clear",
    sizeLabel:"Size",
    controlsLine1:`<span class="shortcut-row"><kbd>D</kbd><span>select</span></span><span class="shortcut-row"><kbd>S</kbd><span>square</span></span><span class="shortcut-row"><kbd>T</kbd><span>triangle</span></span><span class="shortcut-row"><kbd>A</kbd><span>stairs</span></span><span class="shortcut-row"><kbd>W</kbd><span>wall</span></span><span class="shortcut-row"><kbd>G</kbd><span>door wall</span></span><span class="shortcut-row"><kbd>H</kbd><span>window wall</span></span><span class="shortcut-row"><kbd>P</kbd><span>center pillar</span></span><span class="shortcut-row"><kbd>O</kbd><span>corner pillar</span></span><span class="shortcut-row"><kbd>E</kbd><span>eraser</span></span>`,
    controlsLine2:`<span class="shortcut-row"><kbd>R</kbd><span>rotate stairs</span></span><span class="shortcut-row"><kbd>Ctrl+Z</kbd><span>undo</span></span><span class="shortcut-row"><kbd>F</kbd><span>material cost</span></span>`,
    controlsLine3:`<span class="shortcut-row wide"><kbd>Space</kbd><span>left click drag: pan the view</span></span><span class="shortcut-row wide"><kbd>Mouse wheel</kbd><span>zoom</span></span><span class="shortcut-row wide"><kbd>Tab</kbd><span>Clean UI / Full UI</span></span>`,
    advancedTitle:"Advanced tools",
    symmetryAxisTitle:"Mirror axis",
    symmetryAxisText:"Choose how the mirrored copy is aligned.",
    symmetryAxisLabel:"Mirror mode",
    symmetryAxisCenter:"Center of square",
    symmetryAxisEdge:"Edge of square",
    symmetryAxisHint:"Blue = center axis. Red = edge axis. Center keeps current behavior; Edge mirrors from the red axis.",
    advancedText:"Selection mode: click and drag to select several pieces, then press Delete to remove the block. Symmetry mode automatically places a mirrored copy around the plan’s vertical axis.",
    tipsTitle:"Tips",
    tipsText:"Save your plans often, export JSON files to share your builds, and use “Force place” only when a valid piece is blocked in a rare edge case.",
    tipShortcutSquare:"Square foundation",
    tipShortcutTriangle:"Triangle foundation",
    tipShortcutEraser:"Eraser",
    tipShortcutUndo:"Undo",
    tipShortcutPan:"Move the canvas",
    tipShortcutMaterial:"Quick material cost",
    quickMaterialTitle:"Quick material cost",
    quickMaterialHint:"Choose a foundation type quickly. Press Esc to close.",
    floorsTitle:"Floors / Layers", floorsHint:"Create one layer per floor, then switch back any time to edit the lower levels.", addFloor:"+ Floor", duplicateFloor:"Duplicate", deleteFloor:"Delete floor", groundFloor:"Ground floor", floorName:"Floor", activeFloor:"Active floor", piecesWord:"pieces",
    dimensions:"Dimensions", CodexSize:"Square : side length 1. Triangle : equilateral, side length 1.",  controls:"Controls", stats:"Stats", ok:"OK",
    exportTitle:"Export / Import", exportBtn:"Export JSON", importBtn:"Import JSON",
    saveTitle:"Saved plans",
    saveHint:"Save your plan in this browser, load it later, or export it to share.",
    saveBtn:"Save", loadBtn:"Load", deleteBtn:"Delete", downloadBtn:"Download JSON", shareBtn:"Copy JSON",
    ytTitle:"YouTube inspiration",
    ytHint:"Useful channels / playlists for Conan Exiles base ideas:",
    ytSearch:"YouTube search: Conan Exiles base build",
    planNamePlaceholder:"Plan name",
    jsonPlaceholder:"Export here, or paste JSON then Import."
  }
};

function applyLanguage(){
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const key = el.dataset.i18n;
    if(translations[currentLang][key]) {
      if(key.startsWith("controlsLine")) { el.innerHTML = translations[currentLang][key]; } else { el.textContent = translations[currentLang][key]; }
    }
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{
    const key = el.dataset.i18nPlaceholder;
    if(translations[currentLang][key]) el.placeholder = translations[currentLang][key];
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{
    const key = el.dataset.i18nPlaceholder;
    if(translations[currentLang] && translations[currentLang][key]) {
      el.placeholder = translations[currentLang][key];
    }
  });
  document.documentElement.lang = currentLang;
  if(typeof populateFoundationSelect === "function") populateFoundationSelect();
  if(typeof renderMaterialInputs === "function") renderMaterialInputs();
  if(typeof updateMaterialStats === "function") updateMaterialStats();
}

// ==================== CALCULATEUR DE MATERIAUX ====================

const MATERIAL_LABELS = {
  Stone:"Stone",
  Wood:"Wood",
  Brick:"Brick",
  "Shaped Wood":"Shaped Wood",
  "Iron Reinforcement":"Iron Reinforcement",
  "Insulated Wood":"Insulated Wood",
  "Hardened Brick":"Hardened Brick",
  "Steel Reinforcement":"Steel Reinforcement",
  "Black Ice":"Black Ice"
};

const FOUNDATION_PRESETS = {
  sandstone:{
    name:"Sandstone",
    cost:{Stone:35, Wood:5}
  },
  flotsam:{
    name:"Flotsam",
    cost:{Stone:5, Wood:35}
  },
  roughTimber:{
    name:"Rough Timber",
    cost:{Stone:3, Wood:18}
  },
  stonebrick:{
    name:"Stonebrick",
    cost:{Brick:10, "Shaped Wood":4, "Iron Reinforcement":3}
  },
  insulatedWood:{
    name:"Insulated Wood",
    cost:{"Insulated Wood":6, "Iron Reinforcement":3}
  },
  reinforcedStone:{
    name:"Reinforced Stone",
    cost:{"Hardened Brick":10, "Shaped Wood":4, "Steel Reinforcement":3}
  },
  blackIce:{
    name:"Black Ice",
    cost:{"Insulated Wood":6, "Steel Reinforcement":3, "Black Ice":15}
  },
  t3DlcStone:{
    name:"Classic T3 DLC stone",
    cost:{"Hardened Brick":10, "Shaped Wood":4, "Steel Reinforcement":3}
  },
  arenaSand:{
    name:"Arena Sand",
    cost:{"Hardened Brick":15, "Shaped Wood":4, "Steel Reinforcement":3}
  },
  aesir:{
    name:"Aesir",
    cost:{"Insulated Wood":15, "Shaped Wood":4, "Steel Reinforcement":3}
  },
  lostDungeon:{
    name:"Lost Dungeon",
    cost:{"Hardened Brick":10, "Steel Reinforcement":4}
  },
  warTornRuins:{
    name:"War Torn Ruins",
    cost:{"Hardened Brick":5, "Shaped Wood":2, "Steel Reinforcement":2}
  },
  treehouse:{
    name:"Treehouse",
    cost:{"Hardened Brick":48, "Shaped Wood":16, "Steel Reinforcement":16}
  }
};

const MATERIAL_CUSTOM_KEY = "exiledArchitectMaterialCustomCosts";
const MATERIAL_SELECTED_KEY = "exiledArchitectSelectedFoundation";

let customMaterialCosts = {};
try{ customMaterialCosts = JSON.parse(localStorage.getItem(MATERIAL_CUSTOM_KEY) || "{}"); }
catch{ customMaterialCosts = {}; }

function materialName(key){
  return MATERIAL_LABELS[key] || key;
}

function selectedFoundationKey(){
  return foundationTypeSelect?.value || localStorage.getItem(MATERIAL_SELECTED_KEY) || "sandstone";
}

function activeFoundationCost(){
  const key = selectedFoundationKey();
  const base = FOUNDATION_PRESETS[key]?.cost || {};
  return customMaterialCosts[key] || base;
}

function populateFoundationSelect(){
  if(!document.getElementById("foundationTypeSelect")) return;
  const previous = localStorage.getItem(MATERIAL_SELECTED_KEY) || foundationTypeSelect.value || "sandstone";
  foundationTypeSelect.innerHTML = "";
  for(const [key, preset] of Object.entries(FOUNDATION_PRESETS)){
    const opt = document.createElement("option");
    opt.value = key;
    opt.textContent = preset.name;
    foundationTypeSelect.appendChild(opt);
  }
  foundationTypeSelect.value = FOUNDATION_PRESETS[previous] ? previous : "sandstone";
}

function renderMaterialInputs(){
  if(!document.getElementById("materialInputs")) return;
  const key = selectedFoundationKey();
  const base = FOUNDATION_PRESETS[key]?.cost || {};
  const cost = activeFoundationCost();

  materialInputs.innerHTML = "";
  for(const mat of Object.keys(base)){
    const label = document.createElement("label");
    label.textContent = materialName(mat);

    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "1";
    input.value = Number(cost[mat] ?? base[mat] ?? 0);
    input.dataset.material = mat;
    input.addEventListener("input", ()=>{
      if(!customMaterialCosts[key]) customMaterialCosts[key] = {...base};
      customMaterialCosts[key][mat] = Math.max(0, Number(input.value) || 0);
      localStorage.setItem(MATERIAL_CUSTOM_KEY, JSON.stringify(customMaterialCosts));
      updateMaterialStats();
    });

    materialInputs.appendChild(label);
    materialInputs.appendChild(input);
  }

  materialInputs.classList.toggle("active", customCostToggle.checked);
}

function currentFloorIndexForCosts(){
  try{
    if(typeof activeFloor !== "undefined") return activeFloor;
    if(typeof currentFloor !== "undefined") return currentFloor;
  }catch(e){}
  return 0;
}

function activeWallCost(){
  const foundationCost = activeFoundationCost();
  const wallCost = {};
  for(const [mat, amount] of Object.entries(foundationCost)){
    wallCost[mat] = Math.ceil(Number(amount) * 0.5);
  }
  return wallCost;
}

function currentFloorWalls(){
  const floorIndex = currentFloorIndexForCosts();
  return (window.wallPieces || []).filter(w => Number(w.floor) === Number(floorIndex));
}

function wallCountForFloor(index){
  return (window.wallPieces || []).filter(w => Number(w.floor) === Number(index)).length;
}

function currentFloorWallCount(){
  const floorIndex = (typeof activeFloor !== "undefined" ? activeFloor : (typeof currentFloor !== "undefined" ? currentFloor : 0));
  return (window.wallPieces || []).filter(w => Number(w.floor) === Number(floorIndex)).length;
}

function currentFloorPillars(){
  const floorIndex = (typeof activeFloor !== "undefined" ? activeFloor : (typeof currentFloor !== "undefined" ? currentFloor : 0));
  return (window.pillarPieces || []).filter(p => Number(p.floor) === Number(floorIndex));
}

function pillarCountForFloor(index){
  return (window.pillarPieces || []).filter(p => Number(p.floor) === Number(index)).length;
}

function activeFloorPieceCountWithWalls(){
  return pieces.length
    + (typeof currentFloorWallCount === "function" ? currentFloorWallCount() : 0)
    + (typeof currentFloorPillars === "function" ? currentFloorPillars().length : 0);
}

function combinedMaterialCost(){
  const totals = {};
  const foundationCost = activeFoundationCost();
  const wallCost = activeWallCost();
  const walls = currentFloorWalls();
  const pillars = (typeof currentFloorPillars === "function") ? currentFloorPillars() : [];

  for(const [mat, amount] of Object.entries(foundationCost)){
    totals[mat] = (totals[mat] || 0) + Number(amount) * pieces.length;
  }

  for(const [mat, amount] of Object.entries(wallCost)){
    totals[mat] = (totals[mat] || 0) + Number(amount) * (walls.length + pillars.length);
  }

  return totals;
}

function updateMaterialStats(){
  if(!document.getElementById("materialCostList")) return;

  const totals = typeof combinedMaterialCost === "function" ? combinedMaterialCost() : {};
  materialCostList.innerHTML = "";

  const entries = Object.entries(totals).filter(([,v])=>Number(v)>0);
  if(!entries.length){
    const line = document.createElement("div");
    line.className = "material-line";
    line.textContent = translations[currentLang]?.noMaterialCost || "No material cost.";
    materialCostList.appendChild(line);
    return;
  }

  for(const [mat, amount] of entries){
    const line = document.createElement("div");
    line.className = "material-line";
    const left = document.createElement("span");
    left.textContent = materialName(mat);
    const right = document.createElement("b");
    right.textContent = Math.ceil(Number(amount)).toLocaleString();
    line.appendChild(left);
    line.appendChild(right);
    materialCostList.appendChild(line);
  }
}

function initMaterialCalculator(){
  if(!document.getElementById("foundationTypeSelect")) return;

  populateFoundationSelect();
  foundationTypeSelect.value = localStorage.getItem(MATERIAL_SELECTED_KEY) || "sandstone";

  foundationTypeSelect.addEventListener("change", ()=>{
    localStorage.setItem(MATERIAL_SELECTED_KEY, foundationTypeSelect.value);
    renderMaterialInputs();
    updateMaterialStats();
  });

  customCostToggle.addEventListener("change", ()=>{
    renderMaterialInputs();
    updateMaterialStats();
  });

  resetCostBtn.onclick = ()=>{
    const key = selectedFoundationKey();
    delete customMaterialCosts[key];
    localStorage.setItem(MATERIAL_CUSTOM_KEY, JSON.stringify(customMaterialCosts));
    renderMaterialInputs();
    updateMaterialStats();
  };

  renderMaterialInputs();
  updateMaterialStats();
}

function closeMaterialQuickPicker(){
  const modal = document.getElementById("materialQuickModal");
  if(!modal) return;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
}

function renderQuickMaterialPicker(){
  const grid = document.getElementById("quickMaterialGrid");
  if(!grid) return;
  grid.innerHTML = "";
  for(const [key, preset] of Object.entries(FOUNDATION_PRESETS)){
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "quick-material-btn";
    btn.dataset.key = key;
    if(key === selectedFoundationKey()) btn.classList.add("active");

    const title = document.createElement("span");
    title.textContent = preset.name;

    const cost = Object.entries(preset.cost || {})
      .map(([mat, amount]) => `${amount} ${materialName(mat)}`)
      .join(" · ");
    const small = document.createElement("small");
    small.textContent = cost || (translations[currentLang]?.noMaterialCost || "No material cost.");

    btn.appendChild(title);
    btn.appendChild(small);
    btn.addEventListener("click", ()=>{
      foundationTypeSelect.value = key;
      localStorage.setItem(MATERIAL_SELECTED_KEY, key);
      renderMaterialInputs();
      updateMaterialStats();
      closeMaterialQuickPicker();
    });
    grid.appendChild(btn);
  }
}

function openMaterialQuickPicker(){
  const modal = document.getElementById("materialQuickModal");
  if(!modal || !document.getElementById("foundationTypeSelect")) return;
  renderQuickMaterialPicker();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden","false");
}

document.getElementById("materialQuickClose")?.addEventListener("click", closeMaterialQuickPicker);
document.getElementById("materialQuickModal")?.addEventListener("mousedown", e=>{
  if(e.target.id === "materialQuickModal") closeMaterialQuickPicker();
});
window.addEventListener("keydown", e=>{
  if(e.key === "Escape") closeMaterialQuickPicker();
});

// ==================== SAUVEGARDES LOCALES / PARTAGE ====================
const SAVE_KEY = "conanPlannerSavedPlansV8Plus";

function currentPlanObject(){
  syncActiveFloor();
  return {
    wallPieces: window.wallPieces || [],
    pillarPieces: window.pillarPieces || [],
    app: "Exiled Architect",
    version: 9,
    unit,
    savedAt: new Date().toISOString(),
    activeFloor,
    floors,
    pieces
  };
}

function getSavedPlans(){
  try { return JSON.parse(localStorage.getItem(SAVE_KEY) || "{}"); }
  catch { return {}; }
}

function setSavedPlans(plans){
  localStorage.setItem(SAVE_KEY, JSON.stringify(plans));
}

function refreshSavedPlans(){
  const plans = getSavedPlans();
  savedPlansSelect.innerHTML = "";
  const names = Object.keys(plans).sort((a,b)=>a.localeCompare(b));
  for(const name of names){
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    savedPlansSelect.appendChild(opt);
  }
  if(!names.length){
    const opt = document.createElement("option");
    opt.value = "";
    opt.textContent = "No saved plan";
    savedPlansSelect.appendChild(opt);
  }
}

function clearExtraStructureLayers(){
  window.wallPieces = [];
  window.pillarPieces = [];
}

function loadPlanObject(data){
  clearExtraStructureLayers();
  if(!data || (!Array.isArray(data.pieces) && !Array.isArray(data.floors))) return alert("Invalid plan.");
  saveHist();
  unit = Number(data.unit || unit);
  triH = Math.sqrt(3)/2 * unit;
  unitInput.value = unit;
  floors = Array.isArray(data.floors) ? data.floors : [data.pieces || []];
  activeFloor = Math.max(0, Math.min(Number(data.activeFloor || 0), floors.length - 1));
  pieces = floors[activeFloor];
  history = [];
  
  if(Array.isArray(data.wallPieces)) window.wallPieces = JSON.parse(JSON.stringify(data.wallPieces));
  if(Array.isArray(data.pillarPieces)) window.pillarPieces = JSON.parse(JSON.stringify(data.pillarPieces));

  stats();
  draw();
}

localSaveBtn.onclick = () => {
  const fallback = "Plan " + new Date().toLocaleString();
  const name = (saveNameInput.value || fallback).trim();
  const plans = getSavedPlans();
  plans[name] = currentPlanObject();
  setSavedPlans(plans);
  refreshSavedPlans();
  savedPlansSelect.value = name;
};

localLoadBtn.onclick = () => {
  const name = savedPlansSelect.value;
  const plans = getSavedPlans();
  if(plans[name]) loadPlanObject(plans[name]);
};

localDeleteBtn.onclick = () => {
  const name = savedPlansSelect.value;
  if(!name) return;
  const msg = `Delete "${name}"?`;
  if(!confirm(msg)) return;
  const plans = getSavedPlans();
  delete plans[name];
  setSavedPlans(plans);
  refreshSavedPlans();
};

downloadJsonBtn.onclick = () => {
  const name = (saveNameInput.value || "conan_plan").trim().replace(/[^\w\-]+/g, "_");
  const blob = new Blob([JSON.stringify(currentPlanObject(), null, 2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${name}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
};

shareJsonBtn.onclick = async () => {
  const text = JSON.stringify(currentPlanObject(), null, 2);
  jsonBox.value = text;
  try {
    await navigator.clipboard.writeText(text);
    alert("JSON copied to clipboard.");
  } catch {
    jsonBox.select();
    document.execCommand("copy");
  }
};

refreshSavedPlans();
applyLanguage();

/* ELIGRIV Reference Image Layer - safe local browser feature */
(function(){
  const state = window.referenceLayer = {
    img: null,
    visible: true,
    locked: true,
    opacity: 0.45,
    x: 40,
    y: 40,
    scale: 1,
    rotation: 0,
    dragging: false,
    dragStartX: 0,
    dragStartY: 0,
    startX: 0,
    startY: 0
  };

  function getLang(){ return window.currentLang || document.documentElement.lang || "en"; }

  function getT(key, fallback){
    try {
      const t = window.translations && window.translations[getLang()] && window.translations[getLang()][key];
      if(t) return t;
    } catch(e){}
    const en = {
      referenceHide:"Hide",
      referenceShow:"Show",
      referenceLock:"Lock",
      referenceUnlock:"Unlock"
    };
    return en[key] || fallback;
  }

  function redraw(){
    if(typeof window.draw === "function") window.draw();
    else if(typeof draw === "function") draw();
  }

  function getZoom(){
    try { if(typeof zoom !== "undefined") return zoom; } catch(e){}
    return 1;
  }

  function getOffset(){
    try { if(typeof offset !== "undefined") return offset; } catch(e){}
    return {x:0,y:0};
  }

  function canvasToWorld(e, canvasEl){
    const r = canvasEl.getBoundingClientRect();
    const sx = (e.clientX-r.left)*(canvasEl.width/r.width);
    const sy = (e.clientY-r.top)*(canvasEl.height/r.height);
    const z = getZoom();
    const o = getOffset();
    return { x:(sx-o.x)/z, y:(sy-o.y)/z };
  }

  function isPointInsideReference(p){
    if(!state.img) return false;

    const w = state.img.width * state.scale;
    const h = state.img.height * state.scale;
    const cx = state.x + w/2;
    const cy = state.y + h/2;
    const a = -state.rotation * Math.PI / 180;
    const dx = p.x - cx;
    const dy = p.y - cy;

    const rx = dx * Math.cos(a) - dy * Math.sin(a);
    const ry = dx * Math.sin(a) + dy * Math.cos(a);

    return rx >= -w/2 && rx <= w/2 && ry >= -h/2 && ry <= h/2;
  }

  window.updateReferenceButtons = function(){
    const toggleBtn = document.getElementById("toggleReferenceBtn");
    const lockBtn = document.getElementById("lockReferenceBtn");
    const opacityValue = document.getElementById("referenceOpacityValue");
    const rotationValue = document.getElementById("referenceRotationValue");

    if(toggleBtn) toggleBtn.textContent = state.visible ? getT("referenceHide","Hide") : getT("referenceShow","Show");
    if(lockBtn) lockBtn.textContent = state.locked ? getT("referenceUnlock","Unlock") : getT("referenceLock","Lock");
    if(opacityValue) opacityValue.textContent = Math.round(state.opacity * 100) + "%";
    if(rotationValue) rotationValue.textContent = Math.round(state.rotation) + "Â°";
  };

  window.drawReferenceLayer = function(ctx){
    if(!state.img || !state.visible) return;

    const z = getZoom();
    const o = getOffset();
    const w = state.img.width * state.scale;
    const h = state.img.height * state.scale;

    ctx.save();

    ctx.translate(o.x, o.y);
    ctx.scale(z, z);

    ctx.globalAlpha = Math.max(0, Math.min(1, state.opacity));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.translate(state.x + w/2, state.y + h/2);
    ctx.rotate(state.rotation * Math.PI / 180);
    ctx.drawImage(state.img, -w/2, -h/2, w, h);

    ctx.restore();
  };

  function setup(){
    const input = document.getElementById("referenceImageInput");
    const importBtn = document.getElementById("importReferenceBtn");
    const toggleBtn = document.getElementById("toggleReferenceBtn");
    const lockBtn = document.getElementById("lockReferenceBtn");
    const resetBtn = document.getElementById("resetReferenceBtn");
    const opacity = document.getElementById("referenceOpacity");
    const rotation = document.getElementById("referenceRotation");
    const canvasEl = document.getElementById("canvas") || document.querySelector("canvas");

    if(!input || !importBtn) return;

    importBtn.addEventListener("click", function(e){
      e.preventDefault();
      input.value = "";
      input.click();
    });

    input.addEventListener("change", function(){
      const file = input.files && input.files[0];
      if(!file) return;

      if(!["image/png","image/jpeg","image/webp"].includes(file.type)){
        alert("Unsupported format. Use PNG, JPEG or WebP.");
        return;
      }

      if(file.size > 8 * 1024 * 1024){
        alert("Image too large. Limit: 8 MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = function(){
        const img = new Image();
        img.onload = function(){
          state.img = img;
          state.visible = true;
          state.locked = false;
          state.opacity = Number(opacity ? opacity.value : 45) / 100;
          state.rotation = Number(rotation ? rotation.value : 0);

          const z = getZoom();
          const o = getOffset();
          const canvasW = canvasEl ? canvasEl.width : img.width;
          const canvasH = canvasEl ? canvasEl.height : img.height;
          const viewLeft = -o.x / z;
          const viewTop = -o.y / z;
          const viewW = canvasW / z;
          const viewH = canvasH / z;

          const maxW = viewW * 0.7;
          const maxH = viewH * 0.7;
          state.scale = Math.min(1, maxW / img.width, maxH / img.height);

          state.x = viewLeft + (viewW - img.width * state.scale) / 2;
          state.y = viewTop + (viewH - img.height * state.scale) / 2;

          window.updateReferenceButtons();
          redraw();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    if(toggleBtn) toggleBtn.addEventListener("click", function(){
      state.visible = !state.visible;
      window.updateReferenceButtons();
      redraw();
    });

    if(lockBtn) lockBtn.addEventListener("click", function(){
      state.locked = !state.locked;
      window.updateReferenceButtons();
    });

    if(resetBtn) resetBtn.addEventListener("click", function(){
      state.img = null;
      state.visible = true;
      state.locked = true;
      state.opacity = 0.45;
      state.x = 40;
      state.y = 40;
      state.scale = 1;
      state.rotation = 0;
      if(opacity) opacity.value = 45;
      if(rotation) rotation.value = 0;
      window.updateReferenceButtons();
      redraw();
    });

    if(opacity) opacity.addEventListener("input", function(){
      state.opacity = Number(opacity.value) / 100;
      window.updateReferenceButtons();
      redraw();
    });

    if(rotation) rotation.addEventListener("input", function(){
      state.rotation = Number(rotation.value);
      window.updateReferenceButtons();
      redraw();
    });

    if(canvasEl){
      canvasEl.addEventListener("mousedown", function(e){
        if(!state.img || !state.visible || state.locked || e.button !== 0) return;

        const p = canvasToWorld(e, canvasEl);
        if(isPointInsideReference(p)){
          state.dragging = true;
          state.dragStartX = p.x;
          state.dragStartY = p.y;
          state.startX = state.x;
          state.startY = state.y;
          e.preventDefault();
          e.stopPropagation();
        }
      }, true);

      window.addEventListener("mousemove", function(e){
        if(!state.dragging) return;

        const p = canvasToWorld(e, canvasEl);
        state.x = state.startX + (p.x - state.dragStartX);
        state.y = state.startY + (p.y - state.dragStartY);
        redraw();
      }, true);

      window.addEventListener("mouseup", function(){
        state.dragging = false;
      }, true);
    }

    window.addEventListener("keydown", function(e){
      if(!state.img || state.locked) return;

      if(e.key === "+" || e.key === "="){
        state.scale = Math.min(8, state.scale * 1.08);
        e.preventDefault();
        redraw();
      }

      if(e.key === "-" || e.key === "_"){
        state.scale = Math.max(0.05, state.scale / 1.08);
        e.preventDefault();
        redraw();
      }

      if(e.shiftKey && (e.key === "R" || e.key === "r")){
        state.rotation = (state.rotation + 15) % 360;
        if(rotation) rotation.value = ((state.rotation + 180) % 360) - 180;
        window.updateReferenceButtons();
        e.preventDefault();
        redraw();
      }
    }, true);

    window.updateReferenceButtons();
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
 /* ELIGRIV mirror axis mode */
window.symmetryAxisMode = localStorage.getItem("ea_symmetry_axis_mode") || "center";

(function(){
  function currentLanguage(){
    try{ return currentLang || document.documentElement.lang || "en"; }catch(e){ return "en"; }
  }

  function tr(key, fallback){
    try{
      const lang = currentLanguage();
      if(window.translations && window.translations[lang] && window.translations[lang][key]){
        return window.translations[lang][key];
      }
    }catch(e){}
    return fallback;
  }

  function updateSymmetryAxisUI(){
    const select = document.getElementById("symmetryAxisMode");
    if(!select) return;

    const center = select.querySelector('option[value="center"]');
    const edge = select.querySelector('option[value="edge"]');
    const lang = currentLanguage();

    if(center) center.textContent = tr("symmetryAxisCenter", "Center of square");
    if(edge) edge.textContent = tr("symmetryAxisEdge", "Edge of square");

    select.value = window.symmetryAxisMode || "center";
  }

  function setup(){
    const select = document.getElementById("symmetryAxisMode");
    if(!select) return;

    updateSymmetryAxisUI();

    select.addEventListener("change", function(){
      window.symmetryAxisMode = select.value;
      localStorage.setItem("ea_symmetry_axis_mode", select.value);
      try{ if(typeof draw === "function") draw(); }catch(e){}
    });
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();

  const oldApplyLanguage = window.applyLanguage;
  if(typeof oldApplyLanguage === "function" && !window.__EA_SYM_AXIS_LANG_PATCH__){
    window.__EA_SYM_AXIS_LANG_PATCH__ = true;
    window.applyLanguage = function(){
      oldApplyLanguage.apply(this, arguments);
      setTimeout(updateSymmetryAxisUI, 0);
    };
  }

  window.updateSymmetryAxisUI = updateSymmetryAxisUI;
})();
 /* ELIGRIV wall system with variants */
(function(){

window.wallPieces = window.wallPieces || [];
window.currentWallVariant = window.currentWallVariant || "wall";

function getActiveFloorIndex(){
  try{
    if(typeof activeFloor !== "undefined") return activeFloor;
    if(typeof currentFloor !== "undefined") return currentFloor;
  }catch(e){}
  return 0;
}

function getCurrentPieces(){
  try{
    if(typeof pieces !== "undefined") return pieces;
  }catch(e){}
  try{
    if(typeof floors !== "undefined") return floors[getActiveFloorIndex()] || [];
  }catch(e){}
  return [];
}

function edgeKey(a,b){
  const p1 = `${Math.round(a.x)}_${Math.round(a.y)}`;
  const p2 = `${Math.round(b.x)}_${Math.round(b.y)}`;
  return [p1,p2].sort().join("|");
}

function getAllEdges(){
  const map = new Map();
  const source = getCurrentPieces();

  for(const piece of source){
    if(!piece || !piece.points || piece.type === "wall") continue;

    for(let i=0;i<piece.points.length;i++){
      const a = piece.points[i];
      const b = piece.points[(i+1)%piece.points.length];
      const key = edgeKey(a,b);

      if(!map.has(key)){
        map.set(key,{a,b,key});
      }
    }
  }

  return [...map.values()];
}

function pointSegmentDistance(px,py,ax,ay,bx,by){
  const dx = bx-ax;
  const dy = by-ay;
  const l2 = dx*dx + dy*dy;

  if(l2===0) return Math.hypot(px-ax, py-ay);

  let t = ((px-ax)*dx + (py-ay)*dy)/l2;
  t = Math.max(0, Math.min(1,t));

  const x = ax + t*dx;
  const y = ay + t*dy;

  return Math.hypot(px-x, py-y);
}

function hoveredEdge(){
  let best = null;
  let bestDist = Infinity;

  for(const edge of getAllEdges()){
    const d = pointSegmentDistance(
      mouse.wx, mouse.wy,
      edge.a.x, edge.a.y,
      edge.b.x, edge.b.y
    );

    if(d < (18/zoom) && d < bestDist){
      best = edge;
      bestDist = d;
    }
  }

  return best;
}

function wallExists(edge){
  const f = getActiveFloorIndex();
  return wallPieces.some(w=>w.key===edge.key && w.floor===f);
}

function addWall(edge){
  if(!edge) return;

  saveHist();

  const f = getActiveFloorIndex();
  const variant = window.currentWallVariant || "wall";
  const existing = wallPieces.find(w=>w.key===edge.key && Number(w.floor)===Number(f));

  if(existing){
    existing.variant = variant;
  }else{
    wallPieces.push({
      key: edge.key,
      floor: f,
      a:{x:edge.a.x,y:edge.a.y},
      b:{x:edge.b.x,y:edge.b.y},
      variant
    });
  }

  if(typeof symmetryMode !== "undefined" && symmetryMode){
    const axisX = (typeof getSymmetryAxisX === "function") ? getSymmetryAxisX() : 0;
    const ma = {x:(axisX * 2) - edge.a.x, y:edge.a.y};
    const mb = {x:(axisX * 2) - edge.b.x, y:edge.b.y};
    const mirroredKey = edgeKey(ma, mb);
    const mirroredExisting = wallPieces.find(w=>w.key===mirroredKey && Number(w.floor)===Number(f));

    if(mirroredExisting){
      mirroredExisting.variant = variant;
    }else{
      wallPieces.push({
        key: mirroredKey,
        floor: f,
        a: ma,
        b: mb,
        variant
      });
    }
  }

  if(typeof stats === "function") stats();
  if(typeof updateMaterialStats === "function") updateMaterialStats();
  if(typeof renderFloorTabs === "function") renderFloorTabs();
  if(typeof draw === "function") draw();
}

function setWallVariant(variant){
  window.currentWallVariant = variant;
  setMode("wall");

  document.getElementById("wallBtn")?.classList.toggle("active", variant==="wall");
  document.getElementById("doorWallBtn")?.classList.toggle("active", variant==="door");
  document.getElementById("windowWallBtn")?.classList.toggle("active", variant==="window");
}

const originalSetMode = setMode;
setMode = function(m){
  originalSetMode(m);

  const isWallMode = mode === "wall";
  document.getElementById("wallBtn")?.classList.toggle("active", isWallMode && window.currentWallVariant==="wall");
  document.getElementById("doorWallBtn")?.classList.toggle("active", isWallMode && window.currentWallVariant==="door");
  document.getElementById("windowWallBtn")?.classList.toggle("active", isWallMode && window.currentWallVariant==="window");
};

document.getElementById("wallBtn")?.addEventListener("click", ()=>setWallVariant("wall"));
document.getElementById("doorWallBtn")?.addEventListener("click", ()=>setWallVariant("door"));
document.getElementById("windowWallBtn")?.addEventListener("click", ()=>setWallVariant("window"));

window.addEventListener("keydown", e=>{
  const tag = document.activeElement && document.activeElement.tagName;
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT") return;

  if(e.key==="w"||e.key==="W"){
    e.preventDefault();
    setWallVariant("wall");
  }

  if(e.key==="g"||e.key==="G"){
    e.preventDefault();
    setWallVariant("door");
  }

  if(e.key==="h"||e.key==="H"){
    e.preventDefault();
    setWallVariant("window");
  }
}, true);

window.drawWallSegmentOnContext = function(targetCtx, a, b, variant, options = {}){
  const z = options.zoom || 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx,dy);
  if(len <= 0) return;

  const ux = dx / len;
  const uy = dy / len;

  const red = options.preview ? "rgba(255, 70, 70, .88)" : "rgba(190, 34, 34, .98)";
  const highlight = "rgba(255, 230, 190, .75)";
  const glass = "rgba(120, 220, 255, .95)";

  function segment(t1,t2,width,color){
    targetCtx.lineWidth = width / z;
    targetCtx.strokeStyle = color;
    targetCtx.beginPath();
    targetCtx.moveTo(a.x + ux*len*t1, a.y + uy*len*t1);
    targetCtx.lineTo(a.x + ux*len*t2, a.y + uy*len*t2);
    targetCtx.stroke();
  }

  targetCtx.save();
  targetCtx.lineCap = "round";

  if(variant === "door"){
    segment(0, 1, 13, red);
    segment(0, 1, 4, highlight);
    segment(.38, .62, 7, "rgba(85, 220, 120, .95)");
    segment(.38, .62, 2, "rgba(230,255,235,.95)");
    targetCtx.restore();
    return;
  }

  if(variant === "window"){
    segment(0, 1, 13, red);
    segment(0, 1, 4, highlight);
    segment(.38, .62, 7, glass);
    segment(.38, .62, 2, "rgba(255,255,255,.9)");
    targetCtx.restore();
    return;
  }

  segment(0, 1, 13, red);
  segment(0, 1, 4, highlight);
  targetCtx.restore();
};

window.drawWallsToContext = function(targetCtx, floorIndex, scale, ox, oy){
  if(!window.wallPieces) return;

  targetCtx.save();
  targetCtx.scale(scale, scale);
  targetCtx.translate(-ox, -oy);

  for(const wall of window.wallPieces){
    if(wall.floor !== floorIndex) continue;
    window.drawWallSegmentOnContext(targetCtx, wall.a, wall.b, wall.variant || "wall", {zoom:1/scale});
  }

  targetCtx.restore();
};

function drawWallSegment(a,b,variant,isPreview=false){
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx,dy);
  if(len <= 0) return;

  const ux = dx / len;
  const uy = dy / len;

  const red = isPreview ? "rgba(255, 70, 70, .88)" : "rgba(190, 34, 34, .98)";
  const redDark = isPreview ? "rgba(130, 15, 15, .65)" : "rgba(120, 18, 18, .9)";
  const highlight = "rgba(255, 230, 190, .75)";
  const glass = "rgba(120, 220, 255, .95)";

  function segment(t1,t2,width,color){
    ctx.lineWidth = width/zoom;
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(a.x + ux*len*t1, a.y + uy*len*t1);
    ctx.lineTo(a.x + ux*len*t2, a.y + uy*len*t2);
    ctx.stroke();
  }

  ctx.lineCap = "round";

  if(variant === "door"){
    segment(0, 1, 13, red);
    segment(0, 1, 4, highlight);
    segment(.38, .62, 7, "rgba(85, 220, 120, .95)");
    segment(.38, .62, 2, "rgba(230,255,235,.95)");
    return;
  }

  if(variant === "window"){
    segment(0, 1, 13, red);
    segment(0, 1, 4, highlight);
    segment(.38, .62, 7, glass);
    segment(.38, .62, 2, "rgba(255,255,255,.9)");
    return;
  }

  segment(0, 1, 13, red);
  segment(0, 1, 4, highlight);
}

const originalDraw = draw;
draw = function(){
  originalDraw();

  ctx.save();
  ctx.translate(offset.x, offset.y);
  ctx.scale(zoom, zoom);

  for(const wall of wallPieces){
    if(wall.floor !== getActiveFloorIndex()) continue;
    drawWallSegment(wall.a, wall.b, wall.variant || "wall", false);
  }

  if(mode==="wall"){
    const edge = hoveredEdge();
    if(edge) drawWallSegment(edge.a, edge.b, window.currentWallVariant || "wall", true);
  }

  ctx.restore();
};

canvas.addEventListener("mousedown", e=>{
  if(mode!=="wall") return;

  updateMouse(e);
  const edge = hoveredEdge();

  if(edge){
    addWall(edge);
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}, true);

})();
 /* ELIGRIV wall labels FR/EN safety */
(function(){
  function applyWallButtonLabels(){
    const labels = {wall:"Wall", door:"Door wall", win:"Window wall"};

    const wallBtn = document.getElementById("wallBtn");
    const doorBtn = document.getElementById("doorWallBtn");
    const windowBtn = document.getElementById("windowWallBtn");

    if(wallBtn) wallBtn.textContent = labels.wall;
    if(doorBtn) doorBtn.textContent = labels.door;
    if(windowBtn) windowBtn.textContent = labels.win;
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyWallButtonLabels);
  else applyWallButtonLabels();

  const oldApplyLanguage = window.applyLanguage;
  if(typeof oldApplyLanguage === "function" && !window.__EA_WALL_LABEL_PATCH__){
    window.__EA_WALL_LABEL_PATCH__ = true;
    window.applyLanguage = function(){
      oldApplyLanguage.apply(this, arguments);
      setTimeout(applyWallButtonLabels, 0);
    };
  }
})();
 /* ELIGRIV force wall counts refresh */
(function(){
  function refreshWallCounts(){
    try{
      if(typeof stats === "function") stats();
      if(typeof renderFloorTabs === "function") renderFloorTabs();
      if(typeof updateMaterialStats === "function") updateMaterialStats();
    }catch(e){}
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", refreshWallCounts);
  else refreshWallCounts();
})();
 /* ELIGRIV pillar system */
(function(){

window.pillarPieces = window.pillarPieces || [];
window.currentPillarVariant = window.currentPillarVariant || "center";

function getActiveFloorIndexForPillars(){
  try{
    if(typeof activeFloor !== "undefined") return activeFloor;
    if(typeof currentFloor !== "undefined") return currentFloor;
  }catch(e){}
  return 0;
}

function getPillarSourcePieces(){
  try{
    if(typeof pieces !== "undefined") return pieces;
  }catch(e){}
  try{
    if(typeof floors !== "undefined") return floors[getActiveFloorIndexForPillars()] || [];
  }catch(e){}
  return [];
}

function pillarKey(x,y,floor,variant){
  return `${variant}|${floor}|${Math.round(x)}_${Math.round(y)}`;
}

function pieceCenter(piece){
  const pts = piece.points || [];
  return {
    x: pts.reduce((s,p)=>s+p.x,0) / pts.length,
    y: pts.reduce((s,p)=>s+p.y,0) / pts.length
  };
}

function dist(a,b){
  return Math.hypot(a.x-b.x, a.y-b.y);
}

function findCenterSnap(){
  let best = null;
  let bestDist = Infinity;
  const threshold = 18 / zoom;

  for(const piece of getPillarSourcePieces()){
    if(!piece || !piece.points || piece.type === "wall") continue;
    const c = pieceCenter(piece);
    const d = Math.hypot(mouse.wx-c.x, mouse.wy-c.y);
    if(d < threshold && d < bestDist){
      bestDist = d;
      best = c;
    }
  }

  return best;
}

function findCornerSnap(){
  let best = null;
  let bestDist = Infinity;
  const threshold = 18 / zoom;
  const seen = new Set();

  for(const piece of getPillarSourcePieces()){
    if(!piece || !piece.points || piece.type === "wall") continue;

    for(let i=0; i<piece.points.length; i++){
      const p = piece.points[i];
      const key = `${Math.round(p.x)}_${Math.round(p.y)}`;
      if(seen.has(key)) continue;
      seen.add(key);

      const d = Math.hypot(mouse.wx-p.x, mouse.wy-p.y);
      if(d < threshold && d < bestDist){
        const next = piece.points[(i+1) % piece.points.length];
        const prev = piece.points[(i-1+piece.points.length) % piece.points.length];

        const a1 = Math.atan2(next.y - p.y, next.x - p.x);
        const a2 = Math.atan2(p.y - prev.y, p.x - prev.x);
        const rotation = Math.abs(Math.sin(a1)) < Math.abs(Math.sin(a2)) ? a1 : a2;

        bestDist = d;
        best = {x:p.x, y:p.y, rotation};
      }
    }
  }

  return best;
}

function currentPillarSnap(){
  if(window.currentPillarVariant === "corner") return findCornerSnap();
  return findCenterSnap();
}

function pillarExists(x,y,variant){
  const floor = getActiveFloorIndexForPillars();
  const key = pillarKey(x,y,floor,variant);
  return window.pillarPieces.some(p => p.key === key);
}

function addPillar(point){
  if(!point) return;

  saveHist();

  const floor = getActiveFloorIndexForPillars();
  const variant = window.currentPillarVariant || "center";
  const key = pillarKey(point.x, point.y, floor, variant);

  const existingIndex = window.pillarPieces.findIndex(p => p.key === key);
  if(existingIndex >= 0){
    window.pillarPieces.splice(existingIndex, 1);
  }else{
    window.pillarPieces.push({
      key,
      floor,
      x: point.x,
      y: point.y,
      variant,
      rotation: point.rotation || 0
    });
  }

  if(typeof symmetryMode !== "undefined" && symmetryMode){
    const axisX = (typeof getSymmetryAxisX === "function") ? getSymmetryAxisX() : 0;
    const mx = (axisX * 2) - point.x;
    const my = point.y;
    const mirroredKey = pillarKey(mx, my, floor, variant);

    if(mirroredKey !== key){
      const mirroredIndex = window.pillarPieces.findIndex(p => p.key === mirroredKey);

      if(mirroredIndex >= 0){
        window.pillarPieces.splice(mirroredIndex, 1);
      }else{
        window.pillarPieces.push({
          key: mirroredKey,
          floor,
          x: mx,
          y: my,
          variant,
          rotation: -(point.rotation || 0)
        });
      }
    }
  }

  if(typeof stats === "function") stats();
  if(typeof updateMaterialStats === "function") updateMaterialStats();
  if(typeof renderFloorTabs === "function") renderFloorTabs();
  if(typeof draw === "function") draw();
}

function setPillarVariant(variant){
  window.currentPillarVariant = variant;
  setMode("pillar");

  document.getElementById("centerPillarBtn")?.classList.toggle("active", variant==="center");
  document.getElementById("cornerPillarBtn")?.classList.toggle("active", variant==="corner");
}

const previousSetModeForPillars = setMode;
setMode = function(m){
  previousSetModeForPillars(m);

  const isPillar = mode === "pillar";
  document.getElementById("centerPillarBtn")?.classList.toggle("active", isPillar && window.currentPillarVariant==="center");
  document.getElementById("cornerPillarBtn")?.classList.toggle("active", isPillar && window.currentPillarVariant==="corner");
};

document.getElementById("centerPillarBtn")?.addEventListener("click", ()=>setPillarVariant("center"));
document.getElementById("cornerPillarBtn")?.addEventListener("click", ()=>setPillarVariant("corner"));

window.addEventListener("keydown", e=>{
  const tag = document.activeElement && document.activeElement.tagName;
  if(tag==="INPUT"||tag==="TEXTAREA"||tag==="SELECT") return;

  if(e.key==="p"||e.key==="P"){
    e.preventDefault();
    setPillarVariant("center");
  }

  if(e.key==="o"||e.key==="O"){
    e.preventDefault();
    setPillarVariant("corner");
  }
}, true);

window.drawPillarOnContext = function(targetCtx, x, y, variant, options = {}){
  const z = options.zoom || 1;
  const r = (variant === "corner" ? 10 : 12) / z;
  const rotation = options.rotation || 0;

  targetCtx.save();
  targetCtx.lineWidth = 3 / z;
  targetCtx.strokeStyle = variant === "corner" ? "rgba(255, 210, 120, .95)" : "rgba(255, 235, 210, .95)";
  targetCtx.fillStyle = variant === "corner" ? "rgba(150, 35, 35, .98)" : "rgba(190, 34, 34, .98)";

  if(variant === "corner"){
    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.rotate(rotation);

    targetCtx.beginPath();
    targetCtx.rect(-r, -r, r*2, r*2);
    targetCtx.fill();
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.moveTo(-r*.65, -r*.65);
    targetCtx.lineTo(r*.65, r*.65);
    targetCtx.moveTo(r*.65, -r*.65);
    targetCtx.lineTo(-r*.65, r*.65);
    targetCtx.stroke();

    targetCtx.restore();
  }else{
    targetCtx.beginPath();
    targetCtx.arc(x, y, r, 0, Math.PI*2);
    targetCtx.fill();
    targetCtx.stroke();

    targetCtx.beginPath();
    targetCtx.moveTo(x-r*.7, y);
    targetCtx.lineTo(x+r*.7, y);
    targetCtx.moveTo(x, y-r*.7);
    targetCtx.lineTo(x, y+r*.7);
    targetCtx.stroke();
  }

  targetCtx.restore();
};

window.drawPillarsToContext = function(targetCtx, floorIndex, scale, ox, oy){
  if(!window.pillarPieces) return;

  targetCtx.save();
  targetCtx.scale(scale, scale);
  targetCtx.translate(-ox, -oy);

  for(const pillar of window.pillarPieces){
    if(Number(pillar.floor) !== Number(floorIndex)) continue;
    window.drawPillarOnContext(targetCtx, pillar.x, pillar.y, pillar.variant || "center", {zoom:1/scale, rotation:pillar.rotation || 0});
  }

  targetCtx.restore();
};

const previousDrawForPillars = draw;
draw = function(){
  previousDrawForPillars();

  ctx.save();
  ctx.translate(offset.x, offset.y);
  ctx.scale(zoom, zoom);

  for(const pillar of window.pillarPieces){
    if(Number(pillar.floor) !== Number(getActiveFloorIndexForPillars())) continue;
    window.drawPillarOnContext(ctx, pillar.x, pillar.y, pillar.variant || "center", {zoom, rotation:pillar.rotation || 0});
  }

  if(mode === "pillar"){
    const snap = currentPillarSnap();
    if(snap){
      ctx.save();
      ctx.globalAlpha = .75;
      window.drawPillarOnContext(ctx, snap.x, snap.y, window.currentPillarVariant || "center", {zoom, rotation:snap.rotation || 0});
      ctx.restore();
    }
  }

  ctx.restore();
};

canvas.addEventListener("mousedown", e=>{
  if(mode !== "pillar") return;

  updateMouse(e);
  const snap = currentPillarSnap();

  if(snap){
    addPillar(snap);
    e.preventDefault();
    e.stopImmediatePropagation();
  }
}, true);

})();
 /* ELIGRIV pillar labels FR/EN safety */
(function(){
  function applyPillarButtonLabels(){
    const labels = {center:"Center pillar", corner:"Corner pillar"};

    const centerBtn = document.getElementById("centerPillarBtn");
    const cornerBtn = document.getElementById("cornerPillarBtn");

    if(centerBtn) centerBtn.textContent = labels.center;
    if(cornerBtn) cornerBtn.textContent = labels.corner;
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", applyPillarButtonLabels);
  else applyPillarButtonLabels();

  const oldApplyLanguage = window.applyLanguage;
  if(typeof oldApplyLanguage === "function" && !window.__EA_PILLAR_LABEL_PATCH__){
    window.__EA_PILLAR_LABEL_PATCH__ = true;
    window.applyLanguage = function(){
      oldApplyLanguage.apply(this, arguments);
      setTimeout(applyPillarButtonLabels, 0);
    };
  }
})();
 /* ELIGRIV pillar count refresh */
(function(){
  function refreshPillarCounts(){
    try{
      if(typeof stats === "function") stats();
      if(typeof renderFloorTabs === "function") renderFloorTabs();
      if(typeof updateMaterialStats === "function") updateMaterialStats();
    }catch(e){}
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", refreshPillarCounts);
  else refreshPillarCounts();
})();
 /* EXILED ARCHITECT â€” PREMIUM UI BEHAVIOR PASS */
(function(){
  const CLEAN_KEY = "exiledArchitectCleanUi";

  function applyCleanUiLabel(){
    const btn = document.getElementById("cleanUiBtn");
    if(!btn) return;
    btn.textContent = document.body.classList.contains("ea-clean")
      ? "Full UI"
      : "Clean UI";
    btn.classList.toggle("active", document.body.classList.contains("ea-clean"));
  }

  function setCleanUi(enabled){
    document.body.classList.toggle("ea-clean", !!enabled);
    localStorage.setItem(CLEAN_KEY, enabled ? "on" : "off");
    applyCleanUiLabel();
    setTimeout(()=>{ try{ if(typeof resize === "function") resize(); if(typeof draw === "function") draw(); }catch(e){} }, 240);
  }

  function setupPremiumUi(){
    const btn = document.getElementById("cleanUiBtn");
    if(!btn) return;

    setCleanUi(localStorage.getItem(CLEAN_KEY) === "on");

    btn.addEventListener("click", ()=>{
      setCleanUi(!document.body.classList.contains("ea-clean"));
    });

    window.addEventListener("keydown", (e)=>{
      const tag = document.activeElement && document.activeElement.tagName;
      if(tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      if(e.key === "Tab"){
        e.preventDefault();
        setCleanUi(!document.body.classList.contains("ea-clean"));
      }
    }, true);
  }

  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupPremiumUi);
  else setupPremiumUi();

  const oldApplyLanguage = window.applyLanguage;
  if(typeof oldApplyLanguage === "function" && !window.__EA_PREMIUM_LANG_PATCH__){
    window.__EA_PREMIUM_LANG_PATCH__ = true;
    window.applyLanguage = function(){
      oldApplyLanguage.apply(this, arguments);
      setTimeout(applyCleanUiLabel, 0);
    };
  }
})();
 /* ELIGRIV bilingual wall/pillar panel translation safety */
(function(){
  const WALL_PILLAR_TRANSLATIONS = {
    en: {
      wallToolTitle: "Walls",
      wallToolText: "W = wall, G = door wall, H = window wall. Hover a foundation edge, then click to place the selected variant.",
      pillarToolTitle: "Pillars",
      pillarToolText: "P = center pillar, O = corner pillar. Center pillar snaps to a piece center; corner pillar snaps to a corner."
    }
  };

  function getEaLang(){
    try{
      if(typeof currentLang !== "undefined") return currentLang;
      if(window.currentLang) return window.currentLang;
    }catch(e){}
    return "en";
  }

  window.applyWallPillarPanelTranslations = function(){
    const lang = "en";
    const t = WALL_PILLAR_TRANSLATIONS[lang];

    const wallTitle = document.querySelector('[data-i18n="wallToolTitle"]');
    const wallText = document.querySelector('[data-i18n="wallToolText"]');
    const pillarTitle = document.querySelector('[data-i18n="pillarToolTitle"]');
    const pillarText = document.querySelector('[data-i18n="pillarToolText"]');

    if(wallTitle) wallTitle.textContent = t.wallToolTitle;
    if(wallText) wallText.textContent = t.wallToolText;
    if(pillarTitle) pillarTitle.textContent = t.pillarToolTitle;
    if(pillarText) pillarText.textContent = t.pillarToolText;
  };

  if(document.readyState === "loading"){
    document.addEventListener("DOMContentLoaded", window.applyWallPillarPanelTranslations);
  }else{
    window.applyWallPillarPanelTranslations();
  }

  const oldApplyLanguage = window.applyLanguage;
  if(typeof oldApplyLanguage === "function" && !window.__EA_WALL_PILLAR_TRANSLATION_PATCH__){
    window.__EA_WALL_PILLAR_TRANSLATION_PATCH__ = true;
    window.applyLanguage = function(){
      oldApplyLanguage.apply(this, arguments);
      setTimeout(window.applyWallPillarPanelTranslations, 0);
    };
  }
})();

