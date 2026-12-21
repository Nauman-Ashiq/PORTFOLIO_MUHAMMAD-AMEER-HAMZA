export const noiseGLSL = `
float hash31(vec3 p) {
 p = fract(p * .1031);
 p += dot(p, p.yzx + 33.33);
 return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
 vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
 return mix(mix(mix(hash31(i),hash31(i+vec3(1,0,0)),f.x),
                mix(hash31(i+vec3(0,1,0)),hash31(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash31(i+vec3(0,0,1)),hash31(i+vec3(1,0,1)),f.x),
                mix(hash31(i+vec3(0,1,1)),hash31(i+vec3(1,1,1)),f.x),f.y),f.z);
}`;
export const towerVertex = `
uniform float uTime, uExplode, uScroll, uShockTime;
uniform vec2 uPointer, uVelocity;
uniform vec3 uShock;
varying vec3 vWorld, vNormal, vTint;
varying float vNoise;
${noiseGLSL}
void main() {
 vec4 p=instanceMatrix*vec4(position,1.);
 float level=instanceMatrix[3].y;
 p.y += level * uExplode * .52;
 vNoise=noise3(p.xyz*2.4+vec3(0.,uTime*.13,0.));
 vec4 world=modelMatrix*p;
 vWorld=world.xyz;
 vNormal=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);
 #ifdef USE_INSTANCING_COLOR
 vTint=instanceColor;
 #else
 vTint=vec3(.45,.3,.7);
 #endif
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
export const towerFragment = `
uniform float uTime, uMode, uScroll;
varying vec3 vWorld, vNormal, vTint;
varying float vNoise;
void main() {
 if(uMode>.5) { gl_FragColor=vec4(vTint*2.,1.); return; }
 vec3 n=normalize(vNormal), v=normalize(cameraPosition-vWorld);
 float fres=pow(1.-max(dot(n,v),0.),3.);
 vec3 l=normalize(vec3(-3.,5.,4.));
 float diffuse=max(dot(n,l),0.);
 float spec=pow(max(dot(n,normalize(l+v)),0.),38.);
 float band=.5+.5*sin(vWorld.y*7.+vWorld.x*2.+uTime*.3);
 vec3 c=vTint*(.32+diffuse*.9+vNoise*.12);
 c+=vec3(.52,.31,.95)*fres*.8+vec3(.8,.68,1.)*spec*.75;
 c+=vec3(.14,.07,.27)*band*fres;
 gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export const particleVertex = `
uniform float uTime,uShockTime,uScroll,uDpr;
uniform vec2 uPointer,uVelocity;
uniform vec3 uShock;
varying float vAlpha;
${noiseGLSL}
void main(){
 vec3 p=position;
 float n=noise3(p*.75+vec3(uTime*.12,0.,uTime*.08));
 p+=vec3(sin(n*8.+uTime*.3),cos(n*6.+uTime*.2),n-.5)*.12;
 vec2 mouse=uPointer*vec2(4.,3.);
 vec2 delta=p.xy-mouse;
 p.xy+=normalize(delta+vec2(.001))*exp(-length(delta)*1.5)*length(uVelocity)*.55;
 float age=max(0.,uTime-uShockTime);
 vec3 d=p-uShock;
 float ring=exp(-pow((length(d)-age*3.)*4.,2.))*exp(-age*1.8);
 p+=normalize(d+vec3(.001))*ring*.65;
 p.y+=uScroll*n*.3;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*mv;
 gl_PointSize=clamp((2.+n*2.)*uDpr*7./-mv.z,1.,9.);
 vAlpha=.3+n*.65;
}`;
export const particleFragment = `
varying float vAlpha;
void main(){
 float d=length(gl_PointCoord-.5)*2.;
 float a=(1.-smoothstep(.2,1.,d))*vAlpha;
 gl_FragColor=vec4(.65,.39,1.2,a);
}`;
