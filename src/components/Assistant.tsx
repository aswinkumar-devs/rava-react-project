import { useEffect, useMemo, useRef, useState } from "react";
import { Mic, MicOff, Send, Trash2, Volume2, Sun, Moon, Sparkles } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { askAssistant } from "@/lib/assistant.functions";

type Msg = { role: "user" | "assistant"; content: string; ts: number };

const SUGGESTIONS = [
  "What's the time?",
  "Solve 24 * 18 + 7",
  "Explain quantum entanglement simply",
  "Open YouTube",
  "Top 3 productivity tips",
  "Define serendipity",
];

export function Assistant() {
  const ask = useServerFn(askAssistant);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [speak, setSpeak] = useState(true);
  const recRef = useRef<any>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Theme
  useEffect(() => {
    const saved = localStorage.getItem("rava-theme") as "light" | "dark" | null;
    const init = saved ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    setTheme(init);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("rava-theme", theme);
  }, [theme]);

  // Load history
  useEffect(() => {
    try {
      const raw = localStorage.getItem("rava-history");
      if (raw) setMessages(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => {
    localStorage.setItem("rava-history", JSON.stringify(messages.slice(-50)));
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  // Speech recognition
  const SR = useMemo(() => {
    if (typeof window === "undefined") return null;
    return (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition || null;
  }, []);

  const toggleMic = () => {
    if (!SR) return alert("Speech recognition not supported in this browser. Try Chrome.");
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (e: any) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setInput((finalText + interim).trim());
    };
    rec.onend = () => {
      setListening(false);
      const text = finalText.trim();
      if (text) send(text);
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    setListening(true);
    rec.start();
  };

  const speakText = (text: string) => {
    if (!speak || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 1.02;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  };

  const send = async (raw?: string) => {
    const q = (raw ?? input).trim();
    if (!q || loading) return;
    setInput("");
    const userMsg: Msg = { role: "user", content: q, ts: Date.now() };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);
    try {
      const history = [...messages, userMsg].slice(-10).map(({ role, content }) => ({ role, content }));
      const res = await ask({ data: { query: q, history } });
      const reply = res.response || "...";
      setMessages((m) => [...m, { role: "assistant", content: reply, ts: Date.now() }]);
      speakText(reply);
      if ((res as any).action?.type === "open_url") {
        window.open((res as any).action.url, "_blank", "noopener,noreferrer");
      }
    } catch (e) {
      setMessages((m) => [...m, { role: "assistant", content: "Something went wrong.", ts: Date.now() }]);
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setMessages([]);
    window.speechSynthesis?.cancel();
  };

  const filteredSuggestions = useMemo(() => {
    const s = input.trim().toLowerCase();
    if (!s) return SUGGESTIONS.slice(0, 4);
    return SUGGESTIONS.filter((x) => x.toLowerCase().includes(s)).slice(0, 4);
  }, [input]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="blob animate-float" style={{ width: 480, height: 480, top: -120, left: -120, background: "var(--primary)" }} />
      <div className="blob animate-float-2" style={{ width: 520, height: 520, bottom: -160, right: -120, background: "var(--accent-glow)" }} />
      <div className="blob animate-float" style={{ width: 380, height: 380, top: "40%", right: "30%", background: "var(--primary-glow)" }} />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-3xl flex-col px-4 py-6">
        <header className="glass mb-4 flex items-center justify-between rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <h1 className="text-lg font-semibold tracking-tight">
              <span className="text-gradient">RAVA</span>
              <span className="ml-2 text-sm font-normal text-muted-foreground">voice assistant</span>
            </h1>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setSpeak((s) => !s)}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Toggle voice output"
              title={speak ? "Voice output on" : "Voice output off"}
            >
              <Volume2 className={`h-4 w-4 ${speak ? "" : "opacity-40"}`} />
            </button>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              onClick={clear}
              className="rounded-lg p-2 text-muted-foreground transition hover:bg-accent hover:text-foreground"
              aria-label="Clear chat"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </header>

        <div ref={scrollRef} className="glass flex-1 overflow-y-auto rounded-2xl p-4">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full glass p-5">
                <Sparkles className="h-8 w-8 text-primary" />
              </div>
              <h2 className="mb-2 text-2xl font-semibold">
                Hello, I'm <span className="text-gradient">RAVA</span>
              </h2>
              <p className="max-w-sm text-sm text-muted-foreground">
                Tap the mic and ask anything — facts, math, the time, or open a site.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {messages.map((m, i) => (
                <li
                  key={i}
                  className={`animate-fade-up flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "glass text-foreground"
                    }`}
                  >
                    {m.content}
                  </div>
                </li>
              ))}
              {loading && (
                <li className="flex justify-start">
                  <div className="glass flex items-center gap-1 rounded-2xl px-4 py-3">
                    <span className="typing-dot h-2 w-2 rounded-full bg-primary" />
                    <span className="typing-dot h-2 w-2 rounded-full bg-primary" style={{ animationDelay: "0.2s" }} />
                    <span className="typing-dot h-2 w-2 rounded-full bg-primary" style={{ animationDelay: "0.4s" }} />
                  </div>
                </li>
              )}
            </ul>
          )}
        </div>

        {filteredSuggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {filteredSuggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="glass rounded-full px-3 py-1.5 text-xs text-muted-foreground transition hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="glass mt-3 flex items-center gap-2 rounded-2xl p-2"
        >
          <button
            type="button"
            onClick={toggleMic}
            className={`grid h-11 w-11 place-items-center rounded-xl text-primary-foreground transition ${
              listening ? "animate-pulse-ring bg-primary" : "bg-primary/90 hover:bg-primary"
            }`}
            aria-label="Toggle microphone"
          >
            {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={listening ? "Listening…" : "Ask RAVA anything…"}
            className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="grid h-11 w-11 place-items-center rounded-xl bg-foreground text-background transition disabled:opacity-40"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          Voice powered by your browser • Answers via Lovable AI
        </p>
      </div>
    </div>
  );
}