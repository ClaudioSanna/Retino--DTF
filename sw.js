const version='retino-v2-'+self.registration.scope
const files=['/','/manifest.webmanifest','/Retino.png','/small.png'].map(path=>new URL('.'+path,self.registration.scope).href)
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await Promise.all(files.map(async path=>{
  const response=await fetch(path,{cache:'reload',redirect:'error'})
  if(!response.ok)throw Error(path)
  await cache.put(path,response)
 }))
})())
self.onactivate=e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('retino-')&&key.endsWith(self.registration.scope)&&key!==version)await caches.delete(key)
 await clients.claim()
})())
self.onfetch=e=>{
 const url=new URL(e.request.url)
 if(e.request.method!=='GET'||url.origin!==location.origin||!files.includes(url.href)||url.search)return
 e.respondWith(caches.open(version).then(async cache=>(await cache.match(url.href,{ignoreVary:true}))||fetch(e.request)))
}
