(() => {
"use strict";
const DB="svenska-private-images-v1", STORE="images";
const picker=document.getElementById("greeting-image-picker");
const preview=document.getElementById("time-greeting-image");
const card=document.getElementById("time-greeting-card");
const editor=document.getElementById("greeting-image-editor");
const period=document.getElementById("greeting-image-period");
const list=document.getElementById("greeting-image-list");
const close=document.getElementById("greeting-image-close");
if(!picker||!preview||!card||!editor)return;
let currentUrl=null, images=[], lastShown={morning:-1,day:-1,evening:-1};
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function readAll(){const db=await openDb();return new Promise((resolve,reject)=>{const r=db.transaction(STORE,"readonly").objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
async function write(item){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function remove(id){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
function slot(){const h=new Date().getHours();return h<11?"morning":h<18?"day":"evening";}
function showForTime(){const s=slot(),items=images.filter(x=>x.period===s);if(currentUrl)URL.revokeObjectURL(currentUrl);if(!items.length){preview.hidden=true;preview.removeAttribute("src");return;}let n=(lastShown[s]+1)%items.length;if(items.length>1&&n===lastShown[s])n=(n+1)%items.length;lastShown[s]=n;currentUrl=URL.createObjectURL(items[n].blob);preview.src=currentUrl;preview.hidden=false;}
function renderList(){list.innerHTML="";const chosen=images.filter(x=>x.period===period.value);if(!chosen.length){list.textContent="Für diesen Zeitraum sind noch keine Bilder gespeichert.";return;}chosen.forEach(item=>{const row=document.createElement("div");row.className="greeting-image-row";const img=document.createElement("img");img.src=URL.createObjectURL(item.blob);img.alt="";const name=document.createElement("span");name.textContent=item.name||"Begrüßungsbild";const del=document.createElement("button");del.type="button";del.textContent="Entfernen";del.onclick=async()=>{await remove(item.id);images=images.filter(x=>x.id!==item.id);renderList();showForTime();};row.append(img,name,del);list.append(row);});}
function openEditor(){editor.hidden=false;renderList();}
function closeEditor(){editor.hidden=true;}
card.addEventListener("click",openEditor);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openEditor();}});
close.addEventListener("click",closeEditor);period.addEventListener("change",renderList);
picker.addEventListener("change",async()=>{const files=Array.from(picker.files||[]).filter(f=>f.type.startsWith("image/"));for(const file of files){const item={id:"greeting-"+Date.now()+"-"+Math.random().toString(36).slice(2),period:period.value,name:file.name,blob:file,addedAt:Date.now()};await write(item);images.push(item);}picker.value="";renderList();showForTime();});
readAll().then(async rows=>{images=rows.filter(x=>x.id!=="time-greeting"&&x.period&&x.blob);const legacy=rows.find(x=>x.id==="time-greeting"&&x.blob);if(legacy){const item={id:"greeting-legacy-"+Date.now(),period:"day",name:legacy.name||"Begrüßungsbild",blob:legacy.blob,addedAt:Date.now()};await write(item);await remove("time-greeting");images.push(item);}showForTime();}).catch(()=>{});
window.addEventListener("focus",showForTime);
window.addEventListener("svenska-greeting-refresh",showForTime);
})();