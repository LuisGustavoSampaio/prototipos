// O último sol do vale. Os planos de montanha, o céu e as árvores são
// pintados na mudança de tamanho. Só os detalhes com movimento usam o relógio.
(function (root) {
  'use strict';
  const { folha, dado, mix, escala, R, entre } = root.Tinta;
  const { sin, cos, abs, floor, min, max, pow } = Math;
  // A mesma silhueta aparece no monumento e no botão da Praça dos Campeões.
  const TACA = [
    '...kkkkkkkkkkk...',
    '...kwwwwwwwllk...',
    '.kkklyyyyyyyokkk.',
    'kllyklyyyyyokyylk',
    'kykkwlyylyyorkkyk',
    'kykkwlylwlorkkkyk',
    '.kykklyylyorkkyk.',
    '..kyoklyyorkoyk..',
    '...kkkloorkkkk...',
    '......klyk.......',
    '......klyk.......',
    '.....klyyok......',
    '....kwwlllyk.....',
    '...kryyyyorok....',
    '...kkkkkkkkkk....'
  ], OURO = { k: '#281830', w: '#fffde6', l: '#ffeb8e', y: '#ffbd2c', o: '#dc7720', r: '#9f472e' };
  root.ValeMenu = function paisagem(W, H, G, torre, extra = 0, praca = null) {
    const fundo = folha(W + 2*extra, H), g = fundo.g, rnd = dado(62711), rola = rnd.rola;
    g.translate(extra,0);
    const yT = G.my, world = max(33, yT - G.fimNome + 9);
    const agua = yT - R(world * .15), sol = agua - R(world * .265), sx = R(W * .535);
    const raio = entre(R(world * .157), 6, 16);
    const pal = [[0,'#101532'],[.18,'#1b2351'],[.43,'#283875'],[.65,'#435a9f'],[.78,'#896aa7'],[.88,'#d87892'],[.945,'#ff9c75'],[1,'#ffdf99']];
    const rect = (x,y,w,h,c) => {g.fillStyle = c; g.fillRect(R(x),R(y),R(w),R(h));};
    const pt = (x,y,c) => rect(x,y,1,1,c);
    function disco(x,y,r,c) {
      for(let i=-r;i<=r;i++){const dx=R(Math.sqrt(r*r-i*i));rect(x-dx,y+i,dx*2+1,1,c);}
    }
    const luz = (x,y,r,color) => {
      const b=g.createRadialGradient(x,y,0,x,y,r);
      b.addColorStop(0,color);b.addColorStop(1,color.slice(0,7)+'00');
      g.fillStyle=b;g.fillRect(R(x-r),R(y-r),2*r,2*r);
    };
    // Céu, estrelas e nuvens, com contorno iluminado na direção do sol.
    for(let y=0;y<agua;y++) rect(-extra,y,W+2*extra,1,escala(y/(sol+raio),pal));
    const stars=[];
    for(let i=0;i<W*.49;i++){
      const x=rola(2,W-3),y=rola(2,sol*.74);
      pt(x,y,rnd.pega(['#afbad8','#7184be','#626fa3','#7289c9','#e8decb']));
      if(i%6===0)stars.push([x,y,rnd()*6]);
    }
    for(const [x,y] of [[.12,.095],[.35,.052],[.77,.13],[.071,.41],[.94,.43],[.69,.074],[.19,.28],[.13,.53]]) {
      const X=R(W*x),Y=R(sol*y);
      rect(X-1,Y,3,1,'#ffdb94');rect(X,Y-2,1,5,'#ffd696');pt(X,Y,'#fffce1');stars.push([X,Y,rnd()*6]);
    }
    function nube(x,y,w,h,lo,hi,edge) {
      const lumps=Array.from({length:8},(_,i)=>[w*(i+.6)/8,(.47+rnd()*.64)*h*(1-abs(i-3)/6),(.08+rnd()*.12)*w]);
      for(let i=0;i<w;i++){
        let top=0;
        for(const [cx,cy,rx] of lumps){const d=(i-cx)/rx;if(abs(d)<1)top=max(top,cy*Math.sqrt(1-d*d));}
        let t=R(top);if(!t)continue;
        rect(x+i,y-t,1,t,lo);
        rect(x+i,y-t,1,max(1,R(t*.54)),hi);
        if(t>2)pt(x+i,y-t,edge);
      }
      for(let i=0;i<6;i++)rect(x+rola(-4,w),y+rola(-1,4),rola(4,17),1,i%2?lo:hi);
    }
    nube(-18,sol*.30,48,12,'#303771','#39437f','#4d548e');
    nube(W-30,sol*.51,54,15,'#42508e','#505699','#7268ab');
    nube(-15,sol*.66,60,13,'#535894','#66609d','#9d72a5');
    nube(W-55,sol*.79,76,22,'#9967a6','#b76fa1','#fa96a2');
    nube(-13,sol*.85,72,18,'#9f6ba6','#cf799e','#ffada1');
    nube(W*.67,sol*.904,60,7,'#de7991','#ed8896','#ffb99a');
    for(let i=0;i<21;i++){
      const x=rola(0,W),y=rola(sol*.85,sol+raio);
      rect(x,y,rola(4,24),1,mix(escala(y/(sol+raio),pal),'#fff0bc',rnd()*.37));
    }
    // A paisagem ocupa também as laterais nas telas largas.
    if (extra) {
      for (let i=0;i<extra;i++) {
        const x=i%2?W+rola(0,extra):-rola(1,extra), y=rola(2,sol*.74);
        pt(x,y,rnd.pega(['#b7c5e1','#7184be','#626fa3','#7289c9','#e8decb']));
        if(i%39===0){rect(x-1,y,3,1,'#ead098');rect(x,y-2,1,5,'#ffe6bf');}
      }
      for(let i=30;i<extra+18;i+=90) {
        const x=i+rola(0,16);
        nube(-x-74,sol*(.43+rnd()*.27),90,17,'#394985','#435596','#606aa5');
        nube(W+x,sol*(.27+rnd()*.35),86,16,'#323e79','#3b4988','#515991');
        nube(-x-68,sol*(.75+rnd()*.12),69,10,'#955e97','#ae699f','#ff9fa6');
        nube(W+x-8,sol*(.76+rnd()*.1),100,13,'#955e97','#ae699f','#ff9fa6');
      }
    }
    luz(sx,sol,raio*4,'#ffb05770');luz(sx,sol,raio*2,'#ffdc7a8f');
    disco(sx,sol,raio,'#fff3b3');disco(sx,sol-1,raio-2,'#fffad1');
    rect(sx-raio-6,sol+R(raio*.55),raio+3,1,'#ffdf95');
    rect(sx+3,sol+R(raio*.33),raio+5,1,'#ffe78f');

    // Cada crista determinística fornece o recorte do terreno e sua encosta.
    function crista(knots, rough, base, acesa, sombra, neve) {
      const ys=[], k=knots.map(([x,y])=>[x*W,agua-y*world]);
      let j=1,ruido=0;
      for(let x=0;x<W;x++){
        while(j<k.length-1 && x>k[j][0])j++;
        const [x0,y0]=k[j-1],[x1,y1]=k[j];
        ruido=ruido*.7+(rnd()-.5)*rough;
        ys.push(R(y0+(y1-y0)*(x-x0)/(x1-x0)+ruido));
      }
      for(const side of [-1,1]) {
        const edge = side===1?W-1:0, y0=ys[edge], phase=side*1.42+rough;
        let y=y0;
        for(let i=1;i<=extra;i++){
          const u=i+phase*24, d=min(i*.019,1);
          const cota=(neve?1.03:.72)+.38*abs(sin(u*.037))+.24*sin(u*.058)+.10*sin(u*.16);
          y+=(y0+(agua-world*cota-y0)*d-y)*.24+(rnd()-.5)*rough*1.6;
          ys[edge+side*i]=R(y);
        }
      }
      for(let x=-extra;x<W+extra;x++){
        const y=ys[x], lit=(ys[min(W-1+extra,x+3)]-ys[max(-extra,x-3)])*(x<sx?1:-1);
        rect(x,y,1,H-y,base);
        if(lit>0)rect(x,y,1,1+R(abs(lit)*.55+rnd()),acesa);
        if(lit<0)rect(x,y,1,1+R(abs(lit)*.7),sombra);
        if(neve && y<sol-4 && lit>0)rect(x,y,1,1+R((sol-y-4)*rnd()*.27),neve);
      }
      return ys;
    }
    crista([[0,.49],[.07,.47],[.2,.68],[.27,.46],[.32,.56],[.45,.21],[.49,.24],[.54,.17],[.66,.40],[.71,.32],[.81,.63],[.93,.53],[1,.77]],1.9,'#8d608b','#f59688','#805987','#ffc59d');
    crista([[0,.7],[.10,.43],[.16,.52],[.29,.31],[.37,.32],[.5,.10],[.56,.13],[.61,.09],[.74,.24],[.86,.39],[1,.42]],1.4,'#574879','#a06694','#494077');
    // O lago reflete a abertura entre montanhas. As margens se aproximam da mesa.
    for(let y=agua;y<H;y++)rect(0,y,W,1,escala((y-agua)/max(1,H-agua),[[0,'#d38694'],[.04,'#795b90'],[.11,'#364776'],[.28,'#173b55'],[.54,'#0e253b'],[1,'#091529']]));
    for(let y=agua;y<agua+42;y++){
      for(let i=0;i<3;i++)rect(sx+rola(-raio,raio)-4,y,rola(1,10),1,mix('#ffdb89','#3a5381',entre((y-agua+rnd()*12)/27)));
    }
    function pin(x,y,h,shade,bright) {
      const w=max(1,R(h*.19)), side=x<sx?1:-1;
      rect(x,y-h,1,h,shade);
      for(let j=1;j<h-1;j++){
        const d=floor((j/h)*w*(1-((j+2)%5)*.075)+rnd()*.55);
        if(!d)continue;
        rect(x-d,y-h+j,d*2+1,1,shade);
        if(bright&&rnd()>.19)rect(x+side*d-(side>0?R(d*.38):0),y-h+j,1+R(d*.38),1,bright);
      }
    }
    function rive(side,hauteur,taille,solC,branche,reflet) {
      const reach=(side===1?.49:.42)*W;
      for(let i=0;i<reach;i++){
        const x=side>0?i:W-1-i,t=i/reach;
        const y=R(agua+4+taille*.1-world*hauteur*pow(1-t,1.12)+sin(i/9)*2+rnd()*2);
        rect(x,y,1,H-y,solC);
        if(rnd()>.46)pin(x,y+2,R(3+taille*(1-t)*(.5+rnd()*.8)),branche,reflet);
      }
    }
    for(const side of [-1,1])rive(side,.34,13,'#293c67','#303c68','#634e79');
    for(const side of [-1,1])rive(side,.13,14,'#142e46','#14354d','#296064');
    const chaletX=praca ? max(13, R(W*.305)-42) : R(W*.165), chaletY=agua-5;
    for (let x=0;x<W;x++) {
      const s=1-abs(x/W-.5)*2, y=R(agua-10+pow(s,2.8)*37+sin(x*.21));
      rect(x,y,1,H-y,'#102439');
      rect(x,y,1,2,'#225058');
      if(rnd()>.6)pt(x,y-1,'#598575');
    }
    for(let y=agua+27;y<H;y++)rect(0,y,W,1,mix('#102439','#090e24',entre((y-agua-27)/85)));
    
    function chalet(x,y,scale) {
      const couleurs={ k:'#171932',r:'#a9444c',R:'#e9614e',l:'#ffab59',s:'#824153',w:'#ffd47d',W:'#fff9be',p:'#ef9357',o:'#392038',t:'#63414f' };
      const form=[
        '.............kkk.....','.......kk....ktk.....','......kllk...krk.....','.....klRRlkkkkrkk....','....klRrrRlRRRRRk....',
        '...klRrksrRlrRrRRk...','..klRrkwWkrRlrRrRRk..','.klRrskoWksrRlrrrrrk.','klRrttkkkttsrRlkkkkkk',
        'kkktsssssssstkkttttk.','..ktkwwkkokktkskwwkk.','..ktkWWkkpktkkskWwkk.','..ktkkkkkokktkskkkkk.',
        '..kssssskoookksstttk.','.kkkkkkkkkkkkkkkkkkk.'
      ];
      const b=y-form.length*scale;
      form.forEach((l,i)=>[...l].forEach((ch,j)=>{if(couleurs[ch])rect(x+(j-10)*scale,b+i*scale,scale,scale,couleurs[ch]);}));
      luz(x-4*scale,y-4*scale,7*scale,'#ffac423d');return [x+4*scale,b];
    }
    let cheminee=praca ? null : chalet(chaletX,chaletY,1);
    for(const s of [-1,1]){
      const x=s===1?0:W-1;
      for(let i=0;i<11;i++)pin(x+s*rola(0,19),agua+rola(1,16),rola(15,36),'#10283e','#195058');
      for(let i=0;i<10;i++)pin(x+s*rola(0,11),agua+rola(28,55),rola(29,68),'#0d2136','#123948');
    }
    if(extra){
      for(const side of [-1,1]){
        const edge=side===1?W-1:0;
        for(const [level,color,tone] of [[.53,'#28385b','#4e4767'],[.32,'#17324b','#27465e'],[.18,'#102439','#23555b']]){
          for(let i=0;i<=extra;i++){
            const x=edge+side*i, d=min(1,i*.023);
            const y=R(agua-9-world*level*d*(1.2+.64*sin(i*.052+level*12+side)));
            rect(x,y,1,H-y,color);
            if(rnd()>.54)pin(x,y+2,rola(7,20),color,tone);
          }
        }
        for(let i=0;i<extra+20;i+=rola(6,16)){
          const x=edge+side*i, y=agua+rola(12,38);
          pin(x,y,rola(40,73)+R(min(i,100)*.28),'#10283e','#195058');
        }
        for(let y=agua+22;y<H;y++)rect(side>0?W:-extra,y,extra,1,mix('#102439','#090e24',entre((y-agua-27)/85)));
        for(let i=0;i<extra+60;i+=rola(9,23)){
          const x=edge+side*i, h=rola(72,130)+R(min(i,120)*.75);
          pin(x,agua+94,h,'#0b1c32','#17394b');
        }
        for(let y=agua+74;y<H+30;y+=14)for(let i=0;i<extra+10;i+=13){
          const x=edge+side*i, r=rola(10,21);
          disco(x,y,r,mix('#10263a','#070d21',entre((y-agua-74)/90)));
          for(let k=0;k<r;k++)rect(x+rola(-r+1,r-1),y-r+rola(-2,6),rola(1,4),rola(1,3),rnd.pega(['#0f2a3c','#10313d','#123542']));
        }
        for(let i=0;i<=extra;i++){
          const x=edge+side*i;
          g.globalAlpha=entre(i/105)*.38;
          rect(x,0,1,H,'#080d25');
          g.globalAlpha=1;
          if(rnd()>.86)pt(x,rola(agua,H),'#f2c27e');
        }
      }
    }
    if(!torre){
      for(const [x,h] of [[.75,12],[.78,17],[.84,23],[.88,16],[.81,14]]){
        pin(R(W*x),agua-R(2+(x-.75)*32),h,'#10253d','#24545d');
      }
    }
    // No primeiro plano, folhagem e luzes em torno dos controles.
    for(let y=agua+29;y<H+20;y+=10){
      for(const side of [1,-1]){
        const off=side===1?0:W;
        for(let i=0;i<6;i++){
          const x=off+side*rola(-4,max(8,G.mx-4)),r=rola(6,16);
          const bg=mix('#123347','#0a1226',entre((y-agua)/110));
          disco(x,y,r,bg);
          for(let k=0;k<r;k++)rect(x+rola(-r+1,r-1),y-r+rola(-2,5),rola(1,4),rola(1,3),rnd.pega(['#16364a','#194049','#1c494e','#173249']));
        }
      }
    }
    for (let i=0;i<45;i++) {
      const x=rola(0,W), y=rola(agua+54,H+10);
      if ((x>G.mx-4 && x<W-G.mx+4) || (y>G.base && x>12 && x<W-12))continue;
      const c=rnd.pega(['#1e655b','#205065','#184351']);
      rect(x+1,y-1,2,2,c);rect(x-1,y-2,1,3,c);
      if(i%3===0){rect(x-1,y-4,2,2,rnd.pega(['#fbad5d','#ce7283','#feda98']));pt(x-1,y-4,'#ffe997');}
    }
    // Os moradores abriram uma praça na margem, entre o chalé e o lago.
    // Os oito ladrilhos são a última linha da primeira vitória, na ordem em que saiu.
    const px = R(W * .305), py = min(agua, yT - 12);
    const lampadas = [], bandeiras = { facil: '#40deb0', normal: '#60b9ff', dificil: '#c390ff', brutal: '#ffbd37' };
    if (praca) {
      const bloco = (x, y, w, h, cor) => rect(px+x,py+y,w,h,cor);
      const contorno = '#101932';
      // A rua de entrada segue a encosta do chalé e sustenta o terraço sobre o lago.
      cheminee = chalet(chaletX,py-2,1);
      bloco(chaletX-px-9,-2,22,2,'#664456');
      for (let i=0; i<9; i++) {
        const r=34-i;
        bloco(-r,i+6,2*r,1,i<2?'#21243c':'#102439');
        if (i<4) for (let j=-r; j<r-4; j+=7) bloco(j,i+6,5,1,i%2?'#2b344d':'#49384c');
      }
      // Parapeito de pedra e o calçamento em perspectiva.
      for (let i=0; i<10; i++) {
        const r = 28 + min(6,i);
        bloco(-r,i-3,r*2+1,1,['#161630','#ffd1a1','#946078','#593e60','#80637c','#936c7c','#ac8180','#644862','#3c3350','#131d34'][i]);
      }
      for (let i=-29; i<31; i+=6) {
        bloco(i,2,4,1,'#c89786');
        bloco(i+2,4,3,1,'#382f52');
        bloco(i+3,0,1,1,'#573957');
      }
      // Lanternas de bronze e festões até as bordas da praça.
      for (const lado of [-1,1]) {
        const x = lado * 29;
        bloco(x-1,-16,3,18,contorno); bloco(x,-14,1,14,'#ad6651');
        bloco(x-2,-1,5,3,contorno); bloco(x-1,-1,3,1,'#db9763');
        bloco(x-2,-20,5,6,contorno); bloco(x-3,-19,7,1,contorno);
        bloco(x-1,-21,3,1,'#cf794c'); bloco(x,-22,1,1,'#ffde8b');
        bloco(x-1,-18,3,3,'#ff9a45'); bloco(x-1,-18,2,2,'#fff3a4');
        luz(px+x,py-17,9,'#ffaf355c');
        for (let i=0; i<=17; i++) {
          const h = -14 + R(i*.12 + 2*sin(i*Math.PI/17)), q=x-lado*i;
          bloco(q,h,1,1,'#402842');
          if (i%4 === 2) {
            bloco(q-1,h+1,3,2,'#a04550');
            bloco(q-1,h+1,2,1,'#ffac54');
            bloco(q,h+2,1,1,'#ffe69a');
            lampadas.push([px+q,py+h+1]);
          }
        }
      }
      // Um estandarte por dificuldade concluída.
      const ganhos = Object.keys(bandeiras).filter(id => praca.bandeiras.includes(id));
      ganhos.forEach((id, i) => {
        const lado = i%2 ? 1 : -1, x = (i<2?13:21)*lado, h=i<2?22:18, cor=bandeiras[id];
        bloco(x,-h,1,h-3,contorno); bloco(x,-h-1,1,2,'#ffe590');
        const x0=lado<0?x-6:x+1;
        bloco(x0,-h+1,6,7,contorno); bloco(x0+1,-h+2,4,5,cor);
        bloco(x0+1,-h+2,4,1,mix(cor,'#ffffff',.58)); bloco(x0+2,-h+6,2,2,contorno);
      });
      // A taça de ouro e a fileira da vitória.
      luz(px,py-14,17,'#ffc04c80');
      bloco(-9,-8,19,8,contorno); bloco(-8,-7,17,5,'#a75c48');
      bloco(-12,-6,25,7,contorno); bloco(-11,-5,23,1,'#ffc784');
      bloco(-14,-4,28,6,contorno);
      for (let i=0; i<8; i++) {
        const x = i*3-12, c = root.Tinta.CORES[praca.cores[i]] || '#ffcc61';
        bloco(x,-3,3,4,mix(c,contorno,.6)); bloco(x,-3,2,3,c);
        bloco(x,-3,2,1,mix(c,'#ffffff',.55));
      }
      bloco(-16,1,32,3,contorno); bloco(-15,1,30,1,'#ed996a');
      bloco(-12,2,24,1,'#855369');
      const taca = root.MenuArte.deLinhas(TACA,OURO,'praca-taca');
      g.drawImage(taca.c,px-8,py-22);
    }
    // Anima só as pessoas e os pontos de luz. O resto fica no fundo estático.
    function festejo(clock, quieto, pinta) {
      const pe = (dx, fase, casaco, cabelo) => {
        const t=clock*.58+fase, x=px+dx+(quieto?0:R(4*sin(t))), y=py+4, lado=dx<0?1:-1;
        const passo=quieto?0:floor(clock*3+fase)%2;
        pinta(x-3,y,6,1,'#4c3853');
        pinta(x-2,y-1,1,1,'#201632'); pinta(x+1,y-1-passo,1,1,'#201632');
        pinta(x-2,y-5,4,4,'#171529'); pinta(x-1,y-4,2,3,casaco);
        pinta(x-2,y-7,4,4,'#23152f'); pinta(x-1,y-6,2,2,'#ffb47c');
        pinta(x+(lado===1?0:-2),y-6,2,1,'#ffe2a4');
        pinta(x-2,y-8,4,2,cabelo); pinta(x+(lado===1?-2:1),y-6,1,2,cabelo);
        pinta(x-1,y-8,2,1,'#ffe29f');
      };
      pe(-22,.3,'#f3675c','#823d49'); pe(21,2.7,'#4ed7a7','#2b2851');
      pe(-40,4.2,'#65b9ff','#c96345');
      for (let i=0;i<lampadas.length;i++) {
        const [x,y]=lampadas[i]; if (sin(clock*2+i)>.1) pinta(x,y,1,1,'#fff8bb');
      }
      if (!quieto && clock%4<.62) {
        const x=px+5,y=py-20;
        pinta(x-1,y,3,1,'#fff7c5'); pinta(x,y-1,1,3,'#fff7c5'); pinta(x,y,1,1,'#fff');
      }
    }
    const naPraca = (x,y) => !!praca && abs(x-px)<=30 && y>=py-23 && y<=py+5;
    // Bob fica na beira da trilha, fora da área da mesa. Usa o mesmo desenho da Oficina.
    const lado = min(32,G.mx-7), cx = W-floor((G.mx-3)/2), chao = G.base-2;
    const aparece = lado >= 22 && root.Bob && root.MenuArte;
    const caras = {};
    let carinhoEm = -Infinity;
    if(aparece){
      const r=R(lado/2);
      rect(cx-r,chao-1,2*r,4,'#0c1d30');
      rect(cx-r+2,chao-2,2*r-4,2,'#428374');
      rect(cx-r+1,chao,2*r-2,1,'#204540');
      rect(cx-r+3,chao-1,2*r-6,1,'#122036');
      for(const cara of ['normal','piscando','feliz']){
        const f=folha(32,32);
        root.MenuArte.gradeDoBob(cara).forEach((linha,y)=>linha.forEach((cor,x)=>{
          if(cor){f.g.fillStyle=cor;f.g.fillRect(x,y,1,1);}
        }));
        caras[cara]=f.c;
      }
    }
    function carinho(x,y,t){
      if(!aparece || abs(x-cx)>lado/2+1 || y<chao-lado-3 || y>chao+2)return false;
      carinhoEm=t;
      return true;
    }
    function bob(ctx,t,calmo,px){
      const ms=t-carinhoEm, feliz=ms<1000;
      const sobe=calmo || ms>=380 ? 0 : R(sin(ms*Math.PI/380)*5);
      const cara=feliz?'feliz':(!calmo && t%4350<135?'piscando':'normal');
      ctx.drawImage(caras[cara],cx-R(lado/2),chao-lado-sobe,lado,lado);
      if(feliz){
        const y=chao-lado-9-(calmo?0:R(ms*.011));
        ctx.globalAlpha=calmo?1:min(1,(1000-ms)/190);
        px(cx-3,y,3,1,'#ff9392');px(cx+1,y,3,1,'#ff9392');
        px(cx-4,y+1,9,3,'#ff596a');px(cx-2,y+1,1,1,'#fff1c4');
        for(let j=0;j<4;j++)px(cx-3+j,y+4+j,7-2*j,1,j<=1?'#ff596a':'#cb305a');
        ctx.globalAlpha=1;
      }
    }
    const motes=Array.from({length:32},(_,i)=>[i%2?rola(3,G.mx+6):W-rola(3,G.mx+6),rola(agua,H),rnd()*6.28]);
    const anim=(ctx,t,calme)=>{
      const clock=calme?0:t/1000;
      const px=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(R(x),R(y),w,h);};
      for(const [x,y,p] of stars) {
        const u=sin(clock*1.7+p);if(u<.25)continue;
        px(x,y,1,1,'#fff6c4');
        if(u>.96){px(x-1,y,3,1,'#ffeab2');px(x,y-1,1,3,'#fff8cd');}
      }
      for(let i=0;i<5;i++){
        const a=(clock*.26+i*.2)%1, sc=a>.58?3:2;
        ctx.globalAlpha=.52*(1-a);
        px(cheminee[0]+a*5+sin(7*a),cheminee[1]-a*13-1,sc,sc,'#ffdcc8');
      }
      for(let i=0;i<8;i++){
        ctx.globalAlpha=.5+.3*sin(clock*1.7+i*5);
        px(sx-12+(i*11)%21+sin(clock*1.2+i)*2,agua+i*2,2+i%6,1,'#ffe6af');
      }
      for(const [x,y,p] of motes){
        const shine=(1+sin(p*4+clock*1.55))/2;
        const u=x+4*cos(p+clock*.52),v=y+3*sin(p*3+clock*.78);
        ctx.globalAlpha=shine*.16;px(u-1,v-1,3,3,'#ffcb52');
        ctx.globalAlpha=shine*.85;px(u,v,1,1,'#fff089');
      }
      ctx.globalAlpha=1;
      if(praca)festejo(clock,calme,px);
      if(aparece)bob(ctx,t,calme,px);
    };
    return { fundo, anim, agua, naPraca, carinho, fimCarinho() { carinhoEm = -Infinity; } };
  };
  root.ValeMenu.taca = () => root.MenuArte.svg(TACA, OURO);
})(globalThis);
