import {NextResponse} from "next/server";import {supabaseAdmin} from "@/lib/supabase";
export async function GET(_:Request,{params}:{params:Promise<{id:string}>}){try{const {id}=await params;const db=supabaseAdmin();const {data:s,error}=await db.from("booth_sessions").select("*").eq("id",id).single();if(error||!s)return NextResponse.json({error:"Not found"},{status:404});
 if(s.expires_at&&new Date(s.expires_at).getTime()<=Date.now())return NextResponse.json({error:"Session expired"},{status:410});
 const sign=async(paths:string[])=>Promise.all((paths||[]).filter(Boolean).map(async p=>{const {data}=await db.storage.from("booth-private").createSignedUrl(p,300);return data?.signedUrl||null}));
 const photos=(await sign(s.photo_paths||[])).filter(Boolean);const videos=(await sign(s.video_paths||[])).filter(Boolean);
 let gallery=null;if(s.status==="complete"){const g=await galleryLinks(db,s);gallery=g}
 return NextResponse.json({session:s,photos,videos,gallery});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to load session"},{status:500})}}
async function galleryLinks(db:any,s:any){const [a]=await db.storage.from("booth-private").createSignedUrl(s.static_path,3600);const [v]=await db.storage.from("booth-private").createSignedUrl(s.live_path,3600);const url=`${process.env.NEXT_PUBLIC_SITE_URL}/gallery/${s.gallery_token}`;return {url,staticUrl:a?.signedUrl,videoUrl:v?.signedUrl}}
