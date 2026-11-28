"use client";

import { useState, useRef, useEffect } from "react";

type LangCode = "en" | "zh" | "ja" | "es";

interface Message {
  role: "user" | "model";
  text: string;
  innerThought?: string;
  trustChange?: number;
}

const INITIAL_TRUST = 30;
const INITIAL_TURNS = 5;

const TRANSLATIONS: Record<
  LangCode,
  {
    aiLangName: string;
    label: string;
    title: string;
    subtitle: string;
    turnsLeft: string;
    trustLabel: string;
    thoughtPrefix: string;
    thinking: string;
    placeholder: string;
    gameOverPlaceholder: string;
    send: string;
    winTitle: string;
    winDesc: string;
    loseTitle: string;
    loseDesc: string;
    share: string;
    copied: string;
    playAgain: string;
    initialReply: string;
    initialThought: string;
  }
> = {
  en: {
    aiLangName: "English",
    label: "EN",
    title: "🦝 Talk Your Way Out",
    subtitle: "Level 1: 3 Raccoons in a Trench Coat vs. Bank Officer Bob",
    turnsLeft: "Turns Left",
    trustLabel: "Bob's Trust",
    thoughtPrefix: "💭 Bob's inner thought:",
    thinking: "Bob is squinting at your trench coat...",
    placeholder: "Type your excuse to Bob...",
    gameOverPlaceholder: "Game Over! Click Play Again.",
    send: "Send",
    winTitle: "🎉 LOAN APPROVED! You fooled Bob!",
    winDesc: "You walked out with $100,000 in shiny bills (and a free lollipop).",
    loseTitle: "🚨 BUSTED! Security is chasing 3 raccoons!",
    loseDesc: "Your trench coat fell off and you knocked over the potted plant.",
    share: "📋 Share Result",
    copied: "✅ Copied!",
    playAgain: "🔄 Play Again",
    initialReply:
      "Next! Look, I'm 10 minutes from my lunch break. State your name and why you need a $100,000 business loan... and why is your trench coat vibrating?",
    initialThought:
      "Why does this 'businessman' smell like dumpster pizza and have tiny hands poking out of his buttons?",
  },
  zh: {
    aiLangName: "Simplified Chinese",
    label: "中文",
    title: "🦝 嘴炮求生",
    subtitle: "第 1 关：穿风衣的三只浣熊 vs 暴躁银行柜员 Bob",
    turnsLeft: "剩余回合",
    trustLabel: "Bob 的信任值",
    thoughtPrefix: "💭 Bob 的内心独白：",
    thinking: "Bob 正眯着眼打量你鼓鼓囊囊的风衣...",
    placeholder: "输入你的瞎掰理由说服 Bob...",
    gameOverPlaceholder: "游戏结束！点击「再玩一次」",
    send: "发送",
    winTitle: "🎉 贷款获批！你成功骗过了 Bob！",
    winDesc: "你们揣着 10 万美元现金大摇大摆走出了银行（还顺走了一根棒棒糖）。",
    loseTitle: "🚨 穿帮了！保安正在追捕三只浣熊！",
    loseDesc: "你的风衣散开了，你们撞翻了门口的盆栽落荒而逃。",
    share: "📋 复制战绩",
    copied: "✅ 已复制！",
    playAgain: "🔄 再玩一次",
    initialReply:
      "下一位！听着，还有 10 分钟我就午休了。报上名来，说说你为什么要借 10 万美元商业贷款……还有，你的风衣为什么在抖？",
    initialThought:
      "这个所谓的“商业精英”怎么一股垃圾桶披萨味，而且扣子缝里好像伸出了一只小爪子？",
  },
  ja: {
    aiLangName: "Japanese",
    label: "日本語",
    title: "🦝 口八丁サバイバル",
    subtitle: "レベル1：トレンチコートのアライグマ3匹 vs 銀行員ボブ",
    turnsLeft: "残りターン",
    trustLabel: "ボブの信頼度",
    thoughtPrefix: "💭 ボブの心の声：",
    thinking: "ボブはあなたのコートをジッと見つめている...",
    placeholder: "ボブを説得する言い訳を入力...",
    gameOverPlaceholder: "ゲーム終了！「もう一度」をクリック",
    send: "送信",
    winTitle: "🎉 ローン承認！ボブを騙し切った！",
    winDesc: "10万ドルを手に入れて堂々と銀行を後にした。",
    loseTitle: "🚨 バレた！警備員がアライグマを追っている！",
    loseDesc: "コートが脱げてしまい、観葉植物を倒して逃げ出した。",
    share: "📋 結果をシェア",
    copied: "✅ コピー完了！",
    playAgain: "🔄 もう一度",
    initialReply:
      "次の方！あと10分で昼休みなんです。お名前と10万ドルの融資目的をどうぞ……ところで、なぜコートが震えているんですか？",
    initialThought:
      "この「ビジネスマン」、ゴミ箱のピザの匂いがするし、ボタンの隙間から小さい手が出てないか？",
  },
  es: {
    aiLangName: "Spanish",
    label: "ES",
    title: "🦝 Sálvate Hablando",
    subtitle: "Nivel 1: 3 Mapaches en una Gabardina vs. Bob el Banquero",
    turnsLeft: "Turnos",
    trustLabel: "Confianza de Bob",
    thoughtPrefix: "💭 Pensamiento de Bob:",
    thinking: "Bob está mirando tu gabardina con sospecha...",
    placeholder: "Escribe tu excusa para Bob...",
    gameOverPlaceholder: "¡Fin del juego! Haz clic en Jugar de Nuevo.",
    send: "Enviar",
    winTitle: "🎉 ¡PRÉSTAMO APROBADO! ¡Engañaste a Bob!",
    winDesc: "Saliste con $100,000 en efectivo (y un caramelo gratis).",
    loseTitle: "🚨 ¡ATRAPADOS! ¡Seguridad persigue a 3 mapaches!",
    loseDesc: "Se te cayó la gabardina y tiraste la planta al escapar.",
    share: "📋 Compartir",
    copied: "✅ ¡Copiado!",
    playAgain: "🔄 Jugar de Nuevo",
    initialReply:
      "¡Siguiente! Me faltan 10 minutos para almorzar. Dime tu nombre y por qué necesitas $100,000... ¿y por qué está vibrando tu gabardina?",
    initialThought:
      "¿Por qué este 'empresario' huele a pizza de basurero y tiene manitas saliendo de los botones?",
  },
};

export default function Home() {
  const [lang, setLang] = useState<LangCode>("en");
  const t = TRANSLATIONS[lang];

  const [messages, setMessages] = useState<Message[]>([
    { role: "model", text: t.initialReply, innerThought: t.initialThought },
  ]);
  const [input, setInput] = useState("");
  const [trust, setTrust] = useState(INITIAL_TRUST);
  const [turnsLeft, setTurnsLeft] = useState(INITIAL_TURNS);
  const [status, setStatus] = useState<"ongoing" | "win" | "lose">("ongoing");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, errorMsg]);

  // 切换语言并重置当前对局
  const handleLangChange = (newLang: LangCode) => {
    if (newLang === lang) return;
    const nt = TRANSLATIONS[newLang];
    setLang(newLang);
    setMessages([{ role: "model", text: nt.initialReply, innerThought: nt.initialThought }]);
    setTrust(INITIAL_TRUST);
    setTurnsLeft(INITIAL_TURNS);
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
          language: t.aiLangName,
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
      // 如果失败，把刚才用户发的消息撤回输入框，方便一键重发
      setMessages(messages);
      setInput(userText);
      setErrorMsg(err instanceof Error ? err.message : "Network error, please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setMessages([{ role: "model", text: t.initialReply, innerThought: t.initialThought }]);
    setTrust(INITIAL_TRUST);
    setTurnsLeft(INITIAL_TURNS);
    setStatus("ongoing");
    setInput("");
    setErrorMsg(null);
    setCopied(false);
  };

  const handleShare = () => {
    const turnsUsed = INITIAL_TURNS - turnsLeft;
    const resultEmoji = status === "win" ? "🦝💼💰" : "🚨🦝💨";
    const shareText = `t.title({turnsUsed}/${INITIAL_TURNS}) ${resultEmoji}\n${
      status === "win" ? t.winTitle : t.loseTitle
    }`;
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center p-4">
      <div className="w-full max-w-2xl flex flex-col h-[92vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* 顶部栏 + 语言切换 */}
        <header className="p-4 bg-slate-800/80 border-b border-slate-700">
          <div className="flex justify-between items-start mb-3 gap-2">
            <div>
              <h1 className="text-xl font-bold text-amber-400">{t.title}</h1>
              <p className="text-xs text-slate-400">{t.subtitle}</p>
            </div>

            <div className="flex flex-col items-end gap-1.5">
              {/* 语言切换按钮组 */}
              <div className="flex bg-slate-900 p-0.5 rounded-lg border border-slate-700">
                {(Object.keys(TRANSLATIONS) as LangCode[]).map((code) => (
                  <button
                    key={code}
                    onClick={() => handleLangChange(code)}
                    className={`px-2 py-0.5 text-xs font-medium rounded-md transition cursor-pointer ${
                      lang === code
                        ? "bg-sky-600 text-white"
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {TRANSLATIONS[code].label}
                  </button>
                ))}
              </div>
              <div className="text-xs text-slate-400">
                {t.turnsLeft}:{" "}
                <span className="font-mono font-bold text-sky-400">
                  {turnsLeft}/{INITIAL_TURNS}
                </span>
              </div>
            </div>
          </div>

          {/* 信任值血条 */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-300 font-medium">{t.trustLabel}</span>
              <span className="font-mono font-bold">{trust}% / 100%</span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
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
                    {msg.trustChange >= 0 ? `+${msg.trustChange}` : msg.trustChange}%
                  </span>
                )}
              </div>

              {msg.innerThought && (
                <div className="max-w-[80%] mt-1.5 ml-2 px-3 py-1.5 bg-slate-950/60 border-l-2 border-amber-500/60 text-xs italic text-slate-400 rounded-r">
                  {t.thoughtPrefix} &ldquo;{msg.innerThought}&rdquo;
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-slate-400 italic animate-pulse">
              {t.thinking}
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
            <h2 className="text-lg font-bold mb-1">
              {status === "win" ? t.winTitle : t.loseTitle}
            </h2>
            <p className="text-xs text-slate-300 mb-3">
              {status === "win" ? t.winDesc : t.loseDesc}
            </p>
            <div className="flex justify-center gap-3">
              <button
                onClick={handleShare}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm rounded-lg transition cursor-pointer"
              >
                {copied ? t.copied : t.share}
              </button>
              <button
                onClick={handleRestart}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-semibold text-sm rounded-lg transition cursor-pointer"
              >
                {t.playAgain}
              </button>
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
            placeholder={status === "ongoing" ? t.placeholder : t.gameOverPlaceholder}
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-sky-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || status !== "ongoing" || !input.trim()}
            className="px-5 py-2.5 bg-sky-600 hover:bg-sky-500 disabled:bg-slate-700 disabled:text-slate-500 text-white font-semibold text-sm rounded-xl transition cursor-pointer"
          >
            {t.send}
          </button>
        </form>
      </div>
    </main>
  );
}
