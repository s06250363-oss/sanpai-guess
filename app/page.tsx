
"use client";

import { useState, useEffect } from "react";

const categories = [
  { name: "礼", actions: ["深い礼", "浅い礼"] },
  { name: "賽銭", actions: ["1円", "5円", "50円", "100円", "100万円"] },
  { name: "拍手", actions: ["拍手"] },
  { name: "鈴", actions: ["鈴を鳴らす"] },
  { name: "祈り", actions: ["挨拶", "願い事"] },
  { name: "手水", actions: ["左手を清める", "右手を清める", "柄杓を洗う", "口をすすぐ"] },
];


type Grade = "green" | "yellow" | "gray";

type HistoryEntry = {
  actions: string[];
  grades: Grade[];
};

// 15種類の行動から10個をランダムに選ぶ
// 重複あり
function createAnswer() {
  const actions = categories.flatMap((category) => category.actions);

  return Array.from({ length: 10 }, () => {
    return actions[Math.floor(Math.random() * actions.length)];
  });
}

// Wordle形式の判定
function evaluateGuess(guess: string[], answer: string[]): Grade[] {
  const result: Grade[] = Array(10).fill("gray");
  const remaining = new Map<string, number>();

  // まず位置まで一致するものを緑にする
  answer.forEach((action, i) => {
    if (guess[i] === action) {
      result[i] = "green";
    } else {
      remaining.set(action, (remaining.get(action) || 0) + 1);
    }
  });

  // 次に位置は違うが存在するものを黄色にする
  guess.forEach((action, i) => {
    if (result[i] === "green") return;

    const count = remaining.get(action) || 0;

    if (count > 0) {
      result[i] = "yellow";
      remaining.set(action, count - 1);
    }
  });

  return result;
}

// 行動ごとの最高判定を取得
function getBestGrades(history: HistoryEntry[]) {
  const best: Record<string, Grade> = {};

  const priority = {
    gray: 0,
    yellow: 1,
    green: 2,
  };

  history.forEach((entry) => {
    entry.actions.forEach((action, i) => {
      const grade = entry.grades[i];

      if (
        !best[action] ||
        priority[grade] > priority[best[action]]
      ) {
        best[action] = grade;
      }
    });
  });

  return best;
}


// 神様の種類を判定する
function getDeity(target: string[]) {
  const counts = {
    L: 0, // 礼
    S: 0, // 賽銭
    N: 0, // 騒音（拍手・鈴）
    P: 0, // 会話大好き（祈り）
    T: 0, // 潔癖症（手水）
  };

  target.forEach((action) => {
    if (["深い礼", "浅い礼"].includes(action)) counts.L++;
    else if (["1円", "5円", "50円", "100円", "100万円"].includes(action)) counts.S++;
    else if (["拍手", "鈴を鳴らす"].includes(action)) counts.N++;
    else if (["挨拶", "願い事"].includes(action)) counts.P++;
    else if (["左手を清める", "右手を清める", "柄杓を洗う", "口をすすぐ"].includes(action)) counts.T++;
  });

  const max = Math.max(...Object.values(counts));

  const winners = Object.entries(counts)
    .filter(([, count]) => count === max)
    .map(([key]) => key);

  if (winners.length >= 3) return "普通の神様";

  if (winners.length === 1) {
    return {
      L: "几帳面",
      S: "守銭奴",
      N: "騒音",
      P: "会話大好き",
      T: "潔癖症",
    }[winners[0] as keyof typeof counts];
  }

  const pair = winners.sort().join("");

  const deities: Record<string, string> = {
    LS: "俗物神",
    LN: "体育会系神",
    LP: "面接官神",
    LT: "几帳面神",
    SN: "パチンコ神",
    SP: "商人神",
    ST: "会計士神",
    NP: "陽キャ神",
    NT: "神経質神",
    PT: "おかん神",
  };

  return deities[pair] || "普通の神様";
}


const deityRates: Record<string, number> = {
  "几帳面": 3.6735,
  "守銭奴": 41.6205,
  "騒音": 3.6735,
  "会話大好き": 3.6735,
  "潔癖症": 23.6310,
  "俗物神": 2.1020,
  "体育会系神": 0.4208,
  "面接官神": 0.4208,
  "几帳面神": 1.4715,
  "パチンコ神": 2.1020,
  "商人神": 2.1020,
  "会計士神": 8.3206,
  "陽キャ神": 0.4208,
  "神経質神": 1.4715,
  "おかん神": 1.4715,
  "普通の神様": 3.4200,
};


const deityDescriptions: Record<string, string> = {
  "几帳面": "参拝作法の美しさを何よりも重んじる神。手順の順番、礼の深さ、動作の一つひとつに至るまで、決して妥協を許さない。",
  "守銭奴": "金銭に対する執着が異常な神。賽銭の額を常に気にしており、参拝者の懐事情にも妙に詳しい。",
  "騒音": "静寂を嫌い、あらゆる音を歓迎する神。拍手や鈴の音が境内に響き渡るほど機嫌がよくなる。",
  "会話大好き": "参拝者との会話を何よりも楽しみにしている神。願い事よりも近況報告を聞きたがり、気づけば長話になっている。",
  "潔癖症": "清潔であることに異常なこだわりを持つ神。境内のわずかな汚れも見逃さず、手水の作法には特に厳しい。",
  "俗物神": "格式と金銭の両方を重んじる、極めて俗世的な神。参拝作法が完璧であればあるほど、賽銭への期待も高まっていく。",
  "体育会系神": "礼儀と勢いを何よりも大切にする神。参拝は大きな声と力強い動作で行うべきだと考えている。",
  "面接官神": "参拝者の一挙手一投足を観察し、質問を投げかける神。参拝が終わる頃には、なぜか自己PRまで求められている。",
  "几帳面神": "完璧な秩序と清潔さを追求する神。ほんの少しの手順の乱れも許さず、境内の空気すら整えようとする。",
  "パチンコ神": "金と音、そして一攫千金を愛する神。賽銭が投入される音と鈴の音が重なった瞬間、何かが起こると信じている。",
  "商人神": "商談と金銭のやり取りを愛する神。願い事を聞くと、まずは対価と利益について話し合おうとする。",
  "会計士神": "金銭の管理と数字の正確さを徹底する神。賽銭の額はもちろん、参拝にかかったあらゆる費用まで正確に把握している。",
  "陽キャ神": "賑やかな場所と人との交流をこよなく愛する神。参拝というよりも、境内を巨大な交流イベントにしたがっている。",
  "神経質神": "音には敏感だが、静かすぎるのも気に入らないという面倒な神。境内の環境が少しでも理想から外れると、すぐに落ち着かなくなる。",
  "おかん神": "参拝者の健康と身の回りを何よりも心配する神。願い事を聞く前に、手を洗ったか、ちゃんと食べているかを確認してくる。",
  "普通の神様": "特に強いこだわりを持たず、あらゆる参拝を平等に受け入れる神。個性豊かな神々の中では、逆に最も常識的な存在なのかもしれない。",
};


export default function Home() {
  const [selected, setSelected] = useState<string[]>([]);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(0);
  const [finished, setFinished] = useState(false);
  const [target, setTarget] = useState<string[]>([]);
const [judged, setJudged] = useState(false);
const [result, setResult] = useState<Grade[]>([]);
const [attempt, setAttempt] = useState(1);
const [history, setHistory] = useState<HistoryEntry[]>([]);
const bestGrades = getBestGrades(history);

  useEffect(() => {
    if (!playing) return;

    if (current >= selected.length) {
      setPlaying(false);
      setFinished(true);
      return;
    }

    const timer = setTimeout(() => {
      setCurrent((prev) => prev + 1);
    }, 900);

    return () => clearTimeout(timer);
  }, [playing, current, selected]);

  const addAction = (action: string) => {
    if (selected.length >= 10 || playing) return;
    setSelected([...selected, action]);
  };

const start = () => {
  if (selected.length !== 10) return;

  if (target.length === 0) {
    setTarget(createAnswer());
  }

  setCurrent(0);
  setFinished(false);
  setJudged(false);
  setResult([]);
  setPlaying(true);
};

  const back = () => {
    setPlaying(false);
    setFinished(false);
    setCurrent(0);
  };

const judge = () => {
  const grades = evaluateGuess(selected, target);

  setResult(grades);
  setHistory((prev) => [
    ...prev,
    {
      actions: [...selected],
      grades: grades,
    },
  ]);

  setJudged(true);
};

const retry = () => {
  setSelected([]);
  setCurrent(0);
  setFinished(false);
  setJudged(false);
  setResult([]);
  setAttempt((prev) => prev + 1);
};

const newGame = () => {
  setSelected([]);
  setTarget([]);
  setCurrent(0);
  setFinished(false);
  setJudged(false);
  setResult([]);
  setAttempt(1);
  setHistory([]);
};

  if (playing || finished) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-6">
        <p className="text-sm tracking-[0.3em] text-stone-500 mb-4">
          SHRINE VISIT
        </p>

        <h1 className="text-3xl font-bold mb-10">
          参拝中
        </h1>

        

<div className="relative w-full max-w-3xl aspect-video border border-stone-300 rounded-xl overflow-hidden shadow-lg">
  
<div key={current} className="absolute inset-0">
  {/* 通常の視点 */}
  <div
    className="absolute inset-0 bg-cover bg-center"
    style={{
      backgroundImage: "url('/shrine-background.png')",
      animation:
        selected[current] === "深い礼"
          ? "normalDeepBow 900ms ease-in-out forwards"
          : selected[current] === "浅い礼"
          ? "normalShallowBow 900ms ease-in-out forwards"
          : "none",
    }}
  />

  {/* お辞儀した視点 */}
  <div
    className="absolute inset-0 bg-cover bg-center"
    style={{
      backgroundImage: "url('/shrine-bow.png')",
      opacity: 0,
      animation:
        selected[current] === "深い礼"
          ? "bowDeep 900ms ease-in-out forwards"
          : selected[current] === "浅い礼"
          ? "bowShallow 900ms ease-in-out forwards"
          : "none",
    }}
  />
</div>

{/* 賽銭のアニメーション */}
{["1円", "5円", "50円", "100円"].includes(selected[current]) && (
  <div
    key={`coin-${current}`}
    className={`absolute z-10 left-1/2 top-[55%] w-11 h-11
      rounded-full flex items-center justify-center
      font-bold text-xs shadow-lg border-2
      ${
        selected[current] === "5円"
  ? "bg-amber-400 border-amber-600 text-amber-900"
  : "bg-gray-300 border-gray-400 text-gray-700"
      }`}
    style={{
  animation: "coinThrow 900ms ease-in forwards",
}}
  >
    {selected[current]}
  </div>
)}

{/* 100万円の札束アニメーション */}
{selected[current] === "100万円" && (
  <div
    key={`money-${current}`}
    className="absolute z-20 left-1/2 top-[55%]"
  >
    {/* 札束 */}
    <div className="money-stack">
      <div className="money-bill">
        <span>100000</span>
      </div>
    </div>

    {/* 飛び散る紙幣 */}
    <div className="flying-bill bill-one">100000</div>
    <div className="flying-bill bill-two">100000</div>
    <div className="flying-bill bill-three">100000</div>
    <div className="flying-bill bill-four">100000</div>
    <div className="flying-bill bill-five">100000</div>
<div className="flying-bill bill-six">100000</div>
<div className="flying-bill bill-seven">100000</div>
<div className="flying-bill bill-eight">100000</div>
  </div>
)}

{/* 拍手のアニメーション */}
{selected[current] === "拍手" && (
  <div
    key={`clap-${current}`}
    className="absolute inset-0 z-30 pointer-events-none flex items-end justify-center overflow-hidden"
  >
    <img
      src="/clap.png"
      alt=""
      className="w-full h-full object-cover"
      style={{
        animation: "clapImage 900ms ease-in-out forwards",
      }}
    />
  </div>
)}

{/* 鈴を鳴らすアニメーション */}
{selected[current] === "鈴を鳴らす" && (
  <>
    {/* 鈴を消した背景に切り替える */}
    <div
      className="absolute inset-0 z-10 bg-cover bg-center"
      style={{
        backgroundImage: "url('/shrine-background-clean.png')",
      }}
    />

    {/* 切り抜いた鈴を前面に表示 */}
    <div
      key={`suzu-${current}`}
      className="absolute inset-0 z-20 pointer-events-none"
    >
      <img
        src="/suzu.png"
        alt=""
        className="w-full h-full object-cover"
        style={{
          transformOrigin: "50% 0%",
          animation: "suzuRing 900ms ease-in-out forwards",
        }}
      />
    </div>
  </>
)}




{/* 挨拶・願い事のアニメーション */}
{(selected[current] === "挨拶" ||
  selected[current] === "願い事") && (
  <div className="absolute inset-0 z-30 flex items-end justify-center pointer-events-none overflow-hidden">
    <img
      src="/prayer-hands.png"
      alt="手を合わせる"
      className={`w-[95%] h-[110%] max-w-none object-contain object-bottom ${
        selected[current] === "挨拶"
          ? "prayer-greeting"
          : "prayer-wish"
      }`}
    />
  </div>
)}


{/* 手水：柄杓を洗う */}
{selected[current] === "柄杓を洗う" && (
  <div className="absolute inset-0 z-30 flex items-end justify-center pointer-events-none overflow-hidden">
    <img
      src="/temizu-ladle.png"
      alt="柄杓を洗う"
      className="temizu-ladle w-[95%] h-[110%] max-w-none object-contain object-bottom"
    />
  </div>
)}




{/* 手水：左手・右手を清める */}
{(selected[current] === "左手を清める" ||
  selected[current] === "右手を清める") && (
  <div className="absolute inset-0 z-30 flex items-end justify-center pointer-events-none overflow-hidden">
    <img
      src={
        selected[current] === "左手を清める"
          ? "/temizu-left.png"
          : "/temizu-right.png"
      }
      alt="手を清める"
      className="w-[95%] h-[110%] max-w-none object-contain object-bottom temizu-hand"
    />
  </div>
)}


{/* 手水：口をすすぐ */}
{selected[current] === "口をすすぐ" && (
  <div className="absolute inset-0 z-30 flex items-end justify-center pointer-events-none overflow-hidden">
    <img
      src="/temizu-mouth.png"
      alt="口をすすぐ"
      className="temizu-mouth w-[95%] h-[110%] max-w-none object-contain object-bottom"
    />
  </div>
)}





  <div className="absolute inset-x-0 bottom-0 z-40 py-5 text-center bg-black/30 text-white">
    {finished ? (
      <p className="text-2xl font-bold">参拝終了</p>
    ) : (
      <>
        <p className="text-sm mb-1">
          {current + 1} / 10
        </p>
        <p className="text-2xl font-bold">
          {selected[current]}
        </p>
      </>
    )}
  </div>
</div>



        <div className="flex gap-2 mt-6">
          {selected.map((action, i) => (
            <div
              key={i}
              className={`w-7 h-2 rounded-full ${
                i < current ? "bg-amber-700" : "bg-stone-300"
              }`}
            />
          ))}
        </div>

        
{finished && (
  <section className="w-full max-w-3xl mt-8 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm">
    <div className="text-center mb-6">
      <p className="text-sm text-stone-500 tracking-widest">
        ATTEMPT {attempt}
      </p>

      <h2 className="text-2xl font-bold mt-2">
        {judged
          ? result.every((grade) => grade === "green")
            ? "参拝成功！"
            : "神様の判定"
          : "参拝が終了しました"}
      </h2>

      <p className="text-sm text-stone-500 mt-2">
        {judged
          ? result.every((grade) => grade === "green")
            ? "正しい参拝の手順を見抜きました。"
            : "まだ正解ではないようです。"
          : "神様に手順を判定してもらいましょう。"}
      </p>
    </div>

    
{judged && result.every((grade) => grade === "green") && (
  <div className="mb-6 rounded-2xl bg-[#FFF4D8] border border-[#D8C49C] p-5 text-center">
    <p className="text-sm text-stone-500 tracking-widest mb-2">
      YOUR DEITY
    </p>

    <h3 className="text-3xl font-bold text-[#755638] mb-2">
      {getDeity(target)}
    </h3>


<p className="text-sm leading-7 text-stone-600 mb-5 max-w-xl mx-auto">
  {deityDescriptions[getDeity(target)]}
</p>


    <p className="text-sm text-stone-600 mb-5">
      あなたの参拝によって降臨した神様
    </p>

    <div className="grid grid-cols-2 gap-3">
      <div className="bg-white/70 rounded-xl p-3">
        <p className="text-xs text-stone-500 mb-1">
          挑戦回数
        </p>
        <p className="text-2xl font-bold text-stone-800">
          {attempt}回
        </p>
      </div>

      <div className="bg-white/70 rounded-xl p-3">
        <p className="text-xs text-stone-500 mb-1">
          理論上の排出率
        </p>
        <p className="text-2xl font-bold text-stone-800">
          {deityRates[getDeity(target)].toFixed(2)}%
        </p>
      </div>
    </div>
  </div>
)}

    {judged && (
      <div className="grid grid-cols-5 gap-2 mb-6">
        {selected.map((action, i) => (
          <div
            key={i}
            className={`min-h-20 rounded-lg flex items-center justify-center text-xs font-bold text-center p-2
              ${
                result[i] === "green"
                  ? "bg-green-600 text-white"
                  : result[i] === "yellow"
                  ? "bg-amber-400 text-amber-950"
                  : "bg-stone-300 text-stone-700"
              }`}
          >
            <div>
              <p className="text-[10px] opacity-70 mb-1">{i + 1}</p>
              {action}
            </div>
          </div>
        ))}
      </div>
    )}

    {!judged ? (
      <button
        onClick={judge}
        className="w-full py-4 rounded-xl bg-stone-800 text-white font-bold hover:bg-stone-700 transition"
      >
        神様に判定してもらう
      </button>
    ) : result.every((grade) => grade === "green") ? (
      <button
        onClick={newGame}
        className="w-full py-4 rounded-xl bg-stone-800 text-white font-bold"
      >
        新しい参拝を始める
      </button>
    ) : (
      <button
        onClick={retry}
        className="w-full py-4 rounded-xl bg-stone-800 text-white font-bold"
      >
        もう一度挑戦する
      </button>
    )}
  </section>
)}

      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="text-center mb-10">
          <p className="text-sm tracking-[0.3em] text-stone-500 mb-3">
            SHRINE GUESS GAME
          </p>
          <h1 className="text-4xl font-bold tracking-widest">
            参拝GUESS
          </h1>
          <p className="mt-4 text-sm text-stone-600">
            正しい参拝の作法を見抜けるか。
          </p>
        </header>

        {/* 参拝履歴 */}
{history.length > 0 && (
  <section className="bg-[#E9D9B9] rounded-2xl border border-[#C9B58F] p-5 shadow-sm mb-6 max-h-80 overflow-y-auto">
    <div className="flex justify-between items-center mb-5">
      <h2 className="font-bold text-lg text-[#755638]">
        参拝の記録
      </h2>
      <span className="text-sm text-[#755638]">
        {history.length} 回挑戦
      </span>
    </div>

    <div className="space-y-5">
      {history.map((entry, index) => (
        <div key={index}>
          <p className="text-sm font-bold text-[#755638] mb-2">
            第 {index + 1} 回
          </p>

          <div className="grid grid-cols-5 gap-2">
            {entry.actions.map((action, i) => (
              <div
                key={i}
                className={`min-h-14 rounded-lg flex items-center justify-center text-xs font-bold text-center p-1
                  ${
                    entry.grades[i] === "green"
                      ? "bg-green-700 text-white"
                      : entry.grades[i] === "yellow"
                      ? "bg-amber-400 text-amber-950"
                      : "bg-stone-400 text-white"
                  }`}
              >
                {action}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  </section>
)}

        <section className="bg-white rounded-2xl border border-stone-200 p-6 shadow-sm mb-6">
          <div className="flex justify-between items-center mb-5">
            <h2 className="font-bold text-lg">参拝の手順を選択</h2>
            <span className="text-sm text-stone-500">
              {selected.length} / 10
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className={`aspect-square rounded-lg flex items-center justify-center text-sm font-bold ${
                  selected[i]
                    ? "bg-amber-100 border border-amber-300 text-amber-900"
                    : "bg-stone-50 border border-dashed border-stone-300 text-stone-300"
                }`}
              >
                {selected[i] || i + 1}
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-5">
            <button
              onClick={() => setSelected(selected.slice(0, -1))}
              disabled={selected.length === 0}
              className="flex-1 py-3 rounded-lg border border-stone-300 text-stone-600 disabled:opacity-30"
            >
              1つ戻す
            </button>
            <button
              onClick={() => setSelected([])}
              disabled={selected.length === 0}
              className="flex-1 py-3 rounded-lg border border-stone-300 text-stone-600 disabled:opacity-30"
            >
              全消去
            </button>
          </div>
        </section>

        <section className="space-y-5">
          {categories.map((category) => (
            <div key={category.name}>
              <h3 className="text-sm font-bold text-stone-500 mb-2 tracking-widest">
                {category.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {category.actions.map((action) => (
                  <button
  key={action}
  onClick={() => addAction(action)}
  disabled={selected.length >= 10}
  className={`px-5 py-3 border rounded-xl text-sm font-medium active:scale-95 transition disabled:opacity-40
    ${
      bestGrades[action] === "green"
        ? "bg-green-600 border-green-700 text-white"
        : bestGrades[action] === "yellow"
        ? "bg-amber-400 border-amber-500 text-amber-950"
        : bestGrades[action] === "gray"
        ? "bg-stone-400 border-stone-500 text-white"
        : "bg-white border-stone-200 text-stone-800 hover:bg-amber-50 hover:border-amber-300"
    }`}
>
                    {action}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        <button
          disabled={selected.length !== 10}
          onClick={start}
          className="w-full mt-10 py-4 rounded-xl bg-stone-800 text-white font-bold tracking-widest hover:bg-stone-700 disabled:bg-stone-300 transition"
        >
          参拝を始める
        </button>
      </div>
    </main>
  );
}
