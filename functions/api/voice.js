export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({error:"API key Gemini belum dipasang."}),{status:503,headers:{"Content-Type":"application/json"}});
  try {
    const {text}=await request.json();
    if(!text||typeof text!=="string") return new Response(JSON.stringify({error:"Naskah narasi wajib diisi."}),{status:400,headers:{"Content-Type":"application/json"}});
    const model=env.GEMINI_TTS_MODEL||"gemini-2.5-flash-preview-tts";
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:"Bacakan naskah berikut dengan suara narator Indonesia yang natural, jelas, hangat, tempo sedang. Jangan menambah atau mengubah kata. Naskah: "+text}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:"Kore"}}}}})});
    const data=await response.json();
    if(!response.ok) return new Response(JSON.stringify({error:data.error?.message||"API suara Gemini gagal. Model TTS atau kuota mungkin belum tersedia."}),{status:502,headers:{"Content-Type":"application/json"}});
    const part=data.candidates?.[0]?.content?.parts?.find(p=>p.inlineData?.data);
    if(!part) return new Response(JSON.stringify({error:"Gemini tidak mengembalikan audio. Cek akses model TTS dan kuota API."}),{status:502,headers:{"Content-Type":"application/json"}});
    return new Response(JSON.stringify({audio:part.inlineData.data,mimeType:part.inlineData.mimeType||"audio/pcm;rate=24000"}),{headers:{"Content-Type":"application/json"}});
  } catch(e) { return new Response(JSON.stringify({error:"Kesalahan server suara: "+e.message}),{status:500,headers:{"Content-Type":"application/json"}}); }
}
