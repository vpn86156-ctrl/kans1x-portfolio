varying vec2 uvP;
uniform sampler2D mirror;
uniform float lift;

float noise(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float clouds(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),mix(noise(i+vec2(0,1)),noise(i+vec2(1,1)),f.x),f.y);
}
float sq(float x){return x*x;}
float gauss(float x,float w){return exp(-sq(x/w));}
void main(){
  vec2 p=uvP*2.-1.;
  float x=p.x,y=p.y;
  vec3 base=vec3(12.,11.,13.)/255.;
  vec3 blush=vec3(.92,.094,.19);
  float grain=noise(gl_FragCoord.xy)-.5;
  float fog=clouds(p*6.)*.53+clouds(p*12.)*.3+clouds(p*24.)*.12+clouds(p*50.)*.05;
  float haze=.8+.42*fog+.075*grain;
  vec3 c=vec3(.36,.34,.39)*exp(-sq((x+.35)/.48)-sq((y-.21)/.62))*.31;
  c+=blush*(.36*exp(-sq((x-.29)/.6)-sq((y+.22)/.46))+
    .095*exp(-sq((x-.53)/.54)-sq((y-.19)/.69)));
  c+=vec3(.94,.55,.47)*.12*gauss(y+.38,.13)*gauss(x-.32,.45);
  c*=haze;
  float horizon=-.39;
  if(y<horizon+.12){
    float d=horizon-y;
    float grit=clouds(vec2(x*132.,y*862.))-.5;
    float groundNoise=clouds(vec2(x*27.,y*130.))-.5;
    float pool=.52*gauss(x-.38,.48)*gauss(d-.14,.22);
    float poolL=.23*gauss(x+.43,.33)*gauss(d-.13,.195);
    vec3 floorC=vec3(.83,.16,.235)*pool+vec3(.73,.63,.69)*poolL;
    floorC+=vec3(.026,.022,.03)*gauss(d-.15,.37);
    floorC*=1.+grain*.22+grit*.39+groundNoise*.14;
    float shadow=gauss(d-.214-x*.039,.043)*gauss(x,.62);
    float mainShadow=gauss(d-.25,.135)*gauss(x+.04,.56);
    float feet=gauss(d-.232-x*.031,.016)*(gauss(x-.365,.164)+gauss(x+.356,.184));
    floorC*=1.-clamp((shadow*.55+.6*mainShadow+.53*feet)*(1.-lift),0.,.99);
    float blur=clamp(d-.21,0.,.44);
    if(d>.094){
      vec2 uv=uvP+vec2(grain,.35*groundNoise+.57*grit)*(.005+blur*.184);
      vec4 refl=texture2D(mirror,uv)*.3;
      for(int i=0;i<6;i++){
        float a=float(i)*1.047;
        refl+=texture2D(mirror,uv+vec2(cos(a),sin(a))*(.0023+.092*blur))*.11667;
      }
      float fade=gauss(blur,.22)*.86*(1.-lift);
      floorC=mix(floorC,refl.rgb*1.04,fade*refl.a);
    }
    floorC+=blush*.275*gauss(d-.241,.158)*(gauss(x-.42,.052)+gauss(x+.3,.044))*(1.-lift);
    c=mix(c,floorC,smoothstep(-.082,.071,d+.009*grit));
  }
  c+=(grain*.022);
  float fadeOut=1.-smoothstep(.72,1.,abs(x));
  fadeOut*=1.-smoothstep(.74,1.,abs(y));
  gl_FragColor=vec4(base+fadeOut*c,1.);
}
