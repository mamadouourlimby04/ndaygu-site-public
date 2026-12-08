// Animations de Ndaygu. Ce fichier ne fait qu'ajouter du mouvement : sans lui, le site marche pareil.
(function(){
  const $=i=>document.getElementById(i);
  const reduit=matchMedia('(prefers-reduced-motion: reduce)');
  const calme=()=>reduit.matches;
  // Rejoue une animation CSS en retirant puis remettant sa classe
  const rejouer=(el,c,autres=[])=>{if(!el)return;el.classList.remove(c,...autres);void el.offsetWidth;el.classList.add(c);};

  // 1. Vague au toucher sur les boutons et liens-boutons
  document.addEventListener('pointerdown',e=>{
    if(calme()||e.button>0)return;
    const h=e.target.closest('button,.tabs a,.soc a,.apr-l,#lectL');if(!h)return;
    const r=h.getBoundingClientRect(),d=Math.max(r.width,r.height)*2.2,s=document.createElement('span');
    s.className='vague';s.setAttribute('aria-hidden','true');
    s.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;
    h.append(s);setTimeout(()=>s.remove(),700);
  },{passive:true});

  // 2. Le logo de Ndaygu roule comme une roue sur la barre du haut
  const mk=document.querySelector('.mk'),mot=document.querySelector('.mot'),barre=document.querySelector('.bar-in');
  function trajet(){const b=barre.getBoundingClientRect(),m=mk.getBoundingClientRect(),pad=parseFloat(getComputedStyle(barre).paddingRight)||16;const x=Math.max(0,b.right-pad-m.right);return{x,a:x/(Math.PI*m.width)*360};}
  function rouler(images,duree){if(calme()||!mk.animate)return;const{x,a}=trajet();if(!x)return;mk.animate(images(x,a),{duration:duree,easing:'cubic-bezier(.45,.05,.25,1)'});}
  if(mk&&barre){
    // À l'ouverture : il arrive du bord droit et roule jusqu'à sa place
    rouler((x,a)=>[{transform:`translateX(${x}px) rotate(${a}deg)`},{transform:'none'}],1500);
    // Aller-retour : il roule jusqu'à l'autre bout, puis revient
    const allerRetour=()=>{if(mk.getAnimations&&mk.getAnimations().length)return;rouler((x,a)=>[{transform:'none'},{transform:`translateX(${x}px) rotate(${a}deg)`,offset:.48},{transform:`translateX(${x}px) rotate(${a}deg)`,offset:.52},{transform:'none'}],2600);};
    mot.addEventListener('click',allerRetour);
    // Et tout seul toutes les 9 secondes, seulement quand la page est visible
    setInterval(()=>{if(!document.hidden)allerRetour();},9000);
  }

  // 3. Le grand plateau de Ganndal tourne d'un tour quand on le touche
  const pl=document.querySelector('.gh-pl');let angle=0;
  if(pl)pl.addEventListener('click',()=>{if(calme())return;angle+=360;pl.style.transform=`rotate(${angle}deg)`;});

  // 4. Transition entre les rubriques (fondu et glissement)
  const ordre={'#ganndal':0,'#traduction':1,'#apropos':2};
  const vueActuelle=()=>!$('v-trad').hidden?'#traduction':!$('v-acc').hidden?'#apropos':'#ganndal';
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey)return;
    const cible=a.getAttribute('href');if(!(cible in ordre))return;
    const ici=vueActuelle();
    if(!document.startViewTransition||calme()||cible===ici)return;
    e.preventDefault();
    const sens=cible==='#apropos'||ici==='#apropos'?'haut':ordre[cible]>ordre[ici]?'av':'ar',html=document.documentElement;
    html.dataset.sens=sens;html.classList.add('vt-en-cours');
    const t=document.startViewTransition(()=>new Promise(fin=>{addEventListener('hashchange',fin,{once:true});setTimeout(fin,300);location.hash=cible;}));
    t.finished.finally(()=>{html.classList.remove('vt-en-cours');delete html.dataset.sens;});
  });

  // 5. Les cartes vidéo et les étapes apparaissent quand on fait défiler
  const io='IntersectionObserver' in window?new IntersectionObserver(L=>L.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;io.unobserve(el);el.classList.add('vu');setTimeout(()=>{el.classList.remove('rv','vu');el.style.removeProperty('--i');},1300);}),{rootMargin:'0px 0px -5% 0px',threshold:.06}):null;
  function suivre(liste){if(!io||calme())return;liste.forEach((el,n)=>{el.classList.add('rv','suivi');el.style.setProperty('--i',n%6);io.observe(el);});}
  const grille=$('grille');
  if(grille){const nouvelles=()=>suivre([...grille.querySelectorAll('.vc:not(.suivi)')]);nouvelles();new MutationObserver(nouvelles).observe(grille,{childList:true});}
  suivre([...document.querySelectorAll('.apr,.tuto li')]);

  // 6. Toucher une vidéo l'ouvre directement sur son réseau social (Facebook, TikTok, YouTube).
  // videos-lib.js vient de préparer son lecteur et le lien #lectL : on referme ce lecteur
  // avant qu'il s'affiche et on ouvre le lien.
  document.addEventListener('click',e=>{
    if(!e.target.closest('.vc'))return;
    const lien=$('lectL')&&$('lectL').href;if(!lien)return;
    $('lectF').onclick();
    if(!/^https:\/\//i.test(lien))return;   // jamais de lien piégé venant du Sheet
    const w=window.open(lien,'_blank');if(w)w.opener=null;else location.href=lien;
  });

  // 7. Le lecteur vidéo se ferme en douceur
  const lect=$('lect');
  function fermerDoux(e){if(calme()||lect.hidden||lect.classList.contains('ferme'))return;e.stopPropagation();e.preventDefault();lect.classList.add('ferme');setTimeout(()=>{lect.classList.remove('ferme');if(!lect.hidden)$('lectF').onclick();},220);}
  if(lect){
    addEventListener('click',e=>{if(e.target===$('lectF')||e.target.closest('#lectF')||e.target===lect)fermerDoux(e);},true);
    addEventListener('keydown',e=>{if(e.key==='Escape')fermerDoux(e);},true);
  }

  // 8. Maryama : elle écoute quand on écrit, réfléchit (bulle « … ») quand on touche Traduire,
  // puis réagit au résultat : ✓ et étincelles si c'est bon, « ? » si c'est à vérifier
  const ma=document.querySelector('.ma'),pan=document.querySelector('.pu-pan'),res=$('res'),etats=['ecoute','travaille','contente','doute','joie','hoche'];let tE,tR,tB;
  if(ma){
    ma.insertAdjacentHTML('beforeend','<span class="bulle" aria-hidden="true"><i></i><i></i><i></i><b></b><span class="mots"></span></span><span class="eclats" aria-hidden="true">'+'<i></i>'.repeat(8)+'</span>');
    ma.querySelectorAll('.eclats i').forEach((e,k)=>{e.style.setProperty('--a',k*45+'deg');e.style.setProperty('--d',(k%2)*60+'ms');});
  }
  const bulle=ma&&ma.querySelector('.bulle');
  // Après ✓ ou « ? », elle le dit en français, puis en pular (adlam, puis latin)
  const PAROLES={ok:['Je suis certaine','𞤥𞤭𞤯𞤮 𞤬𞤫𞤤𞥆𞤭𞤼𞤭','Miɗo felliti'],question:['Je ne suis pas certaine','𞤥𞤭 𞤬𞤫𞤤𞥆𞤭𞤼𞤢','Mi fellita'],
    invite:['Écris, je vais traduire','𞤱𞤭𞤲𞤣𞤵 𞤥𞤭 𞤬𞤭𞤪𞤢','Windu mi fira']};
  let tP=[];
  function dire(etat){
    if(!bulle)return;clearTimeout(tB);tP.forEach(clearTimeout);tP=[];bulle.dataset.e=etat;
    if(etat==='pense'||!etat)return;
    const mots=bulle.querySelector('.mots'),[fr,adlam,latin]=PAROLES[etat],parler=(txt,rtl)=>{mots.textContent=txt;mots.dir=rtl?'rtl':'ltr';bulle.dataset.e='texte';rejouer(mots,'pop');};
    const d=etat==='invite'?0:700;   // l'invitation commence tout de suite, sans ✓ ni « ? »
    tP.push(setTimeout(()=>parler(fr,false),d),setTimeout(()=>parler(adlam,true),d+1600),setTimeout(()=>parler(latin,false),d+3200));
    tB=setTimeout(()=>{bulle.dataset.e='';},d+5200);
  }
  // Si personne n'écrit pendant 8 secondes sur la page Maryama, elle invite à écrire (puis toutes les 25 s)
  let tI;
  function armer(ms){clearTimeout(tI);tI=setTimeout(inviter,ms||8000);}
  function inviter(){
    if(calme()||!ma||$('v-trad').hidden||document.hidden||bulle.dataset.e||ma.matches('.travaille')){armer(8000);return;}
    rejouer(ma,'hoche',etats);dire('invite');armer(25000);
  }
  if(ma){armer();addEventListener('hashchange',()=>armer());document.addEventListener('visibilitychange',()=>armer());}
  function reagir(){
    if(calme()||!ma)return;
    res.classList.remove('bascule');clearTimeout(tE);clearTimeout(tR);
    rejouer(ma,'travaille',etats);rejouer(pan,'balaye');rejouer(document.querySelector('.pagne'),'souffle');dire('pense');
    const conclure=()=>{if(document.body.classList.contains('trad-attente')){tR=setTimeout(conclure,150);return;}const b=res.querySelector('.b'),doute=b&&b.matches('.w,.x');rejouer(ma,doute?'doute':'contente',etats);dire(doute?'question':'ok');};
    tR=setTimeout(conclure,700);
  }
  if($('t')){
    // Dès qu'on écrit ou qu'on traduit, l'invitation s'arrête et le compte à rebours repart
    const enInvitation=()=>bulle&&bulle.dataset.e==='texte'&&PAROLES.invite.includes(bulle.querySelector('.mots').textContent);
    for(const ev of['input','focus'])$('t').addEventListener(ev,()=>{armer();if(enInvitation())dire('');});
    $('go').addEventListener('click',()=>armer());
    $('t').addEventListener('input',()=>{if(calme()||!ma||ma.matches('.travaille'))return;ma.classList.remove('contente','doute','joie','hoche');ma.classList.add('ecoute');clearTimeout(tE);tE=setTimeout(()=>ma.classList.remove('ecoute'),1400);});
    $('t').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))reagir();});
    $('go').addEventListener('click',reagir);
    // Bascule Adlam / Latin : le texte se retourne comme une page, Maryama hoche la tête
    for(const id of['eA','eL'])$(id).addEventListener('click',()=>{if(!calme()){rejouer(res,'bascule');if(ma&&!ma.matches('.travaille'))rejouer(ma,'hoche',etats);}});
    // On la touche : elle sautille de joie
    if(ma)ma.addEventListener('click',()=>{if(!calme()&&!ma.matches('.travaille'))rejouer(ma,'joie',etats);});
  }

  // 9. Maryama salue quand on la touche dans À propos
  const her=document.querySelector('.her-img');
  if(her)her.addEventListener('click',()=>{if(!calme())rejouer(her,'salue');});
})();

// Statistiques Umami (anonymes, sans cookies) : pages, traductions, vidéos et présence.
(function(){
  const compter=(nom,donnees)=>{try{if(window.umami)window.umami.track(nom,donnees);}catch(e){}};
  // Le site change de page par #ganndal / #traduction / #apropos : on le signale à Umami
  addEventListener('hashchange',()=>{try{history.replaceState(history.state,'',location.href);}catch(e){}});
  const go=document.getElementById('go');
  if(go)go.addEventListener('click',()=>compter('traduction'));
  document.addEventListener('click',e=>{const c=e.target.closest('.vc');if(c)compter('video',{plateforme:(c.querySelector('.pf')||{}).textContent||''});});
  // Présence : un signal par minute tant que la page est affichée (30 minutes au plus), pour mesurer la durée de visite
  let minutes=0;const t=setInterval(()=>{if(document.hidden)return;if(++minutes>30)return clearInterval(t);compter('presence');},60000);
})();
