export async function onRequestPost({ request, env }) {
  const json=(obj,status=200)=>new Response(JSON.stringify(obj),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
  if (!env.GEMINI_API_KEY) return json({error:"GEMINI_API_KEY belum dipasang di Cloudflare Pages → Settings → Variables and Secrets."},503);
  try {
    const body=await request.json();
    const {role,brief,platform="YouTube Shorts",style="Menarik dan mudah dipahami"}=body;
    if(!brief||typeof brief!=="string") return json({error:"Topik/brief wajib diisi."},400);
    // Use stable Flash default, but permit an explicit Cloudflare model override.
    const models=[env.GEMINI_MODEL||"gemini-2.5-flash","gemini-2.0-flash"];
    let lastError="Gemini API belum mengembalikan hasil.";
    for(const model of [...new Set(models)]){
      try{
        const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:"Bertindak sebagai anggota AI Content Team. Jawab Bahasa Indonesia, ringkas, konkret, akurat dan langsung berguna.\nPeran: "+role+"\nPlatform: "+platform+"\nGaya: "+style+"\nTugas/topik: "+brief}]}],generationConfig:{temperature:0.65,maxOutputTokens:2048}})});
        const data=await response.json();
        if(!response.ok){lastError=(data.error?.message||"HTTP "+response.status)+" (model "+model+")";continue;}
        if(data.promptFeedback?.blockReason){lastError="Permintaan diblokir: "+data.promptFeedback.blockReason;continue;}
        const text=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("\n").trim();
        if(text)return json({text,model});
        lastError=data.candidates?.[0]?.finishReason?("Gemini selesai tanpa teks (finishReason: "+data.candidates[0].finishReason+")."):"Gemini tidak mengembalikan teks. Coba topik lain.";
      }catch(e){lastError=e.message;}
    }
    return json({error:"Gemini gagal pada model yang dicoba. "+lastError+" Periksa API key, akses model dan kuota Google AI Studio."},502);
  } catch(e) { return json({error:"Kesalahan server generate: "+e.message},500); }
}
