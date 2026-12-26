export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({error:"API key Gemini belum dipasang di Cloudflare."}),{status:503,headers:{"Content-Type":"application/json"}});
  try {
    const {role,brief,platform,style}=await request.json();
    if(!brief||typeof brief!=="string") return new Response(JSON.stringify({error:"Brief wajib diisi."}),{status:400,headers:{"Content-Type":"application/json"}});
    const model=env.GEMINI_MODEL||"gemini-3.5-flash-lite";
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:"Bertindak sebagai anggota tim AI Content Team. Jawab dalam Bahasa Indonesia, praktis, terstruktur, dan jujur jika data aktual tidak tersedia.\nPeran: "+role+"\nPlatform: "+platform+"\nGaya: "+style+"\nBrief pengguna: "+brief}]}],generationConfig:{temperature:0.7,maxOutputTokens:4096}})});
    const data=await response.json();
    if(!response.ok) return new Response(JSON.stringify({error:data.error?.message||"API Gemini gagal"}),{status:502,headers:{"Content-Type":"application/json"}});
    const text=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("\n")||"AI tidak mengembalikan teks.";
    return new Response(JSON.stringify({text}),{headers:{"Content-Type":"application/json"}});
  } catch(e) { return new Response(JSON.stringify({error:"Kesalahan server: "+e.message}),{status:500,headers:{"Content-Type":"application/json"}}); }
}