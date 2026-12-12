"use client";

import { FormEvent, useMemo, useState } from "react";

type Message = { role: "user" | "assistant"; content: string };

const starters = [
  { emoji: "🎮", title: "Make a game idea", text: "Give me a weird but actually fun game concept." },
  { emoji: "🧠", title: "Explain something", text: "Explain quantum computing like I am five." },
  { emoji: "✨", title: "Creative challenge", text: "Give me a 10-minute character design challenge." },
  { emoji: "🌀", title: "Go off the rails", text: "Tell me a completely unexpected story premise." }
];

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [mood, setMood] = useState("Chaotic");
  const [loading, setLoading] = useState(false);

  const welcome = useMemo(() => ({
    role: "assistant" as const,
    content: "Yo! I’m Chatty. 🎉 Give me a question, a terrible idea, a game concept, or literally anything you want to spiral into."
  }), []);

  async function sendMessage(text: string) {
    const clean = text.trim();
    if (!clean || loading) return;
    const next = [...messages, { role: "user" as const, content: clean }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, mood })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Chat request failed");
      setMessages([...next, { role: "assistant", content: data.text }]);
    } catch (error) {
      setMessages([...next, {
        role: "assistant",
        content: "Oops — my brain tripped over a cable. 😵 Try that again in a second."
      }]);
    } finally {
      setLoading(false);
    }
  }

  function submit(e: FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  function newChat() {
    setMessages([]);
    setInput("");
  }

  return (
    <main className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">✦</div>
          <div><strong>Chatty</strong><span>AI Playground</span></div>
        </div>

        <button className="new-chat" onClick={newChat}>＋ New chat</button>

        <div className="side-section">
          <div className="label">PERSONALITY</div>
          <button className="personality"><span>🧃</span><div><b>Chaotic Bestie</b><small>Helpful-ish • 100% vibes</small></div><span>⌄</span></button>
        </div>

        <div className="side-section">
          <div className="label">MOOD</div>
          <div className="moods">
            {["Chaotic", "Chill", "Nerdy"].map((item) => (
              <button key={item} className={mood === item ? "mood active" : "mood"} onClick={() => setMood(item)}>
                {item === "Chaotic" ? "⚡" : item === "Chill" ? "🌿" : "🔬"} {item}
              </button>
            ))}
          </div>
        </div>

        <div className="side-note">
          <span>💡</span>
          <div><b>Try anything.</b><p>Ideas, stories, coding, games, art prompts, dumb questions — all welcome.</p></div>
        </div>

        <div className="sidebar-footer">Made for curious humans · 2026</div>
      </aside>

      <section className="chat">
        <header className="topbar">
          <div className="mobile-brand"><span className="logo small">✦</span><b>Chatty</b></div>
          <div className="status"><i /> Online</div>
          <button className="ghost" onClick={newChat}>Clear</button>
        </header>

        <div className="conversation">
          {messages.length === 0 ? (
            <div className="hero">
              <div className="orb"><span>✦</span></div>
              <div className="eyebrow">YOUR CHAOTIC AI FRIEND</div>
              <h1>What are we<br /><em>getting into?</em></h1>
              <p>Ask something serious. Ask something silly. Or ask the question you would never Google.</p>
              <div className="starter-grid">
                {starters.map((s) => (
                  <button className="starter" key={s.title} onClick={() => void sendMessage(s.text)}>
                    <span className="starter-icon">{s.emoji}</span>
                    <span><b>{s.title}</b><small>{s.text}</small></span><span className="arrow">↗</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="messages">
              <div className="message assistant"><div className="avatar">✦</div><div><div className="bubble">{welcome.content}</div></div></div>
              {messages.map((m, i) => (
                <div className={m.role === "user" ? "message user" : "message assistant"} key={i}>
                  {m.role === "assistant" && <div className="avatar">✦</div>}
                  <div className="bubble">{m.content}</div>
                </div>
              ))}
              {loading && <div className="message assistant"><div className="avatar">✦</div><div className="bubble typing"><i/><i/><i/></div></div>}
            </div>
          )}
        </div>

        <div className="composer-wrap">
          <form className="composer" onSubmit={submit}>
            <textarea value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit(e); } }} placeholder="Message Chatty..." rows={1} />
            <button className="send" disabled={!input.trim() || loading} aria-label="Send message">↑</button>
          </form>
          <div className="composer-meta"><span>Shift + Enter for a new line</span><span>Chatty can make mistakes. Probably.</span></div>
        </div>
      </section>
    </main>
  );
}