// ---------- O prédio em 3D: 200 andares de vidro espelhado, desenhado na placa de vídeo ----------
// 1 unidade = 1 andar. Cada vidro devolve de verdade o céu, o sol, os prédios vizinhos e a rua.
const Predio3D = (() => {
  const TELA = .41421;                                   // tangente de metade do campo de visão (45 graus)
  const VERT = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FRAG = `#version 300 es
precision highp float;precision highp int;
out vec4 saida;
uniform vec2 R;uniform vec3 C,X,Y,Z,estrela;uniform int um;uniform float T,sala,ouro;uniform vec3 lupa;uniform vec4 perto;uniform sampler2D tx;
// um: vale sempre 1. Como o compilador não sabe disso, ele mantém os laços em vez de copiar tudo por extenso
// perto: x = topo do prédio, y = gôndola, z = nuvens, w = rua (0 desliga e economiza)
const float H=200.,G=-.9,B=11.,RC=4.5,PW=1.4;
const vec3 SOL=vec3(-.2937,.2060,.9335);
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.52;for(int i=0;i<4;i++){s+=a*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
#ifdef ALTO
float nuv(vec2 p){float s=.56*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;s+=.28*ru(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;return s+.14*ru(p);}
#endif
// quanto de uma linha de meia-largura w cabe num pixel de tamanho px
float cobre(float a,float b,float x,float px){return clamp((min(b,x+px*.5)-max(a,x-px*.5))/px,0.,1.);}
float faixa(float d,float w,float px){return cobre(-w,w,d,px);}

// ---- céu de manhã cedo: azul fundo em cima, quente do lado do sol
vec3 ceuLiso(vec3 d){float y=max(d.y,0.),s=max(dot(d,SOL),0.),l=dot(normalize(d.xz+vec2(1e-5)),vec2(-.3001,.9539));
  vec3 c=mix(mix(vec3(.60,.76,.91),vec3(1.,.79,.55),smoothstep(-.1,1.,l)),vec3(.14,.45,.87),smoothstep(0.,.27,y));c=mix(c,vec3(.03,.15,.50),smoothstep(.20,.92,y));
  return c+vec3(1.,.66,.36)*(pow(s,26.)*.30+pow(s,5.)*.10);}
vec3 ceu(vec3 d){vec3 c=ceuLiso(d);
  if(d.y>.012){vec2 q=d.xz/(d.y+.17)*1.25+vec2(T*.010,1.7);float f=fbm(q),g=fbm(q+vec2(-.09,.24)),a=smoothstep(.47,.70,f)*smoothstep(.012,.15,d.y);
    c=mix(c,mix(vec3(.58,.70,.88),vec3(1.,.95,.86),clamp(.55+(f-g)*2.8,0.,1.)),a*.94);}
  float s=max(dot(d,SOL),0.);return c+vec3(1.,.90,.70)*(pow(s,1400.)*3.+pow(s,130.)*.45);}
vec3 bruma(vec3 c,float t,vec3 d){float l=dot(normalize(d.xz+vec2(1e-5)),vec2(-.3001,.9539));return mix(c,mix(vec3(.60,.76,.90),vec3(.98,.82,.62),smoothstep(.1,1.,l)*.7),1.-exp(-t*.0022));}

// ---- formas. v é o inverso da direção do raio, calculado uma vez por raio
vec3 inverso(vec3 d){return 1./(d+step(abs(d),vec3(1e-6))*1e-6);}
float caixa(vec3 o,vec3 v,vec3 c,vec3 h,out vec3 n){vec3 k=abs(v)*h,q=v*(o-c),a=-q-k,b=-q+k;float e=max(max(a.x,a.y),a.z),f=min(min(b.x,b.y),b.z);n=-sign(v)*step(a.yzx,a.xyz)*step(a.zxy,a.xyz);return e>f||e<0.?-1.:e;}
bool toca(vec3 o,vec3 v,vec3 c,vec3 h){vec3 k=abs(v)*h,q=v*(o-c),a=-q-k,b=-q+k;float f=min(min(b.x,b.y),b.z);return max(max(a.x,a.y),a.z)<=f&&f>0.;}
float bola(vec3 o,vec3 d,vec3 c,float r){vec3 q=o-c;float b=dot(q,d),k=b*b-dot(q,q)+r*r;return k<0.?-1.:-b-sqrt(max(k,0.));}
float sdr(vec2 p,float b,float r){vec2 q=abs(p)-(b-r);return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// prisma de cantos redondos: o corpo do prédio
float prisma(vec3 o,vec3 d,vec3 v,float b,float rc,float y0,float y1,out vec3 n,out bool tampa){
  vec2 e=d.xz,m=v.xz,k=abs(m)*b,q=m*o.xz,a=-q-k,f=-q+k;float t=max(a.x,a.y);bool ok=t<=min(f.x,f.y)&&t>=0.;
  vec2 p=o.xz+e*t,s=sign(p),w=abs(p)-(b-rc),c=s*(b-rc),u=o.xz-c;float A=dot(e,e),K=dot(u,e),D=K*K-A*(dot(u,u)-rc*rc),tc=(-K-sqrt(max(D,0.)))/A;bool canto=w.x>0.&&w.y>0.;
  ok=ok&&(!canto||D>=0.);t=canto?tc:t;vec2 h=(o.xz+e*tc-c)/rc;n=canto?vec3(h.x,0.,h.y):a.x>a.y?vec3(e.x>0.?-1.:1.,0.,0.):vec3(0.,0.,e.y>0.?-1.:1.);
  float y=o.y+d.y*t,ct=(y1-o.y)*v.y;tampa=ok&&y>y1&&d.y<0.&&sdr(o.xz+e*ct,b,rc)<=0.;n=tampa?vec3(0.,1.,0.):n;return tampa?ct:ok&&y>=y0&&y<=y1?t:-1.;}

#ifdef BAIXO
// ---- por onde anda cada pessoa: x, z e quanto falta pra chegar na porta
vec3 ande(int i){float s=i<4?1.:-1.,u=fract(T*.042+float(i)*.125);return vec3(s*mix(20.+3.*float(i%3),.55,u),mix(16.4,11.6,smoothstep(.55,1.,u)),u);}
#endif
// ---- chão: praça, avenida e quarteirões
vec3 chao(vec3 p,float t,float pix){
  float px=t*pix*1.6;vec2 a=abs(p.xz);vec3 c;
  if(p.z>17.5&&p.z<27.5){c=vec3(.17,.185,.225)*(.93+.14*h1(floor(p.xz*2.)));float f=faixa(abs(p.z-22.5)-.16,.05,px)+faixa(abs(p.z-22.5)-2.55,.045,px)*step(.55,fract(p.x/2.6))+faixa(p.z-17.95,.05,px)+faixa(p.z-27.05,.05,px);f=a.x<2.7&&abs(p.z-22.5)>.4&&px<.7?step(.48,fract(p.x/.9+.25)):f;c=mix(c,abs(p.z-22.5)<.3&&a.x>2.7?vec3(.95,.74,.28):vec3(.88,.86,.78),clamp(f,0.,1.)*.86);}
  else if((a.x<27.&&p.z>-27.&&p.z<=17.5)||(p.z>=27.5&&p.z<30.5)){vec2 q=abs(fract(p.xz/1.3)-.5)*1.3;c=mix(vec3(.70,.69,.67),vec3(.60,.60,.61),h1(floor(p.xz/1.3)));c=mix(c,vec3(.44,.45,.48),max(faixa(q.x-.65,.03,px),faixa(q.y-.65,.03,px))*.85);
    c=abs(p.z-17.1)<.4?vec3(.80,.78,.73):c;float m=max(a.x,abs(p.z-14.6));c=m<1.75&&m>1.15?vec3(.24,.42,.50):c;

#ifdef BAIXO
    if(perto.w>0.&&p.z>10.)for(int i=0;i<8*um;i++){vec2 k=vec2((i<4?1.:-1.)*(7.6+5.0*float(i%4)),15.4),r=abs(p.xz-k);float l=max(r.x,r.y);c=l<.76?vec3(.20,.30,.17):l<.92?vec3(.84,.81,.74):c;r=(p.xz-k-vec2(.65,-1.8))*vec2(.80,.46);c*=1.-.40*smoothstep(1.,.5,length(r));vec3 g=ande(i);c*=1.-.42*smoothstep(1.,.4,length((p.xz-g.xy-vec2(.08,-.16))*vec2(4.6,3.2)))*step(g.z,.97);}
#endif
    c*=.64+.36*smoothstep(0.,4.,max(a.x,a.y)-B);}
  // praça gramada do outro lado da avenida, com um caminho até a faixa
  else if(a.x<27.&&p.z>=30.5&&p.z<49.){float r=h1(floor(p.xz*3.)),w=abs(p.z-39.5),m=max(a.x,w);c=mix(vec3(.20,.37,.20),vec3(.25,.44,.22),step(.5,fract(p.x/3.2)))*(.92+.14*r);c=px<.22&&h1(floor(p.xz*9.)+71.)>.988?vec3(.90,.88,.70):c;
    vec2 q=abs(fract(p.xz/.9)-.5)*.9;vec3 e=mix(vec3(.70,.67,.60),vec3(.62,.60,.55),h1(floor(p.xz/.9)))*(1.-.22*max(faixa(q.x-.45,.02,px),faixa(q.y-.45,.02,px)));c=m<2.3?vec3(.18,.36,.18)*(.85+.3*r):m<2.6?vec3(.80,.77,.69):a.x<2.5||w<1.3||m<4.2?e:c;}
  // a cidade em volta, em quarteirões
  else{vec2 g=p.xz/15.,i=floor(g),f=fract(g);float k=h1(i),longe=smoothstep(2.,9.,px),l=faixa((f.x-.075)*15.,.07,px)*step(.5,fract(p.z*.3))+faixa((f.y-.075)*15.,.07,px)*step(.5,fract(p.x*.3)),n=k>.5?2.:3.;vec2 w=(f-.15)/.85*n,s=fract(w),j=floor(w);float r=h1(i*7.+j),v=step(.07,s.x)*step(s.x,.93)*step(.07,s.y)*step(s.y,.93);
    vec3 e=r<.2?vec3(.20,.42,.27):mix(vec3(.44,.45,.47),vec3(.78,.72,.63),h1(i*3.+j+9.));c=f.x<.15||f.y<.15?mix(vec3(.18,.205,.25),vec3(.80,.76,.62),l*.7):e*mix(.55,1.,v)*(.80+.30*smoothstep(.0,.5,s.y));c=mix(c,vec3(.50,.52,.52),longe);}
  return c;}

#ifdef BAIXO
// ---- o que anda e o que cresce na rua. Três grupos (porta, calçada, avenida): o raio só testa os grupos por onde passa.
// q diz o que foi acertado, N a normal, K o centro, F a cor da figura, w qual carro
float coisas(vec3 o,vec3 d,vec3 v,float tm,out vec3 cor){
  float t=tm,e;vec3 n,N=vec3(0),K=vec3(0),F=vec3(0);int q=0,w=0;
  // na porta: marquise, duas jardineiras compridas e gente chegando (as mesmas figuras da versão 2D)
  if(toca(o,v,vec3(0,-.24,14.),vec3(30.,.68,3.2))){
    e=caixa(o,v,vec3(0,.36,11.95),vec3(3.3,.06,1.05),n);if(e>0.&&e<t){t=e;N=n;q=1;}
    for(int i=0;i<2*um;i++){e=caixa(o,v,vec3(i==0?6.9:-6.9,G+.17,12.9),vec3(2.7,.17,.30),n);if(e>0.&&e<t){t=e;N=n;q=2;}}
    if(toca(o,v,vec3(0,-.42,12.9),vec3(9.7,.46,.40)))for(int i=0;i<16*um;i++){int b=i%2;vec3 c=vec3((i<8?1.:-1.)*(4.65+.65*float(i%8)-.01*float(b)),G+.48+.05*float((i/2+b)%3),12.9);e=bola(o,d,c,b==0?.36:.30);if(e>0.&&e<t){t=e;K=c;q=3;}}
    for(int i=0;i<8*um;i++){vec3 g=ande(i);e=(g.y-o.z)*v.z;vec2 m=vec2((o.x+d.x*e-g.x)*(i<4?1.:-1.),o.y+d.y*e-G)*18.;if(e>0.&&e<t&&g.z<.97&&abs(m.x)<6.&&m.y>0.&&m.y<12.){vec4 f=texelFetch(tx,ivec2(int(m.x+6.)+12*(int(T*5.+float(i))%2),251-int(m.y)),0);if(f.a>.5){t=e;F=f.rgb*(i%3==1?1.25:1.);q=4;}}}}
  // na calçada: árvores e postes
  if(toca(o,v,vec3(0,.62,15.8),vec3(36.,1.56,2.))){
    for(int i=0;i<8*um;i++){e=caixa(o,v,vec3((i<4?1.:-1.)*(7.6+5.0*float(i%4)),-.2,15.4),vec3(.085,.75,.085),n);if(e>0.&&e<t){t=e;q=5;}
      vec3 l=vec3(-35.+10.*float(i),.45,17.15);e=caixa(o,v,l,vec3(.045,1.35,.045),n);if(e>0.&&e<t){t=e;q=7;}e=caixa(o,v,l+vec3(0,1.36,.42),vec3(.09,.05,.48),n);if(e>0.&&e<t){t=e;N=n;q=8;}}
    for(int i=0;i<24*um;i++){int a=i/3,j=i-a*3;vec3 c=vec3((a<4?1.:-1.)*(7.6+5.0*float(a%4)),0.,15.4)+(j==0?vec3(0,1.15,0):j==1?vec3(.60,.72,.28):vec3(-.55,.80,-.2));e=bola(o,d,c,j==0?.95:.70);if(e>0.&&e<t){t=e;K=c;q=6;}}}
  // na avenida: carros nas cores dos blocos
  if(toca(o,v,vec3(0,-.65,22.5),vec3(72.,.27,2.75)))for(int i=0;i<7*um;i++){bool ida=i%2==0;vec3 c=vec3(mod(float(i)*19.+(ida?T*3.7:-T*3.1),140.)-70.,G+.21,ida?20.1:24.9);e=caixa(o,v,c,vec3(.66,.12,.28),n);if(e>0.&&e<t){t=e;N=n;K=c;w=i;q=9;}e=caixa(o,v,c+vec3(ida?-.05:.05,.19,0),vec3(.36,.09,.235),n);if(e>0.&&e<t){t=e;N=n;w=i;q=10;}}
  // agora sim, a cor
  vec3 p=o+d*t;cor=F;
  if(q==1)cor=N.y>.5?vec3(.56,.59,.62)*(.80+.20*step(.03,abs(fract(p.x/1.1)-.5)*1.1)):N.y<-.5?vec3(1.,.93,.76):vec3(.97,.94,.86);
  else if(q==2)cor=N.y>.5?vec3(.17,.14,.11):vec3(.30,.34,.40)*(N.z>.5?1.15:.75);
  else if(q==3||q==6){vec3 m=p-K;float g=q==3?14.:5.5,b=h1(floor(p.xy*g)+floor(p.z*g)*3.1),l;
    if(q==3){l=dot(m,SOL)*2.1+m.y*1.05+b*.4;cor=l<.30?vec3(.05,.18,.14):l<.78?vec3(.13,.36,.20):vec3(.34,.57,.26);cor=h1(floor(p.xy*15.)+floor(p.z*15.)*5.)>.90?vec3(.98,.93,.84):cor;}
    else{m=normalize(m);l=max(dot(m,SOL),0.)*.95+m.y*.22+b*.34;cor=l<.38?vec3(.05,.17,.15):l<.72?vec3(.12,.34,.20):l<1.?vec3(.30,.53,.24):vec3(.60,.72,.32);}}
  else if(q==5)cor=vec3(.30,.20,.14);else if(q==7)cor=vec3(.13,.18,.25);else if(q==8)cor=N.y<-.5?vec3(1.,.93,.70):vec3(.16,.21,.28);
  else if(q>8){int k=w%4;vec3 tin=k==0?vec3(1.,.42,.34):k==1?vec3(1.,.77,.24):k==2?vec3(.20,.83,.60):vec3(.31,.70,1.);cor=q==10?(N.y>.5?tin*.9:vec3(.13,.20,.30)):abs(N.x)>.5?(N.x*(w%2==0?1.:-1.)>0.?vec3(1.,.95,.78):vec3(.85,.16,.12)):tin*(N.y>.5?.95:N.z>.5?.88:.50)*(p.y<K.y-.05?.35:1.);}
  return q>0?t:-1.;}
#endif
#ifdef ALTO
// ---- gôndola do limpador de vidros. gr: grossura das cordas (0 = sem cordas)
const vec3 GC[7]=vec3[7](vec3(-1.9,.40,.42),vec3(-.64,.40,.42),vec3(.64,.40,.42),vec3(1.9,.40,.42),vec3(0.,.80,.42),vec3(0.,.42,.42),vec3(0.,0.,0.));
const vec3 GH[7]=vec3[7](vec3(.03,.40,.03),vec3(.03,.40,.03),vec3(.03,.40,.03),vec3(.03,.40,.03),vec3(1.92,.032,.03),vec3(1.92,.032,.03),vec3(1.95,.07,.46));
float gondola(vec3 o,vec3 d,vec3 v,float tm,float gr,out vec3 cor){
  float t=tm,e;vec3 n,N=vec3(0);int q=0;o-=vec3(3.5,116.,11.95);
  if(toca(o,v,vec3(0.,42.,-.05),vec3(2.1,44.,.75))){
    if(gr>0.)for(int i=0;i<2*um;i++){e=caixa(o,v,vec3(i==0?-1.7:1.7,42.,-.1),vec3(gr,42.,gr),n);if(e>0.&&e<t){t=e;q=1;}}
    if(toca(o,v,vec3(0.,.5,0.),vec3(2.1,.75,.7))){for(int i=0;i<7*um;i++){e=caixa(o,v,GC[i],GH[i],n);if(e>0.&&e<t){t=e;N=n;q=2+i;}}
      float x=sin(T*.7)*.8,b=sin(T*3.2);e=caixa(o,v,vec3(x,.38,-.05),vec3(.13,.30,.10),n);if(e>0.&&e<t){t=e;N=n;q=9;}
      e=bola(o,d,vec3(x,.80,-.05),.115);if(e>0.&&e<t){t=e;q=10;}e=caixa(o,v,vec3(x+.34+b*.10,.98+cos(T*3.2)*.12,-.42),vec3(.24,.03,.03),n);if(e>0.&&e<t){t=e;q=11;}}}
  float y=o.y+d.y*t;cor=q==1?vec3(.05,.07,.12):q<6?vec3(.80,.55,.16):q<8?vec3(1.,.76,.28):q==8?(N.y>.5?vec3(.55,.42,.22):vec3(1.,.74,.26)):q==9?(y<.28?vec3(.12,.17,.26):vec3(.92,.42,.16)*(N.z>.5?1.:.7)):q==10?(y>.82?vec3(.97,.95,.90):vec3(.78,.55,.38)):vec3(.92,.97,1.);
  return q>0?t:-1.;}
#endif
// ---- vizinhos: centro x, centro z, meia largura, altura. Os de z positivo ficam atrás da câmera: só aparecem no espelho
const int NV=13;
const vec4 V[NV]=vec4[NV](vec4(-39.,86.,13.,171.),vec4(7.,116.,10.,126.),vec4(43.,90.,14.,196.),vec4(-84.,74.,16.,112.),vec4(90.,66.,14.,148.),vec4(-14.,158.,17.,92.),
  vec4(-50.,-34.,13.,132.),vec4(47.,-48.,14.,158.),vec4(-15.,-86.,12.,100.),vec4(-98.,-62.,18.,166.),vec4(100.,-82.,17.,118.),vec4(22.,-130.,15.,178.),vec4(-150.,-8.,20.,122.));
// tipo (0 vidro escuro, 1 vidro claro, 2 pedra clara, 3 bronze), curva do topo, largura da janela, altura do andar
const vec4 VS[NV]=vec4[NV](vec4(0.,.95,2.2,1.15),vec4(1.,0.,1.8,1.),vec4(0.,-.75,2.6,1.2),vec4(2.,0.,2.4,1.5),vec4(3.,0.,2.2,1.2),vec4(2.,0.,2.,1.3),
  vec4(1.,.8,2.4,1.1),vec4(0.,0.,2.2,1.2),vec4(2.,0.,2.,1.4),vec4(1.,-.7,2.8,1.2),vec4(3.,0.,2.6,1.3),vec4(1.,0.,2.4,1.1),vec4(2.,0.,2.6,1.4));
vec3 volta(vec3 o,vec3 d,float pix){
  float t=1e5,g=d.y<0.?(G-o.y)/d.y:1e6;vec3 n=vec3(0),nn,c,v=inverso(d);int q=-1;
  for(int i=0;i<NV*um;i++){vec4 b=V[i];float e=caixa(o,v,vec3(b.x,(b.w+G)*.5,b.y),vec3(b.z,(b.w-G)*.5,b.z),nn),cu=VS[i].y,k=max(0.,sign(cu)*(o.x+d.x*e-b.x)/b.z+.35);if(e>0.&&e<t&&(cu==0.||o.y+d.y*e<=b.w-abs(cu)*k*k*b.z*1.1)){t=e;n=nn;q=i;}}
  if(g<t){t=g;q=-2;}
  vec3 p=o+d*t;
  if(q==-1)c=ceu(d);
  else{
    if(q==-2)c=chao(p,t,pix);
    else if(n.y>.5)c=vec3(.50,.54,.58)*(.7+.5*h1(floor(p.xz*.5)));
    else{vec4 b=V[q],s=VS[q];float id=float(q),sol=max(dot(n,SOL),0.),u=abs(n.x)>.5?p.z:p.x;vec2 w=vec2(u/s.z,p.y/s.w),f=abs(fract(w)-.5),i=floor(w);float fp=t*pix;vec3 r=reflect(d,n),a=mix(ceuLiso(vec3(r.x,abs(r.y)+.02,r.z)),vec3(.34,.42,.52)*(.75+.5*smoothstep(0.,b.w,p.y)),smoothstep(.02,-.30,r.y)*.85);
      bool pedra=s.x>1.5&&s.x<2.5,claro=s.x>.5&&s.x<1.5;float fx=min(1.,fp/s.z*1.4),fy=min(1.,fp/s.w*1.4),jx=faixa(f.x-.5,pedra?.17:.09,fx),jy=faixa(f.y-.5,pedra?.22:.15,fy),j=max(jx,jy),ap=clamp(1.4-fp*1.1,0.,1.),z=h1(i*1.7+id);
      if(pedra){c=mix(vec3(.88,.80,.68)*(.42+.72*sol),a*vec3(.30,.44,.64),(1.-j)*.92);c=sol<=0.?mix(c,vec3(1.,.86,.55),step(.90,z)*ap*.8*step(f.x,.33)*step(f.y,.28)):c;}
      else{c=a*(claro?vec3(.46,.66,.92):s.x<.5?vec3(.19,.323,.589):vec3(.558,.396,.27));c*=1.+(.10*h1(i+id)+(claro?.16:.14)*h1(vec2(floor(i.y/(claro?4.:3.)),id))-(claro?.13:.12))*ap;c=mix(c,claro?vec3(.10,.20,.38):s.x<.5?vec3(.025,.055,.14):vec3(.16,.10,.08),j*(claro?.7:.75));c=!claro&&sol<=0.?mix(c,vec3(1.,.86,.55),step(.965,z)*ap*.8*(1.-j)):c;}
      c*=abs(n.x)>.5?.86:1.;c=p.y>b.w-1.6&&s.y==0.?mix(c,vec3(.60,.60,.58)*(.5+.6*sol),.8):c;}
    c=bruma(c,t,d);}
  return c;}

// ---- dentro das salas: o raio atravessa o vidro e bate na parede, no teto ou no chão
vec3 escritorio(vec2 uv,vec3 l,vec2 id,float px){
  const float LW=PW*4.,D=3.;float x0=floor((uv.x+PW*.5)/LW)*LW-PW*.5;vec3 p=vec3(uv.x-x0,uv.y,0.);l.z=max(l.z,.05);
  float a=l.x>0.?(LW-p.x)/l.x:-p.x/min(l.x,-1e-4),b=l.y>0.?(.90-p.y)/max(l.y,1e-4):(.10-p.y)/min(l.y,-1e-4),z=D/l.z,t=min(a,min(b,z));vec3 q=p+l*t,c;
  if(t==z)c=mix(vec3(.50,.57,.40),vec3(.84,.88,.68),smoothstep(.1,.9,q.y))*(q.y<.42?.80:1.);else if(t==b)c=l.y>0.?mix(vec3(.50,.55,.42),vec3(1.12,1.12,.98),step(abs(fract(q.x/PW)-.5),.30)*step(abs(fract(q.z/1.5)-.5),.20)):vec3(.24,.29,.24);else c=vec3(.62,.67,.50);
  c*=1.06-.10*q.z;float s=.85/l.z;if(s<t){vec3 m=p+l*s;vec2 w=vec2(fract(m.x/PW)-.5,m.y);float g=h1(id+3.);if(m.y<.30)c=vec3(.33,.31,.26);else{float r=length((w-vec2(-.06,.60))*vec2(1.25,1.));if(r<.115||(abs(w.x+.06)<.17-max(0.,w.y-.42)*.6&&w.y<.50))c=vec3(.17,.22,.18);if(abs(w.x-.25)<.10&&w.y<.52)c=abs(w.x-.25)<.075&&w.y>.36&&w.y<.50?vec3(.55,.82,.95):vec3(.12,.15,.14);}}
  return mix(c,vec3(.62,.66,.49),smoothstep(.10,.32,px));}
#ifdef BAIXO
vec3 saguao(vec3 p,vec3 l){
  const float D=6.5;l.z=max(l.z,.05);float b=l.y>0.?(.40-p.y)/max(l.y,1e-4):(G-p.y)/min(l.y,-1e-4),z=D/l.z,t=min(b,z);vec3 q=vec3(p.x,p.y,0.)+l*t,c;
  if(t==z){c=vec3(.80,.57,.35)*(.86+.14*step(.12,fract(q.x*1.6)));vec2 k=abs(vec2(q.x,q.y+.22));float m=max(k.x,k.y);if(m<.46)c=m>.28?vec3(.98,.95,.87):c*.8;c*=.80+.25*smoothstep(-.8,.8,q.y);}
  else c=l.y>0.?mix(vec3(.62,.48,.34),vec3(1.2,1.1,.85),step(length(fract(vec2(q.x/1.3,q.z/1.3))-.5),.16)):mix(vec3(.62,.54,.44),vec3(.68,.60,.49),step(.5,h1(floor(q.xz*.8))))+vec3(.30,.25,.17)*smoothstep(.5,.05,length((fract(q.xz/vec2(1.3,2.6))-.5)*vec2(1.5,1.)));
  float s=4.2/l.z;if(s<t){vec2 m=p.xy+l.xy*s;if(abs(m.x)<1.7&&m.y<G+.62)c=m.y>G+.55?vec3(.96,.90,.78):vec3(.36,.23,.15);}return c;}
vec4 folha(float k,float x,float y,bool rep){float u=x/4.2+.5;u=rep?abs(fract(u*.5)*2.-1.):u;vec4 f=textureLod(tx,vec2(clamp(u,0.,.9999)*252./256.,(k*60.+(2.-y)*60.)/256.),0.);return u<0.||u>1.||y<1.||y>=2.?vec4(0):f;}
// lupa: distância final da câmera ao vidro, tamanho da parede e tamanho dos colegas
vec3 salaBob(vec3 p,vec3 d){
  const float D=2.4;float dz=max(-d.z,.05),b=d.y>0.?(1.97-p.y)/max(d.y,1e-4):(1.03-p.y)/min(d.y,-1e-4),z=D/dz,t=min(b,z);vec3 q=p+d*t,c;float fu=B-q.z;
  if(t==z)c=folha(0.,q.x/lupa.y,clamp(1.5+(q.y-1.5)/lupa.y,1.01,1.99),true).rgb;else if(d.y>0.)c=mix(vec3(.47,.53,.41),vec3(1.05,1.06,.95),step(abs(fract(q.x/1.05)-.5),.32)*step(abs(fract(fu/.95+.15)-.5),.17));else c=mix(vec3(.31,.36,.30),vec3(.36,.41,.34),step(.5,fract(floor(q.x/.7)*.5+floor(fu/.7)*.5)));
  c*=1.10-.10*fu;float s=1.45/dz,k;vec4 f;vec2 m;if(s<t){m=p.xy+d.xy*s;f=folha(1.,m.x/lupa.z,1.03+(m.y-1.03)/lupa.z,true);if(f.a>.5)c=f.rgb*.98;}
  if(d.y<0.){k=1.+.42/lupa.x;s=(1.5-.25*k-p.y)/d.y;vec3 h=p+d*s;fu=B-h.z;if(s>0.&&fu>.42&&fu<.90&&h.x>-.733*k&&h.x<.767*k)c=mix(vec3(.62,.41,.27),vec3(.72,.49,.33),step(.5,fract(fu*9.)));}
  s=.66/dz;if(s<t){k=1.+.66/lupa.x;m=p.xy+d.xy*s;f=folha(2.,m.x/k,1.5+(m.y-1.5)/k,false);if(f.a>.5)c=f.rgb;}
  s=.42/dz;if(s<t){k=1.+.42/lupa.x;m=p.xy+d.xy*s;f=folha(3.,m.x/k,1.5+(m.y-1.5)/k,false);if(f.a>.5)c=f.rgb;}return c;}
#endif
float arco(vec3 p){float a=B-RC;vec2 q=abs(p.xz)-a;float s=p.x<0.?-1.:1.;if(p.z>0.&&q.x<=0.)return p.x;if(p.z>0.&&q.y>0.)return s*(a+RC*atan(q.x,q.y));return s*(a+RC*1.5708+(a-p.z));}

#ifdef ALTO
// ---- topo: parapeito de metal, casa de máquinas, antena e o quadrado da empresa em pé
const int NC=17;
const vec3 CC[NC]=vec3[NC](vec3(-4.3,202.2,-3.4),vec3(4.8,201.7,-5.),vec3(-7.8,201.1,3.6),vec3(-5.6,201.1,3.9),vec3(7.6,201.1,2.8),vec3(4.8,212.6,-5.),vec3(4.8,208.4,-5.),vec3(4.8,212.2,-5.),vec3(4.8,216.,-5.),
  vec3(0.,209.5,6.6),vec3(0.,203.5,6.6),vec3(-3.,206.5,6.6),vec3(3.,206.5,6.6),vec3(-1.7,201.8,6.6),vec3(1.7,201.8,6.6),vec3(-4.3,204.3,-3.4),vec3(3.5,202.1,9.9));
const vec3 CH[NC]=vec3[NC](vec3(4.4,1.9,3.4),vec3(2.4,1.4,2.2),vec3(.95,.75,.95),vec3(.95,.75,.95),vec3(1.,.75,1.3),vec3(.15,9.6,.15),vec3(1.25,.08,.08),vec3(.95,.08,.08),vec3(.6,.08,.08),
  vec3(3.6,.6,.5),vec3(3.6,.6,.5),vec3(.6,2.4,.5),vec3(.6,2.4,.5),vec3(.15,1.2,.15),vec3(.15,1.2,.15),vec3(3.4,.35,2.6),vec3(2.1,.10,.10));
float topo(vec3 o,vec3 d,vec3 v,float tm,out vec3 cor){
  float t=tm,e;vec3 n,N=vec3(0),p;bool tp;int q=-1;const float BT=B+.24,RT=RC+.24;
  // 100 parede do parapeito, 101 borda de cima, 102 piso do terraço, 103 lado de dentro
  e=prisma(o,d,v,BT,RT,199.55,201.5,n,tp);
  if(e>0.&&e<t){p=o+d*e;float r=(200.35-o.y)*v.y;vec3 m=o+d*r;if(!tp||sdr(p.xz,BT,RT)>-.62){t=e;N=n;q=tp?101:100;}else if(sdr(m.xz,BT,RT)<-.62){if(r<t){t=r;q=102;}}else{t=e;N=m;q=103;}}
  if(toca(o,v,vec3(0,211.5,0),vec3(11.,11.5,10.5)))for(int i=0;i<NC*um;i++){e=caixa(o,v,CC[i],CH[i],n);if(e>0.&&e<t){t=e;N=n;q=i;}}
  p=o+d*t;float s=max(dot(N,SOL),0.);cor=vec3(0);
  if(q==100){float u=arco(p);cor=vec3(.66,.62,.53)*(.34+.80*s);cor=mix(cor,cor*.55,faixa(fract(u/2.8+.5)-.5,.012,.02)+step(p.y,199.78)*.6)+vec3(.20,.17,.12)*step(201.32,p.y);}
  else if(q==101)cor=vec3(.90,.86,.76);
  else if(q==102){cor=mix(vec3(.47,.50,.53),vec3(.54,.56,.58),h1(floor(p.xz*2.2)));vec2 k=p.xz-vec2(2.2,1.2);float l=length(k);cor=mix(cor,vec3(.36,.40,.45),step(l,2.7));cor=mix(cor,vec3(.98,.80,.28),step(abs(l-2.35),.13));k=abs(k);cor=mix(cor,vec3(.96,.95,.90),step(k.y,1.05)*step(abs(k.x-.72),.16)+step(k.y,.14)*step(k.x,.72));cor*=.70+.30*smoothstep(-.6,-2.2,sdr(p.xz,BT,RT));}
  else if(q==103)cor=vec3(.50,.47,.41)*(dot(d.xz,N.xz)>0.?.62:.9);
  else if(q>8&&q<13)cor=N.z>.5?vec3(1.,.97,.89):N.y>.5?vec3(.93,.90,.82):vec3(.62,.60,.56);
  else if(q==5)cor=mix(vec3(.93,.92,.90),vec3(.90,.27,.20),step(.5,fract(p.y*.17)))*(.55+.5*s+.1*N.x);
  else if(q>5&&q<9)cor=vec3(.62,.66,.72);else if(q==13||q==14)cor=vec3(.20,.24,.30);else if(q==16)cor=vec3(.95,.70,.25)*(.5+.5*s);
  else if(q>=0){cor=vec3(.60,.63,.66)*(.38+.72*s+(N.y>.5?.35:0.));cor*=N.y<.5?.80+.20*step(.4,fract(p.y*2.4)):q>1&&q<5?.55+.45*step(.62,length(fract(p.xz*.52)-.5)*2.):1.;}
  return q>=0?t:-1.;}
#endif
// ---- a fachada
vec3 fachada(vec3 p,vec3 n,vec3 d,float t,float pix,out vec3 nv,out vec2 id,out vec4 g){
  vec3 tg=normalize(vec3(n.z,0,-n.x));float u=arco(p),pu=u/PW+.5;id=vec2(floor(pu),floor(p.y));g=vec4(fract(pu),fract(p.y),u,0.);
  float c=max(dot(d,-n),.10),px=t*pix;g.w=px/c;float fino=clamp(.34/max(g.w,px),0.,1.);
  // cada vidro fica um tiquinho torto e um pouco estufado: é o que quebra o reflexo em pedaços
  nv=normalize(n+fino*(tg*((h1(id)-.5)*.026+(g.x-.5)*.020)+vec3(0,1,0)*((h1(id+9.7)-.5)*.022+(g.y-.5)*.024)));return tg;}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*R)/R.y*2.*${TELA};vec3 d=normalize(Z+X*uv.x+Y*uv.y);float pix=2.*${TELA}/R.y;vec3 col,n,cc;bool tp;
  vec3 v=inverso(d);float t=prisma(C,d,v,B,RC,G,H,n,tp);if(tp)t=-1.;float lim=t>0.?t:1e5;int tipo=t>0.?1:0;col=vec3(0);

#ifdef ALTO
  if(perto.x>0.){float e=topo(C,d,v,lim,cc);if(e>0.){lim=e;col=cc;tipo=2;}}
#endif
  // o vidro devolve outro raio, um pouco torto em cada janela
  vec3 p=C+d*t,nv=n,tg=vec3(1,0,0),o=C,r=d,ce=vec3(0);vec2 id=vec2(0);vec4 g=vec4(0);float le=0.;
  if(tipo==1){tg=fachada(p,n,d,t,pix,nv,id,g);r=reflect(d,nv);r=dot(r,n)<.02?normalize(r+n*.04):r;o=p+n*.03;}
  // gôndola e rua em duas passadas: o que se vê direto e o que aparece no espelho
  if(perto.y+perto.w>0.)for(int k=0;k<2*um;k++)if(k==0||tipo==1){bool dir=k==0;vec3 oo=dir?C:o,dd=dir?d:r,vv=inverso(dd);float L=dir?lim:1e5,e,a=-1.;

#ifdef ALTO
    if(perto.y>0.){e=gondola(oo,dd,vv,L,dir?max(.03,length(C.xz-vec2(3.5,12.))*pix*.55):0.,cc);if(e>0.){a=e;ce=cc;}}
#else
    if(perto.w>0.){e=coisas(oo,dd,vv,L,cc);if(e>0.){a=e;ce=cc;}}
#endif
    if(a>0.){if(dir){lim=a;col=ce;tipo=2;}else le=a;}}
  if(tipo==2)col=bruma(col,lim*.5,d);
  else{
    vec3 am;if(le>0.)am=bruma(ce,le,r);else am=volta(o,r,tipo==1?pix*2.2:pix);
    if(tipo==0)col=am;
    else{
      vec3 l=vec3(dot(d,tg),d.y,dot(d,-n));float fu=g.x,fv=g.y,px=t*pix,pu=g.w,fino=clamp(1.3-px*2.6,0.,1.);bool cara=n.z>.99;
      float fr=.74+.26*pow(1.-l.z,4.);vec3 vid=mix(vec3(.008,.045,.15),am*vec3(.56,.78,1.04),fr);vid*=1.+(.16*h1(id+31.)-.08)*fino;col=vid;

#ifdef BAIXO
      if(id.y<1.&&p.y>.42){float sl=max(dot(n,SOL),0.);col=mix(vec3(.040,.066,.125),vec3(.105,.150,.235),smoothstep(.42,1.,p.y))*(.70+.75*sl);col=mix(col,vec3(.012,.022,.05),faixa(abs(fu-.5)-.5,.010,pu/PW));col+=vec3(.55,.60,.66)*(.25+.5*sl)*faixa(p.y-.445,.016,px);
        if(cara){vec2 k=abs(vec2(p.x,p.y-.70));float m=max(k.x,k.y),b=1.-.42*sala;col=mix(col,vec3(.98,.94,.84)*b,cobre(.085,.140,m,px));col=mix(col,col*.55,cobre(.140,.156,m,px)*step(p.y,.70)*sala);}}
      else if(id.y<1.){vec3 s=saguao(vec3(g.z,p.y,0),l);col=mix(vid*.9,s,cara||abs(g.z)<9.?.70:.30);}
      else
#endif
      if(mod(id.y,40.)==39.){float k=.55+.45*step(.45,fract(p.y*6.));col=mix(vec3(.16,.21,.30)*mix(.8,k*1.25,fino)*(.45+.75*max(dot(n,SOL),0.)),vid,.12);}
      else{
        // salas acesas: mais gente nos andares de baixo, e de vez em quando um andar inteiro
        float ch=step(.94,h1(vec2(id.y,7.)))*step(id.y,188.),pb=mix(.035+.34*smoothstep(28.,3.,id.y),.80,ch);bool ac=h1(vec2(floor((id.x+0.)/4.)*3.+id.y*.37,id.y))<pb*1.05&&h1(id+3.3)<.86&&id.y<193.&&!(id.y==2.&&abs(id.x)<4.);

#ifdef BAIXO
        if(id.y==1.&&cara&&abs(p.x)<6.31){vec3 s=salaBob(p,d);col=mix(vid,s,mix(.62,.90,sala));float f=smoothstep(.09,.0,abs(p.x*.75+p.y-1.02))+.7*smoothstep(.04,.0,abs(p.x*.75+p.y-.80));col+=vec3(.9,.97,1.)*f*.10*sala;}
        else
#endif
        if(ac)col=mix(vid,escritorio(vec2(g.z,fv),l,id,px),.70);

#ifdef ALTO
        else if(id.y==198.&&id.x==0.){col=mix(vec3(.02,.06,.12),vid,.25);vec2 w=abs(vec2(fu-.5,fv-.55));if(w.x<.20&&w.y<.20)col=w.x<.15&&w.y<.14?vec3(.10,.24,.32):vec3(.78,.93,1.);}
#endif
      }
      // peitoril de cada andar e molduras com relevo
      float sl=max(dot(n,SOL),0.);
      if(p.y>.9){float pm=min(px,1.),sv=clamp(l.y/l.z*.10,-.40,.40),a=p.y-floor(p.y+.5),ff=cobre(sv-.085,sv+.085,a,pm),fl=max(cobre(min(sv,0.)-.085,max(sv,0.)+.085,a,pm)-ff,0.);
        vec3 fc=vid*.34*smoothstep(1.5,5.,p.y)+mix(vec3(.050,.078,.140),vec3(.010,.024,.062),smoothstep(1.5,5.,p.y))+vec3(1.,.84,.62)*.10*sl;fc+=vec3(1.,.86,.66)*(.10+.30*sl)*faixa(a-sv-.072,.013,pm)*fino;col=col*(1.-ff-fl)+fc*ff+(sv<0.?vec3(.20,.27,.39)*(.55+.6*sl):vec3(.010,.020,.050))*fl;}
      float w=.036,s=clamp(l.x/l.z*.13,-.55,.55),x=(fu-.5)*PW,ini=s>0.?-PW*.5:PW*.5,e=(x-ini)*sign(s==0.?1.:s),as=abs(s);

#ifdef BAIXO
      if(p.y<.42){float k=abs(g.z)<2.12&&cara?.7:2.8;x=(fract(g.z/k+.5)-.5)*k;col=mix(col,vec3(.10,.10,.12),max(faixa(abs(x)-k*.5,.045,pu),faixa(p.y-.38,.04,px))*.92);}
      else
#endif
      if(p.y>1.){float pm=min(pu,PW),ff=cobre(as-w,as+w,e,pm),fl=cobre(-w,as-w,e,pm)+cobre(PW-w,PW+as-w,e,pm);vec3 al=vec3(.13,.19,.30)*(.55+.70*sl)+vec3(.16,.12,.07)*sl;col=col*max(0.,1.-ff-fl)+al*ff+vec3(.018,.040,.095)*fl;}
#ifdef BAIXO
      // moldura dourada na janela do Bob, enquanto a câmera procura
      if(ouro>0.&&id.y==1.&&cara){vec2 q=abs(vec2(p.x,p.y-1.5))-vec2(.7,.5);float m=max(q.x,q.y);col=mix(col,vec3(1.,.77,.24),clamp((.085-abs(m))/px+.5,0.,1.)*ouro);}
#endif
      col*=1.-.30*smoothstep(3.,G,p.y)*(p.y<1.?0.:1.);col=bruma(col,t*.55,d);
    }
  }
#ifdef ALTO
  // luz vermelha da antena
  if(perto.x>0.){vec3 q=vec3(4.8,222.4,-5.)-C;float k=dot(q,d),m=dot(q,q)-k*k;if(k<lim+2.)col+=vec3(1.,.25,.18)*step(.5,fract(T*.62))*(.10/(m+.05)+step(m,.10));}
#endif
  // estrela do sol refletido
  if(estrela.z>0.&&tipo==1){vec2 e=uv-estrela.xy;float l=length(e),k=exp(-l*20.)*.75+exp(-l*80.)*1.4;for(int i=0;i<4;i++){float a=.32+float(i)*.7854;k+=exp(-abs(dot(e,vec2(cos(a),sin(a))))*(i%2==0?R.y*.62:R.y*.9))*exp(-l*(i%2==0?6.5:12.))*.80;}col+=vec3(1.,.90,.72)*k*estrela.z;}
#ifdef ALTO
  // nuvens entre a câmera e o prédio, em camadas
  if(perto.z>0.){vec4 a=vec4(0);for(int i=0;i<5*um;i++){float fi=float(i),s=9.+fi*6.5+fi*fi*1.6;if(s<lim&&a.a<.96){vec3 p=C+d*s;float alt=151.+(fi-2.)*2.6,k=(p.y-alt)/5.2,m=exp(-k*k)*perto.z;if(m>.05){vec2 w=vec2(dot(p.xz,X.xz)*.088+fi*5.3+T*.05,(p.y-alt)*.17+fi*2.7);float f=nuv(w)+ru(w*9.3)*.085,b=nuv(w+vec2(-.05,.17)),q=smoothstep(.0,.075,f*(.55+.55*m)-.50)*min(1.,(lim-s)*.35);
    vec3 c=mix(vec3(.62,.75,.90),vec3(1.,.97,.92),smoothstep(-.10,.13,f-b));c=mix(c,vec3(.55,.69,.87),smoothstep(.1,-1.1,k)*.45);a.rgb+=(1.-a.a)*q*c;a.a+=(1.-a.a)*q;}}}col=col*(1.-a.a)+a.rgb;}
#endif
  // acabamento: contraste leve, bordas mais escuras, poucas cores com pontilhado
  col=mix(col,col*col*(3.-2.*col),.22*step(max(col.r,max(col.g,col.b)),1.));vec2 q=(gl_FragCoord.xy/R-.5);col*=1.-.42*dot(q,q);
  ivec2 gr=ivec2(gl_FragCoord.xy)&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);float by=(float(m[gr.y*4+gr.x])+.5)/16.;col=floor(clamp(col,0.,1.)*23.+by)/23.;saida=vec4(col,1.);
}`;
  let gl, tex, W = 0, H = 0, ext, falhou = false; const progs = [], NOMES = ['R', 'C', 'X', 'Y', 'Z', 'estrela', 'T', 'sala', 'ouro', 'perto', 'lupa', 'um', 'tx'];
  // dois programas: 0 é o alto do prédio, 1 é a parte de baixo. Os dois são montados ao mesmo tempo, em segundo plano
  function inicia(cv) {
    gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return false;
    ext = gl.getExtension('KHR_parallel_shader_compile'); const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, vs = sh(gl.VERTEX_SHADER, VERT);
    for (const nome of ['ALTO', 'BAIXO']) { const fs = sh(gl.FRAGMENT_SHADER, FRAG.replace('precision highp float;', '#define ' + nome + '\nprecision highp float;')), p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); progs.push({ p, fs, u: {}, ok: false }); }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); return true;
  }
  // só usa o programa quando a placa avisa que terminou; a primeira pintura, que é a mais demorada, sai num cantinho de 2 pontos
  function monta(g) {
    if (g.ok) return true; if (falhou || !gl || gl.isContextLost() || (ext && !gl.getProgramParameter(g.p, ext.COMPLETION_STATUS_KHR))) return false;
    if (!gl.getProgramParameter(g.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) { falhou = true; console.error(gl.getShaderInfoLog(g.fs) || gl.getProgramInfoLog(g.p)); } return false; }
    gl.useProgram(g.p); for (const n of NOMES) g.u[n] = gl.getUniformLocation(g.p, n); gl.uniform2f(g.u.R, 2, 2); gl.uniform1i(g.u.um, 1); gl.viewport(0, 0, 2, 2); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.viewport(0, 0, W, H); return g.ok = true;
  }
  const TROCA = 80, qual = y => progs[y > TROCA ? 0 : 1];
  // sem argumento: os dois programas estão prontos? Com q: o programa daquele momento está pronto?
  function pronto(q) { return q === undefined ? progs.length > 0 && progs.map(monta).every(Boolean) : monta(qual(Predio2D.camera(q).y)); }
  const mist = (a, b, t) => a + (b - a) * t, liso = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  const menos = (a, b) => a.map((v, i) => v - b[i]), ponto = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], uni = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
  const SOL = [-.2937, .2060, .9335], FRENTE = [[-39, 86, 13, 171], [7, 116, 10, 126], [43, 90, 14, 196], [-84, 74, 16, 112], [90, 66, 14, 148]];
  // q em segundos; a altura vem da câmera 2D, então as duas versões passam pelos mesmos andares juntas
  function camera(q) {
    const k = Predio2D.camera(q), y = k.y, e = k.e, ret = Math.max(0, Math.min(1, (1.25 - W / H) / .75)), topo = liso(172, 201.4, y), base = liso(44, 3.3, y), der = Math.min(1, q / 5);
    // a câmera dá um quarto de volta em torno do prédio enquanto desce
    const az = mist(mist(23 + 5 * Math.sin((200 - y) / 200 * 3.1), 41 - der * 7, topo), 8, base) * Math.PI / 180, raio = mist(mist(44, 57, topo), 38, base) * (1 + ret * mist(mist(.30, .52, topo), .34, base));
    const pB = [Math.sin(az) * raio, y + mist(mist(2.4, 11.5, topo), 1.3, base), Math.cos(az) * raio], aB = [mist(0, 0, base), y + mist(mist(-2.6, 1.2, topo), 3.2, base), mist(0, 4, base)];
    const n = Math.max(2, Math.round(H / 60 / VF)), V = H / 60 / n, L = V / (2 * TELA), pF = [0, 1.5, 11 + L], aF = [0, 1.5, 10], s = Math.pow(e, .86);
    const C = pB.map((v, i) => mist(v, pF[i], s)), A = aB.map((v, i) => mist(v, aF[i], liso(0, .8, e))); const Z = uni(menos(A, C)), rola = (Math.sin(q * .23) * .010 + topo * .022) * (1 - e), X0 = uni(cruz(Z, [0, 1, 0])), Y0 = cruz(X0, Z), cr = Math.cos(rola), sr = Math.sin(rola), X = X0.map((v, i) => v * cr + Y0[i] * sr), Y = Y0.map((v, i) => v * cr - X0[i] * sr);
    // onde o sol aparece refletido na fachada da frente, e se algum vizinho está tampando
    const sr2 = [SOL[0], SOL[1], -SOL[2]], sz = ponto(sr2, Z); let est = [0, 0, 0]; if (sz > .2) { const t = (11 - C[2]) / sr2[2], h = [C[0] + sr2[0] * t, C[1] + sr2[1] * t, 11]; if (Math.abs(h[0]) < 6.5 && h[1] < 199.4 && h[1] > 6) { let v = Math.min(1, (199.4 - h[1]) / 5) * Math.min(1, (6.5 - Math.abs(h[0])) / .8); for (const [cx, cz, m, a] of FRENTE) { const tt = (cz - m - 11) / SOL[2], x = h[0] + SOL[0] * tt, yy = h[1] + SOL[1] * tt; if (Math.abs(x - cx) < m && yy < a) v = 0; } est = [ponto(sr2, X) / sz, ponto(sr2, Y) / sz, v * (1 - e)]; } }
    return { y, C, X, Y, Z, est, andar: k.andar, sala: liso(.05, .75, e), ouro: liso(26, 6, y) * (1 - liso(.25, .7, e)), lupa: [L, Math.max(1, Math.round(n * .5)) / n * (1 + 2.4 / L), Math.max(1, Math.round(n * .62)) / n * (1 + 1.45 / L)], perto: [y > 120 ? 1 : 0, y > 88 && y < 206 ? 1 : 0, y > 118 && y < 190 ? 1 : 0, y < 74 ? 1 : 0] };
  }
  // medidas pares: o meio da tela cai entre dois pontos e as figuras ficam alinhadas. andares: quantos cabem na tela no fim
  let VF = 2.4; function tamanho(cv, w, h, andares = 2.4) { VF = andares; W = cv.width = w + w % 2; H = cv.height = h + h % 2; if (gl) gl.viewport(0, 0, w, h); }
  function sala(cv) { gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); }
  function pinta(q, t) {
    const c = camera(q), g = qual(c.y), u = g.u; if (!monta(g)) return c; gl.useProgram(g.p); gl.uniform2f(u.R, W, H); for (const n of ['C', 'X', 'Y', 'Z', 'lupa']) gl.uniform3fv(u[n], c[n]); gl.uniform3fv(u.estrela, c.est); gl.uniform4fv(u.perto, c.perto); gl.uniform1f(u.T, t); gl.uniform1f(u.sala, c.sala); gl.uniform1f(u.ouro, c.ouro); gl.uniform1i(u.tx, 0); gl.uniform1i(u.um, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); return c;
  }
  return { inicia, pronto, tamanho, sala, pinta, get falhou() { return falhou; }, espera() { gl.finish(); } };
})();
