import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
function code(){return Math.random().toString(36).slice(2,8).toUpperCase()}
function token(){return crypto.randomUUID().replaceAll("-","")+crypto.randomUUID().replaceAll("-","")}
export async function POST(req:Request){
 try{const body=await req.json();const db=supabaseAdmin();const id=crypto.randomUUID();const pair_code=code();const gallery_token=token();
 const {data,error}=await db.from("booth_sessions").insert({id,pair_code,gallery_token,template:body.template==="year-end"?"year-end":"booth-day",photo_count:3,status:"active",photo_paths:[],video_paths:[]}).select().single();
 if(error)throw error;return NextResponse.json({id:data.id});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Session creation failed"}, {status:500})}
}
