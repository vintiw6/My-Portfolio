"use client";

import React, { useState } from "react";
import { profile } from "@/lib/data";

export function Contact() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (subject) q.set("subject", subject);
    if (body) q.set("body", body);
    window.location.href = `mailto:${profile.email}?${q.toString().replace(/\+/g, "%20")}`;
  };

  return (
    <form onSubmit={send} className="contact">
      <input
        className="field"
        value={subject}
        onChange={(e) => setSubject(e.target.value)}
        aria-label="Subject"
        placeholder="Subject"
      />
      <textarea
        className="field contact__body"
        aria-label="Message"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Your message. Send opens your mail app."
      />
      <div className="actions">
        <button type="submit" className="btn btn--primary">
          Send
        </button>
        <a className="btn" href={profile.linkedin} target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a className="btn" href={profile.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
      </div>
    </form>
  );
}
