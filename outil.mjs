// Ouvrir ou refermer le carnet. La phrase de passe se donne par la variable PHRASE, jamais dans ce dépôt.
//   PHRASE="..." node outil.mjs ouvrir carnet.json donnees.html
//   PHRASE="..." node outil.mjs fermer donnees.html carnet.json
import {readFileSync as lire,writeFileSync as ecrire,existsSync} from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import {webcrypto as c} from 'node:crypto';
const [,,mode,de,vers]=process.argv,b=x=>Buffer.from(x,'base64'),t=x=>Buffer.from(x).toString('base64');
const phrase=(process.env.PHRASE||'').trim().toLowerCase().replace(/[\s-]+/g,'-');
if(!phrase||!de||!vers)throw Error('Il manque PHRASE ou un nom de fichier');
const cle=async(sel,n)=>c.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sel,iterations:n},await c.subtle.importKey('raw',Buffer.from(phrase),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const ouvrir=async j=>gunzipSync(Buffer.from(await c.subtle.decrypt({name:'AES-GCM',iv:b(j.iv)},await cle(b(j.sel),j.n),b(j.texte))));
if(mode=='ouvrir')ecrire(vers,await ouvrir(JSON.parse(lire(de))));
else if(mode=='fermer'){
 // même sel si la phrase n'a pas changé : les téléphones n'ont pas à la redemander
 let sel=c.getRandomValues(new Uint8Array(16));const n=1000000;
 if(existsSync(vers)){const a=JSON.parse(lire(vers));try{await ouvrir(a);sel=b(a.sel)}catch{}}
 const iv=c.getRandomValues(new Uint8Array(12)),x=await c.subtle.encrypt({name:'AES-GCM',iv},await cle(sel,n),gzipSync(lire(de),{level:9}));
 ecrire(vers,JSON.stringify({n,sel:t(sel),iv:t(iv),texte:t(x)}));
}else throw Error('Mode : ouvrir ou fermer');
