// Le navigateur ne reçoit plus le dictionnaire : il envoie la phrase au serveur de Maryama.
// Ce fichier fournit à app.js les mêmes fonctions qu'avant (createEngine et versAdlam).
const MARYAMA_API='https://ndaygu-maryama.onrender.com/traduire';
const MSG_CONNEXION='Pas de connexion. Touchez Traduire pour réessayer.',MSG_LIMITE='Trop de traductions. Réessayez dans quelques minutes.',MSG_LONG='Texte trop long. Coupez-le en plusieurs parties.';
var ADLAM_TABLE={"P": "𞤆", "p": "𞤨", "O": "𞤌", "o": "𞤮", "I": "𞤋", "i": "𞤭", "U": "𞤓", "u": "𞤵", "Y": "𞤒", "y": "𞤴", "T": "𞤚", "t": "𞤼", "R": "𞤈", "r": "𞤪", "E": "𞤉", "e": "𞤫", "W": "𞤏", "w": "𞤱", "Ñ": "𞤙", "ñ": "𞤻", "Ŋ": "𞤛", "ŋ": "𞤽", "L": "𞤂", "l": "𞤤", "K": "𞤑", "k": "𞤳", "J": "𞤔", "j": "𞤶", "H": "𞤖", "h": "𞤸", "G": "𞤘", "g": "𞤺", "F": "𞤊", "f": "𞤬", "D": "𞤁", "d": "𞤣", "S": "𞤅", "s": "𞤧", "A": "𞤀", "a": "𞤢", "Q": "𞤗", "q": "𞤹", "M": "𞤃", "m": "𞤥", "N": "𞤐", "n": "𞤲", "B": "𞤄", "b": "𞤦", "Ɓ": "𞤇", "ɓ": "𞤩", "C": "𞤕", "c": "𞤷", "Ƴ": "𞤎", "ƴ": "𞤰", "Ɗ": "𞤍", "ɗ": "𞤯", "PP": "𞤆𞥆", "pp": "𞤨𞥆", "OO": "𞤌𞥅", "oo": "𞤮𞥅", "II": "𞤋𞥅", "ii": "𞤭𞥅", "UU": "𞤓𞥅", "uu": "𞤵𞥅", "YY": "𞤒𞥆", "yy": "𞤴𞥆", "TT": "𞤚𞥆", "tt": "𞤼𞥆", "RR": "𞤈𞥆", "rr": "𞤪𞥆", "EE": "𞤉𞥅", "ee": "𞤫𞥅", "WW": "𞤏𞥆", "ww": "𞤱𞥆", "ÑÑ": "𞤙𞥆", "ññ": "𞤻𞥆", "ŊŊ": "𞤛𞥆", "ŋŋ": "𞤽𞥆", "LL": "𞤂𞥆", "ll": "𞤤𞥆", "KK": "𞤑𞥆", "kk": "𞤳𞥆", "JJ": "𞤔𞥆", "jj": "𞤶𞥆", "HH": "𞤖𞥆", "hh": "𞤸𞥆", "GG": "𞤘𞥆", "gg": "𞤺𞥆", "FF": "𞤊𞥆", "ff": "𞤬𞥆", "DD": "𞤁𞥆", "dd": "𞤣𞥆", "SS": "𞤅𞥆", "ss": "𞤧𞥆", "AA": "𞤀𞥄", "aa": "𞤢𞥄", "QQ": "𞤗𞥆", "qq": "𞤹𞥆", "MM": "𞤃𞥆", "mm": "𞤥𞥆", "NN": "𞤐𞥆", "nn": "𞤲𞥆", "BB": "𞤄𞥆", "bb": "𞤦𞥆", "ƁƁ": "𞤇𞥆", "ɓɓ": "𞤩𞥆", "CC": "𞤕𞥆", "cc": "𞤷𞥆", "ƳƳ": "𞤎𞥆", "ƴƴ": "𞤰𞥆", "ƊƊ": "𞤍𞥆", "ɗɗ": "𞤯𞥆", "0": "𞥐", "1": "𞥑", "2": "𞥒", "3": "𞥓", "4": "𞥔", "5": "𞥕", "6": "𞥖", "7": "𞥗", "8": "𞥘", "9": "𞥙", " ": " ", "(": ")", ")": "(", "~": "~", "≈": "≈", ".": ".", "-": "-", "≥": "≤", "≤": "≥", "×": "×", ">": "<", "^": "^", "<": ">", "%": "%", "?": "؟", "±": "±", "\"": "\"", ";": "⁏", ":": ":", "!": "!", "*": "*", "@": "@", "#": "#", "/": "\\", "\\": "/", "]": "[", "[": "]", "}": "{", "{": "}", "$": "$", "£": "£", "¥": "¥", "Nd": "𞤁𞥋𞤲", "nd": "𞤣𞥋𞤲", "mb": "𞤦𞥋𞤲", "Mb": "𞤄𞥋𞤲", "nj": "𞤶𞥋𞤲", "Nj": "𞤔𞥋𞤲", "ng": "𞤺𞥋𞤲", "Ng": "𞤘𞥋𞤲"};
Object.assign(ADLAM_TABLE,{V:'𞤜',v:'𞤾',VV:'𞤜𞥆',vv:'𞤾𞥆',Z:'𞤟',z:'𞥁',ZZ:'𞤟𞥆',zz:'𞥁𞥆',X:'𞤑𞤧',x:'𞤳𞤧','Ɲ':'𞤙','ɲ':'𞤻','ƝƝ':'𞤙𞥆','ɲɲ':'𞤻𞥆',"'":'𞥋','’':'𞥋'}); // ajouts validés : V, Z, X (ks), ɲ = ñ
var ADLAM_CLES=Object.keys(ADLAM_TABLE).sort((a,b)=>b.length-a.length);
function versAdlam(texte){if(texte===MSG_CONNEXION||texte===MSG_LIMITE||texte===MSG_LONG)return texte;let r='',i=0;while(i<texte.length){let ok=false;for(const c of ADLAM_CLES){if(texte.startsWith(c,i)){r+=ADLAM_TABLE[c];i+=c.length;ok=true;break;}}if(!ok){r+=texte[i];i++;}}return r;}
function createEngine(){
  const humains={},resultats=new Map(),enCours=new Set();let echec=null,demande='';
  const ligne=(fr,pu,method)=>[{fr,pu,method,conf:0,notes:[],alts:{},loans:[]}];
  const afficher=()=>{document.body.classList.remove('trad-attente');document.getElementById('n').onchange();};
  async function demander(texte,cle){
    enCours.add(cle);let msg=MSG_CONNEXION;
    try{
      const r=await fetch(MARYAMA_API,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify({texte,humains}),signal:AbortSignal.timeout(90000)});
      if(r.ok){resultats.set(cle,await r.json());if(resultats.size>50)resultats.delete(resultats.keys().next().value);msg='';}
      else if(r.status===429)msg=MSG_LIMITE;
      else if(r.status===413)msg=MSG_LONG;
    }catch(e){}
    enCours.delete(cle);
    if(cle!==demande)return;
    echec=msg?{cle,msg}:null;afficher();
  }
  return{
    translate(texte){
      if(!texte.trim()){demande='';document.body.classList.remove('trad-attente');return[];}
      const cle=JSON.stringify([texte,humains]);demande=cle;
      if(resultats.has(cle))return resultats.get(cle);
      if(echec&&echec.cle===cle){const m=echec.msg;echec=null;return ligne(texte,m,'aucune');}
      document.body.classList.add('trad-attente');
      if(!enCours.has(cle))demander(texte,cle);
      return ligne(texte,'…','memoire');
    },
    setHuman(k,v){humains[k]=v;}
  };
}
