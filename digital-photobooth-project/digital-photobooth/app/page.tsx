 "use client";
import { useState } from "react";
import { Camera, QrCode, Sparkles, ShieldCheck, Printer, ArrowRight, Heart } from "lucide-react";
import Link from "next/link";

type Template = "booth-day" | "year-end";
export default function Home() {
  const [template,setTemplate] = useState<Template>("booth-day");
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState("");
  async function start() {
    setBusy(true); setMessage("");
    try {
      const r = await fetch("/api/sessions",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({template,photoCount:3})});
      const data = await r.json();
      if(!r.ok) throw new Error(data.error || "Could not start session");
      location.href = `/booth/${data.id}`;
    } catch(e) { setMessage(e instanceof Error ? e.message : "Something went wrong"); setBusy(false); }
  }
  return <main className="shell">
    <header className="topbar"><div className="brand"><div className="brandmark"><Camera size={21}/></div><span>BOOTH DAY</span></div><nav className="navlinks"><a href="#how">HOW IT WORKS</a><Link href="/admin">ADMIN</Link></nav></header>
    <section className="hero">
      <div><div className="eyebrow">A little moment, beautifully kept</div><h1>Strike a pose.<br/><span style={{color:"#b56bb0"}}>Keep the memory.</span></h1>
        <p>Your own digital photobooth experience. Connect a phone, capture three fun poses, and take home a beautifully designed photostrip and a real motion keepsake.</p>
        <div className="hero-actions"><button className="primary" onClick={start} disabled={busy}>{busy?"Preparing booth…":"START PHOTOBOOTH"} <ArrowRight size={16}/></button><a className="secondary" href="#designs">CHOOSE A DESIGN</a></div>
        {message && <p style={{color:"#b43b50"}}>{message}</p>}
        <div style={{display:"flex",gap:18,marginTop:24,flexWrap:"wrap"}}><span className="muted"><ShieldCheck size={14} style={{display:"inline",verticalAlign:"middle"}}/> Private 4-hour gallery</span><span className="muted"><QrCode size={14} style={{display:"inline",verticalAlign:"middle"}}/> QR sharing</span></div>
      </div>
      <div id="designs"><div className="eyebrow" style={{marginBottom:12}}>Choose your photostrip design</div><div className="template-grid">
        <button className={`template-card ${template==="booth-day"?"selected":""}`} onClick={()=>setTemplate("booth-day")}><img src="/templates/booth-day.webp" alt="Booth Day pink and purple photostrip template"/><strong>Booth Day</strong><small>Pastel • Pink • Purple</small></button>
        <button className={`template-card ${template==="year-end"?"selected":""}`} onClick={()=>setTemplate("year-end")}><img src="/templates/year-end.webp" alt="Year End green and burgundy photostrip template"/><strong>Year End</strong><small>Vintage • Green • Burgundy</small></button>
      </div><p className="mobile-note">The uploaded reference artwork is included in the project as the starting design template.</p></div>
    </section>
    <section className="section" id="how"><div className="eyebrow">The experience</div><h2>From camera to keepsake in a few steps</h2><div className="step-row">
      <div className="step"><Camera size={20}/><b>Connect your phone</b><span>Scan a private pairing QR code and allow camera access.</span></div>
      <div className="step"><Sparkles size={20}/><b>Capture your poses</b><span>Countdowns, live clips, previews, and retakes.</span></div>
      <div className="step"><Heart size={20}/><b>Get both versions</b><span>Download a still photostrip and a real-motion video.</span></div>
      <div className="step"><Printer size={20}/><b>Print or share</b><span>Print at the booth or scan a gallery QR code.</span></div>
    </div></section>
    <div className="footer">Made for moments worth keeping · Tagumpay National High School SSLG</div>
  </main>;
}
