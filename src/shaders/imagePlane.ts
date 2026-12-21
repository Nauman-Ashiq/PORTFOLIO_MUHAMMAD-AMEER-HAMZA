export const imageVertex = `
uniform float uTime,uVelocity,uHover;
varying vec2 vUv;
void main(){
 vUv=uv;
 vec3 p=position;
 float edge=sin(uv.x*3.14159)*sin(uv.y*3.14159);
 p.z+=edge*(sin(uv.x*8.+uTime*1.4)*uHover*.09+uVelocity*.04);
 p.y+=sin(uv.x*6.2831)*uVelocity*.025*edge;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
export const imageFragment = `
uniform sampler2D uImage;
uniform float uImageAspect,uPlaneAspect,uTime,uHover,uVelocity;
varying vec2 vUv;
void main(){
 vec2 uv=vUv;
 if(uImageAspect>uPlaneAspect) uv.x=(uv.x-.5)*uPlaneAspect/uImageAspect+.5;
 else uv.y=(uv.y-.5)*uImageAspect/uPlaneAspect+.5;
 uv+=sin(uv.yx*12.+uTime*1.5)*.0025*(uHover+abs(uVelocity));
 vec4 c=texture2D(uImage,uv);
 vec2 q=abs(vUv-.5)-vec2(.5-.035);
 float d=length(max(q,0.))-.035;
 c.a*=1.-smoothstep(-.003,.003,d);
 gl_FragColor=c;
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
