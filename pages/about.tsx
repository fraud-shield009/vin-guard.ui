import Head from "next/head";
import Link from "next/link";
import { useState } from "react";

export default function AboutPage() {
  const [partnerEmail, setPartnerEmail] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [joined, setJoined] = useState(false);

  function onPartnerSubmit(e: React.FormEvent) {
    e.preventDefault();
    // TODO: send to /api/partners
    setSent(true);
  }
  function onJoin(e: React.FormEvent) {
    e.preventDefault();
    // TODO: send to /api/subscribe
    setJoined(true);
  }

  return (
    <>
      <Head><title>About • VIN Fraud Shield</title></Head>

      <main className="page">
        <section className="shell">
          {/* HERO */}
          <div className="hero">
            <h1 className="title">About VIN Fraud Shield</h1>
            <p className="subtitle">
              We protect vehicle buyers and owners from hidden risks with real-time VIN checks,
              ongoing monitoring, and proactive alerts — across cars, trucks, motorcycles, boats,
              ATVs, snowmobiles and more.
            </p>
            <div className="metrics">
              <div><strong>200+</strong><span>Checks logged</span></div>
              <div><strong>7</strong><span>Vehicle categories</span></div>
              <div><strong>24/7</strong><span>API monitoring</span></div>
            </div>
            <div className="ctaRow">
              <Link className="primary" href="/">Try a VIN check</Link>
              <a className="secondary" href="#partners">Partner with us</a>
            </div>
          </div>

          {/* FEATURES */}
          <div className="cards">
            <div className="card">
              <h3>Instant VIN decoding</h3>
              <p>Fast, normalized results from authoritative sources for clean, consistent data.</p>
            </div>
            <div className="card">
              <h3>Ongoing monitoring</h3>
              <p>Subscribe a VIN to alerts. If something changes, we notify the owner instantly.</p>
            </div>
            <div className="card">
              <h3>Dealers & insurers</h3>
              <p>Integrations and dashboards for bulk lookups, analytics, and flag resolution.</p>
            </div>
          </div>

          {/* PARTNERS */}
          <div id="partners" className="card split">
            <div>
              <h2>Dealerships & Insurers</h2>
              <p>Let’s pilot VIN Fraud Shield with your team. Get early access pricing and a dedicated manager.</p>
              {!sent ? (
                <form onSubmit={onPartnerSubmit} className="row">
                  <input
                    type="email"
                    placeholder="Work email"
                    value={partnerEmail}
                    onChange={e=>setPartnerEmail(e.target.value)}
                    required
                  />
                  <button className="primary" type="submit">Request a pilot</button>
                </form>
              ) : (
                <p className="ok">Thanks — we’ll contact you shortly.</p>
              )}
            </div>
            <ul className="bullets">
              <li>Bulk VIN lookups</li>
              <li>Webhooks & API</li>
              <li>Fraud flags dashboard</li>
              <li>Role-based access</li>
            </ul>
          </div>

          {/* NEWSLETTER */}
          <div className="card row">
            {!joined ? (
              <>
                <h3>Stay in the loop</h3>
                <form onSubmit={onJoin} className="row">
                  <input
                    type="email"
                    placeholder="Your email"
                    value={newsletterEmail}
                    onChange={e=>setNewsletterEmail(e.target.value)}
                    required
                  />
                  <button className="secondary" type="submit">Join newsletter</button>
                </form>
              </>
            ) : (
              <p className="ok">Great — you’re on the list!</p>
            )}
          </div>

          <Link className="secondary" href="/">← Back home</Link>
        </section>
      </main>

      <style jsx>{`
        .hero { display: grid; gap: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); padding: 20px; border-radius: 16px; }
        .metrics { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 10px; text-align: center; }
        .metrics div { background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 10px; }
        .metrics strong { font-size: 20px; display: block; }
        .cards { display: grid; grid-template-columns: 1fr; gap: 12px; margin-top: 16px; }
        @media (min-width: 860px) { .cards { grid-template-columns: repeat(3, 1fr); } }
        .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 16px; }
        .split { display: grid; gap: 16px; grid-template-columns: 1.2fr 0.8fr; align-items: start; }
        @media (max-width: 800px) { .split { grid-template-columns: 1fr; } }
        .bullets { display: grid; gap: 6px; padding-left: 18px; list-style: disc; }
        .ctaRow, .row { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; }
        input { background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.15); border-radius: 10px; padding: 10px 12px; color: #e6edf3; }
        .ok { color: #9be59b; }
      `}</style>
    </>
  );
}

