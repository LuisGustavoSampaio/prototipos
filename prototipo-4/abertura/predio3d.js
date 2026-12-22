// ---------- O prédio em 3D: 200 andares de vidro espelhado, desenhada na placa de vídeo em baixa resolução ----------
// 1 unidade = 1 andar. O reflexo é calculado de verdade: cada janela devolve o céu, o sol e os prédios vizinhos.
const Predio3D = (() => {
  const ANDARES = 200, FRENTE = 11, TELA = .41421;            // TELA = tangente de metade do campo de visão (45 graus)
  const VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `#version 300 es
precision highp float;
out vec4 saida;
uniform vec2 R; uniform vec3 C, A; uniform float T, sala, nevoa, brilho; uniform sampler2D tx;
const float H=200., B=11., RC=4.5, PW=1.4;
const vec3 SOL=vec3(-.2937,.2060,.9335);
// vizinhos: centro x, centro z, meia largura, altura. Os de z positivo ficam atrás da câmera e só aparecem no reflexo
const int NV=11;
const vec4 V[NV]=vec4[NV](vec4(-44.,86.,13.,168.),vec4(9.,104.,11.,122.),vec4(46.,92.,15.,186.),vec4(-88.,70.,16.,104.),vec4(92.,64.,14.,140.),
  vec4(-52.,-34.,13.,128.),vec4(47.,-46.,14.,152.),vec4(-12.,-78.,12.,96.),vec4(-96.,-66.,18.,160.),vec4(98.,-84.,17.,112.),vec4(24.,-120.,15.,172.));
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*ru(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 ceu(vec3 d){
  float y=max(d.y,0.);vec3 c=mix(vec3(.66,.84,.97),vec3(.20,.52,.90),pow(y,.42));c=mix(c,vec3(.04,.22,.62),smoothstep(.18,.95,y));
  if(d.y>.015){vec2 q=d.xz/(d.y+.16)*1.15;float f=fbm(q+vec2(T*.012,0.));c=mix(c,vec3(.97,.985,1.),smoothstep(.50,.74,f)*smoothstep(.015,.22,d.y)*.88);}
  float s=max(dot(d,SOL),0.);c+=vec3(1.,.86,.62)*(pow(s,900.)*2.2+pow(s,40.)*.32+pow(s,6.)*.10);return c;}
vec3 bruma(vec3 c,float t){return mix(c,vec3(.62,.79,.93),1.-exp(-t*.0021));}
vec3 chao(vec3 p,float t){
  vec2 g=p.xz/13.,i=floor(g),f=fract(g);float rua=step(f.x,.2)+step(f.y,.2),k=h1(i);
  vec3 c=mix(vec3(.30,.38,.46),vec3(.52,.58,.62),k);vec2 s=fract(g*3.);c*=.82+.3*h1(floor(g*3.)+3.);c=mix(c,vec3(.20,.42,.30),step(.86,k));
  if(rua>0.){c=vec3(.16,.19,.24);float fx=step(abs(f.x-.1),.008)+step(abs(f.y-.1),.008);c=mix(c,vec3(.8,.78,.6),fx*step(.5,fract(p.x*.3+p.z*.3))*step(t,70.));}
  float d=max(abs(p.x),abs(p.z));if(d<19.){vec2 q=abs(fract(p.xz/2.)-.5);c=mix(vec3(.60,.65,.70),vec3(.48,.54,.60),step(.46,max(q.x,q.y))*step(t,60.));}
  return c;}
// caixa alinhada aos eixos
float caixa(vec3 o,vec3 d,vec3 c,vec3 h,out vec3 n){vec3 m=1./d,k=abs(m)*h,q=m*(o-c),a=-q-k,b=-q+k;float e=max(max(a.x,a.y),a.z),f=min(min(b.x,b.y),b.z);n=vec3(0);if(e>f||f<0.||e<0.)return -1.;n=-sign(d)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return e;}
// tudo que existe em volta: é isto que as janelas refletem
vec3 volta(vec3 o,vec3 d,float pix){
  float t=1e5;vec3 n=vec3(0),nn;int qual=-1;
  for(int i=0;i<NV;i++){vec4 v=V[i];float e=caixa(o,d,vec3(v.x,v.w*.5,v.y),vec3(v.z,v.w*.5,v.z),nn);if(e>0.&&e<t){t=e;n=nn;qual=i;}}
  float g=d.y<0.?-o.y/d.y:1e6;if(g<t){vec3 p=o+d*g;return bruma(chao(p,g),g);}
  if(qual<0)return ceu(d);
  vec3 p=o+d*t;float id=float(qual);if(n.y>.5)return bruma(vec3(.45,.52,.58),t);
  float u=abs(n.x)>.5?p.z:p.x;vec2 w=vec2(u/2.4,p.y/(1.+.5*h1(vec2(id,2.))));vec2 f=abs(fract(w)-.5);float fp=t*pix;
  vec3 r=reflect(d,n);r.y=abs(r.y);vec3 c=ceu(r)*mix(vec3(.30,.48,.74),vec3(.52,.66,.80),h1(vec2(id,5.)));c*=mix(1.,.72+.28*step(.35,h1(floor(w)+id)),clamp(.75-fp*1.1,0.,1.));
  float l=max(smoothstep(.40,.46,f.y),smoothstep(.43,.48,f.x));c=mix(c,vec3(.05,.10,.20),l*.62*clamp(1.3-fp*1.5,.15,1.));
  c*=n.z>.5?1.:abs(n.x)>.5?.80:.62;return bruma(c,t);}
float sdp(vec2 p){vec2 q=abs(p)-(B-RC);return length(max(q,0.))+min(max(q.x,q.y),0.)-RC;}
float pega(vec3 o,vec3 d,out vec3 n,out bool teto){
  teto=false;n=vec3(0);float L=length(d.xz);if(L<1e-4)return -1.;vec2 e=d.xz/L;float t=0.;bool ok=false;
  for(int i=0;i<56;i++){float s=sdp(o.xz+e*t);if(s<.0015){ok=true;break;}t+=s;if(t>420.)break;}if(!ok)return -1.;
  t/=L;vec3 p=o+d*t;if(p.y>H){if(d.y>=0.)return -1.;float k=(H-o.y)/d.y;if(sdp((o+d*k).xz)<0.){teto=true;n=vec3(0,1,0);return k;}return -1.;}if(p.y<0.)return -1.;
  vec2 q=abs(p.xz)-(B-RC),s=sign(p.xz);n=q.x>0.&&q.y>0.?vec3(normalize(q)*s,0.).xzy:q.x>q.y?vec3(s.x,0,0):vec3(0,0,s.y);return t;}
float arco(vec3 p){float a=B-RC;vec2 q=abs(p.xz)-a;float s=p.x<0.?-1.:1.;if(p.z>0.&&q.x<=0.)return p.x;if(p.z>0.&&q.y>0.)return s*(a+RC*atan(q.x,q.y));return s*(a+RC*1.5708+(a-p.z));}
float faixa(float d,float w,float px){return clamp((w-d)/px+.5,0.,1.)*min(1.,2.*w/px);}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.*${TELA};vec3 z=normalize(A-C),x=normalize(cross(z,vec3(0,1,0))),y=cross(x,z),d=normalize(z+x*uv.x+y*uv.y);float pix=2.*${TELA}/R.y;
  vec3 n,col;bool teto;float t=pega(C,d,n,teto);
  // casa de máquinas e antena no topo
  vec3 nm;float e1=caixa(C,d,vec3(0,H+1.6,-1),vec3(5.5,1.6,4.5),nm),e2;vec3 n2;e2=caixa(C,d,vec3(0,H+10.,-1),vec3(.28,8.,.28),n2);
  float cx=-1.;vec3 nc=vec3(0);if(e1>0.){cx=e1;nc=nm;}if(e2>0.&&(cx<0.||e2<cx)){cx=e2;nc=n2+vec3(0,9,0);}
  if(cx>0.&&(t<0.||cx<t)){vec3 p=C+d*cx;bool mas=nc.y>5.;col=mas?mix(vec3(.80,.84,.88),vec3(.86,.22,.18),step(.5,fract(p.y*.25))):vec3(.42,.52,.62)*(nc.y>.5?1.25:nc.z>.5?1.:.7);if(!mas&&nc.y<.5)col*=.8+.2*step(.3,fract(p.y*2.));}
  else if(t<0.)col=volta(C,d,pix);
  else if(teto){vec3 p=C+d*t;float r=length(p.xz-vec2(0,6.4));col=vec3(.50,.58,.64);col=mix(col,vec3(.36,.44,.52),step(sdp(p.xz),-.6)*.55);col=mix(col,vec3(.95,.80,.30),faixa(abs(r-2.6),.16,t*pix*2.));}
  else{
    vec3 p=C+d*t;float u=arco(p),pu=u/PW+.5,ip=floor(pu),fu=fract(pu),iv=floor(p.y),fv=fract(p.y);
    float cosu=max(abs(dot(d,n)),.12),pxu=t*pix/cosu/PW,pxv=t*pix/max(length(d.xz),.2);
    // cada vidro fica um tiquinho torto: é o que quebra o reflexo em pedaços
    vec3 tg=normalize(vec3(n.z,0,-n.x));vec2 id=vec2(ip,iv);float fino=clamp(.30/max(pxu,pxv),0.,1.);
    vec3 nv=normalize(n+fino*(tg*((h1(id)-.5)*.030+(fu-.5)*.016)+vec3(0,1,0)*((h1(id+9.7)-.5)*.026+(fv-.5)*.020)));
    vec3 r=reflect(d,nv);if(dot(r,n)<.01)r=normalize(r+n*.03);vec3 ref=volta(p+n*.02,r,pix*2.);
    float fr=.80+.20*pow(1.-abs(dot(d,n)),3.);col=mix(vec3(.01,.06,.17),ref*vec3(.60,.80,1.02),fr);col*=.93+.14*h1(id+31.)*fino+.03;
    float laje=faixa(abs(fv-.06),.075,pxv)+faixa(abs(fv-1.06),.075,pxv);col=mix(col,col*.42+vec3(.0,.012,.04),clamp(laje,0.,1.)*.9);
    if(mod(iv,40.)==39.){float ve=.6+.4*step(.5,fract(p.y*5.));col=mix(vec3(.10,.15,.23)*mix(1.,ve,fino)*1.4,col,.16);}
    bool cara=n.z>.99;
    if(iv==0.){vec3 q=vec3(.98,.80,.52)*(.55+.45*smoothstep(1.,.2,fv));col=mix(col,q,cara&&abs(u)<8.?.62:.25);if(cara&&abs(u)<.7*3.)col=mix(col,vec3(.30,.20,.14),faixa(abs(abs(fract(u/.7)-.5)-.5),.08,pxu*2.)*.8);}
    // a sala do segundo andar: o vidro deixa ver por dentro quando a câmera chega perto
    if(cara&&iv==1.&&abs(p.x)<2.1&&sala>0.){
      vec3 a=p+d*(1.5/-d.z),b=p+d*(.3/-d.z);vec2 ta=vec2(clamp(a.x/4.2+.5,.002,.998),clamp(a.y-1.,.0,.999)),tb=vec2(b.x/4.2+.5,b.y-1.);
      vec3 s=texture(tx,vec2(ta.x*504./512.,(1.-ta.y)*120./256.)).rgb;s*=a.y>1.995?.75:1.;vec4 f=tb.y>0.&&tb.y<1.&&tb.x>0.&&tb.x<1.?texture(tx,vec2(tb.x*504./512.,(120.+(1.-tb.y)*120.)/256.)):vec4(0);s=mix(s,f.rgb,step(.5,f.a));
      float faix=smoothstep(.10,.0,abs(p.x*.8+p.y-1.02))*.10+smoothstep(.05,.0,abs(p.x*.8+p.y-.72))*.08;col=mix(col,s+faix,sala*step(.08,fv));}
    float cai=faixa(min(fu,1.-fu),.030,pxu);col=mix(col,vec3(.015,.035,.09),cai*.86);
    // o quadrado da empresa no alto
    if(cara){vec2 q=abs(vec2(p.x,p.y-191.));float m=max(q.x,q.y);if(m<5.2&&m>2.9)col=mix(vec3(.96,.97,.95),col,cai*.25);}
    col=bruma(col,t*.6);
  }
  // estrela do sol refletido na fachada
  vec3 sr=vec3(SOL.xy,-SOL.z);float sz=dot(sr,z);
  if(sz>.2&&brilho>0.){vec2 s=vec2(dot(sr,x),dot(sr,y))/sz;vec3 ns;bool tt;float th=pega(C,sr,ns,tt);if(th>0.&&!tt&&ns.z>.97){vec3 ph=C+sr*th;float vis=1.;vec3 q;for(int i=0;i<5;i++){vec4 v=V[i];if(caixa(ph,SOL,vec3(v.x,v.w*.5,v.y),vec3(v.z,v.w*.5,v.z),q)>0.)vis=0.;}
    vec2 e=uv-s;float l=length(e),k=exp(-l*17.)*1.0+exp(-l*70.)*1.5;for(int i=0;i<4;i++){float a=.35+float(i)*.7854;vec2 w=vec2(cos(a),sin(a));k+=exp(-abs(dot(e,w))*(i%2==0?230.:330.))*exp(-l*(i%2==0?5.5:10.))*.85;}col+=vec3(1.,.93,.80)*k*vis*brilho*.78;}}
  // nuvem que a câmera atravessa
  if(nevoa>0.){float f=fbm(uv*3.2+vec2(T*.25,-C.y*.11))*.75+fbm(uv*8.+vec2(T*.5,-C.y*.22))*.25;col=mix(col,vec3(.93,.96,.99),clamp(nevoa*(f*1.9-.12),0.,.94));}
  // pontilhado e poucas cores, pra combinar com o pixel art
  col=pow(clamp(col,0.,1.),vec3(1.06));ivec2 g=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float by=(float(m[g.y*4+g.x])+.5)/16.;col=floor(col*17.+by)/17.;saida=vec4(col,1.);
}`;
  let gl, P, U = {}, tex, W = 0, H = 0;
  function inicia(cv) {
    gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl) return false;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
    try { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(P)); } catch (e) { console.error(e); return false; }
    gl.useProgram(P); const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const n of ['R', 'C', 'A', 'T', 'sala', 'nevoa', 'brilho', 'tx']) U[n] = gl.getUniformLocation(P, n);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return true;
  }
  const mist = (a, b, t) => a + (b - a) * t, liso = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  // q em segundos; a altura vem da câmera 2D, então as duas versões passam pelos mesmos andares juntas
  function camera(q) {
    const k = Predio2D.camera(q), y = k.y, e = k.e, retrato = Math.max(0, Math.min(1, (1.2 - W / H) / .7)), topo = liso(168, 201, y), base = liso(34, 3.4, y), zFim = 10.7 + (H / 120) / (2 * TELA), der = Math.min(1, q / 4);
    const x = mist(mist(mist(13.5, 19 + der * 1.6, topo), 7, base), 0, liso(0, .8, e)), z = mist(mist(mist(33 + 9 * retrato, 47 + 16 * retrato - der * 1.5, topo), 27 + 6 * retrato, base), zFim, e);
    return { C: [x, y + mist(mist(0, 9.5, topo), 1.2, base) * (1 - e), z], A: [mist(mist(-1.5, -1, topo), 0, base), y + mist(mist(-1.2, -5.5, topo), 1.0, base) * (1 - e), mist(0, 10.7, e)], andar: k.andar, sala: liso(.30, .72, e), nevoa: Math.exp(-Math.pow((y - 152) / 11, 2)) * .95, brilho: (1 - base) * .9 + .1 };
  }
  function tamanho(cv, w, h) { W = cv.width = w; H = cv.height = h; gl.viewport(0, 0, w, h); }
  function sala(cv) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); }
  function pinta(q, t) { const c = camera(q); gl.uniform2f(U.R, W, H); gl.uniform3fv(U.C, c.C); gl.uniform3fv(U.A, c.A); gl.uniform1f(U.T, t); gl.uniform1f(U.sala, c.sala); gl.uniform1f(U.nevoa, c.nevoa < .02 ? 0 : c.nevoa); gl.uniform1f(U.brilho, c.brilho); gl.uniform1i(U.tx, 0); gl.drawArrays(gl.TRIANGLES, 0, 3); return c; }
  return { inicia, tamanho, sala, pinta };
})();
