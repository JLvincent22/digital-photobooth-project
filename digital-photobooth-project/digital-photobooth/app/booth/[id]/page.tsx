 "use client";
import { useEffect,useMemo,useRef,useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import { ArrowLeft,Camera,RefreshCw,Download,Printer,Smartphone,CheckCircle2 } from "lucide-react";

type Session={id:string;pair_code:string;gallery_token:string;template:string;status:string;photo_paths:string[];video_paths:string[];expires_at:string|null};
export default function Booth({params}:{params:Promise<{id:string}>}) {
  const [id,setId]=useState(""); const [session,setSession]=useState<Session|null>(null);
  const [qr,setQr]=useState(""); const [galleryQr,setGalleryQr]=useState("");
  const [busy,setBusy]=useState(false); const [err,setErr]=useState(""); const [gallery,setGallery]=useState<any>(null);
  const [photos,setPhotos]=useState<string[]>([]); const [videos,setVideos]=useState<string[]>([]);
  const [count,setCount]=useState(3); const [countdown,setCountdown]=useState<number|null>(null);
  const [active,setActive]=useState(false); const [preview,setPreview]=useState(false);
  const pollRef=useRef<any>(null);
  useEffect(()=>{params.then(p=>setId(p.id));},[params]);
  useEffect(()=>{if(!id)return;let alive=true;const load=async()=>{const r=await fetch(`/api/sessions/${id}`);if(r.ok){const d=await r.json();if(alive){setSession(d.session);setPhotos(d.photos||[]);setVideos(d.videos||[]);if(d.gallery){setGallery(d.gallery);setGalleryQr(await QRCode.toDataURL(d.gallery.url,{width:240,margin:1}));}}}};load();pollRef.current=setInterval(load,2500);return()=>{alive=false;clearInterval(pollRef.current)};},[id]);
  useEffect(()=>{if(session?.pair_code){QRCode.toDataURL(`${location.origin}/remote/${session.pair_code}`,{width:240,margin:1}).then(setQr)}},[session?.pair_code]);
  const completed=!!gallery;
  async function finish(){setBusy(true);setErr("");try{const r=await fetch(`/api/sessions/${id}/complete`,{method:"POST"});const d=await r.json();if(!r.ok)throw new Error(d.error);setGallery(d.gallery);setGalleryQr(await QRCode.toDataURL(d.gallery.url,{width:240,margin:1}));}catch(e){setErr(e instanceof Error?e.message:"Unable to complete session")}finally{setBusy(false)}}
  async function retake(index:number){setErr("Retakes are made from the phone controller. Open the pairing link and capture the pose again.");}
  const templateImg=session?.template==="year-end"?"/templates/year-end.webp":"/templates/booth-day.webp";
  return <main className="shell"><header className="topbar"><Link href="/" style={{textDecoration:"none",color:"inherit"}} className="brand"><div className="brandmark"><Camera/></div>BOOTH DAY</Link><span className="pill">{completed?"SESSION COMPLETE":"LIVE SESSION"}</span></header>
  {!session?<section className="section">Loading your booth session…</section>:<><div className="workspace">
    <section className="panel"><div className="eyebrow">Step 1 · Connect the camera</div><h2>Scan with your smartphone</h2><p className="muted">Open your phone camera, scan this QR code, and tap the link. Keep this booth screen open while capturing.</p><div className="qr-box">{qr&&<img src={qr} alt="Phone pairing QR code"/>}<div><b>Pairing code: {session.pair_code}</b></div><div className="status">Phone and booth must both have internet access. Use HTTPS in production.</div></div>
    <div style={{marginTop:18}} className="notice">The phone is the camera controller. Allow camera and microphone permissions on the phone for still photos and real motion clips.</div>
    <div style={{marginTop:20}}><h2>Captured poses</h2><div className="photo-grid">{[0,1,2].map(i=><div className="photo-thumb" key={i}>{photos[i]?<img src={photos[i]} alt={`Pose ${i+1}`}/>:<div style={{height:"100%",display:"grid",placeItems:"center",color:"#aaa"}}>Pose {i+1}</div>}<span>{photos[i]?"Captured":`Waiting ${i+1}`}</span></div>)}</div><p className="muted">Received {photos.length} of 3 photos · {videos.length} motion clips</p></div>
    </section>
    <section className="panel"><div className="eyebrow">Step 2 · Your keepsake</div><h2>Photostrip preview</h2><div className="preview-wrap"><img src={templateImg} alt="Selected photostrip design preview"/></div><p className="muted">The selected artwork is shown here. Your final image is composed with the captured photos when the session is completed.</p>
    <button className="primary" style={{width:"100%",marginTop:10}} onClick={finish} disabled={busy||photos.length<3||completed}>{busy?"Generating…":"FINISH & GENERATE FILES"}</button>{err&&<p style={{color:"#b43b50",fontSize:12}}>{err}</p>}
    </section></div>
    {completed&&<section className="section"><div className="eyebrow">Step 3 · Share and download</div><h2>Your gallery is ready</h2><div className="workspace"><div className="qr-box"><img src={galleryQr} alt="Gallery QR code"/><b>Scan to retrieve your files</b><p className="muted">Files expire at {new Date(session.expires_at!).toLocaleString()}</p><a className="secondary" href={gallery.url} target="_blank">OPEN GALLERY</a></div><div><p className="muted">The gallery includes separate downloads for your static photostrip and recorded motion version.</p><a className="primary" href={gallery.staticUrl} download>DOWNLOAD PHOTO</a> <a className="secondary" href={gallery.videoUrl} download>DOWNLOAD LIVE VIDEO</a><button className="secondary" onClick={()=>window.print()}><Printer size={15}/> PRINT</button></div></div></section>}
  </>}
  <div className="footer">Session data is temporary and is scheduled for deletion four hours after completion.</div></main>;
}
