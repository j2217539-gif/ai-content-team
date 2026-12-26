const roles={manager:"Anda Manajer AI: susun strategi konten dan pecah brief menjadi langkah kerja serta rekomendasi tim.",trend:"Anda Peneliti Tren: usulkan tema, format, hook dan ide konten yang berpotensi menarik. Jangan mengaku punya data tren langsung jika tidak tersedia.",product:"Anda Peneliti Produk: analisis peluang produk/affiliate, target penonton, nilai jual, ide konten, risiko dan validasi yang diperlukan.",writer:"Anda Penulis Konten: buat hook kuat, naskah, judul, caption dan ajakan bertindak.",creator:"Anda Kreator Konten: buat storyboard video, adegan per bagian, visual, teks layar, narasi dan arahan editing.",marketing:"Anda Marketing AI: susun rencana promosi, audiens, CTA, strategi distribusi dan opsi monetisasi yang realistis."};let role="manager";document.querySelectorAll(".worker").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".worker").forEach(x=>x.classList.remove("active"));b.classList.add("active");role=b.dataset.role;}));const btn=document.querySelector("#generate"),out=document.querySelector("#output"),copy=document.querySelector("#copy");btn.addEventListener("click",async()=>{const brief=document.querySelector("#brief").value.trim();if(!brief){out.textContent="Masukkan topik atau instruksi terlebih dahulu.";return;}btn.disabled=true;btn.textContent="⏳ AI sedang bekerja…";out.textContent="Sedang menyiapkan hasil. Mohon tunggu.";try{const r=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:roles[role],brief,platform:document.querySelector("#platform").value,style:document.querySelector("#style").value})});const data=await r.json();if(!r.ok)throw Error(data.error||"Permintaan gagal");out.textContent=data.text||"Tidak ada hasil.";copy.disabled=false;}catch(e){out.textContent="Gagal membuat hasil: "+e.message+"\nPastikan API key Gemini sudah dipasang di pengaturan Cloudflare Pages.";copy.disabled=true;}finally{btn.disabled=false;btn.textContent="✨ Jalankan karyawan AI";}});copy.addEventListener("click",async()=>{await navigator.clipboard.writeText(out.textContent);copy.textContent="Tersalin!";setTimeout(()=>copy.textContent="Salin hasil",1500);});

const teamButton=document.querySelector("#run-team");
teamButton.addEventListener("click",async()=>{
  const brief=document.querySelector("#brief").value.trim();
  if(!brief){out.textContent="Masukkan topik atau instruksi terlebih dahulu.";return;}
  const platform=document.querySelector("#platform").value;
  const style=document.querySelector("#style").value;
  const team=[
    ["Manajer AI","Susun strategi dan brief tugas untuk tim. Tetapkan target penonton, tujuan, format dan konsep."],
    ["Peneliti Tren","Usulkan angle, hook dan format yang menarik. Jangan mengklaim data tren real-time atau angka yang tidak diverifikasi."],
    ["Peneliti Produk","Analisis kesesuaian topik/produk, nilai bagi penonton, peluang monetisasi jika relevan, serta fakta yang perlu diverifikasi."],
    ["Penulis Konten","Buat paket naskah final: 3 ide, judul, hook 0-3 detik, narasi runtut, CTA, caption dan hashtag. Untuk Shorts, target 30-50 detik."],
    ["Kreator Konten","Ubah naskah menjadi storyboard siap produksi: adegan berurutan, visual, teks layar, voice-over dan arahan editing vertikal 9:16."],
    ["Marketing AI","Susun paket publikasi: judul terbaik, caption, CTA, hashtag relevan dan saran promosi. Jangan menjanjikan viral atau mengarang jam terbaik."]
  ];
  teamButton.disabled=true;btn.disabled=true;copy.disabled=true;
  teamButton.textContent="⏳ Tim sedang bekerja…";
  let context="Brief pengguna: "+brief;
  let results=[];
  try{
    for(let i=0;i<team.length;i++){
      out.textContent="Tahap "+(i+1)+" dari 6: "+team[i][0]+" sedang bekerja…\n\n"+results.join("\n\n");
      const r=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:"Anda adalah "+team[i][0]+". "+team[i][1],brief:context+(i?"\n\nHasil tahap sebelumnya:\n"+results[results.length-1]:""),platform,style})});
      const data=await r.json();
      if(!r.ok)throw Error(team[i][0]+": "+(data.error||"Permintaan gagal"));
      results.push("## "+team[i][0]+"\n\n"+(data.text||"Tidak ada hasil."));
      context=brief+"\n\nHasil kerja tim sebelumnya:\n"+results.join("\n\n");
    }
    out.textContent="AI CONTENT TEAM — HASIL KERJA 6 KARYAWAN\n\n"+results.join("\n\n---\n\n");
    copy.disabled=false;
  }catch(e){out.textContent="Tim berhenti karena: "+e.message+"\n\nHasil yang sudah selesai:\n"+results.join("\n\n");copy.disabled=results.length===0;}
  finally{teamButton.disabled=false;btn.disabled=false;teamButton.textContent="🚀 Jalankan seluruh tim AI (6 tahap)";}
});


// Penyimpanan proyek di browser perangkat ini (localStorage), tanpa mengirim hasil ke server.\nconst saveBtn=document.querySelector("#save"),downloadBtn=document.querySelector("#download"),savedList=document.querySelector("#saved-list");\nfunction getSaved(){try{return JSON.parse(localStorage.getItem("aicontent_saved")||"[]")}catch{return []}}\nfunction renderSaved(){const items=getSaved();savedList.innerHTML="";if(!items.length){savedList.textContent="Belum ada proyek tersimpan.";return;}items.forEach((item,i)=>{const row=document.createElement("div");row.className="savedrow";const title=document.createElement("span");title.textContent=item.title+" · "+item.date;const open=document.createElement("button");open.className="secondary";open.textContent="Buka";open.onclick=()=>{document.querySelector("#brief").value=item.brief;out.textContent=item.result;copy.disabled=false;saveBtn.disabled=false;downloadBtn.disabled=false;};const del=document.createElement("button");del.className="secondary";del.textContent="Hapus";del.onclick=()=>{const next=getSaved();next.splice(i,1);localStorage.setItem("aicontent_saved",JSON.stringify(next));renderSaved();};row.append(title,open,del);savedList.append(row);});}\nfunction setReady(){const ready=out.textContent.trim()&& !out.textContent.startsWith("Hasil AI akan tampil") && !out.textContent.startsWith("Sedang menyiapkan") && !out.textContent.startsWith("Tahap ");saveBtn.disabled=!ready;downloadBtn.disabled=!ready;}\ncopy.addEventListener("click",()=>setTimeout(setReady,50));\nsaveBtn.addEventListener("click",()=>{const brief=document.querySelector("#brief").value.trim();if(!out.textContent.trim())return;const items=getSaved();items.unshift({title:brief.slice(0,70)||"Konten AI",brief,result:out.textContent,date:new Date().toLocaleString("id-ID")});localStorage.setItem("aicontent_saved",JSON.stringify(items.slice(0,50)));renderSaved();saveBtn.textContent="Tersimpan ✓";setTimeout(()=>saveBtn.textContent="💾 Simpan proyek",1400);});\ndownloadBtn.addEventListener("click",()=>{const blob=new Blob([out.textContent],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ai-content-team-hasil.txt";a.click();URL.revokeObjectURL(url);});\nconst observer=new MutationObserver(setReady);observer.observe(out,{childList:true,characterData:true,subtree:true});renderSaved();