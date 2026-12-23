const HALF = 10, ASPECT = 675 / 380;
const fov = f => f; // radians
function persp(fovy, aspect, near, far) { const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
  return [f/aspect,0,0,0, 0,f,0,0, 0,0,(far+near)*nf,-1, 0,0,2*far*near*nf,0]; }
function lookAt(eye, t, up) {
  let z = [eye[0]-t[0], eye[1]-t[1], eye[2]-t[2]]; let l = Math.hypot(...z); z = z.map(v=>v/l);
  let x = [up[1]*z[2]-up[2]*z[1], up[2]*z[0]-up[0]*z[2], up[0]*z[1]-up[1]*z[0]]; l = Math.hypot(...x); x = x.map(v=>v/l);
  const y = [z[1]*x[2]-z[2]*x[1], z[2]*x[0]-z[0]*x[2], z[0]*x[1]-z[1]*x[0]];
  return [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0, -(x[0]*eye[0]+x[1]*eye[1]+x[2]*eye[2]), -(y[0]*eye[0]+y[1]*eye[1]+y[2]*eye[2]), -(z[0]*eye[0]+z[1]*eye[1]+z[2]*eye[2]), 1];
}
function mul(a,b){ const o = new Array(16).fill(0); for (let r=0;r<4;r++) for (let c=0;c<4;c++){ let s=0; for(let k=0;k<4;k++) s+=a[k*4+r]*b[c*4+k]; o[c*4+r]=s;} return o; }
function proj(p, M) { const x=M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12], y=M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13], w=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15]; return [x/w, y/w]; }
function vp(p) {
  const {yaw,pitch,dist,tx,ty,tz,fov} = p;
  const eye = [tx + dist*Math.cos(pitch)*Math.sin(yaw), ty + dist*Math.sin(pitch), tz + dist*Math.cos(pitch)*Math.cos(yaw)];
  return mul(persp(fov*Math.PI/180, ASPECT, 0.5, 140), lookAt(eye, [tx,ty,tz], [0,1,0]));
}
const tgt = { nearL: [-0.885, -0.947], nearR: [0.885, -0.947], farL: [-0.523, 0.537], farR: [0.523, 0.537] };
function cost(p) {
  const M = vp(p);
  const c = { nearL: proj([-HALF, 0, HALF], M), nearR: proj([HALF, 0, HALF], M), farL: proj([-HALF, 0, -HALF], M), farR: proj([HALF, 0, -HALF], M) };
  let e = 0;
  for (const k in tgt) e += (c[k][0]-tgt[k][0])**2 + (c[k][1]-tgt[k][1])**2;
  return {e, c};
}
let best = null;
for (let fov = 18; fov <= 65; fov += 3)
for (let pitch = 0.15; pitch <= 1.2; pitch += 0.04)
for (let dist = 10; dist <= 60; dist += 2.5)
for (let ty = -4; ty <= 2; ty += 0.75) {
  const p = { yaw: 0, tx: 0, tz: 0, fov, pitch, dist, ty };
  const r = cost(p);
  if (!best || r.e < best.e) best = { e: r.e, p: { ...p }, r };
}
let p = { ...best.p };
for (let it = 0; it < 20000; it++) {
  const k = ['fov','pitch','dist','ty'][it % 4];
  const q = { ...p }; q[k] += (Math.random()*2-1) * (k==='dist'?1.2:0.25) * (1 - it/20000);
  if (q.pitch < 0.05 || q.fov < 10 || q.fov > 80) continue;
  const r = cost(q);
  if (r.e < best.e) { best = { e: r.e, p: q, r }; p = q; }
}
console.log('err', best.e.toExponential(2), JSON.stringify(best.p, (k,v)=>typeof v==='number'?+v.toFixed(3):v));
console.log(JSON.stringify(best.r.c, (k,v)=>typeof v==='number'?+v.toFixed(3):v));
const s = proj([-4.4, 0.5, -1.8], vp(best.p)); console.log('sphere ndc', s.map(v=>+v.toFixed(3)));
for (const p of [
  {yaw:0,tx:0,tz:0,fov:30,pitch:0.6,dist:32,ty:0},
  {yaw:0,tx:0,tz:0,fov:30,pitch:0.75,dist:28,ty:-2},
  {yaw:0,tx:0,tz:0,fov:36,pitch:0.8,dist:24,ty:-3},
  {yaw:0,tx:0,tz:0,fov:40,pitch:0.7,dist:22,ty:-3},
]) { const r = cost(p); console.log(JSON.stringify(p), r.e.toFixed(3), JSON.stringify(r.c, (k,v)=>typeof v==='number'?+v.toFixed(2):v)); }
