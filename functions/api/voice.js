export async function onRequestPost({ request, env }) {
  if (!env.AUDEXUM_KEY) return new Response(JSON.stringify({error:"API key Audexum belum dipasang sebagai Cloudflare secret AUDEXUM_KEY."}),{status:503,headers:{"Content-Type":"application/json"}});
  try {
    const {text,voice="M1",lang="id",format="mp3"}=await request.json();
    if(!text||typeof text!=="string") return new Response(JSON.stringify({error:"Naskah narator wajib diisi."}),{status:400,headers:{"Content-Type":"application/json"}});
    const response=await fetch("https://audexum.com/api/synthesize",{method:"POST",headers:{"Authorization":"Bearer "+env.AUDEXUM_KEY,"Content-Type":"application/json"},body:JSON.stringify({text:text.slice(0,5000),voice,lang,format,backend:"v2"})});
    if(!response.ok){const msg=await response.text();return new Response(JSON.stringify({error:"Audexum TTS gagal ("+response.status+"): "+msg.slice(0,400)}),{status:502,headers:{"Content-Type":"application/json"}});}
    return new Response(await response.arrayBuffer(),{headers:{"Content-Type":response.headers.get("Content-Type")||"audio/mpeg","Content-Disposition":"attachment; filename=narator.mp3","Cache-Control":"no-store"}});
  } catch(e){return new Response(JSON.stringify({error:"Kesalahan server: "+e.message}),{status:500,headers:{"Content-Type":"application/json"}});}
}