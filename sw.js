"use strict";
const CACHE="math-arena-kids-v4";
const FILES=["./","./index.html","./style.css","./game.js","./hub.js","./manifest.webmanifest","./icon-192.png","./icon-512.png","./assets/personagens.png","./assets/sprites.png","./assets/floresta.png","./assets/lago.png","./assets/vila.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith("math-arena-kids-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
 const u=new URL(e.request.url),scope=new URL(self.registration.scope);
 if(e.request.method!=="GET"||u.origin!==scope.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&u.pathname.startsWith(scope.pathname)){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{})}return r}).catch(async()=>{const saved=await (await caches.open(CACHE)).match(e.request);return saved||(e.request.mode==="navigate"?await caches.match("./index.html"):Response.error())}))
});
