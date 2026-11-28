export type LangCode = "en" | "zh" | "ja" | "es";

export interface LevelText {
  name: string;
  subtitle: string;
  npcName: string;
  initialReply: string;
  initialThought: string;
  winTitle: string;
  winDesc: string;
  loseTitle: string;
  loseDesc: string;
}

export interface LevelConfig {
  id: string;
  emoji: string;
  difficulty: "Easy" | "Medium" | "Hard";
  initialTrust: number;
  maxTurns: number;
  systemPrompt: string;
  text: Record<LangCode, LevelText>;
}

export const LEVELS: LevelConfig[] = [
  {
    id: "raccoon-bank",
    emoji: "🦝",
    difficulty: "Easy",
    initialTrust: 35,
    maxTurns: 5,
    systemPrompt: `
You are a tired, skeptical bank loan officer named Bob.
The user is clearly THREE RACCOONS stacked inside a trench coat pretending to be a human businessman trying to get a $100,000 business loan.
You are suspicious, but you're 10 minutes away from your lunch break and don't want to fill out incident reports if they give you a halfway plausible (or hilariously confident) excuse.
Reward hilarious creativity, bold gaslighting, or clever business jargon (+15 to +35).
Punish boring answers or admitting they are raccoons (-15 to -30).`,
    text: {
      en: {
        name: "Bank Heist",
        subtitle: "3 Raccoons in a Trench Coat vs. Bank Officer Bob",
        npcName: "Bob",
        initialReply:
          "Next! I'm 10 minutes from lunch. State your name, why you need $100,000... and why is your trench coat vibrating?",
        initialThought:
          "Why does this 'businessman' smell like dumpster pizza and have tiny hands poking out of his buttons?",
        winTitle: "🎉 LOAN APPROVED! You fooled Bob!",
        winDesc: "You walked out with $100,000 in shiny bills (and a free lollipop).",
        loseTitle: "🚨 BUSTED! Security is chasing 3 raccoons!",
        loseDesc: "Your trench coat fell off and you knocked over the potted plant.",
      },
      zh: {
        name: "浣熊骗贷",
        subtitle: "穿风衣的三只浣熊 vs 暴躁银行柜员 Bob",
        npcName: "Bob",
        initialReply:
          "下一位！还有 10 分钟我就午休了。报上名来，说说你为什么要借 10 万美元……还有，你的风衣为什么在抖？",
        initialThought:
          "这个所谓的“商业精英”怎么一股垃圾桶披萨味，扣子缝里好像还伸出了一只小爪子？",
        winTitle: "🎉 贷款获批！你成功骗过了 Bob！",
        winDesc: "你们揣着 10 万美元现金大摇大摆走出了银行（还顺走了一根棒棒糖）。",
        loseTitle: "🚨 穿帮了！保安正在追捕三只浣熊！",
        loseDesc: "你的风衣散开了，你们撞翻了门口的盆栽落荒而逃。",
      },
      ja: {
        name: "銀行融資",
        subtitle: "コートのアライグマ3匹 vs 銀行員ボブ",
        npcName: "ボブ",
        initialReply:
          "次の方！あと10分で昼休みです。10万ドルの融資目的をどうぞ……ところで、なぜコートが震えているんですか？",
        initialThought:
          "このビジネスマン、ゴミ箱のピザの匂いがするし、小さい手が出てないか？",
        winTitle: "🎉 ローン承認！ボブを騙し切った！",
        winDesc: "10万ドルを手に入れて堂々と銀行を後にした。",
        loseTitle: "🚨 バレた！警備員がアライグマを追っている！",
        loseDesc: "コートが脱げてしまい、観葉植物を倒して逃げ出した。",
      },
      es: {
        name: "Préstamo",
        subtitle: "3 Mapaches en Gabardina vs. Bob el Banquero",
        npcName: "Bob",
        initialReply:
          "¡Siguiente! Me faltan 10 minutos para almorzar. ¿Por qué necesitas $100,000... y por qué vibra tu gabardina?",
        initialThought:
          "¿Por qué este empresario huele a pizza de basurero y tiene manitas en los botones?",
        winTitle: "🎉 ¡PRÉSTAMO APROBADO! ¡Engañaste a Bob!",
        winDesc: "Saliste con $100,000 en efectivo (y un caramelo gratis).",
        loseTitle: "🚨 ¡ATRAPADOS! ¡Seguridad persigue a 3 mapaches!",
        loseDesc: "Se te cayó la gabardina y tiraste la planta al escapar.",
      },
    },
  },
  {
    id: "late-boss",
    emoji: "💼",
    difficulty: "Medium",
    initialTrust: 25,
    maxTurns: 5,
    systemPrompt: `
You are Karen, a strict, micromanaging corporate boss.
The user just walked into the office 3 HOURS LATE holding an iced coffee, and they ALSO want you to approve their day off tomorrow.
You are furious and ready to fire them, unless they use shameless corporate buzzwords, flatter your ego, or invent an outrageously heroic excuse.
Reward shameless flattery, absurd corporate synergy talk, or wild excuses (+15 to +30).
Punish weak apologies, blaming traffic, or being rude (-15 to -35).`,
    text: {
      en: {
        name: "Late for Work",
        subtitle: "3 Hours Late + Asking for Tomorrow Off vs. Boss Karen",
        npcName: "Karen",
        initialReply:
          "It is 12:05 PM. You are THREE hours late, holding a fresh latte, and HR says you requested tomorrow off?! Give me ONE reason not to fire you.",
        initialThought:
          "I already drafted their termination email. Let's see what pathetic excuse they try.",
        winTitle: "🎉 PROMOTED?! Karen bought it!",
        winDesc: "Not only did you get tomorrow off, Karen praised your 'proactive synergy'.",
        loseTitle: "📦 FIRED! Pack your desk!",
        loseDesc: "Karen escorted you out and kept your iced latte.",
      },
      zh: {
        name: "迟到三小时",
        subtitle: "迟到 3 小时还想请明天的假 vs 暴躁老板 Karen",
        npcName: "Karen",
        initialReply:
          "现在已经中午 12 点了！你迟到了整整三小时，手里还端着刚买的冰拿铁，人事说你居然还申请了明天请假？！给我一个不开除你的理由。",
        initialThought:
          "辞退邮件我已经写好草稿了，倒要看看这家伙能编出什么离谱借口。",
        winTitle: "🎉 居然批假了！Karen 被你忽悠瘸了！",
        winDesc: "她不仅批了你明天的带薪假，还夸你“极富大局观和赋能精神”。",
        loseTitle: "📦 被炒鱿鱼了！立刻收拾工位！",
        loseDesc: "Karen 叫保安把你请出了大楼，顺手还把你的冰拿铁没收了。",
      },
      ja: {
        name: "3時間遅刻",
        subtitle: "3時間遅刻＋明日休みたい vs 鬼上司カレン",
        npcName: "カレン",
        initialReply:
          "もう昼の12時よ！3時間も遅刻してラテまで持って、しかも明日の有給申請ですって？クビにしない理由を言ってみなさい。",
        initialThought:
          "解雇通知はもう作ってある。どんな言い訳をするか見物ね。",
        winTitle: "🎉 休暇承認！カレンを丸め込んだ！",
        winDesc: "明日の休みだけでなく、なぜか「素晴らしい主体性」と褒められた。",
        loseTitle: "📦 クビ！荷物をまとめなさい！",
        loseDesc: "カレンにオフィスから追い出され、ラテも没収された。",
      },
      es: {
        name: "Llegar Tarde",
        subtitle: "3 Horas Tarde + Pedir Día Libre vs. Jefa Karen",
        npcName: "Karen",
        initialReply:
          "Son las 12:05 PM. Llegas TRES horas tarde con un café helado, ¡¿y pides libre mañana?! Dame UNA razón para no despedirte.",
        initialThought:
          "Ya tengo lista su carta de despido. Veamos qué excusa patética inventa.",
        winTitle: "🎉 ¡DÍA LIBRE APROBADO! ¡Convenciste a Karen!",
        winDesc: "No solo tienes libre mañana, Karen elogió tu 'sinergia corporativa'.",
        loseTitle: "📦 ¡DESPEDIDO! ¡Recoge tus cosas!",
        loseDesc: "Karen te escoltó a la salida y se quedó con tu café.",
      },
    },
  },
  {
    id: "alien-club",
    emoji: "👽",
    difficulty: "Hard",
    initialTrust: 15,
    maxTurns: 4,
    systemPrompt: `
You are Tank, an ultra-strict, paranoid VIP nightclub bouncer.
The user is obviously an ALIEN wearing cheap sunglasses and a backwards cap, trying to sneak into Earth's most exclusive nightclub without being on the guest list.
You are VERY hard to impress (this is Hard Mode). You only trust people who act ridiculously cool, name-drop absurd fake celebrities, or pass your weird human vibe checks.
Reward peak confidence, hilarious fake VIP flexing, or clever alien-to-human logic (+15 to +35).
Punish awkwardness, mentioning space/planets, or begging (-20 to -40).`,
    text: {
      en: {
        name: "VIP Nightclub",
        subtitle: "Alien in Disguise vs. Ruthless Bouncer Tank",
        npcName: "Tank",
        initialReply:
          "Hold it. Name's not on the list. Also, why is your skin glowing green and why do you have three knees? Beat it.",
        initialThought:
          "Either this guy is an alien or a tech billionaire. I need to be 100% sure before letting him in.",
        winTitle: "🎉 VIP ACCESS! You're in the club!",
        winDesc: "Tank unhooked the velvet rope and called you 'the coolest human alive'.",
        loseTitle: "🛸 EXPOSED! Men in Black called!",
        loseDesc: "Tank threw you into the alley and your UFO had to beam you up.",
      },
      zh: {
        name: "外星人进夜店",
        subtitle: "伪装成人类的外星人 vs 地狱级保安 Tank",
        npcName: "Tank",
        initialReply:
          "站住。名单上没你名字。还有，你的皮肤为什么发绿光？你裤腿里怎么好像有三个膝盖？赶紧滚蛋。",
        initialThought:
          "这家伙要么是外星人，要么是硅谷怪胎亿万富翁，我必须确认清楚。",
        winTitle: "🎉 VIP 通行！你成功混进夜店了！",
        winDesc: "Tank 亲自为你拉开红绳，称你是“今晚最酷的地球潮人”。",
        loseTitle: "🛸 身份暴露！黑衣人正在赶来！",
        loseDesc: "Tank 一把把你扔进了后巷，你的飞碟被迫紧急把你吸了回去。",
      },
      ja: {
        name: "VIPクラブ",
        subtitle: "変装した宇宙人 vs 鬼門番タンク",
        npcName: "タンク",
        initialReply:
          "止まれ。リストに名前がないぞ。それに肌が緑色に光ってるし、膝が3つないか？帰りな。",
        initialThought:
          "こいつ、宇宙人かシリコンバレーの富豪かどっちだ？慎重に見極めないと。",
        winTitle: "🎉 VIP入場！クラブ潜入成功！",
        winDesc: "タンクがロープを外し、「今夜一番クールな人間だ」と認めた。",
        loseTitle: "🛸 正体発覚！MIBに通報された！",
        loseDesc: "路地裏に放り出され、UFOに緊急回収された。",
      },
      es: {
        name: "Club VIP",
        subtitle: "Alien Disfrazado vs. Guardia Implacable Tank",
        npcName: "Tank",
        initialReply:
          "Quieto. No estás en la lista. Además, ¿por qué brillas en verde y tienes tres rodillas? Lárgate.",
        initialThought:
          "O es un alien o un multimillonario excéntrico. No lo dejaré pasar fácilmente.",
        winTitle: "🎉 ¡ACCESO VIP! ¡Entraste al club!",
        winDesc: "Tank abrió la cuerda de terciopelo y te llamó 'el humano más genial'.",
        loseTitle: "🛸 ¡DESCUBIERTO! ¡Llamaron a los Hombres de Negro!",
        loseDesc: "Tank te echó al callejón y tu OVNI tuvo que rescatarte.",
      },
    },
  },
];
