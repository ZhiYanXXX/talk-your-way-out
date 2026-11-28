"use client";

import { useState, useRef, useEffect } from "react";
import { LEVELS, LangCode } from "@/app/lib/levels";

interface Message {
  role: "user" | "model";
  text: string;
  innerThought?: string;
  trustChange?: number;
}

const UI_TEXT: Record<
  LangCode,
  {
    aiLangName: string;
    label: string;
    appTitle: string;
    turnsLeft: string;
    trustLabel: string;
    thoughtSuffix: string;
    thinking: string;
    placeholder: string;
    gameOverPlaceholder: string;
    send: string;
    share: string;
    copied: string;
    playAgain: string;
    nextLevel: string;
  }
> = {
  en: {
    aiLangName: "English",
    label: "EN",
    appTitle: "Talk Your Way Out",
    turnsLeft: "Turns",
    trustLabel: "Trust",
    thoughtSuffix: "'s inner thought:",
    thinking: "is judging your excuse...",
    placeholder: "Type your excuse...",
    gameOverPlaceholder: "Game Over! Try again or pick another level.",
    send: "Send",
    share: "📋 Share",
    copied: "✅ Copied!",
    playAgain: "🔄 Retry",
    nextLevel: "➡️ Next Level",
  },
  zh: {
    aiLangName: "Simplified Chinese",
    label: "中文",
    appTitle: "嘴炮求生",
    turnsLeft: "剩余回合",
    trustLabel: "信任值",
    thoughtSuffix: " 的内心独白：",
    thinking: "正在审视你的离谱借口...",
    placeholder: "输入你的瞎掰理由...",
    gameOverPlaceholder: "本局结束！点击重玩或切换关卡",
    send: "发送",
    share: "📋 复制战绩",
    copied: "✅ 已复制！",
    playAgain: "🔄 再玩一次",
    nextLevel: "➡️ 下一关",
  },
  ja: {
    aiLangName: "Japanese",
    label: "日本語",
    appTitle: "口八丁サバイバル",
    turnsLeft: "残りターン",
    trustLabel: "信頼度",
    thoughtSuffix: "の心の声：",
    thinking: "が言い訳を吟味している...",
    placeholder: "説得する言い訳を入力...",
    gameOverPlaceholder: "終了！リトライか別のレベルを選択",
    send: "送信",
    share: "📋 シェア",
    copied: "✅ コピー完了",
    playAgain: "🔄 もう一度",
    nextLevel: "➡️ 次のレベル",
  },
  es: {
    aiLangName: "Spanish",
    label: "ES",
    appTitle: "Sálvate Hablando",
    turnsLeft: "Turnos",
    trustLabel: "Confianza",
    thoughtSuffix: " piensa:",
    thinking: "está juzgando tu excusa...",
    placeholder: "Escribe tu excusa...",
    gameOverPlaceholder: "¡Fin! Reintenta o cambia de nivel.",
    send: "Enviar",
    share: "📋 Compartir",
    copied: "✅ ¡Copiado!",
    playAgain: "🔄 Reintentar",
    nextLevel: "➡️ Siguiente",
  },
};

export default function Home() {
  const [lang, setLang] = useState<LangCode>("en");
  const [levelIdx, setLevelIdx] = useState(0);

  const ui = UI_TEXT[lang];
  const level = LEVELS[levelIdx];
  const lt = level.text[lang];

  const [messages, setMessages] = useState<Message[]>([
    { role: "model", text: lt.initialReply, innerThought: lt.initialThought },
  ]);
  const [input, setInput] = useState("");
  const [trust, setTrust] = useState(level.initialTrust);
  const [turnsLeft, setTurnsLeft] = useState(level.maxTurns);
  const [status, setStatus] = useState<"ongoing" | "win" | "lose">("ongoing");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, errorMsg]);

  const resetGame = (newLevelIdx: number, newLang: LangCode) => {
    const targetLevel = LEVELS[newLevelIdx];
    const targetText = targetLevel.text[newLang];
    setLevelIdx(newLevelIdx);
    setLang(newLang);
    setMessages([
      {
        role: "model",
        text: targetText.initialReply,
        innerThought: targetText.initialThought,
      },
    ]);
    setTrust(targetLevel.initialTrust);
    setTurnsLeft(targetLevel.maxTurns);
    setStatus("ongoing");
    setInput("");
    setErrorMsg(null);
    setCopied(false);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading || status !== "ongoing") return;

    const userText = input.trim();
    const userMsg: Message = { role: "user", text: userText };
    const updatedMessages = [...messages, userMsg];

    setMessages(updatedMessages);
    setInput("");
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map((m) => ({ role: m.role, text: m.text })),
          currentTrust: trust,
          turnsLeft,
          language: ui.aiLangName,
          levelId: level.id,
        }),
      });

      const rawText = await res.text();
      let data;
      try {
        data = JSON.parse(rawText);
      } catch {
        throw new Error("Server took too long (Timeout). Please click Send again!");
      }

      if (!res.ok) {
        throw new Error(data.error || "API Error");
      }

      const aiMsg: Message = {
        role: "model",
        text: data.reply,
        innerThought: data.inner_thought,
        trustChange: data.trust_change,
      };

      setMessages((prev) => [...prev, aiMsg]);
      setTrust(data.newTrust);
      setTurnsLeft(data.newTurnsLeft);
      setStatus(data.status);
    } catch (err) {
      setMessages(messages);
      setInput(userText);
      setErrorMsg(err instanceof Error ? err.message : "Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleShare = () => {
    const turnsUsed = level.maxTurns - turnsLeft;
    const shareText = `${level.emoji} ${ui.appTitle} - lt.name({level.difficulty})\n${
      status === "win" ? lt.winTitle : lt.loseTitle
    } (turnsUsed/{level.maxTurns} turns)`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-3 sm:p-4">
      <div className="w-full max-w-2xl flex flex-col h-[94vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* 顶部栏：标题 + 语言 + 选关 */}
        <header className="p-4 bg-slate-800/80 border-b border-slate-700 space-y-3">
          <div className="flex justify-between items-center gap-2">
            <h1 className="text-lg sm:text-xl font-bold text-amber-400">
              {level.emoji} {ui.appTitle}
            </h1>
            <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-700">
              {(Object.keys(UI_TEXT) as LangCode[]).map((code) => (
                <button
                  key={code}
                  onClick={() => resetGame(levelIdx, code)}
                  className={`px-2 py-0.5 text-xs font-medium rounded-md transition cursor-pointer ${
                    lang === code
                      ? "bg-sky-600 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {UI_TEXT[code].label}
                </button>
              ))}
            </div>
          </div>

          {/* 3 关卡切换按钮 */}
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((lvl, idx) => {
              const active = idx === levelIdx;
              const badgeColor =
                lvl.difficulty === "Easy"
                  ? "text-emerald-400"
                  : lvl.difficulty === "Medium"
                  ? "text-amber-400"
                  : "text-rose-400";
              return (
                <button
                  key={lvl.id}
                  onClick={() => resetGame(idx, lang)}
                  className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                    active
                      ? "bg-slate-700/90 border-amber-400/80 shadow"
                      : "bg-slate-900/60 border-slate-700/70 hover:bg-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-center text-xs">
                    <span>{lvl.emoji} Lv.{idx + 1}</span>
                    <span className={`font-mono font-bold ${badgeColor}`}>
                      {lvl.difficulty}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-200 truncate mt-0.5">
                    {lvl.text[lang].name}
                  </div>
                </button>
              );
            })}
          </div>

          {/* 当前关卡副标题 + 信任值血条 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 truncate pr-2">{lt.subtitle}</span>
              <span className="font-mono font-bold shrink-0 text-sky-400">
                {ui.turnsLeft}: {turnsLeft}/{level.maxTurns}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex-1 h-2.5 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-500 ${
                    trust >= 70
                      ? "bg-emerald-500"
                      : trust >= 35
                      ? "bg-amber-400"
                      : "bg-rose-500"
                  }`}
                  style={{ width: `${trust}%` }}
                />
              </div>
              <span className="text-xs font-mono font-bold w-16 text-right">
                {trust}% / 100%
              </span>
            </div>
          </div>
        </header>

        {/* 对话区域 */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-sky-600 text-white rounded-br-none"
                    : "bg-slate-800 text-slate-100 border border-slate-700 rounded-bl-none"
                }`}
              >
                <p>{msg.text}</p>
                {msg.trustChange !== undefined && (
                  <span
                    className={`inline-block mt-2 px-2 py-0.5 text-xs font-mono font-bold rounded ${
                      msg.trustChange >= 0
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/20 text-rose-400"
                    }`}
                  >
                    {msg.trustChange >= 0 ? `+${msg.trustChange}` : msg.trustChange}% {ui.trustLabel}
                  </span>
                )}
              </div>

              {msg.innerThought && (
                <div className="max-w-[80%] mt-1.5 ml-2 px-3 py-1.5 bg-slate-950/60 border-l-2 border-amber-500/60 text-xs italic text-slate-400 rounded-r">
                  💭 {lt.npcName}
                  {ui.thoughtSuffix} &ldquo;{msg.innerThought}&rdquo;
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-slate-400 italic animate-pulse">
              {lt.npcName} {ui.thinking}
            </div>
          )}

          {errorMsg && (
            <div className="p-3 bg-rose-950/70 border border-rose-700 text-rose-200 text-xs rounded-xl">
              ⚠️ {errorMsg}
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* 胜负结算面板 */}
        {status !== "ongoing" && (
          <div
            className={`p-4 border-t text-center ${
              status === "win"
                ? "bg-emerald-950/60 border-emerald-700"
                : "bg-rose-950/60 border-rose-700"
            }`}
          >
            <h2 className="text-base sm:text-lg font-bold mb-1">
              {status === "win" ? lt.winTitle : lt.loseTitle}
            </h2>
            <p className="text-xs text-slate-300 mb-3">
              {status === "win" ? lt.winDesc : lt.loseDesc}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                onClick={handleShare}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-lg transition cursor-pointer"
              >
                {copied ? ui.copied : ui.share}
              </button>
              <button
                onClick={() => resetGame(levelIdx, lang)}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm rounded-lg transition cursor-pointer"
              >
                {ui.playAgain}
              </button>
              {status === "win" && levelIdx < LEVELS.length - 1 && (
                <button
                  onClick={() => resetGame(levelIdx + 1, lang)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-lg transition cursor-pointer"
                >
                  {ui.nextLevel}
                </button>
              )}
            </div>
          </div>
        )}

        {/* 底部输入框 */}
        <form
          onSubmit={handleSend}
          className="p-3 bg-slate-800/80 border-t border-slate-700 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading || status !== "ongoing"}
            placeholder={status === "ongoing" ? ui.placeholder : ui.gameOverPlaceholder}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-sky-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || status !== "ongoing" || !input.trim()}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold text-sm rounded-xl transition cursor-pointer"
          >
            {ui.send}
          </button>
        </form>
      </div>
    </main>
  );
}
