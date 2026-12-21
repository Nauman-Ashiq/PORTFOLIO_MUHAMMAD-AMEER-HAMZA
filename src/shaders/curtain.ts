export const curtainVertex = `
attribute vec2 aPosition;
varying vec2 vUv;
void main(){vUv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}`;
export const curtainFragment = `
precision mediump float;
uniform float uProgress;
varying vec2 vUv;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
void main(){
 float n=noise(vUv*7.)*.07+noise(vUv*19.)*.025;
 float edge=uProgress*1.12-vUv.y-n;
 float alpha=smoothstep(-.012,.012,edge);
 float rim=exp(-abs(edge)*65.);
 vec3 col=mix(vec3(.065,.032,.12),vec3(.17,.075,.31),vUv.x)+rim*vec3(.46,.25,.8);
 gl_FragColor=vec4(col,alpha);
}`;
