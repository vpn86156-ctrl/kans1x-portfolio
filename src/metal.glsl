// Display-referred studio lighting. Each strip has a broad reflection and a hard specular core.
varying vec3 world, localP, N;
varying float layer;
uniform vec3 hit;
uniform float strength;
uniform vec3 eye;
uniform float reflected;
float noise(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float sq(float x){return x*x;}
float strip(float x,float w){return exp(-sq(x/w));}
void main() {
  vec3 v = normalize(eye-world);
  vec3 n = normalize(N);
  vec3 r = reflect(-v,n);
  float x=world.x,y=world.y,z=world.z;
  float up=clamp(.5+.25*y,0.,1.);
  float facing=clamp(dot(n,v),0.,1.);
  float edge=pow(1.-facing,3.);
  vec3 key=vec3(.94,.94,1.);
  vec3 wine=vec3(1.,.112,.225);
  float grain=noise(gl_FragCoord.xy)-.5;
  float brush = noise(vec2(floor(localP.x*32.+localP.z*24.),floor(localP.y*870.)))-.5;
  // Left overhead scrim, strip lights reflected in the milling radius, red rear kicker.
  float scrim=dot(n,normalize(vec3(-.6,.64,.32)));
  float sheen=strip(r.x+.73+.38*r.y,.32)*smoothstep(-.35,.8,r.z);
  float soft=strip(y-.94*x-2.73+1.15*r.y,1.43);
  float line=strip(r.y-.83,.092)+strip(r.x+.965,.044)*.76+
    strip(r.x+.16*r.y+.38,.095)*smoothstep(-.1,.7,r.z);
  float outline=strip(r.y-.47,.29)*.6+strip(r.x+.865,.18)*.4;
  float side=pow(max(0.,dot(n,normalize(vec3(.82,.51,-.26)))),3.);
  float kick=strip(r.x-.88,.12)+.8*strip(r.z+.92,.22);
  float vertical=strip(x-.45-y*.31,.96);
  float top=pow(max(0.,n.y),5.);
  float occlusion=smoothstep(-2.2,-1.45,y);
  float stage=.71+.29*occlusion;
  float rolloff=.26+.74*up;
  float diffuse=.021 + max(0.,scrim)*(.006+.172*soft+.025*up);
  float highlight=(line*.66+outline*.28)*(.18+.93*soft+.44*top)*rolloff;
  float fill=.018*sheen+.3*top+.04*vertical*side;
  float red=(.054+.30*side)*kick+(.02+.39*strip(y-.16,1.14))*side;
  red+=.018*strip(y+.43*x+.25,1.1)*max(0.,n.z);
  vec3 color=key*(diffuse+fill+highlight+.19*edge)+wine*red;
  if(layer>0.5 && layer<1.5){
    // Smoked optical insert with tinted internal reflections.
    color=color*.38+vec3(.009,.005,.009)+wine*(.06+.23*strip(y-.4*x-.5,1.1)+.27*edge+.41*strip(localP.z+.043,.015));
    color+=key*line*.32;
  }else if(layer>1.5 && layer<2.5){
    float core=.65+.4*strip(y-.32*x+1.,1.)+.38*strip(y-1.6,.38);
    color=wine*core + vec3(.54,.28,.18)*core*core + key*line*.3;
  }else{
    // Edge spill and the red bounce between the two diagonal strokes.
    color+=wine*(.48*strip(localP.z+.007,.093)+.1*strip(localP.z,.33));
    color+=wine*max(n.y,0.)*.29*strip(y+1.,1.)*strip(x,.85);
    color+=(.022+.21*color)*(grain*.64+brush*.46);
  }
  color+=wine*strength*(.63*exp(-2.7*distance(hit,world))+.23*exp(-13.*distance(hit,world)));
  
  // Narrow travelling silver and ruby edge glints on the chamfers.
  float chamfer=smoothstep(.02,.25,abs(n.x+.46)+abs(n.y))*smoothstep(.48,.84,n.z);
  float lower=strip(y+.43*x+.05,1.66);
  color+=chamfer*(key*(.26*soft+.25*strip(x+y-1.,.52))+wine*.36*lower);
  color+=wine*(.18+.36*lower)*smoothstep(.28,.92,n.x)*strip(localP.z-.49,.024);
  color+=wine*.12*strip(localP.z,.11);
  color+=key*.14*strip(x+y-1.42,.84)*max(n.z,0.)*soft;
  color*=stage;
  if(reflected>.5) color*=.85;
  gl_FragColor=vec4(max(vec3(.018,.014,.022), color),1.);
}
