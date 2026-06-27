"use client";

import { useState, useRef, useEffect } from "react";

const STARTER_QUESTIONS = [
  "What faculties and engineering departments does LAUTECH have?",
  "What's the standard chapter structure for a final year project?",
  "Explain the difference between synchronous and induction motors",
];

function ModeTag({ mode }) {
  const isTutor = mode === "TUTOR";
  return (
    <span
      className="font-mono text-[10px] tracking-[0.12em] uppercase inline-block mb-2 px-1.5 py-0.5 rounded border"
      style={{
        color: isTutor ? "#FF5A1F" : "#5B8C8C",
        borderColor: isTutor ? "#FF5A1F" : "#5B8C8C",
      }}
    >
      {isTutor ? "Tutor · guided" : "Helper · direct"}
    </span>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    {
      role: "ai",
      mode: "TUTOR",
      text: "Welcome. I'm the LAUTECH study assistant — built to help with coursework, project structuring, and past-question review. Pick a mode below before you ask your first question.",
      sources: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState("TUTOR");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [attachedFile, setAttachedFile] = useState(null); // { name, text }
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);

  const SUPPORTED_TEXT_EXT = [".txt", ".md", ".csv", ".json"];

  async function handleFileSelect(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const isTextType =
      file.type.startsWith("text/") || SUPPORTED_TEXT_EXT.some((ext) => file.name.toLowerCase().endsWith(ext));

    if (!isTextType) {
      setError(
        `"${file.name}" looks like an image or a format I can't read yet (PDF/Word/photos need a paid vision upgrade — coming in a later tier). For now, upload .txt, .md, or .csv files, or paste the text directly into the chat.`
      );
      e.target.value = "";
      return;
    }

    if (file.size > 500_000) {
      setError("That file is a bit large — try a file under ~500KB, or paste the relevant section as text instead.");
      e.target.value = "";
      return;
    }

    const text = await file.text();
    setAttachedFile({ name: file.name, text });
    setError(null);
    e.target.value = "";
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  async function send(text) {
    const q = text.trim();
    if (!q || loading) return;

    const history = messages
      .filter((m) => m.role === "user" || m.role === "ai")
      .map((m) => ({ role: m.role === "ai" ? "assistant" : "user", content: m.text }));

    setMessages((m) => [
      ...m,
      { role: "user", text: q, attachmentName: attachedFile?.name },
    ]);
    setInput("");
    const fileToSend = attachedFile;
    setAttachedFile(null);
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: q,
          mode,
          history,
          attachedText: fileToSend?.text || "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }

      setMessages((m) => [
        ...m,
        {
          role: "ai",
          mode,
          text: data.answer,
          sources: (data.sources || []).map((s) => s.code),
          usedCodeExecution: data.usedCodeExecution,
        },
      ]);
    } catch (err) {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-ink text-paper font-sans flex flex-col">
      <header className="border-b border-border px-6 py-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-baseline gap-2.5">
          <span className="font-mono text-[11px] tracking-[0.15em] text-signal border border-signal px-1.5 py-0.5 rounded">
            LAUTECH
          </span>
          <h1 className="text-[17px] font-semibold tracking-tight">Study Assistant</h1>
        </div>

        <div className="flex border border-border rounded-md overflow-hidden font-mono text-[11px]">
          {["TUTOR", "HELPER"].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className="px-3.5 py-1.5 font-semibold tracking-wider transition-colors"
              style={{
                background: mode === m ? (m === "TUTOR" ? "#FF5A1F" : "#5B8C8C") : "transparent",
                color: mode === m ? "#10172A" : "#9AA4BC",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 flex flex-col min-w-0">
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-7 flex flex-col gap-5">
          {messages.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="flex justify-end">
                <div className="max-w-[70%] bg-panel rounded-[10px_10px_2px_10px] px-4 py-2.5 text-[14.5px] leading-relaxed">
                  {m.attachmentName && (
                    <div className="font-mono text-[10px] text-muted mb-1.5 flex items-center gap-1">
                      📎 {m.attachmentName}
                    </div>
                  )}
                  {m.text}
                </div>
              </div>
            ) : (
              <div key={i} className="flex max-w-[78%]">
                <div
                  className="pl-4 border-l-2"
                  style={{ borderColor: m.mode === "TUTOR" ? "#FF5A1F" : "#5B8C8C" }}
                >
                  {m.mode && <ModeTag mode={m.mode} />}
                  {m.usedCodeExecution && (
                    <span className="font-mono text-[10px] text-muted ml-1.5">⚙ computed, not estimated</span>
                  )}
                  <div className="text-[14.5px] leading-relaxed whitespace-pre-line text-[#EDE9DF]">
                    {m.text}
                  </div>
                  {m.sources && m.sources.length > 0 && (
                    <div className="mt-2.5 flex gap-1.5 flex-wrap">
                      {m.sources.map((s) => (
                        <span
                          key={s}
                          className="font-mono text-[10px] text-muted border border-border rounded px-1.5 py-0.5"
                        >
                          ↳ {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          )}

          {loading && (
            <div className="flex max-w-[78%]">
              <div
                className="pl-4 border-l-2 font-mono text-[12px] text-muted"
                style={{ borderColor: mode === "TUTOR" ? "#FF5A1F" : "#5B8C8C" }}
              >
                searching course material…
              </div>
            </div>
          )}

          {error && (
            <div className="text-[13px] text-signal font-mono border border-signal/40 rounded px-3 py-2 max-w-[78%]">
              {error}
            </div>
          )}

          {messages.length === 1 && (
            <div className="mt-2">
              <div className="font-mono text-[10px] tracking-[0.12em] text-muted mb-2.5 uppercase">
                Try asking
              </div>
              <div className="flex flex-col gap-2">
                {STARTER_QUESTIONS.map((sq) => (
                  <button
                    key={sq}
                    onClick={() => send(sq)}
                    className="text-left bg-panel border border-border rounded-lg px-3.5 py-2.5 text-[#C7CDE0] text-[13.5px]"
                  >
                    {sq}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-border px-6 py-4 flex flex-col gap-2.5">
          {attachedFile && (
            <div className="flex items-center justify-between bg-panel border border-border rounded-lg px-3 py-2 text-[12.5px] font-mono text-muted max-w-md">
              <span>📎 {attachedFile.name}</span>
              <button onClick={() => setAttachedFile(null)} className="text-signal ml-3">
                remove
              </button>
            </div>
          )}
          <div className="flex gap-2.5">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".txt,.md,.csv,.json,text/plain"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={loading}
              title="Attach a text document (.txt, .md, .csv)"
              className="bg-panel border border-border rounded-lg px-3.5 py-2.5 text-muted text-[15px] disabled:opacity-50"
            >
              📎
            </button>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Ask about a course, assignment, or project…"
              disabled={loading}
              className="flex-1 bg-panel border border-border rounded-lg px-3.5 py-2.5 text-[14px] text-paper outline-none font-sans"
            />
            <button
              onClick={() => send(input)}
              disabled={loading}
              className="bg-signal border-none rounded-lg px-5 py-2.5 text-ink font-bold text-[13px] font-mono tracking-wider disabled:opacity-50"
            >
              SEND
            </button>
          </div>
          <div className="font-mono text-[10px] text-muted">
            Supports .txt, .md, .csv for now. Photo/PDF upload coming in a future paid tier.
          </div>
        </div>
      </main>
    </div>
  );
}
