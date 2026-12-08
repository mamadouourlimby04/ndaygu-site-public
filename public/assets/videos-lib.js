// Reconnaît une vidéo YouTube, TikTok ou Facebook et prépare son lecteur.
function lienImage(u){u=String(u||'').trim();let m;if(m=u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/))return 'https://drive.google.com/thumbnail?id='+m[1]+'&sz=w800';return /^https:\/\//i.test(u)?u:'';}
function lireVideo(url){url=String(url||'').trim();let m;
  if(m=url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/i))return {pf:'YouTube',url,embed:'https://www.youtube-nocookie.com/embed/'+m[1]+'?autoplay=1&rel=0',img:'https://img.youtube.com/vi/'+m[1]+'/hqdefault.jpg',vertical:/shorts\//i.test(url)};
  if(m=url.match(/tiktok\.com\/.*\/video\/(\d+)/i))return {pf:'TikTok',url,embed:'https://www.tiktok.com/embed/v2/'+m[1],vertical:true};
  if(/tiktok\.com\//i.test(url))return {pf:'TikTok',url,embed:null};
  if(/(facebook\.com|fb\.watch)\//i.test(url))return {pf:'Facebook',url,embed:/fb\.watch/i.test(url)?null:'https://www.facebook.com/plugins/video.php?href='+encodeURIComponent(url)+'&show_text=false'};
  return null;}
(function(){if(typeof document==='undefined')return;const $=i=>document.getElementById(i);if(!$('grille'))return;
  const esc=s=>String(s||'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  function montrer(){const h=location.hash;const v=h==='#apropos'?'acc':h==='#traduction'?'trad':'art';$('v-acc').hidden=v!=='acc';$('v-art').hidden=v!=='art';$('v-trad').hidden=v!=='trad';for(const[k,id]of[['acc','tAcc'],['trad','tTrad'],['art','tArt']]){if(k===v)$(id).setAttribute('aria-current','page');else $(id).removeAttribute('aria-current');}document.title=v==='trad'?'Maryama · Ndaygu':'Ndaygu';}
  addEventListener('hashchange',montrer);montrer();
  function ouvrir(v,x){$('lectT').textContent=v.titre||'';$('lectD').textContent=v.description||'';const c=$('cadre');c.className='cadre'+(x.vertical?' v':'');c.innerHTML='';$('cadre').hidden=!x.embed;if(x.embed){const f=document.createElement('iframe');f.src=x.embed;f.title=v.titre||'Vidéo';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;c.append(f);}$('lectL').href=x.url;$('lectL').textContent=x.embed?'Regarder sur '+x.pf:'Ouvrir la vidéo sur '+x.pf;$('lect').hidden=false;$('lectF').focus();}
  function fermer(){$('lect').hidden=true;$('cadre').innerHTML='';}
  $('lectF').onclick=fermer;$('lect').addEventListener('click',e=>{if(e.target===$('lect'))fermer()});addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('lect').hidden)fermer()});
  let TOUT=[],THEME='';
  function themes(){const T=[...new Set(TOUT.map(o=>o.v.theme).filter(Boolean))],z=$('themes');z.hidden=T.length<2;z.innerHTML='';if(T.length<2)return;for(const t of ['',...T]){const b=document.createElement('button');b.textContent=t||'Tout';b.setAttribute('aria-pressed',THEME===t);b.onclick=()=>{THEME=t;themes();cartes();};z.append(b);}}
  function cartes(){const g=$('grille');g.innerHTML='';TOUT.filter(o=>!THEME||o.v.theme===THEME).forEach(({v,x},n)=>{const im=lienImage(v.image)||x.img||'';const b=document.createElement('button');b.className='vc'+(n===0?' un':'');b.innerHTML=`<div class="th${im?'':' sans'}">${im?`<img class="th-i" alt="" loading="lazy" src="${esc(im)}">`:`<div class="th-q">${esc(v.titre)}</div>`}<span class="pf">${esc(x.pf)}</span><span class="play" aria-hidden="true">▶</span></div><div class="vt">${im?`<h2>${esc(v.titre)}</h2>`:''}<p>${esc(v.description)}</p></div>`;b.onclick=()=>ouvrir(v,x);g.append(b);});}
  window.afficherVideos=function(L){const g=$('grille');TOUT=(L||[]).map(v=>({v,x:lireVideo(v.lien)})).filter(o=>o.x);if(!TOUT.length){g.innerHTML='<p class="vide3">Les premières vidéos arrivent bientôt.</p>';$('themes').hidden=true;return;}themes();cartes();};
  afficherVideos(window.VIDEOS);
  // Les vidéos viennent du Google Sheet « Ndaygu - Vidéos du site » : une ligne = une vidéo
  const FEUILLE='https://docs.google.com/spreadsheets/d/1ww2AFieYlsoQbvNapiE70CUvxxPjBM_U8Fh7G4VG-0k/gviz/tq?tqx=out:csv';
  function lireCSV(t){const R=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const k=t[i];if(q){if(k==='"'){if(t[i+1]==='"'){c+='"';i++;}else q=false;}else c+=k;}else if(k==='"')q=true;else if(k===','){r.push(c);c='';}else if(k==='\n'){r.push(c);R.push(r);r=[];c='';}else if(k!=='\r')c+=k;}if(c||r.length){r.push(c);R.push(r);}return R;}
  fetch(FEUILLE+'&t='+Date.now()).then(x=>x.ok?x.text():Promise.reject()).then(t=>{const L=lireCSV(t).filter(r=>lireVideo(r[0])).map(r=>({lien:r[0].trim(),titre:r[1]||'',description:r[2]||'',image:r[3]||'',theme:(r[4]||'').trim()})).reverse();if(L.length)afficherVideos([...L,...(window.VIDEOS||[])]);}).catch(()=>{});
})();
if(typeof module!=='undefined')module.exports={lireVideo,lienImage};
