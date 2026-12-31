(() => {
"use strict";
const DB="svenska-private-images-v1", STORE="images";
const picker=document.getElementById("private-image-files");
const gallery=document.getElementById("private-image-gallery");
const status=document.getElementById("private-image-status");
if(!picker||!gallery||!status)return;
function openDb(){return new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE,{keyPath:"id"});};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
async function list(){const db=await openDb();return new Promise((resolve,reject)=>{const r=db.transaction(STORE,"readonly").objectStore(STORE).getAll();r.onsuccess=()=>resolve(r.result||[]);r.onerror=()=>reject(r.error);});}
async function save(file){if(!file.type.startsWith("image/"))return;const db=await openDb();const item={id:crypto.randomUUID(),name:file.name,type:file.type,blob:file,addedAt:Date.now()};return new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});}
async function remove(id){const db=await openDb();await new Promise((resolve,reject)=>{const tx=db.transaction(STORE,"readwrite");tx.objectStore(STORE).delete(id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});render();}
async function render(){gallery.replaceChildren();try{const items=await list();status.textContent=items.length+" lokal gespeicherte Bilder";for(const item of items){const card=document.createElement("article");card.className="private-image-card";const img=document.createElement("img");const url=URL.createObjectURL(item.blob);img.src=url;img.alt=item.name;img.onload=()=>URL.revokeObjectURL(url);const name=document.createElement("p");name.textContent=item.name;const button=document.createElement("button");button.className="small-button";button.type="button";button.textContent="Bild löschen";button.addEventListener("click",()=>remove(item.id));card.append(img,name,button);gallery.append(card);}}catch(e){status.textContent="Lokaler Bildspeicher nicht verfügbar: "+e.message;}}
picker.addEventListener("change",async()=>{const files=Array.from(picker.files||[]);if(!files.length)return;status.textContent="Speichere Bilder nur auf diesem Gerät …";try{for(const file of files)await save(file);picker.value="";await render();}catch(e){status.textContent="Speichern fehlgeschlagen: "+e.message;}});
render();
})();