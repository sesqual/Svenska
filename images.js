(() => {
"use strict";
const DB="svenska-private-images-v1", STORE="images";
const picker=document.getElementById("greeting-image-picker"), preview=document.getElementById("time-greeting-image"), clear=document.getElementById("greeting-image-clear");
if(!picker||!preview||!clear)return;
let currentUrl=null;
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function get(){const db=await openDb();return new Promise((resolve,reject)=>{const r=db.transaction(STORE,"readonly").objectStore(STORE).get("time-greeting");r.onsuccess=()=>resolve(r.result||null);r.onerror=()=>reject(r.error);});}
async function put(blob,name){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put({id:"time-greeting",name,blob,addedAt:Date.now()});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function remove(){const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete("time-greeting");tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
function display(blob){if(currentUrl)URL.revokeObjectURL(currentUrl);if(!blob){preview.hidden=true;preview.removeAttribute("src");clear.hidden=true;return;}currentUrl=URL.createObjectURL(blob);preview.src=currentUrl;preview.hidden=false;clear.hidden=false;}
picker.addEventListener("change",async()=>{const file=picker.files&&picker.files[0];if(!file||!file.type.startsWith("image/"))return;try{await put(file,file.name);display(file);}catch(e){alert("Das Bild konnte lokal nicht gespeichert werden: "+e.message);}picker.value="";});
clear.addEventListener("click",async()=>{await remove();display(null);});
get().then(item=>display(item&&item.blob)).catch(()=>{});
})();