/* Shader source for Twelve billion years: noise, one-time surface bakes, and the runtime materials. */

export const G_HASH = /* glsl */`
const uvec3 UI3 = uvec3(1597334673u, 3812015801u, 2798796415u);
vec3 hash33(vec3 p){ uvec3 q = uvec3(ivec3(p)) * UI3; q = (q.x ^ q.y ^ q.z) * UI3; return vec3(q) * (2.0/4294967295.0) - 1.0; }
float gnoise(vec3 p){ vec3 i = floor(p), f = p - i; vec3 u = f*f*f*(f*(f*6.0-15.0)+10.0);
  float a = dot(hash33(i), f), b = dot(hash33(i+vec3(1,0,0)), f-vec3(1,0,0)), c = dot(hash33(i+vec3(0,1,0)), f-vec3(0,1,0)), d = dot(hash33(i+vec3(1,1,0)), f-vec3(1,1,0)),
        e = dot(hash33(i+vec3(0,0,1)), f-vec3(0,0,1)), g = dot(hash33(i+vec3(1,0,1)), f-vec3(1,0,1)), h = dot(hash33(i+vec3(0,1,1)), f-vec3(0,1,1)), k = dot(hash33(i+vec3(1,1,1)), f-vec3(1,1,1));
  return mix(mix(mix(a,b,u.x),mix(c,d,u.x),u.y),mix(mix(e,g,u.x),mix(h,k,u.x),u.y),u.z); }
float fbm(vec3 p,int oct,float gain){ float s=0.,a=.5; for(int i=0;i<12;i++){ if(i>=oct)break; s+=a*gnoise(p); a*=gain; p=p*2.03+vec3(17.3,-9.1,5.7); } return s; }
float ridge(vec3 p,int oct){ float s=0.,a=.5,w=1.; for(int i=0;i<10;i++){ if(i>=oct)break; float v=clamp(1.-abs(gnoise(p)*1.7),0.,1.); v*=v; s+=a*v*w; w=clamp(v*1.7,0.,1.); a*=.5; p=p*2.07+vec3(31.7,4.9,12.3); } return s; }
vec3 warp(vec3 p,float f,float a){ return p+a*vec3(gnoise(p*f+vec3(11.,0.,0.)),gnoise(p*f+vec3(0.,47.3,0.)),gnoise(p*f+vec3(0.,0.,83.9))); }
`;

/* ---------- one-time bakes into cube maps ---------- */
export const BAKE_VS = `void main(){ gl_Position = vec4(position.xy,0.,1.); }`;
const G_FACE = /* glsl */`
uniform int uFace; uniform float uSize; uniform vec3 uSeed; uniform vec4 uP;
vec3 faceDir(){ vec2 st = gl_FragCoord.xy/uSize; float a = 2.*st.x-1., b = 2.*st.y-1.; vec3 d;
  if(uFace==0) d = vec3(1.,-b,-a); else if(uFace==1) d = vec3(-1.,-b,a); else if(uFace==2) d = vec3(a,1.,b);
  else if(uFace==3) d = vec3(a,-1.,-b); else if(uFace==4) d = vec3(a,-b,1.); else d = vec3(-a,-b,-1.);
  return normalize(d); }
float gRays = 0.;
float craters(vec3 n,float freq,float seed,float dens,float kd){
  vec3 p = n*freq, ip = floor(p); float h = 0.;
  for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){
    vec3 c = ip+vec3(float(i),float(j),float(k)); vec3 r = hash33(c+seed)*.5+.5; vec3 r2 = hash33(c+seed+71.)*.5+.5;
    vec3 q = c+r; float ql = length(q);
    if(r2.x>dens || abs(ql-freq)>.5) continue;
    float rad = mix(.10,.46,r2.y*r2.y); vec3 qc = q/ql;
    float d = acos(clamp(dot(n,qc),-1.,1.))*freq/rad;
    if(d>2.8) continue;
    float flatK = smoothstep(.22,.4,rad);
    float bowl = d<1. ? mix(d*d-1., -.55*smoothstep(1.,.72,d)+.12*exp(-d*d*30.), flatK) : 0.;
    float rim = exp(-pow((d-1.03)/.15,2.))*.34 + smoothstep(2.6,1.,d)*step(1.,d)*.09;
    float fresh = r2.z;
    h += rad*kd*(bowl*.9+rim)*mix(.4,1.,fresh);
    vec3 t = n-qc; float ang = atan(dot(t,cross(qc,vec3(.36,.8,.48))),dot(t,vec3(.36,.8,.48)));
    gRays += step(.88,fresh)*smoothstep(2.8,1.05,d)*step(1.,d)*(.25+.75*pow(abs(sin(ang*5.+r.x*9.)),3.)) + step(.88,fresh)*step(d,1.)*.5;
  } return h; }
`;
const H_EARTH = /* glsl */`
float height(vec3 n,out float aux){
  vec3 s = uSeed; vec3 q = warp(n*1.05+s,1.4,.32);
  float cont = fbm(q*1.3,8,.52)*2.0+gnoise(n*.85+s*1.7)*.55;
  float coast = smoothstep(-.02,.22,cont);
  vec3 qm = warp(n*2.6+s*.7,2.3,.12);
  float mt = ridge(qm*2.2,8);
  float belt = smoothstep(.02,.30,fbm(n*1.9+s+31.,4,.5))+.22;
  float det = fbm(n*22.+s,6,.55);
  float h = .5+cont*.16+coast*(mt*mt*belt*.36+det*.05+.02)+(1.-coast)*(det*.02+ridge(n*5.+s,4)*.03);
  aux = clamp(fbm(warp(n*2.2+s+77.,3.,.2),6,.55)*1.5+.5,0.,1.);
  return h; }
float aux2f(vec3 n){ return clamp(ridge(warp(n*7.+uSeed,5.,.08),6),0.,1.); }`;
const H_MOON = /* glsl */`
float height(vec3 n,out float aux){
  vec3 s = uSeed; gRays = 0.;
  float mare = smoothstep(.02,.16,fbm(n*1.3+s,5,.5)+uP.x);
  float h = .5+fbm(n*2.+s+9.,6,.55)*.10*(1.-.8*mare)-mare*.035;
  float k = 1.-.75*mare;
  h += craters(n,3.,11.,.55,.16)*k;
  h += craters(n,7.,23.,.75,.07)*k;
  h += craters(n,16.,37.,.9,.032)*mix(k,1.,.4);
  h += craters(n,36.,51.,.95,.014);
  h += fbm(n*40.+s,4,.55)*.012;
  aux = mare; return h; }
float aux2f(vec3 n){ float a; height(n,a); return clamp(gRays*.6,0.,1.); }`;
const H_MARS = /* glsl */`
float height(vec3 n,out float aux){
  vec3 s = uSeed; gRays = 0.;
  float dich = smoothstep(-.35,.35,-n.y+fbm(n*1.2+s,4,.5)*.9);
  float h = .44+dich*.10+fbm(warp(n*1.7+s,2.,.2)*1.4,8,.55)*.16;
  vec3 tc = normalize(vec3(.75,.12,.65)); float td = acos(clamp(dot(n,tc),-1.,1.)); h += .12*exp(-td*td*4.);
  for(int i=0;i<4;i++){ vec3 vc = normalize(tc+.34*hash33(vec3(float(i)+3.,7.,1.))); float vd = acos(clamp(dot(n,vc),-1.,1.))/.085;
    h += .11*max(1.-vd,0.)*smoothstep(0.,.14,vd)+.02*exp(-vd*vd); }
  vec3 ca = normalize(cross(tc,vec3(0.,1.,0.))), cb = cross(tc,ca); float along = atan(dot(n,ca),dot(n,tc)), across = asin(clamp(dot(n,cb),-1.,1.))+.05+.03*gnoise(n*9.+s);
  h -= .07*smoothstep(.25,.4,along)*smoothstep(1.15,.9,along)*exp(-pow(across/.022,2.))*(.6+.6*gnoise(n*14.+s));
  h += ridge(n*6.+s,6)*.035*dich;
  float k = mix(.3,1.,dich);
  h += craters(n,4.,13.,.4,.12)*k; h += craters(n,9.,29.,.6,.055)*k; h += craters(n,22.,43.,.8,.022)*k;
  h += fbm(n*30.+s,5,.55)*.014;
  aux = clamp(fbm(warp(n*2.+s+50.,2.5,.3),6,.55)*1.6+.5,0.,1.);
  return h; }
float aux2f(vec3 n){ return clamp(ridge(warp(n*8.+uSeed,5.,.08),6),0.,1.); }`;
const H_VENUS = /* glsl */`
float height(vec3 n,out float aux){
  vec3 s = uSeed; gRays = 0.;
  float c = fbm(warp(n*1.4+s,1.8,.3)*1.3,8,.52)*1.8;
  float hi = smoothstep(.15,.5,c);
  float h = .48+c*.07+hi*(ridge(n*4.+s,7)*.18+.04)+ridge(warp(n*9.+s,4.,.1),5)*.02+fbm(n*26.+s,5,.5)*.012;
  h += craters(n,8.,61.,.25,.04);
  aux = clamp(fbm(n*3.+s+20.,5,.55)*1.5+.5,0.,1.); return h; }
float aux2f(vec3 n){ return clamp(ridge(warp(n*7.+uSeed,5.,.08),6),0.,1.); }`;
const HEIGHTS = { earth: H_EARTH, moon: H_MOON, mars: H_MARS, venus: H_VENUS };
export const bakeHeightFS = kind => `${G_HASH}${G_FACE}${HEIGHTS[kind]}
void main(){ vec3 n = faceDir(); float aux; float h = height(n,aux); gl_FragColor = vec4(h,aux,0.,1.); }`;
export const bakeGradFS = kind => `${G_HASH}${G_FACE}${HEIGHTS[kind]}
uniform samplerCube tH; uniform float uGK, uEps;
void main(){ vec3 n = faceDir(); vec3 t1 = normalize(cross(n, abs(n.y)<.9 ? vec3(0.,1.,0.) : vec3(1.,0.,0.))); vec3 t2 = cross(n,t1);
  float a = textureCube(tH,normalize(n+t1*uEps)).r, b = textureCube(tH,normalize(n-t1*uEps)).r, c = textureCube(tH,normalize(n+t2*uEps)).r, d = textureCube(tH,normalize(n-t2*uEps)).r;
  vec3 G = (t1*(a-b)+t2*(c-d))/(2.*uEps);
  gl_FragColor = vec4(clamp(G*uGK,-1.,1.)*.5+.5, aux2f(n)); }`;
/* Real worlds: the Moon and Mars come from maps (NASA), brought into the same cube maps the invented terrains use, so everything downstream works alike. Longitude 0 lies at -x, east turns with the planet. */
const G_EQ = /* glsl */`
uniform sampler2D tEq; uniform float uLod; uniform vec4 uHm;   // height at 0, height range, slope gain
vec4 eq(vec3 n){ return textureLod(tEq,vec2(atan(n.z,-n.x)/6.2831853+.5,asin(clamp(n.y,-1.,1.))/3.1415927+.5),uLod); }`;
const REAL_AUX = { moon: `float aux2f(vec3 n){ return 0.; } float auxf(vec3 n){ return 0.; }`,
  mars: `float aux2f(vec3 n){ return clamp(ridge(warp(n*8.+uSeed,5.,.08),6),0.,1.); } float auxf(vec3 n){ return clamp(fbm(warp(n*2.+uSeed+50.,2.5,.3),6,.55)*1.6+.5,0.,1.); }` };
export const realHeightFS = kind => `${G_HASH}${G_FACE}${G_EQ}${REAL_AUX[kind]}
void main(){ vec3 n = faceDir(); gl_FragColor = vec4(uHm.x+eq(n).r*uHm.y+fbm(n*60.,5,.6)*.004,auxf(n),0.,1.); }`;
export const realGradFS = kind => `${G_HASH}${G_FACE}${G_EQ}${REAL_AUX[kind]}
uniform float uGK;
void main(){ vec3 n = faceDir(); vec2 t = clamp(eq(n).gb*2.-1.,-.98,.98); vec2 sl = .5*log((1.+t)/(1.-t))*uHm.z;   // the maps keep tanh of the slope
  vec3 E = normalize(vec3(n.z,0.,-n.x)+1e-5), Nn = normalize(cross(n,E)); if(Nn.y<0.) Nn = -Nn;
  gl_FragColor = vec4(clamp((E*sl.x+Nn*sl.y)*uGK,-1.,1.)*.5+.5,aux2f(n)); }`;
export const realColFS = `${G_HASH}${G_FACE}${G_EQ} void main(){ vec3 c = eq(faceDir()).rgb; gl_FragColor = vec4(sqrt(pow(c,vec3(2.2))),1.); }`;   // square root of linear light
export const BAKE_CLOUD_FS = `${G_HASH}${G_FACE}
/* weather: cyclones wind the field up, then large systems, wind-drawn streaks, fine structure and puffy cells are layered */
float field(vec3 n,vec3 s){
  float lat = asin(clamp(n.y,-1.,1.)); vec3 q = n;
  for(int i=0;i<16;i++){ vec3 c = hash33(vec3(float(i),3.,5.)+s); c.y = sign(c.y)*(.42+.42*abs(c.y)); c = normalize(c); float d = acos(clamp(dot(q,c),-1.,1.));
    float a = sign(c.y)*exp(-d*d*15.)*3.6; q = q*cos(a)+cross(c,q)*sin(a)+c*dot(c,q)*(1.-cos(a)); }
  vec3 w = warp(q*2.1+s,3.,.22);
  float big = fbm(w*1.5,5,.55)*1.9;
  float streak = fbm(vec3(w.x,w.y*2.8,w.z)*4.5+s,5,.6)*1.7;
  float fine = fbm(w*9.+s*2.,6,.62)*1.8;
  float cell = clamp(1.-abs(gnoise(w*17.+s))*2.4,0.,1.);
  float al = abs(lat);
  float f = .5+big*.55+streak*.2+fine*.2+(cell-.5)*.14*smoothstep(-.15,.25,big);
  return f+.10*exp(-pow(lat/.13,2.))-.15*exp(-pow((al-.42)/.16,2.))+.12*exp(-pow((al-.95)/.25,2.)); }
void main(){ vec3 n = faceDir(); vec3 z = vec3(n.x*2.5,n.y*11.,n.z*2.5);
  gl_FragColor = vec4(field(n,vec3(3.,7.,11.)), field(n,vec3(41.,13.,29.)), fbm(n*30.,6,.6)*1.6+.5, fbm(warp(z,2.,.25),6,.6)*1.7+.5); }`;

/* ---------- runtime: shared pieces ---------- */
/* Object-space lighting: vL points at the Sun (world origin), vV at the camera. */
/* A giant impact deforms the whole body, as a liquid: a dent at the site, a wave that runs round the globe, and a stretch along the impact axis that rings and dies away. */
const G_DEF = /* glsl */`
uniform vec4 uDef, uDefK, uDefT;   // site and strength; front angle, wave height, dent depth, stretch; a tongue thrown out downrange (direction, height)
uniform float uScr;
uniform sampler2D tSim; uniform mat3 uSimM; uniform float uSimK, uSimR;   // the shape and temperature a simulation gives the body (theia.js): radius, 1000 K, slopes along latitude and longitude
vec2 simUV(vec3 n){ vec3 q = uSimM*n; return vec2(atan(q.y,q.x)*.15915494,acos(clamp(q.z,-1.,1.))*.31830989); }
float defT(vec3 n){ return uDefT.w*exp(-pow(acos(clamp(dot(n,uDefT.xyz),-1.,1.))/.21,2.)); }
float defH(float a){ return uDefK.y*exp(-pow((a-uDefK.x)/.17,2.))-uDefK.z*exp(-pow(a/.45,2.))+uDefK.w*(1.5*cos(a)*cos(a)-.5); }`;
export const BODY_VS = /* glsl */`
varying vec3 vObj, vL, vV;
${G_DEF}
void main(){ vObj = position; vec3 pos = position;
  if(uDef.w>0.){ float a = acos(clamp(dot(normalize(position),uDef.xyz),-1.,1.)); pos *= 1.+uDef.w*(defH(a)+defT(normalize(position))); }
  if(uSimK>0.) pos *= mix(1.,texture2D(tSim,simUV(normalize(position))).r/uSimR,uSimK);
  vec4 wp = modelMatrix*vec4(pos,1.); mat3 M = mat3(modelMatrix);
  vL = normalize(-modelMatrix[3].xyz)*M; vV = (cameraPosition-wp.xyz)*M;
  gl_Position = projectionMatrix*viewMatrix*wp; }`;
const G_TRI = /* glsl */`
uniform sampler2D tDetA;
vec4 tri(vec3 n,float s){ vec3 w = pow(abs(n),vec3(4.)); w /= w.x+w.y+w.z; return texture2D(tDetA,n.zy*s)*w.x+texture2D(tDetA,n.xz*s)*w.y+texture2D(tDetA,n.xy*s)*w.z; }`;
/* Thin exponential atmosphere around a unit sphere: closed-form columns instead of ray marching. */
const G_ATMO = /* glsl */`
uniform vec3 uBeta; uniform float uAH;
float limbCol(float a){ return exp(clamp(-a/uAH,-40.,40.))*sqrt(6.2832*uAH); }
vec3 sunT(vec3 P,vec3 L){ float r = length(P); float cs = dot(P,L)/r; float col;
  if(cs>=0.) col = exp(-max(r-1.,0.)/uAH)*uAH/(cs+.798*sqrt(uAH));
  else { float perp = r*sqrt(max(1.-cs*cs,0.)); col = limbCol(perp-1.)*(.5+.5*smoothstep(0.,.3,-cs)); }
  return exp(-uBeta*col); }`;

/* One small light per grid cell at most: kept with probability pop, a few bright and most faint, never thinner than a pixel (so it does not flicker as the globe turns). */
const G_LAMP = /* glsl */`
float lamp(vec3 n,float S,float r,float pop){ vec3 q = n*S, c = floor(q), h = hash33(c+vec3(7.,3.,5.))*.5+.5; float d = length(q-(c+.5+(h-.5)*.5)), rr = max(r,length(fwidth(q))*.7), b = fract(dot(h,vec3(11.3,1.9,4.7)));
  return step(fract(dot(h,vec3(3.1,5.7,7.3))),pop)*smoothstep(rr,rr*.25,d)*(r*r)/(rr*rr)*(.2+1.8*b*b*b); }`;
export const ROCKY_FS = /* glsl */`
uniform samplerCube tH, tG, tCl;
uniform float uTime,uSea,uRef,uBasin,uLava,uIce,uVeg,uCloud,uHaze,uDust,uDustK,uLights,uBio,uBump,uGK,uSnow,uMare,uRays,uElev,uClMix,uHeatAmt,uGlint,uFlowK;
uniform sampler2D tReal, tRealD; uniform float uReal, uRealLon;   // today's Earth: colour map; land mask and night lights
uniform sampler2D tCr; uniform float uCrOn;   // its relief, from the Moon's Mare Orientale (_dev/tby-blender/crater.py)
uniform vec4 uCr; uniform vec3 uCrK;   // one large crater seen close up: site and radius; formed, molten, filled with water
uniform vec3 uLandA,uLandB,uSeaCol,uHazeCol,uSunE,uVegA,uVegB;
uniform vec4 uImp[8]; uniform float uImpS[8]; uniform vec4 uHeat, uDustF;
uniform mat3 uClRot, uClRot2;
uniform samplerCube tMap; uniform vec4 uMap;   // colour from a real map: how much, gain, and for the Moon how far its dark seas have formed (-1: no seas)
varying vec3 vObj, vL, vV;
${G_HASH}${G_LAMP}${G_TRI}${G_ATMO}
float ang(vec3 a,vec3 b){ return acos(clamp(dot(a,b),-1.,1.)); }
float cloudAt(vec3 n){ float a = textureCube(tCl,uClRot*n).r, b = textureCube(tCl,uClRot2*n).g; return mix(a,b,uClMix); }
${G_DEF}
float crH(float d){ return exp(-pow((d-1.02)/.14,2.))+.5*exp(-d*d*55.)-.9*(1.-smoothstep(.70,.97,d))+.25*smoothstep(3.,1.1,d)*smoothstep(.70,.97,d); }   // crater profile: rim, central peak, floor, apron
void main(){
  vec3 n = normalize(vObj), L = normalize(vL), V = normalize(vV);
  vec2 hs = textureCube(tH,n).rg; float h = hs.r, aux = hs.g;
  vec4 gs = textureCube(tG,n); vec3 G = (gs.rgb*2.-1.)/uGK; float aux2 = gs.a;
  vec4 d1 = tri(n,5.), d2 = tri(n,23.);
  float micro = (d2.r-.5)*.6+(d1.a-.5)*.4;
  float aa = fwidth(h)*1.2+2e-4;
  float land = smoothstep(uSea-aa,uSea+aa,h);
  float elev = clamp((h-max(uSea,uRef))/uElev,0.,1.);
  float depth = clamp((uSea-h)/.11,0.,1.);
  float lat = abs(n.y);
  vec3 N = normalize(n-uBump*G*mix(.04,1.,land)); float simT = 0.;
  if(uSimK>0.){ vec4 st = texture2D(tSim,simUV(n)); vec3 q = uSimM*n; float sl = max(length(q.xy),.12); vec3 et = vec3(q.xy/sl*q.z,-sl), ep = vec3(-q.y,q.x,0.)/sl; N = normalize(N-uSimK*((et*st.b+ep*st.a)/max(st.r,.1))*uSimM); simT = st.g*uSimK; }
  if(uDef.w>0.){ float da = acos(clamp(dot(n,uDef.xyz),-1.,1.)), dd = (defH(da+.03)-defH(da-.03))/.06*uDef.w; vec3 tw = normalize(uDef.xyz-n*dot(uDef.xyz,n)+1e-5); N = normalize(N+tw*dd*1.3); }   // the light follows the wave
  /* rock and regolith */
  vec3 col = mix(uLandA,uLandB,smoothstep(0.,1.,elev*1.2+micro*.5))*(.78+.44*d1.r)*(.86+.28*d2.g);
  col *= mix(1.,.45,uMare*smoothstep(.35,.75,aux)); col *= 1.+uRays*aux2*1.6;
  if(uMap.x>0.){ vec3 mc = textureCube(tMap,n).rgb; mc *= mc; float ml = dot(mc,vec3(.3,.59,.11));
    if(uMap.z>=0.){ float sea = smoothstep(.21,.10,ml); mc = mix(mc,mc*(.30/max(ml,.05))*vec3(1.02,1.,.97),sea*(1.-uMap.z)); }   // before the lava came the basins were as bright as the highlands
    col = mix(col*clamp(ml/.16,.55,1.5),mc*uMap.y*(.9+.2*d2.g),uMap.x); }
  /* dried-out sea floors: pale sediment and salt, darker towards the deepest basins */
  float basin = smoothstep(uRef+.01,uRef-.05,h)*uBasin; col = mix(col,mix(vec3(.50,.44,.36),vec3(.30,.25,.20),smoothstep(uRef-.04,uRef-.2,h))*(.8+.4*d1.r),basin);
  /* climate and vegetation */
  float moist = aux+(d1.g-.5)*.18-.2*exp(-pow((lat-.42)/.17,2.))+.12*exp(-pow(lat/.2,2.));
  float temp = 1.-pow(lat,1.7)*1.1-elev*.6+micro*.1;
  float dry = smoothstep(.52,.36,moist);
  vec3 veg = mix(uVegA,uVegB,smoothstep(.46,.72,moist))*(.75+.5*d1.r);
  float vegAmt = uVeg*(1.-dry)*smoothstep(-.02,.22,temp)*(1.-smoothstep(.5,.85,elev));
  col = mix(col,veg,vegAmt);
  float snow = uSnow*smoothstep(0.,.14,elev-(.78-lat*.95)+micro*.2)*land;
  /* water */
  vec3 sea = mix(uSeaCol*2.3+vec3(0.,.02,.02),uSeaCol,smoothstep(0.,.8,depth));
  sea = mix(sea,vec3(.03,.15,.075)*(.6+.6*d1.g),smoothstep(uBio*.4+.02,uBio*.4-.12,depth)*min(uBio*4.,1.)*.72);   // life spreads out from the shores: a green front that reaches deeper water as uBio rises
  col = mix(sea,col,land);
  float iceLine = mix(1.08,-.4,uIce);
  float ice = smoothstep(iceLine-.03,iceLine+.03,lat+.16*(aux-.5)+micro*.06+elev*.08*land)*step(.001,uIce);
  ice = max(ice,snow);
  col = mix(col,vec3(.72,.78,.86)*(.86+.2*d2.r),ice);
  float wet = (1.-land)*(1.-ice);
  /* the events that show Earth as it is today: NASA's Blue Marble takes the place of the invented continents */
  vec2 rdat = vec2(0.);
  if(uReal>.5){ vec2 ruv = vec2(atan(n.z,-n.x)/6.2831853+uRealLon,asin(clamp(n.y,-1.,1.))/3.1415927+.5), ruvB = vec2(fract(ruv.x+.5),ruv.y);
    vec2 dx = dFdx(ruv), dy = dFdy(ruv); if(abs(dx.x)>.25||abs(dy.x)>.25){ dx = dFdx(ruvB); dy = dFdy(ruvB); }   // no seam where the map wraps round
    vec3 rc = textureGrad(tReal,ruv,dx,dy).rgb; rdat = textureGrad(tRealD,ruv,dx,dy).rg;
    land = smoothstep(.35,.65,rdat.x); elev = 0.; col = rc*1.1; ice = 0.; wet = 1.-land; N = n; }
  /* molten rock: cracks first, then the whole surface */
  vec3 emis = vec3(0.);
  float front = uHeat.w>0. ? smoothstep(uHeat.w,uHeat.w-.3,ang(n,uHeat.xyz)) : 0.;
  float frontEdge = uHeat.w>0. ? exp(-pow((ang(n,uHeat.xyz)-uHeat.w)/.05,2.)) : 0.;
  float lava = clamp(max(uLava+front*uHeatAmt,1.6*smoothstep(2.05,3.1,simT)),0.,1.6);
  if(lava>.001){
    float l1 = min(lava,1.);
    float flow = aux2+micro*.35+.08*sin(uTime*.5+aux*25.);
    if(uFlowK>0.) flow += uFlowK*(.5+1.3*fbm(n*4.+vec3(2.3,7.1,4.9),3,.55));   // bodies whose bake keeps no flow pattern (the Moon keeps its rays there)
    float lo = .95-.62*l1, hi = 1.12-.5*l1; float xx = (flow-lo)/(hi-lo); float crack = clamp(xx,0.,1.); crack = crack*crack*(3.-2.*crack); float peak = clamp(xx-1.,0.,1.);
    vec3 glow = vec3(.95,.13,.015)*crack*1.15+vec3(1.,.52,.14)*peak*peak*3.2+vec3(.2,.015,.0)*l1*smoothstep(.15,.6,flow);
    col = mix(col,vec3(.012,.010,.009)*(.5+d1.r),l1);
    emis += glow*l1*(1.+1.2*max(lava-1.,0.)); wet *= 1.-l1; N = normalize(mix(N,n,crack*l1));
  }
  if(simT>0.){ float sw = fbm(n*2.6+vec3(uTime*.05,3.,7.),4,.55), tt = simT*(1.+.85*sw), pt = .30+1.1*d1.r*d2.g+.5*micro; emis += (vec3(1.,.27,.05)*smoothstep(2.2,3.4,tt)*.75+vec3(1.,.56,.20)*smoothstep(3.4,6.,tt)*.75+vec3(1.,.82,.55)*smoothstep(6.,10.,tt)*1.1)*pt; }
  emis += vec3(1.,.7,.4)*frontEdge*uHeatAmt*5.*(1.-smoothstep(.55,1.5,uHeat.w));
  /* impacts: flash, shock ring, cooling crater */
  for(int i=0;i<8;i++){ float age = uImp[i].w; if(age<0.) continue; float a = ang(n,uImp[i].xyz), sz = uImpS[i];
    float rr = sz*1.5+age*.2*(.5+sz*6.); float ring = exp(-pow((a-rr)/(.006+rr*.04),2.))*exp(-age*1.5);
    float core = exp(-pow(a/sz,2.)); float hot = core*exp(-age*.3);
    emis += vec3(1.,.42,.1)*hot*9.+vec3(1.,.8,.55)*ring*1.3+vec3(1.,.95,.9)*exp(-pow(a/(sz*.7),2.))*exp(-age*3.5)*60.;
    col *= 1.-.75*exp(-pow(a/(sz*1.8),2.)); }
  /* one large impact seen close up: a crater that glows, cools and fills with water */
  float crClear = 0.;
  if(uCr.w>0.&&uCrOn>.5&&dot(n,uCr.xyz)>.8){ vec3 ex = normalize(cross(vec3(0.,1.,0.),uCr.xyz)), ey = cross(uCr.xyz,ex); vec2 q = vec2(dot(n,ex),dot(n,ey)); float ql = max(length(q),1e-5), dc = asin(min(ql,1.))/uCr.w; vec2 dir2 = q/ql, uvc = dir2*dc;
    if(dc<3.2){ float S = .5/3.2; vec2 vt = vec2(dot(V,ex),dot(V,ey))/max(dot(V,n),.25), lt = vec2(dot(L,ex),dot(L,ey))/max(dot(L,n),.12); vec4 k = texture2D(tCr,uvc*S+.5); uvc -= vt*(k.r-.5)*.20; k = texture2D(tCr,uvc*S+.5); float kh = k.r;
      float form = uCrK.x, sh = 1., fl = 1.-smoothstep(.40,.66,dc+(kh-.45)*.8), melt = smoothstep(.50,.40,kh+(d2.r-.5)*.03)*(1.-smoothstep(1.05,1.5,dc)); crClear = smoothstep(3.1,1.7,dc)*form*.92;
      for(int i=1;i<=9;i++){ float t = float(i)*.05*(.8+.4*d2.b); sh = min(sh,1.-smoothstep(.0,.035,texture2D(tCr,(uvc+lt*t)*S+.5).r-kh-t*.42)); }      // the mountains throw shadows
      vec2 sl = atanh(clamp((k.gb-.5)*1.98,-.985,.985))/1.3*form; float lake = uCrK.z>.01 ? smoothstep(-.012,.012,.332+.128*uCrK.z-kh-(d2.r-.5)*.012)*(1.-smoothstep(1.15,1.4,dc))*step(.02,uCrK.z) : 0.;
      N = normalize(mix(N,n,smoothstep(2.9,1.4,dc)*form*.8)-ex*sl.x-ey*sl.y);
      float ray = tri(normalize(vec3(dir2*2.,.35*dc)),1.3).r, ap = smoothstep(3.1,.9,dc);
      vec3 rockC = mix(uLandA,uLandB,smoothstep(.30,.75,kh)*.8+(d2.g-.5)*.5)*(.80+.45*d1.r); rockC = mix(rockC,uLandB*1.18,ap*smoothstep(.45,.75,ray)*.55); rockC = mix(rockC,uLandA*.42*(.8+.5*d2.r),fl*.75);
      col = mix(col,rockC*k.a*mix(.25,1.,sh),ap*form); land = max(land,ap*form); wet *= 1.-ap*form; ice *= 1.-ap*form;
      float lv = uCrK.y, cr2 = tri(n,31.).g*.6+tri(n,67.).r*.4, hot = melt*(.35+1.5*smoothstep(.42,.70,cr2)); float veins = ap*smoothstep(.62,.80,tri(n,19.).r*.6+ray*.45)*smoothstep(2.6,1.,dc);
      emis += (vec3(1.,.24,.035)*hot*1.9+vec3(1.,.55,.18)*melt*pow(max(cr2,0.),4.)*5.*lv+vec3(1.,.26,.05)*veins*1.1*lv)*lv*(.30+lv)*2.2*form;
      col = mix(col,vec3(.02,.016,.014),melt*min(lv*1.8,1.));
      vec3 seaC = mix(uSeaCol*2.9+vec3(0.,.035,.04),uSeaCol*1.2,smoothstep(.0,.10,.332+.128*uCrK.z-kh)); col = mix(col,seaC,lake); emis *= 1.-lake; wet = max(wet,lake); N = normalize(mix(N,n,lake)); } }
  else if(uCr.w>0.&&uCrOn<.5){ vec3 dv = n-uCr.xyz; float dc = length(dv)/uCr.w;
    if(dc<3.4){ dc *= 1.+(tri(n,7.).r-.5)*.2; crClear = smoothstep(3.3,1.7,dc)*uCrK.x*.92;
      float fl = 1.-smoothstep(.70,.97,dc), rim = exp(-pow((dc-1.02)/.14,2.)), apron = smoothstep(3.,1.1,dc)*(1.-fl);
      vec3 rad = normalize(dv-n*dot(dv,n)+1e-5); float dh = (crH(dc+.04)-crH(dc-.04))/.08;
      N = normalize(N-rad*dh*.5*uCrK.x);
      col = mix(col,mix(uLandA,uLandB,.3)*(.45+.3*d2.r),fl*uCrK.x);
      col = mix(col,uLandB*1.2*(.8+.4*d1.g),clamp(rim*.65+apron*.4*(.3+1.3*d2.g),0.,1.)*uCrK.x);
      float lv = uCrK.y, pat = tri(n,38.).g;
      emis += (vec3(1.,.30,.05)*(1.2+3.*smoothstep(.3,.7,pat))*fl+vec3(1.,.5,.15)*rim*.5+vec3(1.,.3,.06)*apron*smoothstep(.5,.8,tri(n,24.).r)*1.4)*lv*(.35+lv)*2.4;
      col = mix(col,vec3(.02,.016,.014),fl*min(lv*1.6,1.));
      float lake = (1.-smoothstep(uCrK.z*.88-.06,uCrK.z*.88,dc))*step(.01,uCrK.z);
      col = mix(col,mix(uSeaCol*2.8+vec3(0.,.03,.035),uSeaCol*1.3,smoothstep(.1,.8,1.-dc)),lake); emis *= 1.-lake; wet = max(wet*(1.-fl*uCrK.x),lake); N = normalize(mix(N,n,lake)); } }
  /* light */
  vec3 Ts = sunT(n,L); vec3 sun = uSunE*Ts;
  float ndl = max(dot(N,L),0.), ndn = dot(n,L);
  float c = 0., cov = 0., csh = 0.;
  if(uCloud>.001){ vec3 Lt = normalize(L-n*ndn+1e-4);
    c = cloudAt(n)+(textureCube(tCl,uClRot*n).b-.5)*.22+(d2.a-.5)*.1; float cs = cloudAt(normalize(n+Lt*.018));
    float th = mix(.95,.30,uCloud); cov = smoothstep(th,th+.34,c); cov = cov*cov*(1.6-.6*cov);
    float cir = smoothstep(.58,.95,textureCube(tCl,uClRot2*n).a+(d1.r-.5)*.2)*.34*smoothstep(.05,.5,uCloud); cov = max(cov,cir*(1.-cov)+cov*.999); cov *= 1.-crClear;
    csh = smoothstep(th,th+.3,cs)*.5*smoothstep(-.05,.3,ndn); }
  vec3 amb = uSunE*(1.-exp(-uBeta*uAH*4.))*.05*smoothstep(-.25,.3,ndn)+uSunE*.0015;
  vec3 lit = col*(sun*ndl*(1.-csh)+amb);
  vec3 Hh = normalize(L+V); float nh = max(dot(normalize(mix(n,N,.25)+(d2.rgb-.5)*.012),Hh),0.);
  float rough = .55+.9*d1.a*d2.g; lit += sun*(pow(nh,150.)*.30+pow(nh,38.)*.13*rough+pow(nh,9.)*.022)*wet*(1.-csh)*(1.-.8*smoothstep(.1,.6,c)*step(.001,uCloud))*smoothstep(0.,.1,ndn)*uGlint;
  lit += sun*pow(nh,40.)*.12*ice*ndl;
  if(uCloud>.001){ float thick = smoothstep(0.,.55,c-mix(.95,.30,uCloud)); vec3 Lt = normalize(L-n*ndn+1e-4); float cl2 = cloudAt(normalize(n+Lt*.007));
    float shade = clamp(.74+(c-cl2)*3.2,.3,1.2)*(.82+.18*thick);
    vec3 cl = mix(vec3(.62,.66,.72),vec3(.82),thick)*(uSunE*sunT(n*1.004,L)*pow(max(ndn,0.),.75)*shade+amb*3.);
    lit = mix(lit,cl,cov*(.5+.5*thick)); emis *= 1.-cov*.85; }
  if(uLights>.001){
    // 1957: light is regional. A few industrial belts and stretches of coast glow; most of the land, the high ground and the far north and south are still dark.
    float region = smoothstep(.0,.12,fbm(n*1.7+vec3(3.1,8.2,1.4),3,.5)), clump = smoothstep(-.04,.12,fbm(n*6.3+vec3(1.7,2.9,6.1),2,.5));
    float coast = 1.-smoothstep(.02,.2,elev);
    float pop = (region*mix(.1,1.,clump)+.07*coast*clump)*(1.-smoothstep(.2,.5,elev))*smoothstep(.76,.44,lat)*land*(1.-ice);
    if(uReal>.5) pop = smoothstep(.02,.2,rdat.y)*land;   // on the real map the lights sit where today's brightest regions are
    float city = lamp(n,44.,.2,pop*.8)+.4*lamp(n,83.,.16,pop); if(uReal>.5) city = city*1.5+.5*lamp(n,131.,.16,pop);
    emis += vec3(1.,.54,.2)*city*uLights*(1.-cov*.8)*smoothstep(.02,-.12,ndn)*4.; }
  /* opaque cloud deck (Venus) and impact winter */
  if(uHaze>.001){ float band = textureCube(tCl,uClRot*vec3(n.x*.55,n.y*1.7,n.z*.55)).r;
    vec3 hz = uHazeCol*(.45+.9*band*band)*(uSunE*sunT(n*1.01,L)*pow(max(ndn,0.),.8)+amb*2.); lit = mix(lit,hz,uHaze); emis *= 1.-uHaze; }
  float dustF = 0., soot = .5, dA = 9.;
  if(uDustF.w>0.){ dA = ang(n,uDustF.xyz); vec3 dq = normalize(n-uDustF.xyz*dot(n,uDustF.xyz)+vec3(1e-5)); float flow = dA*1.1-uDustF.w*.7;
    float st = fbm(dq*3.1+uDustF.xyz*flow,4,.55), bl = fbm(n*4.3+vec3(5.,uDustF.w*.35,2.),4,.55), mixn = mix(bl,st,smoothstep(.15,.6,dA)*.65); soot = smoothstep(-.32,.34,mixn);
    float edge = uDustF.w+.34*mixn; dustF = smoothstep(edge,edge-.30,dA)*uDustK*mix(.62,1.,soot); }
  float dust = max(uDust,dustF);
  if(dust>.001){ float pat = cloudAt(n*vec3(1.,1.3,1.));
    vec3 dcol = uDustF.w>0. ? mix(vec3(.17,.125,.088),vec3(.052,.045,.042),soot)*(.75+.5*pat)*mix(1.,.5,smoothstep(.7,2.4,uDustF.w)) : vec3(.10,.085,.075)*(.5+.9*pat);
    lit = mix(lit,dcol*(sun*pow(max(ndn,0.),.8)+amb),dust*(.8+.2*pat)); emis *= 1.-dust*.6;
    emis += vec3(1.,.4,.12)*exp(-pow((dA-uDustF.w)/.07,2.))*step(.001,uDustF.w)*2.5*(.35+1.1*soot)*exp(-max(uDustF.w-.6,0.)*1.1); }
  /* air between surface and camera */
  float mu = max(dot(n,V),0.); vec3 Tv = exp(-uBeta*uAH/(mu+.798*sqrt(uAH)));
  float ms = dot(-V,L); vec3 ins = uSunE*sunT(n*1.006,L)*(1.-Tv)*.17*(1.+ms*ms);
  gl_FragColor = vec4((lit+emis)*Tv+ins,1.);
}`;

/* Limb glow: the part of the atmosphere seen beyond the planet's edge, drawn on the inside of a shell. */
export const ATMO_VS = /* glsl */`
uniform float uShell; varying vec3 vP, vCam, vL;
void main(){ vec4 wp = modelMatrix*vec4(position,1.); mat3 M = mat3(modelMatrix); float s2 = dot(M[0],M[0]);
  vP = position*uShell; vCam = ((cameraPosition-modelMatrix[3].xyz)*M)/s2*uShell; vL = normalize(-modelMatrix[3].xyz)*M;
  gl_Position = projectionMatrix*viewMatrix*wp; }`;
export const ATMO_FS = /* glsl */`
uniform vec3 uSunE; uniform float uStr;
varying vec3 vP, vCam, vL;
${G_ATMO}
void main(){ vec3 L = normalize(vL); vec3 rd = normalize(vP-vCam); float tc = -dot(vCam,rd); if(tc<0.) discard;
  vec3 Pt = vCam+rd*tc; float b = length(Pt); float a = max(b-1.,0.);
  vec3 tau = uBeta*limbCol(a);
  vec3 Ts = sunT(Pt/b*max(b,1.0008),L);
  float mu = dot(rd,L); float pr = .5*(1.+mu*mu); float g = .78; float pm = (1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.08;
  vec3 c = uSunE*Ts*(1.-exp(-tau))*(pr*.85+pm*min(tau,vec3(1.)))*uStr;
  gl_FragColor = vec4(c,1.); }`;

const G_RING = /* glsl */`
float ringD(float x){ float d = .5+.5*sin(x*71.)*sin(x*27.+1.); d = mix(d,texture2D(tDetA,vec2(x*3.7,.37)).r,.55); d *= .6+.8*texture2D(tDetA,vec2(x*19.,.71)).a;
  d *= smoothstep(0.,.03,x)*smoothstep(1.,.95,x); d *= 1.-.92*smoothstep(.02,.004,abs(x-.615)); d *= 1.-.7*smoothstep(.01,.002,abs(x-.3)); d *= mix(.35,1.,smoothstep(.12,.2,x)); return clamp(d*1.25,0.,1.); }`;
/* Banded giant, after the Ten alien worlds giant: jets, turbulence from the detail texture, storms, ring shadow. */
export const GAS_FS = /* glsl */`
uniform sampler2D tDetA, tGas; uniform float uTime,uStorm,uGlow,uRingOn,uGasK; uniform vec3 uSunE,uC1,uC2,uC3,uPole,uHaze,uRing; uniform vec4 uP, uShock;
varying vec3 vObj, vL, vV;
${G_RING}
vec4 tg(vec2 uv,vec3 n,vec2 k){ float rr = max(dot(n.xz,n.xz),1e-4); vec2 gx = vec2((n.x*dFdx(n.z)-n.z*dFdx(n.x))/rr*.15915*k.x,dFdx(n.y)*k.y), gy = vec2((n.x*dFdy(n.z)-n.z*dFdy(n.x))/rr*.15915*k.x,dFdy(n.y)*k.y); return textureGrad(tDetA,uv,gx,gy); }
${G_DEF}
void main(){ vec3 n = normalize(vObj), L = normalize(vL), V = normalize(vV); float lon = atan(n.z,n.x)*.15915494, lat = asin(clamp(n.y+uScr*.3*sin(lon*18.85+n.y*8.+uTime*.25)*(1.-n.y*n.y),-1.,1.));   // after the blow the bands are stirred
  if(uDef.w>0.){ float da = acos(clamp(dot(n,uDef.xyz),-1.,1.)), dd = (defH(da+.03)-defH(da-.03))/.06*uDef.w; vec3 tw = normalize(uDef.xyz-n*dot(uDef.xyz,n)+1e-5); n = normalize(n+tw*dd*1.3); }   // the light follows the wave
  float jet = sin(lat*uP.x*1.1)*.6; float tm = uTime*uP.z;
  vec4 t1 = tg(vec2(lon*3.+tm*(1.+jet),n.y*1.6),n,vec2(3.,1.6));
  vec4 t2 = tg(vec2(lon*11.-tm*2.*(1.-jet)+t1.r*.12,n.y*6.+t1.a*.05),n,vec2(11.,6.));
  vec4 t3 = tg(vec2(lon*37.+tm*3.,n.y*19.+t2.r*.06),n,vec2(37.,19.));
  float b = lat*uP.x+(t1.r-.5)*uP.y+(t2.r-.5)*uP.y*.45+(t3.r-.5)*.25;
  float band = .5+.5*sin(b*2.); float fine = .5+.5*sin(b*6.3+t2.g*3.);
  vec3 col = mix(uC1,uC2,smoothstep(.2,.8,band)); col = mix(col,uC3,smoothstep(.55,.95,fine)*.45);
  col *= .86+.28*t2.g+.16*(t3.r-.5);
  if(uGasK>0.){ vec2 gu = vec2(lon+.5,lat*.31830989+.5); gu += (vec2(t2.r,t2.a)-.5)*vec2(.0035,.0022)+vec2(sin(gu.y*60.)*.0012*sin(uTime*.05),0.);
    vec2 gb = vec2(fract(gu.x+.5),gu.y), dx = dFdx(gu), dy = dFdy(gu); if(abs(dx.x)>.25||abs(dy.x)>.25){ dx = dFdx(gb); dy = dFdy(gb); }
    vec3 gc = textureGrad(tGas,gu,dx,dy).rgb; band = mix(band,smoothstep(.12,.75,dot(gc,vec3(.33))),uGasK); col = mix(col,gc*(.95+.1*t3.r),uGasK); }
  vec2 q = (vec2(fract(lon+.31)-.5,lat+.36))/vec2(.035,.07); float st = exp(-dot(q,q)*1.4)*uStorm*(1.-uGasK); col = mix(col,uC3*vec3(1.1,.7,.55),st*.8);
  float cell = smoothstep(.2,.05,t2.b)*smoothstep(.5,.7,band)*.35*(1.-uGasK); col = mix(col,vec3(1.),cell*.5);
  col = mix(col,uPole,smoothstep(.7,1.2,abs(lat))*(1.-.7*uGasK));
  float nd = dot(n,L); float lit = smoothstep(-.06,.22,nd)*pow(clamp(nd,0.,1.)*.75+.25,.7);
  float sh = 1.; float t = -n.y/L.y;
  if(t>0. && uRingOn>0.){ vec3 hp = n+L*t; float x = (length(hp.xz)-uRing.x)/(uRing.y-uRing.x); if(x>0.&&x<1.) sh = 1.-uRing.z*uRingOn*ringD(x); }
  float mu = clamp(dot(n,V),0.,1.); col *= .55+.45*pow(mu,.5); float fr = pow(1.-mu,3.5);
  vec3 o = (col*lit*sh*uP.w+uHaze*fr*lit*.55)*uSunE;
  o += uGlow*vec3(1.,.32,.08)*(.5+1.8*t2.g*band);
  if(uShock.w>0.){ float a = acos(clamp(dot(n,uShock.xyz),-1.,1.)); o += vec3(.7,.9,1.)*(exp(-pow((a-uShock.w)/.06,2.))*5.+exp(-a*a*30.)*exp(-uShock.w*3.)*40.)*exp(-uShock.w*.9); }
  gl_FragColor = vec4(o,1.); }`;
export const RING_VS = /* glsl */`
uniform float uUnit; varying vec3 vO, vL, vV;
void main(){ vO = position/uUnit; vec4 wp = modelMatrix*vec4(position,1.); mat3 M = mat3(modelMatrix); vL = normalize(-modelMatrix[3].xyz)*M; vV = (cameraPosition-wp.xyz)*M;
  gl_Position = projectionMatrix*viewMatrix*wp; }`;
export const RING_FS = /* glsl */`
uniform sampler2D tDetA; uniform vec3 uSunE,uRing,uC1,uC2; uniform float uGain,uGrow,uOpacity;
varying vec3 vO, vL, vV;
${G_RING}
void main(){ vec3 L = normalize(vL), V = normalize(vV); float x = (length(vO.xz)-uRing.x)/(uRing.y-uRing.x); float d = ringD(x);
  d *= smoothstep(uGrow*.62+.03,uGrow*.62,abs(x-.45));
  float b = dot(vO,L), c = dot(vO,vO)-1., disc = b*b-c; float sh = (b<0.) ? 1.-smoothstep(0.,.06,disc) : 1.;
  float side = L.y*V.y>0. ? 1. : .32; float fw = pow(max(dot(-V,L),0.),6.)*.8;
  vec3 col = mix(uC1,uC2,texture2D(tDetA,vec2(x*2.3,.13)).g)*(.03+sh)*uGain*(.7+.3*d)*(side+fw)*uSunE*(.35+.65*abs(L.y)*2.);
  gl_FragColor = vec4(col,d*uRing.z*uOpacity); }`;

export const SUN_FS = /* glsl */`
uniform float uTime,uCell,uBright,uGiant; uniform vec3 uCol;
varying vec3 vObj, vL, vV;
${G_HASH}
vec2 cells(vec3 p){ vec3 ip = floor(p), f = p-ip; float a = 9., b = 9.; for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec3 o = vec3(float(i),float(j),float(k)); vec3 d = o+hash33(ip+o)*.42+.5-f; float l = dot(d,d); if(l<a){ b = a; a = l; } else if(l<b) b = l; } return sqrt(vec2(a,b)); }
void main(){ vec3 n = normalize(vObj); vec3 V = normalize(vV); float mu = clamp(dot(n,V),0.,1.), t = uTime*.06;   // clamped at 1 as well: rounding can carry it just past, and the power of a negative number below is not a number
  vec3 c = vec3(0.);
  if(uGiant<.999){ vec3 p = n*uCell; float g = fbm(p+vec3(0.,t,0.),4,.55)*1.6+.5; float g2 = gnoise(p*4.3+t*3.)*.5+.5;
    float spots = smoothstep(.34,.2,fbm(n*2.3+vec3(t*.2),3,.5)*1.6+.5)*(1.-uGiant);
    c = uCol*(.45+.75*g+.25*g2)*(1.-.6*spots); }
  if(uGiant>0.){ vec3 q = warp(n*2.6+vec3(0.,t*.35,0.),1.7,.30); vec2 w = cells(q); float lane = smoothstep(.02,.34,w.y-w.x), heart = smoothstep(.75,.1,w.x);   // rising in the hearts of the cells, sinking in the lanes
    vec2 w2 = cells(warp(n*8.5+vec3(t*.6),4.,.10)); float fine = smoothstep(0.,.4,w2.y-w2.x)*.5+.5*gnoise(n*26.+t*2.)+.25;
    float hot = .34+.46*lane+.34*heart*lane+.20*(fine-.5)+.22*fbm(n*1.4+vec3(t*.1,4.,1.),3,.5);
    vec3 cg = uCol*mix(vec3(1.,.44,.26),vec3(1.15,1.12,1.05),clamp(hot,0.,1.15))*(.30+.85*hot); c = mix(c,cg,uGiant); }
  c = mix(c,c*vec3(1.,.62,.36),pow(1.-mu,2.2)*.75);
  c *= (.38+.62*pow(mu,.6))*uBright;
  gl_FragColor = vec4(c,1.); }`;

export const UV_VS = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
export const SPRITE_FS = /* glsl */`
uniform vec3 uCol; uniform float uAlpha,uStreak; varying vec2 vUv;
void main(){ vec2 q = (vUv-.5)*2.; float r = length(q); float a = pow(max(1.-r,0.),4.)*.6+.6*exp(-r*14.);
  a += uStreak*exp(-abs(q.y)*60.)*pow(max(1.-abs(q.x),0.),3.)*.35;
  gl_FragColor = vec4(uCol*a*uAlpha,1.); }`;
export const GALAXY_FS = /* glsl */`
uniform float uAlpha; uniform sampler2D tDetA; varying vec2 vUv;
void main(){ vec2 p = (vUv-.5)*2.; float ca = cos(.62), sa = sin(.62); p = vec2(ca*p.x-sa*p.y,sa*p.x+ca*p.y); p.y *= 2.9;
  float r = length(p); float th = atan(p.y,p.x);
  float core = exp(-r*r*90.); float bulge = exp(-r*11.); float disk = exp(-r*2.7);
  float sp = th-8.5*log(r+.04); float arm = .5+.5*cos(2.*sp);
  vec4 d = texture2D(tDetA,vec2(sp*.159*2.,r*2.2)); vec4 d2 = texture2D(tDetA,p*3.1);
  float arms = disk*(.25+1.3*arm*arm*(.35+d.r)); float lanes = 1.-.7*smoothstep(.45,.75,d.g)*arm*smoothstep(.05,.3,r);
  float knots = smoothstep(.25,.05,d2.b)*arm*disk*3.;
  vec3 col = vec3(1.,.86,.62)*(core*5.+bulge*1.4)+(vec3(.5,.66,1.)*arms*.9+vec3(1.,.5,.6)*knots*.25)*lanes;
  col *= smoothstep(1.,.7,r);
  gl_FragColor = vec4(col*uAlpha,1.); }`;
export const SKY_FS = /* glsl */`
uniform sampler2D tSky; uniform float uK,uOn; varying vec3 vObj;
void main(){ vec3 d = normalize(vObj); vec3 c = textureLod(tSky,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5),0.).rgb;
  c = pow(c,vec3(2.2)); gl_FragColor = vec4(c*uK*uOn,1.); }`;
export const SKY_VS = `varying vec3 vObj; void main(){ vObj = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`;

export const LIMIT = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  // one invalid pixel would be spread over the whole picture by the glow, as a dark flash: it is replaced by its neighbour
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    bool bad(vec3 c){ return any(equal(floatBitsToUint(c)&uvec3(0x7f800000u),uvec3(0x7f800000u))); }   // asked of the bits: compilers may drop isnan()
    void main(){ vec4 c = texture2D(tDiffuse,vUv); if(bad(c.rgb)){ c = texture2D(tDiffuse,vUv+3./vec2(textureSize(tDiffuse,0))); if(bad(c.rgb)) c = vec4(0.,0.,0.,1.); } float l = max(c.r,max(c.g,c.b)); if(l>5.) c.rgb *= (5.+(1.-exp(-(l-5.)/6.))*4.)/l; gl_FragColor = c; }`,
};
export const GRADE = {
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uVig: { value: .3 }, uGrain: { value: .02 }, uFade: { value: 1 }, uFlash: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime,uVig,uGrain,uFade,uFlash; varying vec2 vUv;
    float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
    void main(){ vec3 c = texture2D(tDiffuse,vUv).rgb; vec2 q = vUv-.5; c *= 1.-uVig*dot(q,q)*2.2;
      c = mix(c,vec3(1.,.96,.9),uFlash);
      float n = h(gl_FragCoord.xy+fract(uTime)*97.)-.5; c += n*uGrain*(.4+.6*(1.-dot(c,vec3(.333)))); c += (h(gl_FragCoord.yx+11.)-.5)/255.;
      gl_FragColor = vec4(c*uFade,1.); }`,
};
