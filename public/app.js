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
// Storyboard parser + procedural animated scenes: motion objects and camera movement, no photo upload required.
const makeVideo=document.querySelector("#make-video");
makeVideo.addEventListener("click",async()=>{
 const script=document.querySelector("#video-script").value.trim(),status=document.querySelector("#video-status"),canvas=document.querySelector("#video-canvas"),ctx=canvas.getContext("2d");
 if(!script){status.textContent="Jalankan tim AI dulu agar storyboard adegan tersedia.";return;}
 if(!window.MediaRecorder||!canvas.captureStream){status.textContent="Perekaman tidak didukung. Coba Chrome Android terbaru.";return;}
 // Read structured storyboard lines and extract narration, visual, motion, subtitle.
 const raw=script.split(/\n(?=\s*(?:ADEGAN|SCENE)\s*\d)/i).map(x=>x.trim()).filter(Boolean);
 const scenes=raw.map((s,i)=>{const get=(label)=>{const m=s.match(new RegExp(label+"\\s*[:：]\\s*([^\\n]+)","i"));return m?m[1].trim():"";};return {narration:get("NARASI")||get("VOICE")||s.replace(/(?:VISUAL|GERAK|SUBTITLE)\\s*[:：][^\\n]+/ig,"").replace(/ADEGAN\\s*\\d+[:：]?/i,"").trim(),visual:get("VISUAL")||s,motion:get("GERAK")||"",subtitle:get("SUBTITLE")||get("NARASI")||s};});
 const stream=canvas.captureStream(24);let mime="video/webm;codecs=vp9";if(!MediaRecorder.isTypeSupported(mime))mime="video/webm";let recorder;try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(e){status.textContent="Perekam gagal: "+e.message;return;}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ai-content-team-animated-short.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);status.textContent="Video animasi selesai diunduh (WebM). Narator masih belum digabungkan ke file video.";makeVideo.disabled=false;};
 makeVideo.disabled=true;status.textContent="Menganimasikan storyboard… jangan tutup halaman.";recorder.start();
 const draw=(sc,i,p)=>{
   const W=720,H=1280;const hue=(i*47+205)%360;const zoom=1+0.18*Math.sin(p*Math.PI);const panX=Math.sin(p*Math.PI*2)*65;const panY=Math.cos(p*Math.PI*2)*40;
   const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,"hsl("+hue+",60%,18%)");g.addColorStop(1,"hsl("+(hue+70)+",70%,7%)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
   // Moving star/particle background
   for(let k=0;k<45;k++){const x=(k*137+i*31+p*(k%2?55:-70)+W)%W,y=(k*83+p*(k%3?90:-110)+H)%H;ctx.fillStyle="rgba(200,230,255,"+(0.25+(k%4)*0.12)+")";ctx.beginPath();ctx.arc(x,y,2+k%3,0,Math.PI*2);ctx.fill();}
   ctx.save();ctx.translate(W/2+panX,H/2-100+panY);ctx.scale(zoom,zoom);ctx.rotate(p*Math.PI*2*(i%2?1:-1));
   // Procedural symbolic scene objects with depth and rotation
   const keywords=(sc.visual+" "+sc.narration).toLowerCase();let type=keywords.match(/planet|bumi|mars|jupiter|saturn|bulan|matahari|bintang|orbit|angkasa|galaksi/)? "space":keywords.match(/laut|air|ikan|samudra|kapal|ombak/)? "ocean":keywords.match(/jantung|darah|tubuh|sel|otak|manusia/)? "bio":keywords.match(/mobil|kendaraan|roket|pesawat|mesin/)? "vehicle":"generic";
   if(type==="space"){ctx.fillStyle="#6274b8";ctx.beginPath();ctx.arc(0,0,210,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#a5c9ff";ctx.lineWidth=35;ctx.beginPath();ctx.ellipse(0,0,290,90,p*1.5,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#c5d8ff";ctx.beginPath();ctx.arc(-65,-70,70,0,Math.PI*2);ctx.fill();}
   else if(type==="ocean"){ctx.fillStyle="#1769a5";ctx.beginPath();ctx.ellipse(0,0,260,180,0,0,Math.PI*2);ctx.fill();for(let z=0;z<7;z++){ctx.strokeStyle="rgba(110,220,255,.65)";ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,20+z*35,210-z*14,70-z*8,Math.sin(p*5+z),0,Math.PI*2);ctx.stroke();}}
   else if(type==="bio"){ctx.fillStyle="#d44e74";ctx.beginPath();ctx.arc(0,0,180,0,Math.PI*2);ctx.fill();for(let z=0;z<12;z++){ctx.fillStyle="#ffb4c7";ctx.beginPath();ctx.arc(Math.cos(z)*120,Math.sin(z)*120,24,0,Math.PI*2);ctx.fill();}}
   else if(type==="vehicle"){ctx.fillStyle="#8bbcff";ctx.beginPath();ctx.moveTo(-220,0);ctx.lineTo(160,-80);ctx.lineTo(240,0);ctx.lineTo(160,80);ctx.closePath();ctx.fill();ctx.fillStyle="#ffffff";ctx.fillRect(-80,-25,100,50);}
   else{ctx.fillStyle="#9675d6";ctx.beginPath();ctx.arc(0,0,180,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#b5edff";ctx.lineWidth=18;ctx.beginPath();ctx.ellipse(0,0,260,95,p*2,0,Math.PI*2);ctx.stroke();for(let q=0;q<5;q++){ctx.fillStyle="#e2f4ff";ctx.beginPath();ctx.arc(Math.cos(p*6+q)*235,Math.sin(p*6+q)*85,18,0,Math.PI*2);ctx.fill();}}
   ctx.restore();
   // bottom subtitle strip
   ctx.fillStyle="#000000c9";ctx.fillRect(26,950,668,230);ctx.fillStyle="#fff";ctx.font="bold 32px sans-serif";const words=sc.subtitle.split(/\\s+/),lines=[];let line="";for(const word of words){const t=line?line+" "+word:word;if(ctx.measureText(t).width>600&&line){lines.push(line);line=word;}else line=t;}if(line)lines.push(line);lines.slice(0,4).forEach((ln,j)=>ctx.fillText(ln,50,1005+j*47));ctx.fillStyle="#71dcff";ctx.font="22px sans-serif";ctx.fillText("ADEGAN "+(i+1)+" / "+scenes.length,50,1215);
 };
 try{for(let i=0;i<scenes.length;i++){for(let f=0;f<72;f++){draw(scenes[i],i,f/72);await new Promise(r=>setTimeout(r,1000/24));}}recorder.stop();}catch(e){recorder.stop();status.textContent="Gagal membuat video: "+e.message;makeVideo.disabled=false;}
});
// Gambar AI berbayar dinonaktifkan karena kuota Gemini image gratis tidak tersedia. Gunakan gambar galeri tanpa API.
// Narator Web Speech: pecah teks menjadi potongan pendek untuk menghindari interrupted/limit Android TTS.
const makeVoice=document.querySelector("#make-voice"),stopVoice=document.querySelector("#stop-voice"),voiceScript=document.querySelector("#voice-script"),voiceStatus=document.querySelector("#voice-status");
let voiceRunId=0;
function syncVoiceScript(){const generated=document.querySelector("#output").textContent;const writer=generated.match(/## Penulis Konten\s*([\s\S]*?)(?=\n---|## Kreator Konten|$)/i);if(writer){voiceScript.value=writer[1].trim();}else if(!voiceScript.value.trim()){voiceScript.value=document.querySelector("#video-script").value.trim();}}
makeVoice?.addEventListener("click",()=>{syncVoiceScript();const text=voiceScript.value.trim()||document.querySelector("#video-script").value.trim();if(!text){voiceStatus.textContent="Naskah kosong. Jalankan tim AI atau tempel naskah dulu.";return;}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){voiceStatus.textContent="Browser tidak mendukung narator. Buka Google Chrome Android.";return;}const run=++voiceRunId;const chunks=text.match(/[^.!?。！？]+[.!?。！？]*/g)||[text];const clean=chunks.map(s=>s.trim()).filter(Boolean);let index=0;const speakNext=()=>{if(run!==voiceRunId)return;if(index>=clean.length){voiceStatus.textContent="Narasi selesai diputar.";return;}const u=new SpeechSynthesisUtterance(clean[index++]);u.lang="id-ID";u.rate=0.9;u.pitch=0.9;const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang.replace("_","-").toLowerCase().startsWith("id-"))||vs.find(x=>x.lang.toLowerCase().startsWith("id"));if(v)u.voice=v;u.onstart=()=>voiceStatus.textContent="Narator sedang membaca bagian "+index+" dari "+clean.length+"…";u.onend=()=>{if(run===voiceRunId)speakNext();};u.onerror=e=>{if(run===voiceRunId){voiceStatus.textContent="Suara gagal di bagian "+index+" ("+(e.error||"error")+"). Cek mesin TTS dan bahasa Indonesia di pengaturan HP.";}};speechSynthesis.speak(u);};speechSynthesis.cancel();voiceStatus.textContent="Memulai narator…";setTimeout(()=>{if(run===voiceRunId)speakNext();},500);});
stopVoice?.addEventListener("click",()=>{voiceRunId++;if(window.speechSynthesis)speechSynthesis.cancel();voiceStatus.textContent="Narator dihentikan.";});
