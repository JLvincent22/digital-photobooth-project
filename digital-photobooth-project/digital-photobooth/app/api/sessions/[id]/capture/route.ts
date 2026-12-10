import {NextResponse} from "next/server";import {supabaseAdmin} from "@/lib/supabase";
export const runtime="nodejs";
export async function POST(req:Request,{params}:{params:Promise<{id:string}>}){
 try{const {id}=await params;const form=await req.formData();const photo=form.get("photo");const video=form.get("video");const index=Number(form.get("index")||0);if(!(photo instanceof File))return NextResponse.json({error:"Photo file is required."},{status:400});
 const db=supabaseAdmin();const {data:s,error:se}=await db.from("booth_sessions").select("id,status,photo_paths,video_paths").eq("id",id).single();if(se||!s||s.status!=="active")return NextResponse.json({error:"Session is not active."},{status:404});
 const photoPath=`${id}/pose-${index+1}.jpg`;const {error:pe}=await db.storage.from("booth-private").upload(photoPath,photo,{contentType:"image/jpeg",upsert:true});if(pe)throw pe;
 const pp=[...(s.photo_paths||[])];pp[index]=photoPath;const vp=[...(s.video_paths||[])];
 if(video instanceof File&&video.size){const videoPath=`${id}/pose-${index+1}.webm`;const {error:ve}=await db.storage.from("booth-private").upload(videoPath,video,{contentType:"video/webm",upsert:true});if(ve)throw ve;vp[index]=videoPath;}
 const {error:ue}=await db.from("booth_sessions").update({photo_paths:pp,video_paths:vp}).eq("id",id);if(ue)throw ue;
 return NextResponse.json({ok:true,index});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Upload failed"},{status:500})}
}
