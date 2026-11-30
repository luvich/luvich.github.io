// A continuous indexed surface, shaded on the GPU. No external WebGL dependency.
const vertex = `
attribute vec3 aPosition; attribute vec3 aNormal;
uniform vec2 uRotation; uniform float uAspect;
varying vec3 vPosition; varying vec3 vNormal; varying vec3 vObject;
vec3 rotate(vec3 p) {
  float a=uRotation.x,b=uRotation.y;
  p=vec3(cos(b)*p.x+sin(b)*p.z,p.y,-sin(b)*p.x+cos(b)*p.z);
  return vec3(p.x,cos(a)*p.y-sin(a)*p.z,sin(a)*p.y+cos(a)*p.z);
}
void main(){
  vPosition=rotate(aPosition); vNormal=rotate(aNormal); vObject=aPosition;
  float z=4.8-vPosition.z;
  float f=2.58;
  gl_Position=vec4(vPosition.x*f/max(1.0,uAspect),vPosition.y*f*min(1.0,uAspect),z*1.02-.9,z);
}`;
// Optical approximation: analytic studio illumination, Schlick Fresnel,
// Beer-Lambert absorption and wavelength-dependent refraction directions.
// No live scene sampling or multi-bounce ray tracing is performed.
const fragment = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vPosition; varying vec3 vNormal; varying vec3 vObject;
uniform float uDark;
float spot(vec3 r,vec3 d,float p){return pow(max(0.0,dot(r,normalize(d))),p);}
float softbox(vec3 r,vec3 d,float width,float height){
  vec3 forward=normalize(d); vec3 right=normalize(cross(vec3(0.,1.,0.),forward));
  vec3 up=cross(forward,right); float facing=dot(r,forward);
  vec2 uv=vec2(dot(r,right),dot(r,up))/max(.05,facing);
  return smoothstep(.0,.18,facing)*(1.0-smoothstep(width*.85,width,abs(uv.x)))*(1.0-smoothstep(height*.85,height,abs(uv.y)));
}
vec3 studio(vec3 r){
  vec3 base=mix(vec3(.51,.58,.48),vec3(.025,.075,.061),uDark);
  vec3 col=base*mix(.36,1.25,smoothstep(-.8,.8,r.y));
  col+=vec3(.13,.43,.31)*spot(r,vec3(-.85,.10,.4),5.0);
  col+=vec3(2.8,2.75,2.45)*softbox(r,vec3(-.8,.75,.6),.20,.66);
  col+=vec3(1.5,2.5,2.2)*softbox(r,vec3(.95,.25,.3),.10,.8);
  col+=vec3(2.9,1.90,.85)*softbox(r,vec3(.55,.8,-.7),.40,.21);
  col+=vec3(.85,1.1,1.0)*spot(r,vec3(.1,-.85,.1),12.0);
  return col;
}
vec3 transmission(vec3 r,vec3 n){
  // A second approximate bend at the exit face. It gives the studio
  // reflections a glass-like distortion without a second render pass.
  vec3 exitDir=normalize(r+.32*n);
  return studio(exitDir);
}
void main(){
  vec3 v=normalize(vec3(0.,0.,4.8)-vPosition);
  vec3 n=normalize(vNormal); if(!gl_FrontFacing)n=-n;
  float facing=clamp(dot(n,v),0.0,1.0);
  vec3 reflected=studio(reflect(-v,n));
  vec3 rr=refract(-v,n,1.0/1.485),rg=refract(-v,n,1.0/1.505),rb=refract(-v,n,1.0/1.535);
  vec3 transmitted=vec3(transmission(rr,n).r,transmission(rg,n).g,transmission(rb,n).b);
  float path=.32+.68*facing;
  vec3 absorption=exp(-vec3(1.65,.29,.94)*path);
  float f=.042+.958*pow(1.0-facing,5.0);
  float ribbon=smoothstep(.40,.91,sin(3.0*atan(vObject.y,vObject.x)+vObject.z*4.8));
  vec3 glass=transmitted*absorption*1.42;
  glass+=vec3(.023,.19,.11)*(.5+.5*max(0.0,n.y));
  vec3 gold=reflected*vec3(1.0,.69,.27)*1.15;
  vec3 col=mix(glass*(1.0-f)+reflected*(.10+.90*f),gold,ribbon*.32);
  col+=vec3(.10,.39,.22)*pow(1.0-facing,2.1)*.5;
  // Filmic compression preserves bright highlights without clipping.
  col=col/(col+vec3(.72));
  col=pow(max(col,vec3(0.0)),vec3(.4545));
  gl_FragColor=vec4(col,1.0);
}`;

export interface LensRenderer { draw(pitch:number,yaw:number,dark?:boolean):void; dispose():void }
export function createLensRenderer(canvas: HTMLCanvasElement, mobile: boolean): LensRenderer | null {
  const gl = canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});
  if(!gl)return null;
  const compile=(type:number, source:string)=>{
    const shader=gl.createShader(type);if(!shader)return null;
    gl.shaderSource(shader,source);gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){console.warn('Luvich lens shader:',gl.getShaderInfoLog(shader));gl.deleteShader(shader);return null;}
    return shader;
  };
  const vs=compile(gl.VERTEX_SHADER,vertex), fs=compile(gl.FRAGMENT_SHADER,fragment);
  if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return null;}
  const program=gl.createProgram();if(!program){gl.deleteShader(vs);gl.deleteShader(fs);return null;}
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){console.warn('Luvich lens:',gl.getProgramInfoLog(program));gl.deleteProgram(program);return null;}
  const nu=mobile?112:176,nv=mobile?48:72, tau=Math.PI*2;
  type V=[number,number,number];
  const point=(u:number,v:number):V=>{
    const twist=1.5*u+.25*Math.sin(3*u), a=.43*Math.cos(v),b=.265*Math.sin(v);
    const radial=a*Math.cos(twist)-b*Math.sin(twist), z=a*Math.sin(twist)+b*Math.cos(twist);
    const radius=1+.09*Math.cos(3*u)+radial;
    return [radius*Math.cos(u),radius*Math.sin(u),z+.19*Math.sin(3*u)];
  };
  const vertices:number[]=[],indices:number[]=[];
  const e=.001;
  for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){
    // Half-turn twist closes the surface with a half-period cross-section offset.
    const u=i/nu*tau,v=j/nv*tau;
    const p=point(u,v),a=point(u+e,v),b=point(u-e,v),c=point(u,v+e),d=point(u,v-e);
    const du=a.map((x,k)=>x-b[k]),dv=c.map((x,k)=>x-d[k]);
    const n=[du[1]*dv[2]-du[2]*dv[1],du[2]*dv[0]-du[0]*dv[2],du[0]*dv[1]-du[1]*dv[0]],len=Math.hypot(...n)||1;
    vertices.push(...p,...n.map(x=>x/len));
    if(i<nu&&j<nv){const k=i*(nv+1)+j,l=k+nv+1;indices.push(k,l,k+1,k+1,l,l+1);}
  }
  const vb=gl.createBuffer(),ib=gl.createBuffer();
  if(!vb||!ib){if(vb)gl.deleteBuffer(vb);if(ib)gl.deleteBuffer(ib);gl.deleteProgram(program);return null;}
  gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  gl.useProgram(program);
  const position=gl.getAttribLocation(program,'aPosition'),normal=gl.getAttribLocation(program,'aNormal');
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,3,gl.FLOAT,false,24,0);
  gl.enableVertexAttribArray(normal);gl.vertexAttribPointer(normal,3,gl.FLOAT,false,24,12);
  const rotation=gl.getUniformLocation(program,'uRotation'),aspect=gl.getUniformLocation(program,'uAspect'),theme=gl.getUniformLocation(program,'uDark');
  gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
  return {
    draw(pitch,yaw,dark=false){if(gl.isContextLost()||!canvas.width||!canvas.height)return;gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(rotation,pitch,yaw);gl.uniform1f(aspect,canvas.width/canvas.height);gl.uniform1f(theme,dark?1:0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);},
    dispose(){gl.deleteBuffer(vb);gl.deleteBuffer(ib);gl.deleteProgram(program);}
  };
}
