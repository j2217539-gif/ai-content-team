export async function onRequestPost({ request, env }) {
  if (!env.GEMINI_API_KEY) return new Response(JSON.stringify({error:"API key Gemini belum dipasang di Cloudflare."}),{status:503,headers:{"Content-Type":"application/json"}});
  try {
    const {prompt}=await request.json();
    if(!prompt||typeof prompt!=="string") return new Response(JSON.stringify({error:"Prompt gambar wajib diisi."}),{status:400,headers:{"Content-Type":"application/json"}});
    const model=env.GEMINI_IMAGE_MODEL||"gemini-2.5-flash-image";
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+model+":generateContent?key="+env.GEMINI_API_KEY,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:"Create one cinematic, high-quality vertical 9:16 image for a social media video scene. No words, no captions, no typography. Clear subject, realistic detailed visual, dramatic but tasteful lighting. Scene description: "+prompt}]}],generationConfig:{responseModalities:["TEXT","IMAGE"],imageConfig:{aspectRatio:"9:16"}}})});
    const data=await response.json();
    if(!response.ok) return new Response(JSON.stringify({error:data.error?.message||"API gambar Gemini gagal"}),{status:502,headers:{"Content-Type":"application/json"}});
    const part=data.candidates?.[0]?.content?.parts?.find(p=>p.inlineData?.data);
    if(!part) return new Response(JSON.stringify({error:"Gemini tidak mengembalikan gambar. Periksa akses model, kuota, atau prompt."}),{status:502,headers:{"Content-Type":"application/json"}});
    return new Response(JSON.stringify({image:"data:"+(part.inlineData.mimeType||"image/png")+";base64,"+part.inlineData.data}),{headers:{"Content-Type":"application/json"}});
  } catch(e) { return new Response(JSON.stringify({error:"Kesalahan server gambar: "+e.message}),{status:500,headers:{"Content-Type":"application/json"}}); }
}