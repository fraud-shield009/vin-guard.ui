import Head from "next/head";
import Link from "next/link";
import { useState } from "react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [reason, setReason] = useState("general");
  const [message, setMessage] = useState("");
  const [agree, setAgree] = useState(false);
  const [sent, setSent] = useState(false);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) return alert("Please agree to be contacted.");
    // TODO: wire this to your API route later (e.g., /api/contact)
    setSent(true);
  }

  return (
    <>
      <Head><title>Contact • VIN Fraud Shield</title></Head>

      <main className="page">
        <section className="shell">
          <h1 className="title">Contact us</h1>
          {!sent ? (
            <form className="card contactForm" onSubmit={onSubmit}>
              <div className="grid">
                <label>
                  <span>Name</span>
                  <input value={name} onChange={e=>setName(e.target.value)} required />
                </label>

                <label>
                  <span>Email</span>
                  <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
                </label>

                <label>
                  <span>Phone</span>
                  <input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+1 (___) ___-____" />
                </label>

                <label>
                  <span>Subject</span>
                  <input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="e.g., Partnership, Support…" />
                </label>

                <label>
                  <span>Reason</span>
                  <select value={reason} onChange={e=>setReason(e.target.value)}>
                    <option value="general">General question</option>
                    <option value="support">Customer support</option>
                    <option value="dealers">Dealership partnership</option>
                    <option value="insurers">Insurer partnership</option>
                    <option value="press">Press / Media</option>
                  </select>
                </label>
              </div>

              <label className="block">
                <span>Message</span>
                <textarea rows={6} value={message} onChange={e=>setMessage(e.target.value)} required />
              </label>

              <label className="agree">
                <input type="checkbox" checked={agree} onChange={e=>setAgree(e.target.checked)} />
                <span>I agree to be contacted about my inquiry.</span>
              </label>

              <div className="actions">
                <button className="primary" type="submit">Send</button>
                <Link className="secondary" href="/">← Back home</Link>
              </div>
            </form>
          ) : (
            <div className="card successBox">
              <h2>Thanks! 🎉</h2>
              <p>We received your message and will get back to you shortly.</p>
              <Link className="primary" href="/">Return home</Link>
            </div>
          )}
        </section>
      </main>

      {/* page-local styling (keeps your global styles intact) */}
      <style jsx>{`
        .card { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; padding: 16px; }
        .contactForm { display: grid; gap: 16px; }
        .grid { display: grid; gap: 12px; grid-template-columns: 1fr; }
        @media (min-width: 720px) { .grid { grid-template-columns: 1fr 1fr; } }
        label { display: grid; gap: 6px; font-size: 14px; }
        .block { grid-column: 1 / -1; }
        input, select, textarea {
          background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.15);
          border-radius: 10px; padding: 10px 12px; color: #e6edf3;
        }
        textarea { resize: vertical; }
        .agree { display: flex; align-items: center; gap: 10px; }
        .actions { display: flex; gap: 10px; justify-content: flex-end; }
        .successBox { display: grid; gap: 10px; text-align: center; }
      `}</style>
    </>
  );
}

