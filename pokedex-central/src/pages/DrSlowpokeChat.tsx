import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Trash2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/lib/i18n";
import { slowpokeApi } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

import drNormal from "@/assets/DrSlowpoke.png";
import drThinking from "@/assets/Dr.Pensando.png";
import drSleeping from "@/assets/Dr.Durmiendo.png";
import drGreeting from "@/assets/Dr.Saludando.png";

type Pose = "normal" | "thinking" | "sleeping" | "greeting";

const WELCOME_MESSAGES: Record<string, string> = {
  en: "Hello, trainer! I'm Dr. Slowpoke, your Pokémon professor. Ask me anything about Pokémon — types, moves, strategies, lore, you name it!",
  es: "¡Hola, entrenador! Soy el Dr. Slowpoke, tu profesor Pokémon. Pregúntame lo que quieras sobre Pokémon: tipos, movimientos, estrategias, lore...",
  fr: "Bonjour, dresseur ! Je suis le Dr. Slowpoke, votre professeur Pokémon. Posez-moi n'importe quelle question sur les Pokémon !",
  ja: "こんにちは、トレーナー！ヤドン博士です。ポケモンについて何でも聞いてください！",
};

export default function DrSlowpokeChat() {
  const { t, lang } = useLanguage();
  const ct = t.chat;
  const { token, user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: WELCOME_MESSAGES[lang] ?? WELCOME_MESSAGES.en },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pose, setPose] = useState<Pose>("greeting");
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (token) {
      slowpokeApi(token).getHistory().then((hist) => {
        if (hist && hist.length > 0) {
          setMessages(hist as ChatMessage[]);
          setPose("normal");
        }
      }).catch(() => {});
    }
  }, [token]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Idle pose: after a few seconds without activity, Slowpoke goes to sleep
  useEffect(() => {
    if (loading) return;
    const idle = setTimeout(() => setPose("sleeping"), 15000);
    return () => clearTimeout(idle);
  }, [messages, loading]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;
    setInput("");
    setError(null);

    const userMsg: ChatMessage = { role: "user", content: text };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setLoading(true);
    setPose("thinking");

    try {
      const res = await slowpokeApi(token).chat(updated, lang);
      setMessages([...updated, { role: "assistant", content: res.reply }]);
      setPose("normal");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg === "NO_API_KEY") {
        setError(ct.noKey);
      } else {
        setError(ct.error);
      }
      setPose("sleeping");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = () => {
    if (token) {
      slowpokeApi(token).clearHistory().catch(() => {});
    }
    setMessages([{ role: "assistant", content: WELCOME_MESSAGES[lang] ?? WELCOME_MESSAGES.en }]);
    setError(null);
    setPose("greeting");
    textareaRef.current?.focus();
  };

  const poseImg: Record<Pose, string> = {
    normal: drNormal,
    thinking: drThinking,
    sleeping: drSleeping,
    greeting: drGreeting,
  };

  return (
    <div className="flex flex-col" style={{ height: "calc(100vh - 4rem)" }}>
      {/* Header */}
      <div className="border-b border-border bg-card/90 backdrop-blur-sm shrink-0">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="relative shrink-0">
            <motion.img
              key={pose}
              src={poseImg[pose]}
              alt="Dr. Slowpoke"
              className="w-14 h-14 object-contain drop-shadow"
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.25 }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-lg font-bold text-foreground leading-tight">{ct.title}</h1>
            <p className="text-xs text-muted-foreground">{ct.subtitle}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="gap-1.5 text-muted-foreground hover:text-foreground shrink-0"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline text-xs">{ct.clear}</span>
          </Button>
        </div>
      </div>

      {/* Messages — scrollable */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-5 flex flex-col gap-3">
          <AnimatePresence initial={false}>
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-2.5 ${
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {msg.role === "assistant" && (
                  <img
                    src={drNormal}
                    alt="Dr. Slowpoke"
                    className="w-8 h-8 rounded-full object-contain bg-pink-100 dark:bg-pink-950/40 border border-border p-0.5 shrink-0 self-end"
                  />
                )}
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-blue-500 to-pink-500 text-white rounded-br-none shadow-sm border-none"
                      : "bg-card border border-border text-foreground rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.content}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Loading */}
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex gap-2.5"
            >
              <img
                src={drThinking}
                alt="thinking"
                className="w-8 h-8 rounded-full object-contain bg-pink-100 dark:bg-pink-950/40 border border-border p-0.5 shrink-0 self-end"
              />
              <div className="bg-card border border-border rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground animate-bounce [animation-delay:300ms]" />
              </div>
            </motion.div>
          )}

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-start gap-2 text-sm text-pink-500 bg-pink-500/10 border border-pink-500/20 rounded-xl px-4 py-3"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              {error}
            </motion.div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <div className="shrink-0 border-t border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-3xl mx-auto px-4 py-3 flex gap-2 items-end">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setPose("normal");
            }}
            onKeyDown={handleKeyDown}
            placeholder={ct.placeholder}
            className="resize-none min-h-[44px] max-h-[140px] text-sm flex-1 focus-visible:ring-blue-500"
            rows={1}
            disabled={loading}
          />
          <Button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            size="icon"
            className="bg-gradient-to-r from-blue-500 to-pink-500 hover:from-blue-600 hover:to-pink-600 text-white border-none h-11 w-11 shrink-0"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
