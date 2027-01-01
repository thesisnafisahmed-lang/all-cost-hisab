/* Saves the data: in Firebase when config.js is filled in, otherwise on this device.
   It gives index.html the small database interface that the page uses. */
{
const CFG=window.HISAB_CONFIG||{},FB=CFG.firebase||{},ONLINE=!!FB.apiKey,CDN='https://www.gstatic.com/firebasejs/10.12.2/';
const PATH=/^m\/\d{4}-\d{2}(\/(meals|bazar)\/[\w-]+)?$/;
const isMap=v=>v&&typeof v==='object'&&!Array.isArray(v);
const merge=(a,b)=>{const o={...a};for(const k in b)o[k]=isMap(b[k])?merge(isMap(o[k])?o[k]:{},b[k]):b[k];return o};
const L=(en,bn)=>{let l='en';try{l=localStorage.getItem('lang')||'en'}catch{}return l==='bn'?bn:en};
const el=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
let signOutNow=null;

/* ---- on this device ---- */
function localDb(){
  const KEY='hisab-data',subs=new Set();
  const read=()=>{const t=localStorage.getItem(KEY);return t?JSON.parse(t):{}};
  const change=f=>{const s=read();f(s);localStorage.setItem(KEY,JSON.stringify(s));subs.forEach(x=>x())};
  addEventListener('storage',e=>{if(e.key===KEY)subs.forEach(x=>x())});
  return {
    doc:p=>({set:async d=>change(s=>{s[p]=d}),update:async d=>change(s=>{s[p]=merge(s[p]||{},d)}),delete:async()=>change(s=>{delete s[p]})}),
    collection:c=>({onSnapshot(next,fail){
      const run=()=>{try{const s=read(),docs=Object.keys(s).filter(k=>k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/')).map(k=>({id:k.slice(c.length+1),data:()=>s[k]}));next({docs,metadata:{fromCache:false}})}catch(e){fail?.(e)}};
      subs.add(run);queueMicrotask(run);return()=>subs.delete(run)}}),
    dump:async()=>read()
  };
}

/* ---- online, shared by everyone in the house ---- */
async function cloudDb(){
  const [A,U,F]=await Promise.all(['app','auth','firestore'].map(n=>import(CDN+'firebase-'+n+'.js')));
  const app=A.initializeApp(FB),auth=U.getAuth(app);
  const fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
  if(CFG.emulator){U.connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});F.connectFirestoreEmulator(fs,'127.0.0.1',8080)}
  await auth.authStateReady();
  if(!auth.currentUser)await login(pw=>U.signInWithEmailAndPassword(auth,CFG.loginEmail,pw));
  signOutNow=async()=>{await U.signOut(auth);location.reload()};
  // Offline, Firestore keeps the change and sends it later, so do not wait for ever.
  const sent=p=>{p.catch(()=>{});return Promise.race([p,new Promise(r=>setTimeout(r,4000))]).catch(e=>{throw{code:e.code==='permission-denied'?'invalid_argument':e.code}})};
  return {
    doc:p=>{const r=F.doc(fs,p);return{set:d=>sent(F.setDoc(r,d)),update:d=>sent(F.setDoc(r,d,{merge:true})),delete:()=>sent(F.deleteDoc(r))}},
    collection:c=>({onSnapshot:(next,fail)=>F.onSnapshot(F.collection(fs,c),{includeMetadataChanges:true},next,fail)}),
    async dump(){
      const out={},take=async c=>(await F.getDocs(F.collection(fs,c))).forEach(d=>{out[c+'/'+d.id]=d.data()});
      await take('m');const end=new Date().getFullYear()+1,jobs=[];
      for(let y=2026;y<=end;y++)for(let i=1;i<=12;i++)for(const k of ['meals','bazar'])jobs.push(take(`m/${y}-${String(i).padStart(2,'0')}/${k}`));
      await Promise.all(jobs);return out}
  };
}
function login(tryIt){return new Promise(done=>{
  const pw=el('input',{type:'password',id:'login-pw',autocomplete:'current-password',required:true}),err=el('p',{className:'bad',role:'alert'}),go=el('button',{className:'p full',textContent:L('Open','খুলুন')});
  const f=el('form',{className:'login-card'},el('h2',{textContent:'Gear & Circuit House'}),el('label',{},L('House password','বাসার পাসওয়ার্ড'),pw),err,go);
  const box=el('div',{className:'login'},f);
  f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();go.disabled=true;err.textContent='';
    try{await tryIt(pw.value);box.remove();for(const x of document.querySelectorAll('header,main,footer'))x.inert=false;done()}
    catch(x){err.textContent=x.code==='auth/network-request-failed'?L('No internet. Try again.','ইন্টারনেট নেই। আবার চেষ্টা করুন।'):x.code==='auth/too-many-requests'?L('Too many tries. Wait a few minutes.','অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে চেষ্টা করুন।'):/credential|password|user-not-found/.test(x.code)?L('Wrong password.','পাসওয়ার্ড ভুল।'):L('Could not sign in: ','সাইন ইন হয়নি: ')+(x.code||'');go.disabled=false;pw.select()}};
  for(const x of document.querySelectorAll('header,main,footer'))x.inert=true;
  document.body.append(box);pw.focus()})}

/* ---- file downloads ---- */
const downloads={async save({filename,data}){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=el('a',{href:u,download:filename});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);return{status:'saved'}}};

let dbp=null;
const getDb=()=>dbp??=(ONLINE?cloudDb():Promise.resolve().then(localDb)).catch(e=>{console.error(e);return null});
window.claude={use:async n=>n==='db'?getDb():n==='downloads'?downloads:null};

/* ---- footer: where data is saved, backup and restore ---- */
addEventListener('DOMContentLoaded',()=>{
  const say=el('p',{className:'mut',role:'status'}),file=el('input',{type:'file',accept:'.json,application/json',hidden:true,id:'restore-file'});
  const save=el('button',{}),load=el('button',{}),out=el('button',{hidden:!ONLINE}),where=el('p',{className:ONLINE?'mut':'warn'});
  const words=()=>{where.textContent=ONLINE?L('Saved online. Everyone in the house sees the same accounts.','অনলাইনে সেভ হয়। বাসার সবাই একই হিসাব দেখে।'):L('Saved only on this device. Others will not see it until the online database is set up (see README).','শুধু এই ডিভাইসে সেভ হচ্ছে। অনলাইন ডেটাবেস চালু না করা পর্যন্ত অন্যরা দেখতে পাবে না (README দেখুন)।');
    save.textContent=L('Save backup file','ব্যাকআপ ফাইল নামান');load.textContent=L('Restore from backup','ব্যাকআপ থেকে আনুন');out.textContent=L('Sign out','সাইন আউট')};
  save.onclick=async()=>{try{const db=await getDb();await downloads.save({filename:`hisab-backup-${new Date().toLocaleDateString('en-CA')}.json`,data:JSON.stringify({app:'hisab',data:await db.dump()},null,1)})}catch{say.textContent=L('Backup failed.','ব্যাকআপ হয়নি।')}};
  load.onclick=()=>file.click();
  file.onchange=async()=>{const f=file.files[0];file.value='';if(!f)return;let d;
    try{const j=JSON.parse(await f.text());d=Object.entries(j.data);if(j.app!=='hisab'||!d.length||!d.every(([p,v])=>PATH.test(p)&&isMap(v)))throw 0}catch{say.textContent=L('This is not a backup file from this site.','এটা এই সাইটের ব্যাকআপ ফাইল নয়।');return}
    if(!confirm(L('Restore this file? Entries with the same date or month will be replaced.','এই ফাইল আনবেন? একই তারিখ বা মাসের লেখা বদলে যাবে।')))return;
    say.textContent=L('Restoring…','আনা হচ্ছে…');
    try{const db=await getDb();for(let i=0;i<d.length;i+=20)await Promise.all(d.slice(i,i+20).map(([p,v])=>db.doc(p).set(v)));say.textContent=L('Restored.','আনা হয়েছে।')}catch{say.textContent=L('Restore failed. Try again.','আনা যায়নি। আবার চেষ্টা করুন।')}};
  out.onclick=()=>signOutNow?.();
  words();document.body.insertBefore(el('footer',{className:'w'},where,el('div',{className:'foot'},save,load,out),say,file),document.querySelector('main').nextSibling);
  new MutationObserver(words).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
});
}
