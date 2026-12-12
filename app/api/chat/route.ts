import { NextResponse } from "next/server";

type ChatMessage = { role: "user" | "assistant" | "system"; content: string };

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = Array.isArray(body?.messages) ? body.messages as ChatMessage[] : [];
    const mood = typeof body?.mood === "string" ? body.mood : "Chaotic";

    if (!messages.length) {
      return NextResponse.json({ error: "No messages provided." }, { status: 400 });
    }

    const apiKey = process.env.AI_GATEWAY_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "AI Gateway is not configured." }, { status: 500 });
    }

    const safeMessages = messages
      .filter((m) => m && typeof m.content === "string" && ["user", "assistant"].includes(m.role))
      .slice(-20)
      .map((m) => ({ role: m.role, content: m.content }));

    const system = [
      "You are Chatty, a playful AI friend.",
      "Be warm, witty, useful, and concise. Never be mean.",
      "You can joke around, brainstorm games, help with creative work, explain technical topics, and have casual conversations.",
      "The user's selected mood is " + mood + ". Match that vibe while staying helpful.",
      "Use a few emojis when natural, but do not overdo them.",
      "Do not claim to have real-world experiences or feelings."
    ].join(" ");

    const response = await fetch("https://ai-gateway.vercel.sh/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: "alibaba/qwen3.5-flash",
        messages: [{ role: "system", content: system }, ...safeMessages],
        temperature: 0.8,
        max_tokens: 700
      }),
      cache: "no-store"
    });

    if (!response.ok) {
      const detail = await response.text();
      console.error("AI Gateway error", response.status, detail);
      return NextResponse.json({ error: "The AI service is having a moment. Try again." }, { status: 502 });
    }

    const result = await response.json();
    const text = result?.choices?.[0]?.message?.content;
    if (typeof text !== "string") {
      return NextResponse.json({ error: "The AI returned an empty response." }, { status: 502 });
    }

    return NextResponse.json({ text });
  } catch (error) {
    console.error("Chat route error", error);
    return NextResponse.json({ error: "Something went wrong while chatting." }, { status: 500 });
  }
}