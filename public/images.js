document.addEventListener("DOMContentLoaded",()=>{
 const button=document.getElementById("make-images");
 const status=document.getElementById("image-status");
 const gallery=document.getElementById("image-gallery");
 if(!button||!status||!gallery){console.error("Image generator UI missing");return;}
 button.addEventListener("click",async()=>{
  const result=document.getElementById("output")?.textContent?.trim()||"";
  const brief=document.getElementById("brief")?.value?.trim()||"";
  if(!result||result.startsWith("Hasil AI akan tampil")){status.textContent="Jalankan tim AI 6 tahap terlebih dahulu.";return;}
  const lines=result.split(/\n+/).filter(x=>x.trim().length>55);
  const scenes=lines.slice(-4);
  const prompts=scenes.length?scenes:[brief];
  button.disabled=true;gallery.replaceChildren();status.textContent="Mulai membuat "+prompts.length+" gambar. Tunggu…";
  try{
   for(let i=0;i<prompts.length;i++){
    status.textContent="Meminta gambar "+(i+1)+" dari "+prompts.length+" ke Gemini…";
    const res=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:"Create a cinematic visual for this vertical social video. No lettering. Context: "+brief+"; scene: "+prompts[i]})});
    const raw=await res.text();let data;try{data=JSON.parse(raw)}catch{throw Error("Server tidak mengirim JSON. Periksa deployment Cloudflare /api/image.");}
    if(!res.ok)throw Error(data.error||"HTTP "+res.status);
    if(!data.image)throw Error("API tidak mengembalikan gambar.");
    const img=document.createElement("img");img.src=data.image;img.alt="Gambar adegan "+(i+1);img.style.cssText="width:48%;max-width:220px;aspect-ratio:9/16;object-fit:cover;border-radius:12px;margin:4px";
    gallery.appendChild(img);
    window.aiTeamSceneImages=window.aiTeamSceneImages||[];window.aiTeamSceneImages.push(data.image);
   }
   status.textContent="Berhasil membuat "+prompts.length+" gambar adegan.";
  }catch(err){status.textContent="Gagal: "+err.message;console.error(err);}
  finally{button.disabled=false;}
 });
});