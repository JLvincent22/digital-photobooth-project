 "use client";
import { useEffect,useRef,useState } from "react";
import { Camera,RefreshCw,SwitchCamera,Video,CheckCircle2 } from "lucide-react";
export default function Remote({params}:{params:Promise<{code:string}>}) {
 const [code,setCode]=useState("");const [session,setSession]=useState<any>(null);const [stream,setStream]=useState<MediaStream|null>(null);const [facing,setFacing]=useState<"user"|"environment">("user");
 const [busy,setBusy]=useState(false);const [retake,setRetake]=useState(false);const [message,setMessage]=useState("Connect your camera to begin.");const [shot,setShot]=useState(0);const [count,setCount]=useState<number|null>(null);
 const videoRef=useRef<HTMLVideoElement>(null);const recorderRef=useRef<MediaRecorder|null>(null);
 useEffect(()=>{params.then(p=>setCode(p.code));},[params]);
 useEffect(()=>{if(!code)return;fetch(`/api/pair/${code}`).then(r=>r.json()).then(d=>{if(d.session)setSession(d.session);else setMessage(d.error||"Pairing code is invalid.")});},[code]);
 useEffect(()=>{if(videoRef.current&&stream)videoRef.current.srcObject=stream;},[stream]);
 async function connect(){try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:1920},height:{ideal:1080}},audio:true});setStream(s);setMessage("Camera connected. Frame your pose!");}catch(e){setMessage("Camera permission was denied or the camera is unavailable. Allow camera and microphone access, then retry.")}}
 async function switchCam(){stream?.getTracks().forEach(t=>t.stop());const next=facing==="user"?"environment":"user";setFacing(next);try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:next,width:{ideal:1920}},audio:true});setStream(s);setMessage("Camera switched.");}catch{setMessage("Unable to switch camera on this device.")}}
 async function capture(){if(!videoRef.current||!stream||busy)return;setBusy(true);try{
   for(let n=3;n>0;n--){setCount(n);await new Promise(r=>setTimeout(r,800));}setCount(null);
   const v=videoRef.current;const c=document.createElement("canvas");c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d")!.drawImage(v,0,0);const blob:Blob=await new Promise(resolve=>c.toBlob(b=>resolve(b!),"image/jpeg",.94));
   const chunks:BlobPart[]=[];let recorder:MediaRecorder|null=null;
   if(typeof MediaRecorder!=="undefined"&&stream.getAudioTracks().length>=0){const mime=MediaRecorder.isTypeSupported("video/webm;codecs=vp9")?"video/webm;codecs=vp9":"video/webm";recorder=new MediaRecorder(stream,{mimeType:mime});recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};recorder.start();await new Promise(r=>setTimeout(r,3500));recorder.stop();await new Promise(r=>{recorder!.onstop=()=>r(null)});}
   const targetIndex=retake?Math.max(0,shot-1):shot;const form=new FormData();form.append("photo",blob,`pose-${targetIndex+1}.jpg`);if(chunks.length)form.append("video",new Blob(chunks,{type:"video/webm"}),`pose-${targetIndex+1}.webm`);form.append("index",String(targetIndex));
   const res=await fetch(`/api/sessions/${session.id}/capture`,{method:"POST",body:form});const data=await res.json();if(!res.ok)throw new Error(data.error||"Upload failed");
   if(!retake)setShot(s=>Math.min(3,s+1));setRetake(false);setMessage(`Pose ${targetIndex+1} ${retake?"replaced":"received"}! ${targetIndex<2?"Get ready for the next pose.":"All three poses captured. Return to the booth screen."}`);
  }catch(e){setMessage(e instanceof Error?e.message:"Capture failed")}finally{setCount(null);setBusy(false)}}
 return <main className="shell" style={{maxWidth:650}}><header className="topbar"><div className="brand"><div className="brandmark"><Camera/></div>BOOTH CAMERA</div><span className="pill">PAIR {code}</span></header>
 <section className="panel"><div className="eyebrow">Your phone is the camera</div><h2>Get into position</h2><div className="camera-frame" style={{marginTop:16}}>{stream?<video ref={videoRef} autoPlay playsInline muted/>:<div className="camera-placeholder"><Camera size={38}/><p>Connect your phone camera to see a live preview.</p></div>}{count!==null&&<div className="countdown" style={{position:"absolute"}}>{count}</div>}</div>
 <p className="status">{message}</p><div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{!stream?<button className="primary" onClick={connect}>CONNECT CAMERA</button>:<><button className="primary" onClick={capture} disabled={busy||shot>=3&&!retake}>{busy?"CAPTURING…":`CAPTURE POSE ${retake?shot:shot+1} / 3`}</button>{shot>0&&<button className="secondary" onClick={()=>setRetake(true)} disabled={busy}>RETAKE LAST</button>}<button className="secondary" onClick={switchCam}><RefreshCw size={15}/> SWITCH CAMERA</button></>}</div>
 <div style={{marginTop:18}} className="notice">Each pose saves a full-resolution still photo and a short real video clip. Keep the phone steady while recording. Your browser may ask for camera and microphone permission.</div>
 <p className="muted" style={{marginTop:18}}>Photos received: {shot}/3. Use RETAKE LAST to replace your most recent pose before finishing.</p>
 </section><div className="footer">Keep this page open until all poses have uploaded.</div></main>;
}
