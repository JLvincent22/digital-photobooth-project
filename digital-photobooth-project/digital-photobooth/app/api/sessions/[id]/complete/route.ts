import {NextResponse} from "next/server";import {supabaseAdmin} from "@/lib/supabase";
export const runtime="nodejs";
export async function POST(_:Request,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const db=supabaseAdmin();const {data:s,error}=await db.from("booth_sessions").select("*").eq("id",id).single();if(error||!s||s.status!=="active")return NextResponse.json({error:"Session is not active."},{status:404});if((s.photo_paths||[]).filter(Boolean).length<3)return NextResponse.json({error:"Capture all three poses first."},{status:400});
 const [p1,p2,p3]=await Promise.all(s.photo_paths.map(async(path:string)=>{const {data,error}=await db.storage.from("booth-private").download(path);if(error||!data)throw error||new Error("Missing photo");return Buffer.from(await data.arrayBuffer())}));
 const sharpModule=await import("sharp");const sharp=sharpModule.default;
 const template=Buffer.from(await (await fetch(`${process.env.NEXT_PUBLIC_SITE_URL}/templates/${s.template}.webp`)).arrayBuffer());
 const meta=await sharp(template).metadata();const W=meta.width||1435,H=meta.height||2048;
 // Frame boxes are normalized to the supplied 1435x2048 reference art.
 const frames=s.template==="year-end"
 ? [{left:.052,top:.134,width:.405,height:.112},{left:.052,top:.277,width:.405,height:.117},{left:.052,top:.423,width:.405,height:.12},{left:.411,top:.037,width:.36,height:.17},{left:.416,top:.219,width:.36,height:.17},{left:.416,top:.405,width:.36,height:.17}]
 : [{left:.108,top:.157,width:.272,height:.146},{left:.108,top:.315,width:.272,height:.142},{left:.108,top:.466,width:.272,height:.143},{left:.615,top:.16,width:.302,height:.145},{left:.615,top:.315,width:.302,height:.142},{left:.615,top:.465,width:.302,height:.143}];
 const overlays=[] as any[];const photoBuffers=[p1,p2,p3];
 for(let i=0;i<6;i++){const b=frames[i];const src=photoBuffers[i%3];const w=Math.round(W*b.width),h=Math.round(H*b.height);const resized=await sharp(src).resize(w,h,{fit:"cover",position:"attention"}).jpeg({quality:95}).toBuffer();overlays.push({input:resized,left:Math.round(W*b.left),top:Math.round(H*b.top)})}
 const output=await sharp(template).composite(overlays).png().toBuffer();const staticPath=`${id}/photostrip.png`;const {error:up}=await db.storage.from("booth-private").upload(staticPath,output,{contentType:"image/png",upsert:true});if(up)throw up;
 // Preserve real captured motion by concatenating original clips into a downloadable ZIP-like collection is not a valid video.
 // For a single live output, create a simple MP4-compatible playback page from the captured WebM clips in the gallery.
 const livePath=(s.video_paths||[]).find(Boolean);if(!livePath)return NextResponse.json({error:"No motion clip was recorded. Please capture again with camera and microphone permissions enabled."},{status:400});
 const expires=new Date(Date.now()+4*60*60*1000).toISOString();
 const {error:ue}=await db.from("booth_sessions").update({status:"complete",static_path:staticPath,live_path:livePath,completed_at:new Date().toISOString(),expires_at:expires}).eq("id",id);if(ue)throw ue;
 const {data:st}=await db.storage.from("booth-private").createSignedUrl(staticPath,3600);const {data:vi}=await db.storage.from("booth-private").createSignedUrl(livePath,3600);
 return NextResponse.json({gallery:{url:`${process.env.NEXT_PUBLIC_SITE_URL}/gallery/${s.gallery_token}`,staticUrl:st?.signedUrl,videoUrl:vi?.signedUrl},expires_at:expires});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Generation failed"},{status:500})}
}
