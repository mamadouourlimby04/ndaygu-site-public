// Rubrique « Voix » de Ndaygu : lit du texte pular à haute voix avec la voix de Mamadou.
// La voix (modèle Piper) reste sur le serveur Render ; cette page lui envoie des phrases en pular latin
// (adlam converti, nombres écrits en lettres) et joue le WAV reçu avec Web Audio.
// Tout est enfermé dans cette fonction : aucun nom ne sort, rien ne touche aux autres rubriques.
(function(){
'use strict';
if(typeof document==='undefined'||!document.getElementById('v-voix'))return;
const $=i=>document.getElementById(i);
const DEFAULT_CFG={"audio": {"sample_rate": 22050}, "num_speakers": 1, "inference": {"noise_scale": 0.667, "length_scale": 1, "noise_w": 0.8}, "phoneme_type": "text", "phoneme_id_map": {"_": [0], "^": [1], "$": [2], " ": [3], "!": [4], "'": [5], "(": [6], ")": [7], ",": [8], "-": [9], ".": [10], ":": [11], ";": [12], "?": [13], "a": [14], "b": [15], "c": [16], "d": [17], "e": [18], "f": [19], "h": [20], "i": [21], "j": [22], "k": [23], "l": [24], "m": [25], "n": [26], "o": [27], "p": [28], "q": [29], "r": [30], "s": [31], "t": [32], "u": [33], "v": [34], "w": [35], "x": [36], "y": [37], "z": [38], "æ": [39], "ç": [40], "ð": [41], "ø": [42], "ħ": [43], "ŋ": [44], "œ": [45], "ǀ": [46], "ǁ": [47], "ǂ": [48], "ǃ": [49], "ɐ": [50], "ɑ": [51], "ɒ": [52], "ɓ": [53], "ɔ": [54], "ɕ": [55], "ɖ": [56], "ɗ": [57], "ɘ": [58], "ə": [59], "ɚ": [60], "ɛ": [61], "ɜ": [62], "ɞ": [63], "ɟ": [64], "ɠ": [65], "ɡ": [66], "ɢ": [67], "ɣ": [68], "ɤ": [69], "ɥ": [70], "ɦ": [71], "ɧ": [72], "ɨ": [73], "ɪ": [74], "ɫ": [75], "ɬ": [76], "ɭ": [77], "ɮ": [78], "ɯ": [79], "ɰ": [80], "ɱ": [81], "ɲ": [82], "ɳ": [83], "ɴ": [84], "ɵ": [85], "ɶ": [86], "ɸ": [87], "ɹ": [88], "ɺ": [89], "ɻ": [90], "ɽ": [91], "ɾ": [92], "ʀ": [93], "ʁ": [94], "ʂ": [95], "ʃ": [96], "ʄ": [97], "ʈ": [98], "ʉ": [99], "ʊ": [100], "ʋ": [101], "ʌ": [102], "ʍ": [103], "ʎ": [104], "ʏ": [105], "ʐ": [106], "ʑ": [107], "ʒ": [108], "ʔ": [109], "ʕ": [110], "ʘ": [111], "ʙ": [112], "ʛ": [113], "ʜ": [114], "ʝ": [115], "ʟ": [116], "ʡ": [117], "ʢ": [118], "ʲ": [119], "ˈ": [120], "ˌ": [121], "ː": [122], "ˑ": [123], "˞": [124], "β": [125], "θ": [126], "χ": [127], "ᵻ": [128], "ⱱ": [129], "0": [130], "1": [131], "2": [132], "3": [133], "4": [134], "5": [135], "6": [136], "7": [137], "8": [138], "9": [139], "̧": [140], "̃": [141], "̪": [142], "̯": [143], "̩": [144], "ʰ": [145], "ˤ": [146], "ε": [147], "↓": [148], "#": [149], "\"": [150], "↑": [151], "̺": [152], "̻": [153], "g": [154], "ʦ": [155], "X": [156], "̝": [157], "̊": [158], "ɝ": [159], "ʷ": [160], "aɪ": [161], "aʊ": [162], "ɔɪ": [163], "eɪ": [164], "oʊ": [165]}};
// Adresse du serveur de voix sur Render
const API_VOIX='https://ndaygu-voix.onrender.com';
let session=null,cfg=DEFAULT_CFG;



// === Ton outil Ndaygu : transcription Adlam -> Latin (table et moteur repris tels quels) ===
const MAPPING = {"P": "𞤆", "p": "𞤨", "O": "𞤌", "o": "𞤮", "I": "𞤋", "i": "𞤭", "U": "𞤓", "u": "𞤵", "Y": "𞤒", "y": "𞤴", "T": "𞤚", "t": "𞤼", "R": "𞤈", "r": "𞤪", "E": "𞤉", "e": "𞤫", "W": "𞤏", "w": "𞤱", "Ñ": "𞤙", "ñ": "𞤻", "Ŋ": "𞤛", "ŋ": "𞤽", "L": "𞤂", "l": "𞤤", "K": "𞤑", "k": "𞤳", "J": "𞤔", "j": "𞤶", "H": "𞤖", "h": "𞤸", "G": "𞤘", "g": "𞤺", "F": "𞤊", "f": "𞤬", "D": "𞤁", "d": "𞤣", "S": "𞤅", "s": "𞤧", "A": "𞤀", "a": "𞤢", "Q": "𞤗", "q": "𞤹", "M": "𞤃", "m": "𞤥", "N": "𞤐", "n": "𞤲", "B": "𞤄", "b": "𞤦", "Ɓ": "𞤇", "ɓ": "𞤩", "C": "𞤕", "c": "𞤷", "Ƴ": "𞤎", "ƴ": "𞤰", "Ɗ": "𞤍", "ɗ": "𞤯", "PP": "𞤆𞥆", "pp": "𞤨𞥆", "OO": "𞤌𞥅", "oo": "𞤮𞥅", "II": "𞤋𞥅", "ii": "𞤭𞥅", "UU": "𞤓𞥅", "uu": "𞤵𞥅", "YY": "𞤒𞥆", "yy": "𞤴𞥆", "TT": "𞤚𞥆", "tt": "𞤼𞥆", "RR": "𞤈𞥆", "rr": "𞤪𞥆", "EE": "𞤉𞥅", "ee": "𞤫𞥅", "WW": "𞤏𞥆", "ww": "𞤱𞥆", "ÑÑ": "𞤙𞥆", "ññ": "𞤻𞥆", "ŊŊ": "𞤛𞥆", "ŋŋ": "𞤽𞥆", "LL": "𞤂𞥆", "ll": "𞤤𞥆", "KK": "𞤑𞥆", "kk": "𞤳𞥆", "JJ": "𞤔𞥆", "jj": "𞤶𞥆", "HH": "𞤖𞥆", "hh": "𞤸𞥆", "GG": "𞤘𞥆", "gg": "𞤺𞥆", "FF": "𞤊𞥆", "ff": "𞤬𞥆", "DD": "𞤁𞥆", "dd": "𞤣𞥆", "SS": "𞤅𞥆", "ss": "𞤧𞥆", "AA": "𞤀𞥄", "aa": "𞤢𞥄", "QQ": "𞤗𞥆", "qq": "𞤹𞥆", "MM": "𞤃𞥆", "mm": "𞤥𞥆", "NN": "𞤐𞥆", "nn": "𞤲𞥆", "BB": "𞤄𞥆", "bb": "𞤦𞥆", "ƁƁ": "𞤇𞥆", "ɓɓ": "𞤩𞥆", "CC": "𞤕𞥆", "cc": "𞤷𞥆", "ƳƳ": "𞤎𞥆", "ƴƴ": "𞤰𞥆", "ƊƊ": "𞤍𞥆", "ɗɗ": "𞤯𞥆", "0": "𞥐", "1": "𞥑", "2": "𞥒", "3": "𞥓", "4": "𞥔", "5": "𞥕", "6": "𞥖", "7": "𞥗", "8": "𞥘", "9": "𞥙", " ": " ", "(": ")", ")": "(", "~": "~", "≈": "≈", ".": ".", "-": "-", "≥": "≤", "≤": "≥", "×": "×", ">": "<", "^": "^", "<": ">", "%": "%", "?": "؟", "±": "±", "\"": "\"", ";": "⁏", ":": ":", "!": "!", "*": "*", "@": "@", "#": "#", "/": "\\", "\\": "/", "]": "[", "[": "]", "}": "{", "{": "}", "$": "$", "£": "£", "¥": "¥", "Nd": "𞤁𞥋𞤲", "nd": "𞤣𞥋𞤲", "mb": "𞤦𞥋𞤲", "Mb": "𞤄𞥋𞤲", "nj": "𞤶𞥋𞤲", "Nj": "𞤔𞥋𞤲", "ng": "𞤺𞥋𞤲", "Ng": "𞤘𞥋𞤲", "V": "𞤜", "v": "𞤾", "VV": "𞤜𞥆", "vv": "𞤾𞥆", "Z": "𞤟", "z": "𞥁", "ZZ": "𞤟𞥆", "zz": "𞥁𞥆", "X": "𞤑𞤧", "x": "𞤳𞤧", "Ɲ": "𞤙", "ɲ": "𞤻", "ƝƝ": "𞤙𞥆", "ɲɲ": "𞤻𞥆", "'": "𞥋", "’": "𞥋"};
const MAPPING_INVERSE = {};
for (const [latin, adlam] of Object.entries(MAPPING)) {
  if (!(adlam in MAPPING_INVERSE)) MAPPING_INVERSE[adlam] = latin;
}
function clesTriees(mapping) {
  return Object.keys(mapping).sort((a, b) => b.length - a.length);
}
const CLES_ADLAM = clesTriees(MAPPING_INVERSE);
function convertir(texte, mapping, cles) {
  let resultat = "";
  let i = 0;
  while (i < texte.length) {
    let trouve = false;
    for (const cle of cles) {
      if (texte.startsWith(cle, i)) {
        resultat += mapping[cle];
        i += cle.length;
        trouve = true;
        break;
      }
    }
    if (!trouve) {
      resultat += texte[i];
      i += 1;
    }
  }
  return resultat;
}
const estAdlam=t=>/[\u{1E900}-\u{1E95F}]/u.test(t);
function versLatin(t){return estAdlam(t)?convertir(t,MAPPING_INVERSE,CLES_ADLAM):t}


// === Nombres -> mots pular (Fuuta Jaloo, forme de comptage) ===
const NB={zero:"meho",u:["","go'o","ɗiɗi","tati","nayi","jowi","jeego","jeeɗiɗi","jeetati","jeenayi"],
  dix:"sappo",vingt:"noogay",diz:"cappanɗe",cent1:"teemedere",cents:"teemeɗɗe",mille1:"wuluure",milles:"guluuji",
  million1:"miliyon",millions:"miliyonji",virgule:"piccal",pourcent:"teemederewel",milliard1:"miliyar",milliards:"miliyarji",et:"e"};
function moins100(n){const u=NB.u;if(n<10)return u[n];const t=Math.floor(n/10),r=n%10;
  const d=t===1?NB.dix:t===2?NB.vingt:NB.diz+' '+u[t];return r?d+' '+NB.et+' '+u[r]:d}
function moins1000(n){const c=Math.floor(n/100),r=n%100;if(!c)return moins100(r);
  const h=c===1?NB.cent1:NB.cents+' '+NB.u[c];return r?h+' '+NB.et+' '+moins100(r):h}
function enMots(n){
  if(n===0)return NB.zero;const parts=[];
  const g=Math.floor(n/1e9),m=Math.floor(n%1e9/1e6),k=Math.floor(n%1e6/1000),r=n%1000;
  if(g)parts.push(g===1?NB.milliard1:NB.milliards+' '+moins1000(g));
  if(m)parts.push(m===1?NB.million1:NB.millions+' '+moins1000(m));
  if(k)parts.push(k===1?NB.mille1:NB.milles+' '+moins1000(k));
  if(r)parts.push(moins1000(r));
  return parts.join(' '+NB.et+' ')}
function chiffreParChiffre(s){return [...s].map(c=>c==='0'?NB.zero:NB.u[+c]).join(' ')}
let NB_LOG=[];
function nombres(t){NB_LOG=[];
  return t.replace(/(\d{1,3}(?:[  .]\d{3})+(?!\d)|\d+)(?:([,.])(\d+))?(\s?%)?/g,(m,ent,sep,dec,pc)=>{
    const s=ent.replace(/[  .]/g,'');let w;
    if(s.length>1&&s[0]==='0'||s.length>12)w=chiffreParChiffre(s);else w=enMots(parseInt(s,10));
    if(dec){const z=dec.match(/^0*/)[0].length,reste=dec.slice(z);
      w+=' '+NB.virgule+' '+[...Array(z).fill(NB.zero),...(reste?[reste.length>12?chiffreParChiffre(reste):enMots(parseInt(reste,10))]:[])].join(' ')}
    if(pc)w+=' '+NB.pourcent;
    NB_LOG.push(m.trim()+' → '+w);return w+(pc&&/\s$/.test(m)?' ':'')})}

// Mêmes règles pular -> sons que pendant l'entraînement
const MAP=[["ƴ","ʄ"],["ñ","ɲ"],["'","ʔ"],["c","tʃ"],["j","dʒ"],["y","j"],["q","k"]];
function pularIpa(t){
  t=t.normalize('NFC').toLowerCase();
  for(const a of "’ʼ‘`´")t=t.split(a).join("'");
  t=t.replace(/([a-zɓɗŋƴñɲ])\1/gu,'$1ː');
  for(const [a,b] of MAP)t=t.split(a).join(b);
  t=[...t.normalize('NFD')].filter(c=>!/\p{M}/u.test(c)).join('').normalize('NFC');
  return t.replace(/\s+/g,' ').trim();
}
function toIds(ipa){
  const m=cfg.phoneme_id_map,ids=[...m['^'],...m['_']];let miss=new Set();
  for(const c of [...ipa.normalize('NFD')]){
    if(/\d/.test(c)||!m[c]){if(c.trim())miss.add(c);continue}
    ids.push(...m[c],...m['_']);
  }
  ids.push(...m['$']);return{ids,miss};
}
async function reveiller(){ // le serveur gratuit s'endort : on le réveille dès l'ouverture de la page
  $('voix-etat').className='voix-etat';$('voix-etat').textContent='Connexion à la voix… (jusqu\'à 1 minute si le serveur dormait)';
  for(let k=0;k<12;k++){
    try{const r=await fetch(API_VOIX+'/ping',{cache:'no-store'});if(r.ok){session=true;$('voix-go').disabled=false;$('voix-etat').className='voix-etat voix-ok';$('voix-etat').textContent='Voix prête.';return}}catch(e){}
    await new Promise(r=>setTimeout(r,5000))}
  $('voix-etat').className='voix-etat voix-err';$('voix-etat').textContent='La voix ne répond pas. Réessaie dans quelques minutes.'}
function lireWav(buf){const v=new DataView(buf);let p=12,sr=22050,data=null;
  while(p+8<=v.byteLength){const id=String.fromCharCode(v.getUint8(p),v.getUint8(p+1),v.getUint8(p+2),v.getUint8(p+3)),n=v.getUint32(p+4,true);
    if(id==='fmt ')sr=v.getUint32(p+12,true);if(id==='data'){data=[p+8,Math.min(n,v.byteLength-p-8)];break}p+=8+n+(n&1)}
  const [o,n]=data,x=new Float32Array(n>>1);for(let i=0;i<x.length;i++)x[i]=v.getInt16(o+i*2,true)/32768;return{x,sr}}
async function speakSentence(texte){
  const {miss}=toIds(pularIpa(texte));
  const r=await fetch(API_VOIX+'/parler',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({texte,vitesse:+$('voix-vitesse').value,variation:+$('voix-variation').value})});
  if(r.status===429)throw new Error('trop de demandes, réessaie dans quelques minutes');
  if(!r.ok)throw new Error('la voix ne répond pas ('+r.status+')');
  return{audio:lireWav(await r.arrayBuffer()).x,miss};
}

// Correction déterministe de la voix métallique (calculée sur ton original vs le modèle)
const EQ=[[40, 2.18], [45, 2.18], [51, 2.18], [57, 2.18], [65, 2.05], [73, -0.61], [82, -3.45], [92, -3.84], [104, -2.79], [117, -0.71], [132, 2.2], [149, 1.62], [168, -3.02], [189, -2.7], [213, -1.47], [240, 1.08], [271, 2.23], [305, -0.28], [344, -1.79], [387, 0.5], [437, 1.02], [492, 1.0], [554, -0.6], [625, 0.16], [704, 1.28], [794, 1.27], [894, 2.59], [1008, 2.93], [1136, 3.24], [1280, 2.16], [1442, 2.81], [1625, 2.12], [1832, -0.9], [2064, -2.88], [2326, -2.19], [2622, 0.3], [2955, 0.85], [3330, 1.58], [3752, 2.65], [4229, -0.65], [4765, -3.5], [5370, -5.7], [6052, -2.98], [6820, 0.77], [7686, 3.89], [8661, 5.04], [9761, 3.7], [11000, 2.45]];
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
  for(let len=2;len<=n;len<<=1){const a=-2*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const p=i+k,q=p+len/2,tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}}
function eqDb(f){const l=Math.log(Math.max(f,40));if(l<=Math.log(EQ[0][0]))return EQ[0][1];for(let i=1;i<EQ.length;i++){const a=Math.log(EQ[i-1][0]),b=Math.log(EQ[i][0]);if(l<=b)return EQ[i-1][1]+(EQ[i][1]-EQ[i-1][1])*(l-a)/(b-a)}return EQ[EQ.length-1][1]}
function corrige(x,sr,force){
  if(force<=0)return x;const N=1024,H=256,B=N/2+1,win=new Float32Array(N);for(let i=0;i<N;i++)win[i]=.5-.5*Math.cos(2*Math.PI*i/N);
  const L=x.length+2*N,xp=new Float32Array(L);xp.set(x,N);const nf=Math.floor((L-N)/H)+1;
  const RE=[],IM=[],MG=[];
  for(let t=0;t<nf;t++){const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++)re[i]=xp[t*H+i]*win[i];fft(re,im);
    const m=new Float64Array(B);for(let k=0;k<B;k++)m[k]=Math.hypot(re[k],im[k]);RE.push(re);IM.push(im);MG.push(m)}
  const g=new Float64Array(B),w=new Float64Array(B);
  for(let k=0;k<B;k++){const f=k*sr/N;g[k]=Math.pow(10,eqDb(f)*force/20);w[k]=Math.min(1,Math.max(0,(f-1500)/1500))*Math.min(1,.7*force)}
  const y=new Float64Array(L),ws=new Float64Array(L);
  for(let t=0;t<nf;t++){const re=RE[t],im=IM[t],M=MG[t],P=MG[Math.max(0,t-1)],Q=MG[Math.min(nf-1,t+1)];
    for(let k=0;k<B;k++){const ms=(t>0&&t<nf-1)?.25*P[k]+.5*M[k]+.25*Q[k]:M[k];const m2=(1-w[k])*M[k]+w[k]*ms;
      const s=M[k]>1e-12?m2*g[k]/M[k]:0;re[k]*=s;im[k]*=s;if(k>0&&k<N/2){re[N-k]=re[k];im[N-k]=-im[k]}}
    for(let i=0;i<N;i++)im[i]=-im[i];fft(re,im);
    for(let i=0;i<N;i++){y[t*H+i]+=re[i]/N*win[i];ws[t*H+i]+=win[i]*win[i]}}
  const out=new Float32Array(x.length);for(let i=0;i<x.length;i++)out[i]=y[i+N]/Math.max(ws[i+N],1e-6);return out}
function wav(x,sr){
  const b=new ArrayBuffer(44+x.length*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+x.length*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,x.length*2,true);
  for(let i=0;i<x.length;i++){const s=Math.max(-1,Math.min(1,x[i]));v.setInt16(44+i*2,s*32767,true)}
  return new Blob([b],{type:'audio/wav'});
}
// Découpe un long texte en morceaux courts (phrases, puis virgules si une phrase est trop longue)
function decoupe(t){const out=[];
  for(const p of t.split(/(?<=[.!?…؟])\s+|\n+/).map(s=>s.trim()).filter(Boolean)){
    if(p.length<=160){out.push(p);continue}
    let cur='';for(const m of p.split(/(?<=[,;:⁏])\s+/)){if(cur&&(cur+' '+m).length>160){out.push(cur);cur=m}else cur=cur?cur+' '+m:m}
    while(cur.length>220){const k=cur.lastIndexOf(' ',160);const c=k>40?k:160;out.push(cur.slice(0,c));cur=cur.slice(c).trim()}
    if(cur)out.push(cur)}
  return out}
let RUN=0,CTX=null,DERNIER=null;
function fmt(s){const m=Math.floor(s/60),r=Math.round(s%60);return m?m+' min '+String(r).padStart(2,'0')+' s':s.toFixed(1)+' s'}
// Lecteur avec barre de progression (passe par le moteur audio de la page, que le téléphone ne bloque pas)
const LEC={src:null,debut:0,pos:0,joue:false,raf:0};
function mmss(s){s=Math.max(0,s);const m=Math.floor(s/60),r=Math.floor(s%60);return m+':'+String(r).padStart(2,'0')}
function majLecteur(){const d=DERNIER?DERNIER.all.length/DERNIER.sr:0;let t=LEC.pos;
  if(LEC.joue&&CTX)t=Math.min(d,CTX.currentTime-LEC.debut);
  if(!$('voix-pos').matches(':active'))$('voix-pos').value=t;$('voix-tps').textContent=mmss(t)+' / '+mmss(d);$('voix-pp').innerHTML=LEC.joue?ICO_PAUSE:ICO_JOUER}
function arreterSource(){if(LEC.src){LEC.src.onended=null;try{LEC.src.stop()}catch(e){}LEC.src=null}cancelAnimationFrame(LEC.raf)}
async function jouerDepuis(t,garder){if(!DERNIER)return;arreterSource();
  if(!garder&&CTX&&!LEC.joue){CTX.close().catch(()=>{});CTX=null} // coupe une lecture « temps réel » encore en cours
  if(!CTX||CTX.state==='closed'){CTX=new (window.AudioContext||window.webkitAudioContext)()}
  const ctx=CTX;await ctx.resume().catch(()=>{});
  const {all,sr}=DERNIER,d=all.length/sr;t=Math.max(0,Math.min(t,d-.05));
  const buf=ctx.createBuffer(1,all.length,sr);buf.copyToChannel(all,0);
  const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
  const s0=ctx.currentTime+.03;src.start(s0,t);LEC.src=src;LEC.debut=s0-t;LEC.joue=true;$('voix-stop').hidden=false;
  src.onended=()=>{if(LEC.src===src){LEC.src=null;LEC.joue=false;LEC.pos=0;$('voix-stop').hidden=true;majLecteur()}};
  const boucle=()=>{majLecteur();if(LEC.joue)LEC.raf=requestAnimationFrame(boucle)};boucle()}
function pauseLecteur(){if(!LEC.joue)return;LEC.pos=CTX?CTX.currentTime-LEC.debut:0;LEC.joue=false;arreterSource();majLecteur()}

function stopper(){RUN++;if(typeof arreterSource==='function'){arreterSource();LEC.joue=false;LEC.pos=0;if(DERNIER)majLecteur()}if(CTX){CTX.close().catch(()=>{});CTX=null}$('voix-stop').hidden=true;$('voix-go').disabled=!session}
async function speak(){
  if(!session)return;
  const brut=$('voix-txt').value,adl=estAdlam(brut),texte=nombres(versLatin(brut));
  const sents=decoupe(texte);
  if(!sents.length)return;
  $('voix-go').disabled=true;$('voix-msg').className='voix-msg';$('voix-msg').textContent='Génération…';
  try{
    const sr=cfg.audio?.sample_rate||22050,parts=[],ipas=[],miss=new Set(),gap=new Float32Array(Math.round(sr*.3));
    // Lecture en continu : chaque morceau est joué dès qu'il est prêt, pendant que le suivant se génère
    stopper();const run=++RUN;const direct=document.querySelector('input[name=voix-mode]:checked').value==='direct';let ctx=null,t0=0;
    ctx=new (window.AudioContext||window.webkitAudioContext)();CTX=ctx;await ctx.resume().catch(()=>{});t0=ctx.currentTime+.05;
    $('voix-stop').hidden=false;$('voix-go').disabled=true;
    for(let i=0;i<sents.length;i++){if(run!==RUN)break;const s=sents[i];$('voix-msg').textContent=(direct?'Lecture… morceau ':'Génération… morceau ')+(i+1)+' / '+sents.length;
      const ipa=pularIpa(s);ipas.push(ipa);const r=await speakSentence(s);if(run!==RUN)break;r.audio=corrige(r.audio,sr,+$('voix-antimetal').value);
      let pk=0;for(const v of r.audio)pk=Math.max(pk,Math.abs(v));const g=pk>0?.95/pk:1;
      const a=Float32Array.from(r.audio,v=>v*g);parts.push(a,gap);r.miss.forEach(c=>miss.add(c));
      if(direct){const buf=ctx.createBuffer(1,a.length,sr);buf.copyToChannel(a,0);const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
      t0=Math.max(t0,ctx.currentTime+.02);src.start(t0);t0+=a.length/sr+.3}
      await new Promise(res=>setTimeout(res,0))}
    const tot=parts.reduce((a,p)=>a+p.length,0),all=new Float32Array(tot);let o=0;for(const p of parts){all.set(p,o);o+=p.length}
    DERNIER={all,sr};const blob=wav(all,sr);const url=URL.createObjectURL(blob);
    if(tot){$('voix-lecteur').hidden=false;$('voix-pos').max=(tot/sr).toFixed(2);LEC.pos=0;majLecteur()}
    const fr=new FileReader();fr.onload=()=>{$('voix-dl').href=fr.result};fr.readAsDataURL(blob);
    if(!direct&&run===RUN&&tot){jouerDepuis(0,true)}
    $('voix-dl').hidden=false;
    if(direct&&run===RUN){const fin=(t0-ctx.currentTime)*1000;setTimeout(()=>{if(run===RUN){$('voix-stop').hidden=true}},Math.max(0,fin))}
    $('voix-msg').className='voix-msg voix-ok';$('voix-msg').textContent=(run!==RUN?'Lecture arrêtée — ':'')+(tot/sr).toFixed(1)+' s'+(miss.size?' — symboles ignorés : '+[...miss].join(' '):'');
  }catch(e){$('voix-msg').className='voix-msg voix-err';$('voix-msg').textContent='Erreur : '+e.message}
  $('voix-go').disabled=false;
}

// PDF : extraction du texte puis lecture
async function lirePdf(){
  const f=$('voix-pdf').files[0];if(!f)return;
  $('voix-pdfmsg').className='voix-msg';$('voix-pdfmsg').textContent='Extraction du texte…';
  try{
    const pdfjs=await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';
    const doc=await Promise.race([pdfjs.getDocument({data:await f.arrayBuffer()}).promise,new Promise((_,r)=>setTimeout(()=>r(new Error('délai dépassé (vérifie ta connexion internet)')),45000))]);let txt='';
    for(let p=1;p<=doc.numPages;p++){$('voix-pdfmsg').textContent='Extraction… page '+p+' / '+doc.numPages;
      const c=await (await doc.getPage(p)).getTextContent();
      for(const it of c.items){txt+=it.str;txt+=it.hasEOL?'\n':''}txt+='\n\n'}
    txt=txt.replace(/-\n(?=\S)/g,'').replace(/([^.!?…؟:\n])\n(?!\n)/g,'$1 ').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
    if(!txt){$('voix-pdfmsg').className='voix-msg voix-err';$('voix-pdfmsg').textContent='Aucun texte trouvé : ce PDF est probablement une image scannée.';return}
    $('voix-txt').value=txt;$('voix-pdfmsg').className='voix-msg voix-ok';$('voix-pdfmsg').textContent=doc.numPages+' page(s), '+txt.length+' caractères extraits.'+(session?'':' Attends « Voix prête » puis appuie sur Parler.');
    if(session)speak();
  }catch(e){$('voix-pdfmsg').className='voix-msg voix-err';$('voix-pdfmsg').textContent='Impossible de lire ce PDF : '+e.message}
}
$('voix-pdf').onchange=()=>{$('voix-rmpdf').hidden=!$('voix-pdf').files.length;lirePdf()};
$('voix-rmpdf').onclick=()=>{stopper();$('voix-pdf').value='';$('voix-rmpdf').hidden=true;$('voix-txt').value='';$('voix-pdfmsg').textContent='';$('voix-msg').textContent='';$('voix-dl').hidden=true;$('voix-lecteur').hidden=true;DERNIER=null};
$('voix-pp').onclick=()=>{if(LEC.joue)pauseLecteur();else jouerDepuis(LEC.pos)};
$('voix-pos').oninput=e=>{const d=DERNIER?DERNIER.all.length/DERNIER.sr:0;$('voix-tps').textContent=mmss(+e.target.value)+' / '+mmss(d)};
$('voix-pos').onchange=e=>{LEC.pos=+e.target.value;if(LEC.joue)jouerDepuis(LEC.pos,true);else majLecteur()};
$('voix-stop').onclick=()=>{stopper();$('voix-msg').className='voix-msg';$('voix-msg').textContent='Lecture arrêtée.'};
$('voix-go').onclick=speak;
$('voix-antimetal').oninput=e=>$('voix-v-antimetal').textContent=(+e.target.value).toFixed(1);
$('voix-vitesse').oninput=e=>$('voix-v-vitesse').textContent=(+e.target.value).toFixed(2);
$('voix-variation').oninput=e=>$('voix-v-variation').textContent=(+e.target.value).toFixed(2);
$('voix-txt').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))speak()});

// === Bouton « Lire » sous chaque traduction de Maryama ===
// Ajouté juste sous la traduction, sans toucher au code de Maryama (app.js) ni à ses boutons.
// Il lit la traduction affichée (adlam ou latin) avec les mêmes règles que la rubrique Voix,
// en temps réel : le son commence dès le premier morceau. Un second appui arrête la lecture.
let RUN_M=0,CTX_M=null,BOUTON_M=null;
const LIRE='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>Lire';
const ICO_JOUER='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path class="pl" d="M8 5.5v13l11-6.5z"/></svg>',ICO_PAUSE='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect class="pl" x="6.5" y="5.5" width="4" height="13" rx="1"/><rect class="pl" x="13.5" y="5.5" width="4" height="13" rx="1"/></svg>',ICO_STOP='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect class="pl" x="6.5" y="6.5" width="11" height="11" rx="2"/></svg>';
function arreterMaryama(){RUN_M++;if(CTX_M){CTX_M.close().catch(()=>{});CTX_M=null}
  if(BOUTON_M){BOUTON_M.innerHTML=LIRE;BOUTON_M.classList.remove('voix-lit')}BOUTON_M=null}
async function lireMaryama(bouton){
  if(BOUTON_M===bouton){arreterMaryama();return}
  arreterMaryama();stopper();
  const p=document.getElementById('pu');if(!p)return;
  const sents=decoupe(nombres(versLatin(p.textContent)));if(!sents.length)return;
  // Le moteur audio est créé tout de suite, pendant le toucher : le téléphone le laisse alors jouer
  const run=++RUN_M,ctx=new (window.AudioContext||window.webkitAudioContext)();CTX_M=ctx;BOUTON_M=bouton;
  ctx.resume().catch(()=>{});
  bouton.classList.add('voix-lit');bouton.textContent='… Connexion';
  try{
    if(!session){ // le serveur gratuit dormait peut-être : on le réveille (1 minute au plus)
      for(let k=0;k<12&&!session&&run===RUN_M;k++){
        try{const r=await fetch(API_VOIX+'/ping',{cache:'no-store'});if(r.ok){session=true;$('voix-go').disabled=false;$('voix-etat').className='voix-etat voix-ok';$('voix-etat').textContent='Voix prête.';break}}catch(e){}
        await new Promise(r=>setTimeout(r,5000))}
      if(run!==RUN_M)return;
      if(!session)throw new Error('la voix ne répond pas')}
    bouton.innerHTML=ICO_STOP+'Arrêter';
    const sr=cfg.audio?.sample_rate||22050;let t0=ctx.currentTime+.05;
    for(let i=0;i<sents.length;i++){if(run!==RUN_M)return;
      const r=await speakSentence(sents[i]);if(run!==RUN_M)return;
      const x=corrige(r.audio,sr,+$('voix-antimetal').value);
      let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));const g=pk>0?.95/pk:1;
      const a=Float32Array.from(x,v=>v*g),buf=ctx.createBuffer(1,a.length,sr);buf.copyToChannel(a,0);
      const src=ctx.createBufferSource();src.buffer=buf;src.connect(ctx.destination);
      t0=Math.max(t0,ctx.currentTime+.02);src.start(t0);t0+=a.length/sr+.3;
      await new Promise(res=>setTimeout(res,0))}
    setTimeout(()=>{if(run===RUN_M)arreterMaryama()},Math.max(0,(t0-ctx.currentTime)*1000));
  }catch(e){if(run===RUN_M){arreterMaryama();bouton.textContent='Erreur : '+e.message;
    setTimeout(()=>{if(BOUTON_M!==bouton)bouton.innerHTML=LIRE},5000)}}
}
const resM=document.getElementById('res');
function ajouterBoutonsLire(){
  if(BOUTON_M&&!BOUTON_M.isConnected)arreterMaryama(); // nouvelle traduction : l'ancienne lecture s'arrête
  if(!resM)return;
  for(const pu of resM.querySelectorAll('.r > .pu')){if(pu.nextElementSibling&&pu.nextElementSibling.matches('.voix-lire-zone'))continue;
    const z=document.createElement('div');z.className='voix-lire-zone';
    const b=document.createElement('button');b.type='button';b.className='voix-lire';b.innerHTML=LIRE;
    b.addEventListener('click',ev=>{ev.stopPropagation();lireMaryama(b)});z.append(b);pu.after(z)}}
if(resM){new MutationObserver(ajouterBoutonsLire).observe(resM,{childList:true});ajouterBoutonsLire()}
$('voix-go').addEventListener('click',arreterMaryama); // jamais deux voix en même temps

// === Ouverture de la rubrique (#voix) ===
// videos-lib.js affiche Ganndal pour toute adresse inconnue ; ce script est chargé après lui,
// donc il passe juste derrière et montre la rubrique Voix quand l'adresse est #voix.
let reveilEnCours=false;
async function ouvrirVoix(){if(session||reveilEnCours)return;reveilEnCours=true;try{await reveiller()}finally{reveilEnCours=false}}
function montrerVoix(){
  const ici=location.hash==='#voix',vue=$('v-voix'),onglet=$('tVoix');
  vue.hidden=!ici;
  if(!ici){if(onglet)onglet.removeAttribute('aria-current');return}
  for(const id of['v-acc','v-art','v-trad']){const v=$(id);if(v)v.hidden=true}
  for(const id of['tAcc','tArt','tTrad']){const t=$(id);if(t)t.removeAttribute('aria-current')}
  if(onglet)onglet.setAttribute('aria-current','page');
  document.title='Voix · Ndaygu';
  ouvrirVoix();
}
addEventListener('hashchange',montrerVoix);montrerVoix();
})();
