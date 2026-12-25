import{B as Y,a as J,W as K,S as j,G as Q,P as Z,b as D,V as $,M as I,c as ee,O as te,d as re,e as oe,f as _,E as ne,F as ie,R as se}from"./three-rj27HlUX.js";function ae(i,m=!1){const a=i[0].index!==null,f=new Set(Object.keys(i[0].attributes)),c=new Set(Object.keys(i[0].morphAttributes)),o={},l={},u=i[0].morphTargetsRelative,n=new Y;let h=0;for(let e=0;e<i.length;++e){const r=i[e];let s=0;if(a!==(r.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(const t in r.attributes){if(!f.has(t))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+'. All geometries must have compatible attributes; make sure "'+t+'" attribute exists among all geometries, or in none of them.'),null;o[t]===void 0&&(o[t]=[]),o[t].push(r.attributes[t]),s++}if(s!==f.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+". Make sure all geometries have the same number of attributes."),null;if(u!==r.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(const t in r.morphAttributes){if(!c.has(t))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+".  .morphAttributes must be consistent throughout all geometries."),null;l[t]===void 0&&(l[t]=[]),l[t].push(r.morphAttributes[t])}if(m){let t;if(a)t=r.index.count;else if(r.attributes.position!==void 0)t=r.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+e+". The geometry must have either an index or a position attribute"),null;n.addGroup(h,t,e),h+=t}}if(a){let e=0;const r=[];for(let s=0;s<i.length;++s){const t=i[s].index;for(let p=0;p<t.count;++p)r.push(t.getX(p)+e);e+=i[s].attributes.position.count}n.setIndex(r)}for(const e in o){const r=W(o[e]);if(!r)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" attribute."),null;n.setAttribute(e,r)}for(const e in l){const r=l[e][0].length;if(r===0)break;n.morphAttributes=n.morphAttributes||{},n.morphAttributes[e]=[];for(let s=0;s<r;++s){const t=[];for(let x=0;x<l[e].length;++x)t.push(l[e][x][s]);const p=W(t);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+e+" morphAttribute."),null;n.morphAttributes[e].push(p)}}return n}function W(i){let m,a,f,c=-1,o=0;for(let h=0;h<i.length;++h){const e=i[h];if(m===void 0&&(m=e.array.constructor),m!==e.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(a===void 0&&(a=e.itemSize),a!==e.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(f===void 0&&(f=e.normalized),f!==e.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(c===-1&&(c=e.gpuType),c!==e.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;o+=e.count*a}const l=new m(o),u=new J(l,a,f);let n=0;for(let h=0;h<i.length;++h){const e=i[h];if(e.isInterleavedBufferAttribute){const r=n/a;for(let s=0,t=e.count;s<t;s++)for(let p=0;p<a;p++){const x=e.getComponent(s,p);u.setComponent(s+r,p,x)}}else l.set(e.array,n);n+=e.count*a}return c!==void 0&&(u.gpuType=c),u}const le=`// Display-referred studio lighting. Each strip has a broad reflection and a hard specular core.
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
`,fe=`varying vec2 uvP;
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
`,ce=[[[-1.77,-2],[-.863,-2],[-.863,2],[-1.77,2]],[[-.732,-1.28],[1.81,2],[.62,2],[-.732,.25]],[[-.231,-.951],[.603,-2],[1.864,-2],[.4,-.14]]],ue=[[-.59,.376,.029,0],[-.168,.112,.014,1],[-.023,.036,.006,2],[.039,.113,.012,1],[.195,.296,.032,0]];function de(i){const m=new oe(i.map(([c,o])=>new _(c,o))),a=ue.map(([c,o,l,u])=>{const n=new ne(m,{depth:o,bevelEnabled:!0,bevelSize:l,bevelThickness:l,bevelSegments:6});return n.translate(0,0,c),n.setAttribute("layerID",new ie(new Float32Array(n.attributes.position.count).fill(u),1)),n}),f=ae(a);return a.forEach(c=>c.dispose()),f}const pe=`
  attribute float layerID;
  varying float layer;
  varying vec3 world, localP, N;
  void main(){
    layer=layerID;
    localP=position;
    N=mat3(modelMatrix)*normal;
    vec4 w=modelMatrix*vec4(position,1.);
    world=w.xyz;
    gl_Position=projectionMatrix*viewMatrix*w;
  }`;function ge(i,m,a,f){const c=f.getContext("webgl2",{alpha:!1,antialias:!0,powerPreference:"low-power"});if(!c){a();return}const o=new K({canvas:f,context:c,alpha:!1,antialias:!0}),l=new j,u=new Q,n=new Z(31,1,.1,65),h=new se,e=new _(3,3),r={eye:{value:n.position},hit:{value:new $},strength:{value:0},reflected:{value:0}},s=new D({vertexShader:pe,fragmentShader:le,uniforms:r}),t=ce.map(d=>new I(de(d),s));u.add(...t),l.add(u);const p=new ee(320,320),x=new j,V=new te(-1,1,1,-1,0,1),E={mirror:{value:p.texture},lift:{value:0}},T=new I(new re(2,2),new D({uniforms:E,depthWrite:!1,depthTest:!1,vertexShader:"varying vec2 uvP; void main(){uvP=uv; gl_Position=vec4(position,1.);}",fragmentShader:fe}));x.add(T);let b=0,G=0,S=0,R=0,z=0,w=0,C=!1;const U=d=>{const y=f.getBoundingClientRect();e.set((d.clientX-y.left)/y.width*2-1,1-(d.clientY-y.top)/y.height*2),d.pointerType!=="mouse"&&(w=performance.now()+560)},P=()=>{w||e.set(3,3)},q=()=>{const d=Math.max(1,i.clientWidth);o.setPixelRatio(Math.min(window.devicePixelRatio,m.phase>0?1.35:1.6,1550/Math.max(1,d))),o.setSize(d,d,!1)},H=new ResizeObserver(q);function L(d){if(b=0,C||document.hidden||!m.show||(b=requestAnimationFrame(L),d-G<1e3/50&&!m.phase))return;const y=Math.min(.09,(d-G)/1e3);G=d,S+=y,w&&d>w&&(w=0,P());const B=e.x<=1&&e.y<=1;R+=((B?e.x:0)-R)*(1-Math.exp(-y*5)),z+=((B?e.y:0)-z)*(1-Math.exp(-y*5));const{split:g,phase:A,turn:X}=m;n.position.set(A*1.6,1.37+A*1.3+z*.21,11.8+g*1.4-A*2.7),n.lookAt(0,0,0),n.updateMatrixWorld(),u.rotation.y=-.55+Math.sin(S*.47)*.046+R*.185+X+A*1.22,u.rotation.x=-.018-z*.05+g*.1,t[0].position.set(-.4*g,-.1*g,.4*g),t[1].position.set(.25*g,.54*g,-.46*g),t[2].position.set(.42*g,-.23*g,.46*g),t[1].rotation.z=-g*.11,t[2].rotation.z=g*.12,l.updateMatrixWorld();let M=0;if(B){h.setFromCamera(e,n);const N=h.intersectObjects(t,!1)[0];N&&(r.hit.value.copy(N.point),M=1)}r.strength.value+=(M-r.strength.value)*(1-Math.exp(-y*(M?16:6))),E.lift.value=Math.min(1,g*1.25),o.autoClear=!1,E.lift.value<1&&(o.setRenderTarget(p),o.setClearColor(0,0),o.clear(),u.scale.y=-1,u.position.y=-4.05,r.reflected.value=1,o.render(l,n),u.scale.y=1,u.position.y=0,r.reflected.value=0,o.setRenderTarget(null)),o.clear(),o.render(x,V),o.render(l,n),f.isConnected||i.append(f)}const k=()=>{!b&&m.show&&!document.hidden&&(b=requestAnimationFrame(L))},F=new AbortController,v={signal:F.signal,passive:!0};function O(){C||(C=!0,cancelAnimationFrame(b),H.disconnect(),F.abort(),t.forEach(d=>d.geometry.dispose()),T.geometry.dispose(),T.material.dispose(),s.dispose(),p.dispose(),o.dispose(),f.remove())}return f.addEventListener("webglcontextlost",()=>{O(),a()},v),i.addEventListener("pointermove",U,v),i.addEventListener("pointerdown",U,v),i.addEventListener("pointerleave",P,v),i.addEventListener("pointercancel",P,v),document.addEventListener("visibilitychange",k,v),H.observe(i),q(),k(),{dispose:O,play:k}}export{ge as startScene};
