import { field } from "./field";

const vertex = `
precision highp float;
attribute vec4 seed;
attribute float dust;
uniform float t,scroll,scale;
uniform vec2 cursor;
uniform float activePointer;
uniform vec2 shape;
varying vec3 tint;
varying float flare;
void main(){
 float u=seed.x,v=seed.y,l=seed.z,b=seed.w;
 float a=.67+.11*sin(t*.28)+cursor.x*.06+scroll*.67;
 float h=.38+.04*sin(t*.43)+cursor.y*.04+scroll*.12;
 float wave=.155*sin(u*3.6+v*1.8+l*.5+t*.78)+.083*cos(v*4.-u*2.+t*.51);
 vec3 p=vec3(u,l*.57+wave,v);
 // Project the same samples onto a sphere or three discrete, rising ranks.
 float theta=u*3.14159+t*.21,phi=v*1.56;
 vec3 orb=(1.+.135*l+wave*.27)*vec3(cos(phi)*cos(theta),sin(phi),cos(phi)*sin(theta));
 vec3 rank=vec3(.76*l+u*.32,(v+1.)*(.61+.22*l)-.74,wave+.38*sin(u*12.+v*3.));
 p=mix(p,orb,shape.x);
 p=mix(p,rank,shape.y);
 p+=dust*.052*vec3(sin(t+v*21.),cos(t*.61+u*7.),sin(t*.32+l));
 a*=1.-.54*shape.y;
 p.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
 p.yz=mat2(cos(h),sin(h),-sin(h),cos(h))*p.yz;
 float depth=1.-p.z*.129;
 vec2 uv=p.xy*(.55+.14*scroll)/depth;
 vec2 delta=uv-cursor;
 float nearMouse=activePointer*exp(-dot(delta,delta)*35.);
 uv+=delta*nearMouse*.48;
 gl_Position=vec4(uv*depth,p.z*.15,depth);
 float orange=1.-smoothstep(.32,.51,abs(l));
 orange=mix(orange,1.-orange,.94*nearMouse);
 float ribbon=pow(max(0.,cos(9.*wave+u*2.-t*.25)),8.);
 float light=(.44+.29*(p.z+1.)+.46*ribbon)*b;
 tint=mix(vec3(.97,.94,.88),vec3(1.64,.285,.046),orange)*light;
 flare=smoothstep(1.08,1.4,b)*dust;
 gl_PointSize=scale*(1.33+.92*b+flare*6.+nearMouse*.75)/depth;
}`;
const fragment = `
precision mediump float;
varying vec3 tint;
varying float flare;
void main(){
 float d=length(gl_PointCoord-.5)*2.;
 float alpha=mix(1.-smoothstep(.26,1.,d),exp(-d*6.)*1.7,flare);
 gl_FragColor=vec4(tint*alpha,alpha);
}`;

export type Controls = { paused: boolean; mode: number };
export function render(canvas: HTMLCanvasElement, controls: Controls, ready: (ok: boolean) => void) {
  const gl = canvas.getContext("webgl", {
    antialias: false,
    depth: false,
    powerPreference: "low-power",
    premultipliedAlpha: true,
  });
  if (!gl) return;
  const program = gl.createProgram();
  if (!program) return;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const data = field(innerWidth < 720 ? 96 : 162);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  for (const key of ["seed", "dust"]) {
    const location = gl.getAttribLocation(program, key);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, key === "seed" ? 4 : 1, gl.FLOAT, false, 20, key === "seed" ? 0 : 16);
  }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const pointer = uniform("activePointer");
  const time = uniform("t"),
    mouse = uniform("cursor"),
    size = uniform("scale"),
    progress = uniform("scroll"),
    shape = uniform("shape");
  let frame = 0,
    last = 0,
    t = 0,
    x = 0,
    y = 0,
    targetX = 0,
    targetY = 0,
    hover = false,
    orb = 0,
    bars = 0,
    scroll = 0,
    visible = false,
    lost = false;
  let ratio = Math.min(devicePixelRatio, 1.65),
    slow = 0;
  function resize() {
    const width = canvas.clientWidth;
    canvas.width = canvas.height = Math.min(1650, Math.round(width * ratio));
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(size, canvas.width / (innerWidth < 720 ? 535 : 880));
  }
  function move(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    targetX = (2 * (e.clientX - r.left)) / r.width - 1;
    targetY = 1 - (2 * (e.clientY - r.top)) / r.height;
    hover = true;
  }
  const leave = () => {
    hover = false;
  };
  function draw(now: number) {
    frame = 0;
    const elapsed = last ? now - last : 16;
    last = now;
    if (elapsed > 35 && ++slow === 35 && ratio > 1) {
      ratio = 1;
      resize();
    }
    const dt = Math.min(elapsed, 60) * 0.001;
    const ease = 1 - Math.exp(-dt * 6);
    if (!controls.paused) t += dt;
    x += ((hover ? targetX : 0) - x) * ease;
    y += ((hover ? targetY : 0) - y) * ease;
    scroll += (Math.min(1, Math.max(0, scrollY / innerHeight)) - scroll) * ease;
    orb += ((controls.mode === 1 ? 1 : 0) - orb) * ease;
    bars += ((controls.mode === 2 ? 1 : 0) - bars) * ease;
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(time, t);
    gl.uniform2f(mouse, x, y);
    gl.uniform1f(pointer, hover ? 1 : 0);
    gl.uniform1f(progress, scroll);
    gl.uniform2f(shape, orb, bars);
    gl.drawArrays(gl.POINTS, 0, data.length / 5);
    if (!controls.paused) frame = requestAnimationFrame(draw);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && !lost) {
      if (controls.paused) {
        orb = +(controls.mode === 1);
        bars = +(controls.mode === 2);
      }
      frame = requestAnimationFrame(draw);
    }
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  const ro = new ResizeObserver(() => {
    resize();
    sync();
  });
  function unavailable() {
    lost = true;
    sync();
    ready(false);
  }
  canvas.addEventListener("webglcontextlost", unavailable);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerleave", leave);
  document.addEventListener("visibilitychange", sync);
  io.observe(canvas);
  ro.observe(canvas);
  resize();
  ready(true);
  return {
    sync,
    dispose() {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("webglcontextlost", unavailable);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
