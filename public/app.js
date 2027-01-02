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
    ["Penulis Konten","Buat naskah narasi Shorts 30-50 detik yang akurat dan enak dibacakan. Tulis NARASI FINAL saja dalam 6-8 kalimat bernomor. Tiap kalimat satu beat visual; bahasa lisan Indonesia."],
    ["Kreator Konten","Gunakan NARASI FINAL Penulis Konten sebagai sumber wajib. Buat storyboard 6-8 adegan sinkron: ADEGAN 1, NARASI (kutip kalimat persis), VISUAL (objek/lingkungan konkret), GERAK (aksi objek/kamera), SUBTITLE (kalimat singkat). Jangan abstrak atau teks panjang."],
    ["Marketing AI","Susun paket publikasi, promosi, audiens dan CTA realistis."]
  ];
  teamButton.disabled=true;btn.disabled=true;copy.disabled=true;
  teamButton.textContent="⏳ Tim sedang bekerja…";
  const results=[];
  try{
    for(let i=0;i<team.length;i++){
      out.textContent="Tahap "+(i+1)+" dari 6: "+team[i][0]+" sedang bekerja…\n\nHasil selesai: "+i+"/6";
      const previous=i===0?"":results[results.length-1].slice(-9000);
      const promptBrief="TOPIK ASLI: "+brief+"\n\nHASIL TAHAP SEBELUMNYA (gunakan bila relevan):\n"+previous+"\n\nSekarang kerjakan hanya tugas Anda: "+team[i][1];
      let data={},lastFailure="";
      for(let attempt=1;attempt<=3;attempt++){
        try{
          const response=await fetch("/api/generate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({role:"Anda adalah "+team[i][0]+".",brief:promptBrief,platform,style})});
          const raw=await response.text();
          try{data=JSON.parse(raw);}catch{data={error:raw.slice(0,260)||("HTTP "+response.status)};}
          if(response.ok&&data.text?.trim()){lastFailure="";break;}
          lastFailure=data.error||("HTTP "+response.status);
        }catch(err){lastFailure=err.message||"Koneksi terputus";}
        if(attempt<3){
          out.textContent="Tahap "+(i+1)+"/6 ("+team[i][0]+") belum berhasil. Mencoba ulang "+(attempt+1)+"/3…\n"+lastFailure;
          await new Promise(resolve=>setTimeout(resolve,3500*attempt));
        }
      }
      if(lastFailure)throw Error("Tahap "+(i+1)+" ("+team[i][0]+") gagal setelah 3 percobaan: "+lastFailure);
      
      results.push("## "+team[i][0]+"\n\n"+data.text.trim());
      contextDelay();
    }
    out.textContent="AI CONTENT TEAM — HASIL KERJA 6 KARYAWAN\n\n"+results.join("\n\n---\n\n");
    document.querySelector("#video-script").value=results[4];document.querySelector("#voice-script").value=results[3];copy.disabled=false;
  }catch(e){
    out.textContent="Tim berhenti: "+e.message+"\n\nTahap yang berhasil diselesaikan: "+results.length+"/6\n\n"+results.join("\n\n---\n\n")+"\n\nJika error menyebut quota/429, tunggu sebentar lalu coba lagi atau periksa kuota Google AI Studio.";
    copy.disabled=results.length===0;
  }finally{teamButton.disabled=false;btn.disabled=false;teamButton.textContent="🚀 Jalankan seluruh tim AI (6 tahap)";}
});
function contextDelay(){return new Promise(resolve=>setTimeout(resolve,1800));}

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
// Scene-by-scene AI image generation + animated camera moves, subtitles and WebM export.
const makeVideo=document.querySelector("#make-video");
makeVideo.addEventListener("click",async()=>{
 const script=document.querySelector("#video-script").value.trim(),status=document.querySelector("#video-status"),canvas=document.querySelector("#video-canvas"),ctx=canvas.getContext("2d");
 if(!script){status.textContent="Jalankan tim AI dulu agar storyboard adegan tersedia.";return;}
 if(!window.MediaRecorder||!canvas.captureStream){status.textContent="Perekaman tidak didukung. Coba Chrome Android terbaru.";return;}
 const raw=script.split(/\n(?=\s*(?:ADEGAN|SCENE)\s*\d)/i).map(x=>x.trim()).filter(Boolean);
 const scenes=raw.map((s,i)=>{const get=(label)=>{const m=s.match(new RegExp(label+"\\s*[:：]\\s*([^\\n]+)","i"));return m?m[1].trim():"";};return {narration:get("NARASI")||get("VOICE")||s.replace(/(?:VISUAL|GERAK|SUBTITLE)\\s*[:：][^\\n]+/ig,"").replace(/ADEGAN\\s*\\d+[:：]?/i,"").trim(),visual:get("VISUAL")||s,motion:get("GERAK")||"",subtitle:get("SUBTITLE")||get("NARASI")||s,image:null};});
 if(!scenes.length){status.textContent="Storyboard adegan tidak terbaca. Pastikan Kreator AI membuat ADEGAN 1, ADEGAN 2, dst.";return;}
 makeVideo.disabled=true;
 status.textContent="Membuat gambar AI realistis untuk "+scenes.length+" adegan. Proses bisa memakan waktu dan kuota…";
 // Generate scene-specific stills with Gemini image API; gently fall back to motion graphics if quota/model unavailable.
 for(let i=0;i<scenes.length;i++){
   try{
     const prompt="Photorealistic cinematic documentary video frame, vertical 9:16 composition, accurate real-world visual. Depict this exact scene: "+scenes[i].visual+". Context/narration: "+scenes[i].narration+". Show the main subject clearly, natural lighting, realistic environment, no text, no letters, no watermark, no collage.";
     const response=await fetch("/api/image",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt})});
     const data=await response.json();if(!response.ok)throw Error(data.error||"Gambar AI gagal");
     const img=new Image();img.src=data.image;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;});scenes[i].image=img;
     status.textContent="Gambar AI adegan "+(i+1)+"/"+scenes.length+" selesai…";
   }catch(e){status.textContent="Gambar AI tidak tersedia (kuota/model/API): "+e.message+". Video tetap dilanjutkan dengan animasi grafis sebagai cadangan.";break;}
 }
 // Request generated Indonesian narration audio from Gemini TTS, then package raw PCM as WAV.
 let narrationAudio=null,audioTrack=null,totalSeconds=scenes.length*3;
 try{
   const narration=document.querySelector("#voice-script").value.trim()||scenes.map(x=>x.narration).join(" ");
   status.textContent="Membuat suara narator AI…";
   const vr=await fetch("/api/voice",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text:narration})});
   const vd=await vr.json();if(!vr.ok)throw Error(vd.error||"TTS tidak tersedia");
   const bytes=Uint8Array.from(atob(vd.audio),c=>c.charCodeAt(0));
   // Gemini TTS currently returns signed 16-bit mono PCM at 24 kHz; wrap in a WAV header.
   const sampleRate=24000,channels=1,bits=16,header=new ArrayBuffer(44),view=new DataView(header);
   const put=(o,str)=>{for(let j=0;j<str.length;j++)view.setUint8(o+j,str.charCodeAt(j));};
   put(0,"RIFF");view.setUint32(4,36+bytes.length,true);put(8,"WAVE");put(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,channels,true);view.setUint32(24,sampleRate,true);view.setUint32(28,sampleRate*channels*bits/8,true);view.setUint16(32,channels*bits/8,true);view.setUint16(34,bits,true);put(36,"data");view.setUint32(40,bytes.length,true);
   narrationAudio=new Audio(URL.createObjectURL(new Blob([header,bytes],{type:"audio/wav"})));narrationAudio.preload="auto";
   await new Promise((resolve,reject)=>{narrationAudio.onloadedmetadata=resolve;narrationAudio.onerror=()=>reject(Error("Audio hasil AI tidak dapat dibaca"));});
   totalSeconds=Math.max(narrationAudio.duration,scenes.length*2.5);
   const audioStream=narrationAudio.captureStream?.();audioTrack=audioStream?.getAudioTracks?.()[0]||null;
   if(!audioTrack)throw Error("Browser tidak mengizinkan track audio direkam. Video akan dibuat tanpa suara AI.");
   status.textContent="Suara narator siap ("+Math.round(totalSeconds)+" detik). Menggabungkan ke video…";
 }catch(e){status.textContent="Suara AI gagal dibuat: "+e.message+" Video dibuat tanpa audio. Periksa akses Gemini TTS/kuota.";narrationAudio=null;audioTrack=null;}
 const stream=canvas.captureStream(24);if(audioTrack)stream.addTrack(audioTrack);let mime="video/webm;codecs=vp9";if(!MediaRecorder.isTypeSupported(mime))mime="video/webm";let recorder;try{recorder=new MediaRecorder(stream,{mimeType:mime});}catch(e){status.textContent="Perekam gagal: "+e.message;makeVideo.disabled=false;return;}
 const chunks=[];recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};recorder.onstop=()=>{const blob=new Blob(chunks,{type:recorder.mimeType}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="ai-content-team-short.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);status.textContent="Video WebM diunduh. "+(audioTrack?"Narasi AI sudah disatukan dalam track audio.":"Video tanpa audio karena TTS gagal/tidak didukung.")+" Gambar adegan diberi gerak kamera dan subtitle.";makeVideo.disabled=false;};
 const draw=(sc,i,p)=>{
   const W=720,H=1280;const hue=(i*47+205)%360;const zoom=1+0.16*Math.sin(p*Math.PI);const panX=Math.sin(p*Math.PI*2)*50,panY=Math.cos(p*Math.PI*2)*30;
   if(sc.image){ctx.save();ctx.translate(W/2+panX,H/2+panY);ctx.scale(zoom,zoom);const iw=sc.image.width,ih=sc.image.height,scale=Math.max(W/iw,H/ih);ctx.drawImage(sc.image,-iw*scale/2,-ih*scale/2,iw*scale,ih*scale);ctx.restore();ctx.fillStyle="rgba(0,0,0,.12)";ctx.fillRect(0,0,W,H);}
   else{const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,"hsl("+hue+",60%,18%)");g.addColorStop(1,"hsl("+(hue+70)+",70%,7%)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H);for(let k=0;k<45;k++){const x=(k*137+i*31+p*(k%2?55:-70)+W)%W,y=(k*83+p*(k%3?90:-110)+H)%H;ctx.fillStyle="rgba(200,230,255,.45)";ctx.beginPath();ctx.arc(x,y,2+k%3,0,Math.PI*2);ctx.fill();}ctx.save();ctx.translate(W/2+panX,H/2-100+panY);ctx.scale(zoom,zoom);ctx.rotate(p*Math.PI*2*(i%2?1:-1));const kw=(sc.visual+" "+sc.narration).toLowerCase();if(/planet|bumi|mars|jupiter|saturn|bulan|matahari|bintang|orbit|angkasa|galaksi/.test(kw)){ctx.fillStyle="#6274b8";ctx.beginPath();ctx.arc(0,0,210,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#a5c9ff";ctx.lineWidth=35;ctx.beginPath();ctx.ellipse(0,0,290,90,p*1.5,0,Math.PI*2);ctx.stroke();}else{ctx.fillStyle="#9675d6";ctx.beginPath();ctx.arc(0,0,180,0,Math.PI*2);ctx.fill();ctx.strokeStyle="#b5edff";ctx.lineWidth=18;ctx.beginPath();ctx.ellipse(0,0,260,95,p*2,0,Math.PI*2);ctx.stroke();}ctx.restore();}
   ctx.fillStyle="#000000c9";ctx.fillRect(26,950,668,230);ctx.fillStyle="#fff";ctx.font="bold 32px sans-serif";const words=sc.subtitle.split(/\\s+/),lines=[];let line="";for(const word of words){const t=line?line+" "+word:word;if(ctx.measureText(t).width>600&&line){lines.push(line);line=word;}else line=t;}if(line)lines.push(line);lines.slice(0,4).forEach((ln,j)=>ctx.fillText(ln,50,1005+j*47));ctx.fillStyle="#71dcff";ctx.font="22px sans-serif";ctx.fillText("ADEGAN "+(i+1)+" / "+scenes.length,50,1215);
 };
 try{recorder.start();status.textContent="Menganimasikan adegan dan merekam video dengan suara…";if(narrationAudio&&audioTrack){await narrationAudio.play();}const sceneFrames=Math.max(60,Math.ceil(totalSeconds*24/scenes.length));for(let i=0;i<scenes.length;i++){for(let f=0;f<sceneFrames;f++){draw(scenes[i],i,f/sceneFrames);await new Promise(r=>setTimeout(r,1000/24));}}recorder.stop();}catch(e){try{recorder.stop();}catch{}status.textContent="Gagal membuat video: "+e.message;makeVideo.disabled=false;}
});
// Gambar AI berbayar dinonaktifkan karena kuota Gemini image gratis tidak tersedia. Gunakan gambar galeri tanpa API.
// Narator Web Speech: pecah teks menjadi potongan pendek untuk menghindari interrupted/limit Android TTS.
const makeVoice=document.querySelector("#make-voice"),stopVoice=document.querySelector("#stop-voice"),voiceScript=document.querySelector("#voice-script"),voiceStatus=document.querySelector("#voice-status");
let voiceRunId=0;
function syncVoiceScript(){const generated=document.querySelector("#output").textContent;const writer=generated.match(/## Penulis Konten\s*([\s\S]*?)(?=\n---|## Kreator Konten|$)/i);if(writer){voiceScript.value=writer[1].trim();}else if(!voiceScript.value.trim()){voiceScript.value=document.querySelector("#video-script").value.trim();}}
makeVoice?.addEventListener("click",()=>{syncVoiceScript();const text=voiceScript.value.trim()||document.querySelector("#video-script").value.trim();if(!text){voiceStatus.textContent="Naskah kosong. Jalankan tim AI atau tempel naskah dulu.";return;}if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){voiceStatus.textContent="Browser tidak mendukung narator. Buka Google Chrome Android.";return;}const run=++voiceRunId;const chunks=text.match(/[^.!?。！？]+[.!?。！？]*/g)||[text];const clean=chunks.map(s=>s.trim()).filter(Boolean);let index=0;const speakNext=()=>{if(run!==voiceRunId)return;if(index>=clean.length){voiceStatus.textContent="Narasi selesai diputar.";return;}const u=new SpeechSynthesisUtterance(clean[index++]);u.lang="id-ID";u.rate=0.9;u.pitch=0.9;const vs=speechSynthesis.getVoices();const v=vs.find(x=>x.lang.replace("_","-").toLowerCase().startsWith("id-"))||vs.find(x=>x.lang.toLowerCase().startsWith("id"));if(v)u.voice=v;u.onstart=()=>voiceStatus.textContent="Narator sedang membaca bagian "+index+" dari "+clean.length+"…";u.onend=()=>{if(run===voiceRunId)speakNext();};u.onerror=e=>{if(run===voiceRunId){voiceStatus.textContent="Suara gagal di bagian "+index+" ("+(e.error||"error")+"). Cek mesin TTS dan bahasa Indonesia di pengaturan HP.";}};speechSynthesis.speak(u);};speechSynthesis.cancel();voiceStatus.textContent="Memulai narator…";setTimeout(()=>{if(run===voiceRunId)speakNext();},500);});
stopVoice?.addEventListener("click",()=>{voiceRunId++;if(window.speechSynthesis)speechSynthesis.cancel();voiceStatus.textContent="Narator dihentikan.";});
