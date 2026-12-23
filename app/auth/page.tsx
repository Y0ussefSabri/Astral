"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Eye, LockKeyhole, Mail } from "lucide-react";

type AuthResponse = { user?: { name: string; role: "STUDENT" | "ADMIN" }; error?: string };

export default function Auth() {
  const [register, setRegister] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(""); setLoading(true);
    const form = new FormData(event.currentTarget);
    const payload = { name: String(form.get("name") || ""), email: String(form.get("email") || ""), password: String(form.get("password") || "") };
    const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json().catch(() => ({})) as AuthResponse;
    setLoading(false);
    if (!response.ok) { setMessage(data.error || "Something went wrong. Please try again."); return; }
    setMessage(`Signed in as ${data.user?.role === "ADMIN" ? "Admin" : "Student"}.`);
    setSubmitted(true);
  }

  return <main className="auth-page">
    <section className="auth-art"><Link href="/" className="brand"><span className="brand-star">✦</span> astral</Link><div><p className="eyebrow">A BRIGHTER WAY TO GROW</p><h1>Learn the skills.<br/><em>Own your story.</em></h1><p>Join millions of curious people building the future, one lesson at a time.</p></div><span className="auth-orb one"/><span className="auth-orb two"/></section>
    <section className="auth-form-wrap"><Link href="/" className="mobile-brand brand"><span className="brand-star">✦</span> astral</Link>
      {submitted ? <div className="success"><span>✓</span><h2>You’re signed in.</h2><p>{message} Your secure session is stored in an HTTP-only cookie.</p><Link href="/" className="button primary">Go to Astral <ArrowRight size={18}/></Link></div> :
      <form onSubmit={submit}><p className="eyebrow dark">WELCOME TO ASTRAL</p><h2>{register ? "Create your account." : "Welcome back."}</h2><p className="form-intro">{register ? "Your next chapter starts here." : "Sign in to pick up where you left off."}</p>
        {register && <label>Name<input name="name" required minLength={2} maxLength={80} placeholder="Your name"/></label>}
        <label>Email address<span className="input-icon"><Mail size={17}/><input name="email" required type="email" autoComplete="email" placeholder="you@example.com"/></span></label>
        <label>Password<span className="input-icon"><LockKeyhole size={17}/><input name="password" required type="password" autoComplete={register ? "new-password" : "current-password"} minLength={8} maxLength={128} placeholder="At least 8 characters"/><Eye size={17}/></span></label>
        {!register && <a href="#forgot" className="forgot">Forgot password?</a>}
        {message && <p className="form-error" role="alert">{message}</p>}
        <button className="auth-submit" disabled={loading}>{loading ? "Please wait…" : register ? "Create account" : "Sign in"} <ArrowRight size={18}/></button>
        <p className="switch">{register ? "Already have an account?" : "New to Astral?"} <button type="button" onClick={() => { setRegister(!register); setMessage(""); }}>{register ? "Sign in" : "Create one"}</button></p><p className="terms">By continuing, you agree to Astral’s terms and privacy policy.</p>
      </form>}
    </section>
  </main>;
}
