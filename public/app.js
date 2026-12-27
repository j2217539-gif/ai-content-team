const roles={manager:"Anda Manajer AI: susun strategi konten dan pecah brief menjadi langkah kerja serta rekomendasi tim.",trend:"Anda Peneliti Tren: usulkan tema, format, hook dan ide konten yang berpotensi menarik. Jangan mengaku punya data tren langsung jika tidak tersedia.",product:"Anda Peneliti Produk: analisis peluang produk/affiliate, target penonton, nilai jual, ide konten, risiko dan validasi yang diperlukan.",writer:"Anda Penulis Konten: buat hook kuat, naskah, judul, caption dan ajakan bertindak.",creator:"Anda Kreator Konten: buat storyboard video, adegan per bagian, visual, teks layar, narasi dan arahan editing.",marketing:"Anda Marketing AI: susun rencana promosi, audiens, CTA, strategi distribusi dan opsi monetisasi yang realistis."};let role="manager";document.querySelectorAll(".worker").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".worker").forEach(x=>x.classList.remove("active"));b.classList.add("active");role=b.dataset.role;}));const btn=document.querySelector("#generate"),out=document.querySelector("#output"),copy=document.querySelector("#copy");btn.addEventListener("click",async()=>{const brief=document.querySelector("#brief").value.trim();if(!brief){out.textContent="Masukkan topik atau instruksi terlebih dahulu.";return;}btn.disabled=true;btn.textContent="⏳ AI sedang bekerja…";out.textContent="Sedang menyiapkan hasil. Mohon tunggu.";try{const r=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:roles[role],brief,platform:document.querySelector("#platform").value,style:document.querySelector("#style").value})});const data=await r.json();if(!r.ok)throw Error(data.error||"Permintaan gagal");out.textContent=data.text||"Tidak ada hasil.";copy.disabled=false;}catch(e){out.textContent="Gagal membuat hasil: "+e.message+"\nPastikan API key Gemini sudah dipasang di pengaturan Cloudflare Pages.";copy.disabled=true;}finally{btn.disabled=false;btn.textContent="✨ Jalankan karyawan AI";}});copy.addEventListener("click",async()=>{await navigator.clipboard.writeText(out.textContent);copy.textContent="Tersalin!";setTimeout(()=>copy.textContent="Salin hasil",1500);});

const teamButton=document.querySelector("#run-team");
teamButton.addEventListener("click",async()=>{
  const brief=document.querySelector("#brief").value.trim();
  if(!brief){out.textContent="Masukkan topik atau instruksi terlebih dahulu.";return;}
  const platform=document.querySelector("#platform").value;
  const style=document.querySelector("#style").value;
  const team=[
    ["Manajer AI","Susun strategi dan brief tugas untuk tim."],
    ["Peneliti Tren","Usulkan angle, hook dan format menarik. Jangan mengklaim tren real-time yang tidak diverifikasi."],
    ["Peneliti Produk","Analisis relevansi topik/produk, nilai bagi penonton dan fakta yang perlu diverifikasi."],
    ["Penulis Konten","Buat naskah narasi Shorts 30-50 detik yang akurat dan enak dibacakan. Tulis NARASI FINAL saja dalam 6-8 kalimat bernomor, tanpa analisis, judul, caption atau hashtag. Tiap kalimat satu beat visual; sinkron dan konkret, bahasa lisan Indonesia."],
    ["Kreator Konten","Gunakan NARASI FINAL Penulis Konten sebagai sumber wajib. Buat storyboard 6-8 adegan sinkron: setiap adegan tulis NARASI (kutip kalimat persis), VISUAL (objek/lingkungan spesifik yang tampak), GERAK (objek/kamera: putar, maju, mundur, geser, naik, turun), SUBTITLE (kalimat singkat). Jangan mengganti topik, jangan membuat visual abstrak atau teks panjang. Output hanya adegan berurutan untuk video vertikal 9:16."],
    ["Marketing AI","Susun paket publikasi dan promosi realistis, tanpa janji viral."]
  ];
  teamButton.disabled=true;btn.disabled=true;copy.disabled=true;
  teamButton.textContent="⏳ Tim sedang bekerja…";
  let context=brief;const results=[];
  try{
    for(let i=0;i<team.length;i++){
      out.textContent="Tahap "+(i+1)+" dari 6: "+team[i][0]+" sedang bekerja…\n\n"+results.join("\n\n");
      const response=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:"Anda adalah "+team[i][0]+". "+team[i][1],brief:context+(i?"\n\nHasil tahap sebelumnya:\n"+results[results.length-1]:""),platform,style})});
      const data=await response.json();
      if(!response.ok)throw Error(team[i][0]+": "+(data.error||"Permintaan gagal"));
      results.push("## "+team[i][0]+"\n\n"+(data.text||"Tidak ada hasil."));
      context=brief+"\n\nHasil kerja tim sebelumnya:\n"+results.join("\n\n");
    }
    out.textContent="AI CONTENT TEAM — HASIL KERJA 6 KARYAWAN\n\n"+results.join("\n\n---\n\n");
    document.querySelector("#video-script").value=results[4]; document.querySelector("#voice-script").value=results[3];
    copy.disabled=false;
  }catch(e){
    out.textContent="Tim berhenti karena: "+e.message+"\n\nHasil yang sudah selesai:\n"+results.join("\n\n");
    copy.disabled=results.length===0;
  }finally{
    teamButton.disabled=false;btn.disabled=false;teamButton.textContent="🚀 Jalankan seluruh tim AI (6 tahap)";
  }
});

// Penyimpanan proyek di browser perangkat ini (localStorage), tanpa mengirim hasil ke server.
const saveBtn=document.querySelector("#save"),downloadBtn=document.querySelector("#download"),savedList=document.querySelector("#saved-list");
function getSaved(){try{return JSON.parse(localStorage.getItem("aicontent_saved")||"[]")}catch{return []}}
function renderSaved(){const items=getSaved();savedList.innerHTML="";if(!items.length){savedList.textContent="Belum ada proyek tersimpan.";return;}items.forEach((item,i)=>{const row=document.createElement("div");row.className="savedrow";const title=document.createElement("span");title.textContent=item.title+" · "+item.date;const open=document.createElement("button");open.className="secondary";open.textContent="Buka";open.onclick=()=>{document.querySelector("#brief").value=item.brief;out.textContent=item.result;copy.disabled=false;saveBtn.disabled=false;downloadBtn.disabled=false;};const del=document.createElement("button");del.className="secondary";del.textContent="Hapus";del.onclick=()=>{const next=getSaved();next.splice(i,1);localStorage.setItem("aicontent_saved",JSON.stringify(next));renderSaved();};row.append(title,open,del);savedList.append(row);});}
function setReady(){const ready=out.textContent.trim()&& !out.textContent.startsWith("Hasil AI akan tampil") && !out.textContent.startsWith("Sedang menyiapkan") && !out.textContent.startsWith("Tahap ");saveBtn.disabled=!ready;downloadBtn.disabled=!ready;}
copy.addEventListener("click",()=>setTimeout(setReady,50));
saveBtn.addEventListener("click",()=>{const brief=document.querySelector("#brief").value.trim();if(!out.textContent.trim())return;const items=getSaved();items.unshift({title:brief.slice(0,70)||"Konten AI",brief,result:out.textContent,date:new Date().toLocaleString("id-ID")});localStorage.setItem("aicontent_saved",JSON.stringify(items.slice(0,50)));renderSaved();saveBtn.textContent="Tersimpan ✓";setTimeout(()=>saveBtn.textContent="💾 Simpan proyek",1400);});
downloadBtn.addEventListener("click",()=>{const blob=new Blob([out.textContent],{type:"text/plain;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ai-content-team-hasil.txt";a.click();URL.revokeObjectURL(url);});
const observer=new MutationObserver(setReady);observer.observe(out,{childList:true,characterData:true,subtree:true});renderSaved();
let uploadedSceneImages=[];
const sceneUpload=document.querySelector('#scene-upload');
sceneUpload?.addEventListener('change',()=>{uploadedSceneImages=[];const files=Array.from(sceneUpload.files||[]).slice(0,4);if(!files.length){document.querySelector('#image-status').textContent='Belum ada gambar dipilih.';return;}let loaded=0;files.forEach(file=>{const reader=new FileReader();reader.onload=()=>{uploadedSceneImages.push(reader.result);loaded++;if(loaded===files.length)document.querySelector('#image-status').textContent='Berhasil memuat '+uploadedSceneImages.length+' gambar lokal. Gambar akan dipakai sebagai latar video.';};reader.onerror=()=>document.querySelector('#image-status').textContent='Gagal membaca gambar. Coba pilih file JPG atau PNG.';reader.readAsDataURL(file);});});
// Video teks sederhana dibuat di browser dengan Canvas + MediaRecorder.
const makeVideo=document.querySelector("#make-video");
makeVideo.addEventListener("click",async()=>{
  const script=document.querySelector("#video-script").value.trim();
  const status=document.querySelector("#video-status");
  if(!script){status.textContent="Tempel naskah terlebih dahulu.";return;}
  if(!window.MediaRecorder||!document.querySelector("#video-canvas").captureStream){status.textContent="Browser ini belum mendukung perekaman video. Coba Chrome terbaru.";return;}
  const canvas=document.querySelector("#video-canvas"),ctx=canvas.getContext("2d");
  const scenes=script.split(/\n\s*\n/).map(s=>s.trim()).filter(Boolean);
  const stream=canvas.captureStream(24);
  let mime="video/webm;codecs=vp9";if(!MediaRecorder.isTypeSupported(mime))mime="video/webm";
  let recorder;try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(e){status.textContent="Perekam video tidak tersedia: "+e.message;return;}
  const sceneImgs=uploadedSceneImages.map(src=>{const im=new Image();im.src=src;return im;});
  const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
  recorder.onerror=()=>{status.textContent="Perekaman gagal. Coba browser Chrome.";makeVideo.disabled=false;};
  recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="ai-content-team-video.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);status.textContent="Video selesai dan unduhan dimulai. Format WebM; dapat dikonversi ke MP4 bila diperlukan.";makeVideo.disabled=false;};
  makeVideo.disabled=true;status.textContent="Membuat video… jangan tutup halaman.";
  recorder.start();
  const draw=(text,sceneIndex,progress)=>{
    if(sceneImgs[sceneIndex]&&sceneImgs[sceneIndex].complete&&sceneImgs[sceneIndex].naturalWidth){const im=sceneImgs[sceneIndex];const scale=Math.max(720/im.width,1280/im.height)*(1+progress*0.08),w=im.width*scale,h=im.height*scale;ctx.drawImage(im,(720-w)/2,(1280-h)/2,w,h);}else{const grad=ctx.createLinearGradient(0,0,720,1280);grad.addColorStop(0,"#111a3d");grad.addColorStop(1,"#38256d");ctx.fillStyle=grad;ctx.fillRect(0,0,720,1280);}
    if(!(sceneImgs[sceneIndex]&&sceneImgs[sceneIndex].complete&&sceneImgs[sceneIndex].naturalWidth)){ctx.fillStyle="#7cdeff";ctx.font="bold 25px sans-serif";ctx.fillText("AI CONTENT TEAM",48,85);
    ctx.fillStyle="#000000bb";ctx.fillRect(28,930,664,250);ctx.fillStyle="#ffffff";ctx.font="bold 34px sans-serif";
    const words=text.split(/\s+/),lines=[];let line="";
    for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>610&&line){lines.push(line);line=word;}else line=test;}if(line)lines.push(line);
    const max=12;const shown=lines.slice(0,max);let y=990;
    shown.slice(0,4).forEach((ln,i)=>{ctx.fillText(ln,55,y+i*48);});
    ctx.fillStyle="#aebdff";ctx.font="24px sans-serif";ctx.fillText("ADEGAN "+(sceneIndex+1)+" / "+scenes.length,50,1190);
    ctx.fillStyle="#ffffff33";ctx.fillRect(50,1220,620,8);ctx.fillStyle="#7cdeff";ctx.fillRect(50,1220,620*progress,8);}
  };
  try{for(let i=0;i<scenes.length;i++){const duration=2500;const frames=60;for(let f=0;f<frames;f++){draw(scenes[i],i,f/frames);await new Promise(r=>setTimeout(r,1000/24));}}recorder.stop();}catch(e){recorder.stop();status.textContent="Gagal membuat video: "+e.message;makeVideo.disabled=false;}
});

// Gambar AI berbayar dinonaktifkan karena kuota Gemini image gratis tidak tersedia. Gunakan gambar galeri tanpa API.
// Narator Web Speech: pecah teks menjadi potongan pendek untuk menghindari interrupted/limit Android TTS.
const makeVoice=document.querySelector("#make-voice"),stopVoice=document.querySelector("#stop-voice"),voiceScript=document.querySelector("#voice-script"),voiceStatus=document.querySelector("#voice-status");
let voiceRunId=0;
function syncVoiceScript(){const generated=document.querySelector("#output").textContent;const writer=generated.match(/## Penulis Konten\s*([\s\S]*?)(?=\n---|## Kreator Konten|$)/i);if(writer){voiceScript.value=writer[1].trim();}else if(!voiceScript.value.trim()){voiceScript.value=document.querySelector("#video-script").value.trim();}}
makeVoice?.addEventListener("click",()=>{syncVoiceScript();const text=voiceScript.value.trim()||document.querySelector("#video-script").value.trim();if(!text){voiceStatus.textContent="Naskah kosong. Jalankan tim AI atau tempel naskah dulu.";return;}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){voiceStatus.textContent="Browser tidak mendukung narator. Buka Google Chrome Android.";return;}const run=++voiceRunId;const chunks=text.match(/[^.!?。！？]+[.!?。！？]*/g)||[text];const clean=chunks.map(s=>s.trim()).filter(Boolean);let index=0;const speakNext=()=>{if(run!==voiceRunId)return;if(index>=clean.length){voiceStatus.textContent="Narasi selesai diputar.";return;}const u=new SpeechSynthesisUtterance(clean[index++]);u.lang="id-ID";u.rate=0.9;u.pitch=0.9;const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang.replace("_","-").toLowerCase().startsWith("id-"))||vs.find(x=>x.lang.toLowerCase().startsWith("id"));if(v)u.voice=v;u.onstart=()=>voiceStatus.textContent="Narator sedang membaca bagian "+index+" dari "+clean.length+"…";u.onend=()=>{if(run===voiceRunId)speakNext();};u.onerror=e=>{if(run===voiceRunId){voiceStatus.textContent="Suara gagal di bagian "+index+" ("+(e.error||"error")+"). Cek mesin TTS dan bahasa Indonesia di pengaturan HP.";}};speechSynthesis.speak(u);};speechSynthesis.cancel();voiceStatus.textContent="Memulai narator…";setTimeout(()=>{if(run===voiceRunId)speakNext();},500);});
stopVoice?.addEventListener("click",()=>{voiceRunId++;if(window.speechSynthesis)speechSynthesis.cancel();voiceStatus.textContent="Narator dihentikan.";});
