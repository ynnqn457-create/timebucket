import { useState, useEffect, useMemo } from "react";

/* ───────────────────────────────────────────
   タイムバケット  —  まなみさんの人生の地図
   しずく / ポトスの世界観に合わせた姉妹アプリ
─────────────────────────────────────────── */

const STORAGE_KEY = "manamiTimeBucket_v1";

// 配色：しずくシリーズに寄せた、土と緑とテラコッタ
const C = {
  bg: "#FBF8F1",
  card: "#FFFFFF",
  line: "#E6E0D4",
  ink: "#3D3A33",
  sub: "#8A8578",
  green: "#4E8F5D",
  greenDeep: "#3C7349",
  leaf: "#6B8F71",
  terra: "#B5714A",
  terraSoft: "#C17F5A",
  sky: "#7FA8C9",
};

// カテゴリ（色つき）
const CATS = {
  train: { label: "列車・乗り物・船", emoji: "🚂", color: "#7FA8C9" },
  abroad: { label: "海外", emoji: "✈️", color: "#C17F5A" },
  japan: { label: "国内旅", emoji: "🗾", color: "#5E9C8A" },
  season: { label: "季節・祭り", emoji: "🎆", color: "#C99A5B" },
  live: { label: "ライブ・推し", emoji: "🎤", color: "#B07FB0" },
  food: { label: "食・台所", emoji: "🍳", color: "#C98B6B" },
  home: { label: "暮らし・住まい", emoji: "🏠", color: "#8A9E7E" },
  body: { label: "体・健康", emoji: "💪", color: "#D08C8C" },
  learn: { label: "学び・ゼロイチ", emoji: "📚", color: "#7E94B8" },
  people: { label: "人と", emoji: "👥", color: "#C9A14B" },
  nature: { label: "深呼吸の場所", emoji: "🌿", color: "#6B9E63" },
};

// 箱（バケット）
const BOXES = [
  { id: "b1", label: "41–45", hint: "いま、ここ" },
  { id: "b2", label: "46–50" },
  { id: "b3", label: "51–55" },
  { id: "b4", label: "56–60" },
  { id: "b5", label: "61–65" },
  { id: "b6", label: "66–70" },
  { id: "b7", label: "71–75" },
  { id: "b8", label: "76〜" },
  { id: "keep", label: "🔁 継続", hint: "今すぐ・一生もの", special: true },
  { id: "phase2", label: "✈️ 解放待ち", hint: "脱・会社員で開く扉", special: true },
];

// 110項目（マスターリスト）。box: null = 未分類
const SEED = [
  // 列車・乗り物・船
  ["クルーズ船で世界旅行", "train"],
  ["青函トンネル通過", "train"],
  ["雪のこたつ列車", "train"],
  ["グランクラスに乗る", "train"],
  ["寝台特急サンライズに乗る", "train"],
  ["雪の只見線に乗る", "train"],
  ["ひのとりグリーン席で名古屋旅", "train"],
  ["フェリーで瀬戸内の船旅", "train"],
  ["エミレーツのラウンジ利用", "train"],
  ["旅行でタクシー移動を躊躇しない", "train"],
  ["SL（蒸気機関車）に乗る", "train"],
  ["豪華列車（ななつ星・四季島）に乗る", "train"],
  ["日本三大車窓を制覇する", "train"],
  ["駅舎巡り（丸の内・門司港・嘉例川）", "train"],
  // 海外
  ["イギリス（リバティとハリポタ）", "abroad"],
  ["ベルギー（ワッフル・チョコ・ビール）", "abroad"],
  ["フランス（ベタ観光と1mの基準）", "abroad"],
  ["マチュピチュ", "abroad"],
  ["スイスでアルプスとチーズ（ハイジ気分）", "abroad"],
  ["チェンマイ乾季に長期滞在", "abroad"],
  ["イタリア再訪・南部（ナポリ）", "abroad"],
  ["台湾に年1で通う", "abroad"],
  ["ニューヨーク", "abroad"],
  ["カリフォルニア", "abroad"],
  ["ナイアガラの滝", "abroad"],
  ["オーロラを北欧で見る", "abroad"],
  ["クロアチア（魔女宅っぽい街）", "abroad"],
  ["ヨーロッパのクリスマスマーケット", "abroad"],
  ["オーストラリアで暖かいクリスマス", "abroad"],
  ["台湾で年越し", "abroad"],
  ["中国語を話せるようになって台湾へ", "abroad"],
  ["英語を話せて海外を軽々旅する", "abroad"],
  ["アルプスの麓で数日暮らす", "abroad"],
  // 国内旅
  ["日本最北端・稚内", "japan"],
  ["47都道府県制覇＆各地の名物", "japan"],
  ["高千穂", "japan"],
  ["姨捨山の夜景", "japan"],
  ["夏の上高地、朝靄の中を歩く", "nature"],
  ["妻籠宿", "japan"],
  ["雪の飛騨高山", "japan"],
  ["雪の奥入瀬・星野リゾートに篭る", "japan"],
  ["記念艦三笠（横須賀）", "japan"],
  ["竹田城の雲海", "japan"],
  ["吉野の桜", "japan"],
  ["城崎で蟹×良い宿", "japan"],
  ["有馬など近いのに行かない良い宿を卒業", "japan"],
  ["富良野のラベンダー畑", "japan"],
  ["網走監獄", "japan"],
  ["秋田で炊きたてあきたこまち", "japan"],
  ["大山で美味しい湧き水を飲む", "japan"],
  ["ジブリパーク", "japan"],
  ["福井・一本義の酒蔵巡り", "japan"],
  ["越後湯沢ぽんしゅ館・再訪", "japan"],
  ["日本各地の美味しいお店巡り", "japan"],
  ["日本の美味しいパン屋巡り", "japan"],
  ["館鼻岸壁朝市に行く", "japan"],
  ["輪島朝市に行く", "japan"],
  ["「天空」で極楽橋から高野山へ", "japan"],
  ["雪の大谷を歩く", "japan"],
  ["流氷クルーズに乗る", "japan"],
  ["流氷ウォークを体験する", "japan"],
  ["東京ステーションホテルに泊まる", "japan"],
  ["奈良ホテルに泊まる", "japan"],
  // 季節・祭り
  ["長岡花火大会", "season"],
  ["青森ねぶた祭り", "season"],
  ["札幌雪まつりで雪像を見る", "season"],
  // ライブ・推し
  ["サカナクションのライブに行き続ける", "live"],
  ["ミスチルのライブ", "live"],
  ["椎名林檎のライブ", "live"],
  ["宇多田ヒカルのライブ", "live"],
  ["ライブ映像をそろえる", "live"],
  ["西園寺とzakiに会う", "live"],
  ["バレーボール日本代表戦を生観戦", "live"],
  ["ブルーインパルスのショー", "live"],
  ["司馬遼太郎作品をもっと読む", "live"],
  ["読んだ作品の舞台を旅する", "live"],
  // 食・台所
  ["魚を一尾さばく", "food"],
  ["土鍋ごはんを美味しく炊く", "food"],
  ["干しもの（干し椎茸・干し野菜）を作る", "food"],
  ["米麹を使いこなす", "food"],
  ["週末パン屋", "food"],
  ["お気に入りの日本酒を見つける", "food"],
  ["日本酒ペアリングを人に勧められる", "food"],
  ["旬の食材を食べる", "food"],
  ["美味しいフルーツのある日常", "food"],
  ["美味しいもののお取り寄せを楽しむ", "food"],
  ["果物狩り（桃・いちご）", "food"],
  ["一生ものの包丁を買って研ぎを覚える", "food"],
  ["キッチン道具をベストのもので揃える", "food"],
  ["薬膳を学ぶ", "food"],
  // 暮らし・住まい
  ["理想のマンションに住む（低層最上階・大バルコニー）", "home"],
  ["パナソニックで家電を揃える", "home"],
  ["ベランダでハーブ・野菜を育てる", "home"],
  ["犬を飼う", "home"],
  ["カメラを買って旅を撮る", "home"],
  ["旅を形に残す（フォトブック）", "home"],
  // 体・健康
  ["ヘッドスパに一生通う", "body"],
  ["低山ハイクに再挑戦", "body"],
  ["露天風呂付き客室で人目ゼロ温泉", "body"],
  ["パーソナルトレーニングで引き締まった体に", "body"],
  ["栄養に詳しくなって体に反映させる", "body"],
  // 学び・ゼロイチ
  ["簿記3級合格", "learn"],
  ["FP3級合格", "learn"],
  ["YouTubeに動画を1本公開", "learn"],
  ["薬剤師以外のスキルで初めての1円を稼ぐ", "learn"],
  ["「副業薬剤師です」と言える働き方を作る", "learn"],
  ["脱・会社員", "learn"],
  ["カラー診断", "learn"],
  ["骨格診断", "learn"],
  // 人と
  ["社長と年1〜2回ご飯を続ける", "people"],
  ["鵜野さんと大人ディズニー", "people"],
  ["夢がある人と繋がり続ける", "people"],
  // 深呼吸の場所
  ["満天の星空を見ながら露天風呂", "nature"],
  ["白神山地でブナの森に囲まれる", "nature"],
  ["紅葉の涸沢カール", "nature"],
  ["屋久島の苔むす森", "nature"],
  ["熊野古道を歩く", "nature"],
];

function makeItems() {
  return SEED.map((s, i) => ({
    id: "t" + (i + 1),
    text: s[0],
    cat: s[1],
    box: null,
    memo: "",
    done: false,
  }));
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return makeItems();
    const saved = JSON.parse(raw);
    // マージ：新規SEEDが増えても既存の振り分けを保つ
    const base = makeItems();
    const byText = {};
    saved.forEach((s) => (byText[s.text] = s));
    return base.map((b) => (byText[b.text] ? { ...b, ...byText[b.text], cat: b.cat } : b));
  } catch {
    return makeItems();
  }
}

export default function App() {
  const [items, setItems] = useState(load);
  const [view, setView] = useState("list"); // list | boxes
  const [filterCat, setFilterCat] = useState("all");
  const [picking, setPicking] = useState(null); // item being assigned a box
  const [editing, setEditing] = useState(null); // item id whose memo is open
  const [memoDraft, setMemoDraft] = useState("");
  const [openBox, setOpenBox] = useState(null);
  const [showExport, setShowExport] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newText, setNewText] = useState("");
  const [newCat, setNewCat] = useState("japan");
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  const unsorted = items.filter((i) => i.box === null);
  const doneCount = items.filter((i) => i.done).length;

  const counts = useMemo(() => {
    const m = {};
    BOXES.forEach((b) => (m[b.id] = items.filter((i) => i.box === b.id).length));
    return m;
  }, [items]);

  function assign(boxId) {
    setItems((arr) => arr.map((i) => (i.id === picking ? { ...i, box: boxId } : i)));
    const b = BOXES.find((x) => x.id === boxId);
    flash(`「${b.label}」に入れたよ`);
    setPicking(null);
  }
  function unassign(id) {
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, box: null } : i)));
  }
  function toggleDone(id) {
    setItems((arr) => arr.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  }
  function openMemo(it) {
    setEditing(it.id);
    setMemoDraft(it.memo || "");
  }
  function saveMemo() {
    setItems((arr) => arr.map((i) => (i.id === editing ? { ...i, memo: memoDraft.trim() } : i)));
    setEditing(null);
  }

  function addItem() {
    const t = newText.trim();
    if (!t) return;
    const id = "u" + Date.now();
    setItems((arr) => [...arr, { id, text: t, cat: newCat, box: null, memo: "", done: false }]);
    setNewText("");
    setAdding(false);
    setFilterCat("all");
    flash("足したよ。未分類にあるよ");
  }

  function exportText() {
    let out = "🍑 経験にも、旬がある（" + new Date().toLocaleDateString("ja-JP") + " 時点）\n";
    out += `達成 ${doneCount} / 全 ${items.length}\n\n`;
    BOXES.forEach((b) => {
      const list = items.filter((i) => i.box === b.id);
      if (!list.length) return;
      out += `■ ${b.label}${b.hint ? "（" + b.hint + "）" : ""}\n`;
      list.forEach((i) => {
        out += `  ${i.done ? "✓" : "・"} ${i.text}`;
        if (i.memo) out += `  〔${i.memo}〕`;
        out += "\n";
      });
      out += "\n";
    });
    const un = items.filter((i) => i.box === null);
    if (un.length) {
      out += `■ 未分類\n`;
      un.forEach((i) => (out += `  ・ ${i.text}\n`));
    }
    return out;
  }

  const filtered =
    filterCat === "all" ? unsorted : unsorted.filter((i) => i.cat === filterCat);

  return (
    <div style={S.app}>
      <style>{css}</style>

      {/* ヘッダー */}
      <header style={S.header}>
        <div style={S.titleRow}>
          <span style={S.bucket}>🍑</span>
          <div>
            <h1 style={S.h1}>経験にも、旬がある</h1>
            <p style={S.tagline}>タイムバケット</p>
          </div>
        </div>
        <p style={S.creed}>旬のフルーツは、うまい。経験も。</p>
        <div style={S.rules}>
          <span style={S.rule}>全部やらなくていい</span>
          <span style={S.ruleDot}>・</span>
          <span style={S.rule}>いちばんおいしい時期に置く</span>
          <span style={S.ruleDot}>・</span>
          <span style={S.rule}>経験には締切がある（体力・健康）</span>
          <span style={S.ruleDot}>・</span>
          <span style={S.rule}>お金は経験に換えるためにある</span>
        </div>
        <div style={S.progress}>
          <span style={S.progNum}>{doneCount}</span>
          <span style={S.progSlash}>/ {items.length}</span>
          <span style={S.progLabel}>叶えた</span>
          <span style={{ ...S.progNum, marginLeft: "auto", color: C.terra }}>
            {unsorted.length}
          </span>
          <span style={S.progLabel}>未分類</span>
        </div>
      </header>

      {/* タブ */}
      <nav style={S.tabs}>
        <button
          style={{ ...S.tab, ...(view === "list" ? S.tabOn : {}) }}
          onClick={() => setView("list")}
        >
          仕分ける
        </button>
        <button
          style={{ ...S.tab, ...(view === "boxes" ? S.tabOn : {}) }}
          onClick={() => setView("boxes")}
        >
          箱を見る
        </button>
      </nav>

      <main style={S.main}>
        {/* ─── 仕分けビュー ─── */}
        {view === "list" && (
          <>
            <div style={S.catScroll}>
              <button
                style={{ ...S.chip, ...(filterCat === "all" ? S.chipOn : {}) }}
                onClick={() => setFilterCat("all")}
              >
                すべて {unsorted.length}
              </button>
              {Object.entries(CATS).map(([k, c]) => {
                const n = unsorted.filter((i) => i.cat === k).length;
                if (n === 0) return null;
                return (
                  <button
                    key={k}
                    style={{
                      ...S.chip,
                      ...(filterCat === k
                        ? { ...S.chipOn, background: c.color, borderColor: c.color }
                        : {}),
                    }}
                    onClick={() => setFilterCat(k)}
                  >
                    {c.emoji} {n}
                  </button>
                );
              })}
            </div>

            <button style={S.addBtn} onClick={() => setAdding(true)}>
              ＋ やりたいことを足す
            </button>

            {unsorted.length === 0 ? (
              <div style={S.empty}>
                <p style={S.emptyBig}>ぜんぶ箱に入りました 🌿</p>
                <p style={S.emptySub}>「箱を見る」で全体を眺めてみて。</p>
              </div>
            ) : (
              <div style={S.cards}>
                {filtered.map((it) => (
                  <ItemCard
                    key={it.id}
                    it={it}
                    onPick={() => setPicking(it.id)}
                    onMemo={() => openMemo(it)}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {/* ─── 箱ビュー ─── */}
        {view === "boxes" && (
          <div style={S.boxList}>
            <BiasNote counts={counts} />
            {BOXES.map((b) => (
              <BoxRow
                key={b.id}
                box={b}
                count={counts[b.id]}
                items={items.filter((i) => i.box === b.id)}
                open={openBox === b.id}
                onToggle={() => setOpenBox(openBox === b.id ? null : b.id)}
                onDone={toggleDone}
                onOut={unassign}
                onMemo={openMemo}
              />
            ))}
          </div>
        )}
      </main>

      {/* 下部：エクスポート */}
      <footer style={S.footer}>
        <button style={S.exportBtn} onClick={() => setShowExport(true)}>
          ⬇️ 書き出して保存（原本バックアップ）
        </button>
      </footer>

      {/* ─── 箱選びシート ─── */}
      {picking && (
        <Sheet onClose={() => setPicking(null)}>
          <p style={S.sheetTitle}>どの箱に入れる？</p>
          <p style={S.sheetItem}>
            「{items.find((i) => i.id === picking)?.text}」
          </p>
          <div style={S.boxGrid}>
            {BOXES.map((b) => (
              <button
                key={b.id}
                style={{ ...S.boxPick, ...(b.special ? S.boxPickSpecial : {}) }}
                onClick={() => assign(b.id)}
              >
                <span style={S.boxPickLabel}>{b.label}</span>
                {b.hint && <span style={S.boxPickHint}>{b.hint}</span>}
                <span style={S.boxPickCount}>{counts[b.id]}件</span>
              </button>
            ))}
          </div>
        </Sheet>
      )}

      {/* ─── メモ編集シート ─── */}
      {editing && (
        <Sheet onClose={() => setEditing(null)}>
          <p style={S.sheetTitle}>ひとことメモ</p>
          <p style={S.sheetItem}>「{items.find((i) => i.id === editing)?.text}」</p>
          <textarea
            style={S.textarea}
            value={memoDraft}
            onChange={(e) => setMemoDraft(e.target.value)}
            placeholder="例）誰と・どの季節に・予約のコツ など"
            autoFocus
          />
          <button style={S.saveBtn} onClick={saveMemo}>
            メモを保存
          </button>
        </Sheet>
      )}

      {/* ─── 追加シート ─── */}
      {adding && (
        <Sheet onClose={() => setAdding(false)}>
          <p style={S.sheetTitle}>やりたいことを足す</p>
          <p style={S.sheetItem}>ふっと浮かんだら、すぐここに。</p>
          <input
            style={S.input}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="例）祇園祭の宵山を歩く"
            autoFocus
          />
          <p style={S.fieldLabel}>カテゴリ</p>
          <div style={S.catPickGrid}>
            {Object.entries(CATS).map(([k, c]) => (
              <button
                key={k}
                style={{
                  ...S.catPick,
                  ...(newCat === k
                    ? { background: c.color, color: "#fff", borderColor: c.color }
                    : {}),
                }}
                onClick={() => setNewCat(k)}
              >
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
          <button style={S.saveBtn} onClick={addItem}>
            足す
          </button>
        </Sheet>
      )}

      {/* ─── エクスポートシート ─── */}
      {showExport && (
        <Sheet onClose={() => setShowExport(false)}>
          <p style={S.sheetTitle}>このテキストをメモ帳に貼って原本に</p>
          <textarea style={S.exportArea} readOnly value={exportText()} />
          <button
            style={S.saveBtn}
            onClick={() => {
              navigator.clipboard?.writeText(exportText());
              flash("コピーしたよ");
            }}
          >
            ぜんぶコピー
          </button>
        </Sheet>
      )}

      {toast && <div style={S.toast}>{toast}</div>}
    </div>
  );
}

/* ───────── 部品 ───────── */

function ItemCard({ it, onPick, onMemo }) {
  const c = CATS[it.cat];
  return (
    <div style={{ ...S.card, borderLeftColor: c.color }}>
      <div style={S.cardTop}>
        <span style={{ ...S.catDot, background: c.color }} />
        <span style={S.cardText}>{it.text}</span>
      </div>
      {it.memo && <p style={S.cardMemo}>〔{it.memo}〕</p>}
      <div style={S.cardBtns}>
        <button style={{ ...S.pickBtn, background: c.color }} onClick={onPick}>
          箱に入れる
        </button>
        <button style={S.memoBtn} onClick={onMemo}>
          {it.memo ? "✎ メモ" : "＋ メモ"}
        </button>
      </div>
    </div>
  );
}

function BoxRow({ box, count, items, open, onToggle, onDone, onOut, onMemo }) {
  const done = items.filter((i) => i.done).length;
  return (
    <div style={{ ...S.box, ...(box.special ? S.boxSpecial : {}) }}>
      <button style={S.boxHead} onClick={onToggle}>
        <div style={S.boxHeadL}>
          <span style={S.boxLabel}>{box.label}</span>
          {box.hint && <span style={S.boxHint}>{box.hint}</span>}
        </div>
        <div style={S.boxHeadR}>
          <span style={S.boxCount}>{count}</span>
          {done > 0 && <span style={S.boxDone}>✓{done}</span>}
          <span style={{ ...S.chev, transform: open ? "rotate(90deg)" : "none" }}>
            ›
          </span>
        </div>
      </button>
      {open && (
        <div style={S.boxBody}>
          {items.length === 0 ? (
            <p style={S.boxEmpty}>まだ空っぽ。仕分けで入れてみて。</p>
          ) : (
            items.map((it) => {
              const c = CATS[it.cat];
              return (
                <div key={it.id} style={S.bItem}>
                  <button
                    style={{ ...S.check, ...(it.done ? S.checkOn : {}) }}
                    onClick={() => onDone(it.id)}
                  >
                    {it.done ? "✓" : ""}
                  </button>
                  <div style={{ flex: 1 }}>
                    <span
                      style={{
                        ...S.bText,
                        ...(it.done ? S.bTextDone : {}),
                      }}
                    >
                      <span style={{ ...S.miniDot, background: c.color }} />
                      {it.text}
                    </span>
                    {it.memo && <p style={S.bMemo}>〔{it.memo}〕</p>}
                  </div>
                  <button style={S.miniBtn} onClick={() => onMemo(it)}>
                    ✎
                  </button>
                  <button style={S.miniBtn} onClick={() => onOut(it.id)}>
                    ↩
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function BiasNote({ counts }) {
  const ageBoxes = BOXES.filter((b) => !b.special);
  const vals = ageBoxes.map((b) => counts[b.id]);
  const max = Math.max(...vals, 1);
  return (
    <div style={S.bias}>
      <p style={S.biasTitle}>偏りチェック</p>
      <div style={S.biasBars}>
        {ageBoxes.map((b) => (
          <div key={b.id} style={S.biasCol}>
            <div style={S.biasTrack}>
              <div
                style={{
                  ...S.biasFill,
                  height: `${(counts[b.id] / max) * 100}%`,
                }}
              />
            </div>
            <span style={S.biasLabel}>{b.label}</span>
            <span style={S.biasN}>{counts[b.id]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Sheet({ children, onClose }) {
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.sheet} onClick={(e) => e.stopPropagation()}>
        <div style={S.grip} />
        {children}
      </div>
    </div>
  );
}

/* ───────── style ───────── */

const css = `
* { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
button { font-family: inherit; cursor: pointer; }
@keyframes sheetUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
::-webkit-scrollbar { display: none; }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`;

const FONT =
  '-apple-system, BlinkMacSystemFont, "Hiragino Sans", "Yu Gothic", Meiryo, sans-serif';

const S = {
  app: {
    fontFamily: FONT,
    background: C.bg,
    color: C.ink,
    minHeight: "100vh",
    maxWidth: 560,
    margin: "0 auto",
    paddingBottom: 80,
    position: "relative",
  },
  header: {
    padding: "20px 18px 14px",
    borderBottom: `1px solid ${C.line}`,
    background: C.bg,
  },
  titleRow: { display: "flex", alignItems: "center", gap: 12 },
  bucket: { fontSize: 30 },
  h1: { margin: 0, fontSize: 21, fontWeight: 700, letterSpacing: 0.5 },
  tagline: { margin: "2px 0 0", fontSize: 12, color: C.terra, letterSpacing: 2 },
  rules: {
    marginTop: 12,
    paddingTop: 11,
    borderTop: `1px dashed ${C.line}`,
    fontSize: 11,
    color: "#9A958A",
    lineHeight: 1.7,
  },
  rule: { whiteSpace: "nowrap" },
  ruleDot: { color: C.terraSoft, margin: "0 2px" },
  creed: {
    margin: "13px 0 0",
    fontSize: 14,
    fontWeight: 600,
    color: C.terra,
    letterSpacing: 0.5,
  },
  progress: {
    display: "flex",
    alignItems: "baseline",
    gap: 5,
    marginTop: 14,
    fontSize: 13,
    color: "#8A8578",
  },
  progNum: { fontSize: 22, fontWeight: 700, color: C.green, lineHeight: 1 },
  progSlash: { fontSize: 13, color: "#8A8578" },
  progLabel: { fontSize: 12, marginRight: 4 },
  tabs: {
    display: "flex",
    gap: 6,
    padding: "12px 18px 4px",
    background: C.bg,
  },
  tab: {
    flex: 1,
    padding: "9px 0",
    border: `1.5px solid ${C.line}`,
    background: C.card,
    borderRadius: 10,
    fontSize: 14,
    fontWeight: 600,
    color: "#9A958A",
  },
  tabOn: { background: C.greenDeep, color: "#fff", borderColor: C.greenDeep },
  main: { padding: "14px 18px 0" },

  catScroll: {
    display: "flex",
    gap: 7,
    overflowX: "auto",
    paddingBottom: 12,
    flexWrap: "nowrap",
  },
  chip: {
    flexShrink: 0,
    padding: "6px 12px",
    border: `1.5px solid ${C.line}`,
    background: C.card,
    borderRadius: 20,
    fontSize: 13,
    color: C.ink,
    whiteSpace: "nowrap",
  },
  chipOn: { background: C.greenDeep, color: "#fff", borderColor: C.greenDeep },

  cards: { display: "flex", flexDirection: "column", gap: 10 },
  card: {
    background: C.card,
    border: `1px solid ${C.line}`,
    borderLeft: "4px solid",
    borderRadius: 12,
    padding: "13px 14px",
  },
  cardTop: { display: "flex", alignItems: "flex-start", gap: 8 },
  catDot: { width: 9, height: 9, borderRadius: 9, marginTop: 5, flexShrink: 0 },
  cardText: { fontSize: 15, lineHeight: 1.5, fontWeight: 500 },
  cardMemo: { margin: "8px 0 0 17px", fontSize: 12.5, color: C.terra, lineHeight: 1.5 },
  cardBtns: { display: "flex", gap: 8, marginTop: 11 },
  pickBtn: {
    border: "none",
    color: "#fff",
    borderRadius: 8,
    padding: "7px 16px",
    fontSize: 13,
    fontWeight: 700,
  },
  memoBtn: {
    border: `1.5px solid ${C.line}`,
    background: C.card,
    color: "#8A8578",
    borderRadius: 8,
    padding: "7px 14px",
    fontSize: 13,
  },

  empty: { textAlign: "center", padding: "60px 20px" },
  emptyBig: { fontSize: 17, fontWeight: 700, color: C.green },
  emptySub: { fontSize: 13, color: "#9A958A", marginTop: 6 },
  addBtn: {
    width: "100%",
    marginBottom: 14,
    border: `1.5px dashed ${C.leaf}`,
    background: "transparent",
    color: C.greenDeep,
    borderRadius: 10,
    padding: "12px 0",
    fontSize: 14,
    fontWeight: 600,
  },
  input: {
    width: "100%",
    border: `1.5px solid ${C.line}`,
    borderRadius: 10,
    padding: "12px 13px",
    fontSize: 15,
    fontFamily: FONT,
    background: C.card,
    color: C.ink,
    marginBottom: 16,
  },
  fieldLabel: { margin: "0 0 8px", fontSize: 12.5, fontWeight: 700, color: "#8A8578" },
  catPickGrid: {
    display: "flex",
    flexWrap: "wrap",
    gap: 7,
    marginBottom: 18,
  },
  catPick: {
    border: `1.5px solid ${C.line}`,
    background: C.card,
    color: C.ink,
    borderRadius: 18,
    padding: "7px 12px",
    fontSize: 12.5,
  },

  boxList: { display: "flex", flexDirection: "column", gap: 9 },
  box: {
    background: C.card,
    border: `1px solid ${C.line}`,
    borderRadius: 12,
    overflow: "hidden",
  },
  boxSpecial: { borderColor: C.terraSoft, background: "#FDF7F1" },
  boxHead: {
    width: "100%",
    border: "none",
    background: "transparent",
    padding: "14px 15px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  boxHeadL: { display: "flex", alignItems: "baseline", gap: 9 },
  boxLabel: { fontSize: 16, fontWeight: 700 },
  boxHint: { fontSize: 11.5, color: C.terra },
  boxHeadR: { display: "flex", alignItems: "center", gap: 9 },
  boxCount: {
    minWidth: 26,
    textAlign: "center",
    fontSize: 14,
    fontWeight: 700,
    color: C.greenDeep,
    background: "#EAF1EA",
    borderRadius: 14,
    padding: "2px 8px",
  },
  boxDone: { fontSize: 12, color: C.green, fontWeight: 700 },
  chev: { fontSize: 20, color: "#B8B2A6", transition: "transform 0.2s" },
  boxBody: {
    padding: "4px 13px 13px",
    borderTop: `1px solid ${C.line}`,
    display: "flex",
    flexDirection: "column",
    gap: 8,
    paddingTop: 12,
  },
  boxEmpty: { fontSize: 13, color: "#B0A99C", padding: "6px 2px" },
  bItem: { display: "flex", alignItems: "flex-start", gap: 9 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 7,
    border: `2px solid ${C.line}`,
    background: C.card,
    color: "#fff",
    fontSize: 14,
    fontWeight: 700,
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  checkOn: { background: C.green, borderColor: C.green },
  bText: { fontSize: 14.5, lineHeight: 1.5 },
  bTextDone: { textDecoration: "line-through", color: "#B0A99C" },
  miniDot: {
    display: "inline-block",
    width: 7,
    height: 7,
    borderRadius: 7,
    marginRight: 6,
    verticalAlign: "middle",
  },
  bMemo: { margin: "3px 0 0", fontSize: 12, color: C.terra },
  miniBtn: {
    border: "none",
    background: "transparent",
    fontSize: 15,
    color: "#B8B2A6",
    padding: "2px 4px",
    flexShrink: 0,
  },

  bias: {
    background: C.card,
    border: `1px solid ${C.line}`,
    borderRadius: 12,
    padding: "13px 14px",
    marginBottom: 4,
  },
  biasTitle: { margin: "0 0 10px", fontSize: 12.5, fontWeight: 700, color: "#8A8578" },
  biasBars: { display: "flex", gap: 5, alignItems: "flex-end", height: 76 },
  biasCol: { flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 3 },
  biasTrack: {
    width: "100%",
    height: 50,
    background: "#F0ECE2",
    borderRadius: 5,
    display: "flex",
    alignItems: "flex-end",
    overflow: "hidden",
  },
  biasFill: { width: "100%", background: C.leaf, borderRadius: 5, minHeight: 3, transition: "height 0.3s" },
  biasLabel: { fontSize: 9, color: "#9A958A" },
  biasN: { fontSize: 11, fontWeight: 700, color: C.greenDeep },

  footer: {
    position: "fixed",
    bottom: 0,
    left: 0,
    right: 0,
    maxWidth: 560,
    margin: "0 auto",
    padding: "10px 18px calc(10px + env(safe-area-inset-bottom))",
    background: "rgba(251,248,241,0.95)",
    backdropFilter: "blur(6px)",
    borderTop: `1px solid ${C.line}`,
  },
  exportBtn: {
    width: "100%",
    border: `1.5px solid ${C.terraSoft}`,
    background: C.card,
    color: C.terra,
    borderRadius: 10,
    padding: "11px 0",
    fontSize: 13.5,
    fontWeight: 600,
  },

  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(40,36,30,0.4)",
    zIndex: 20,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    animation: "fadeIn 0.2s",
  },
  sheet: {
    width: "100%",
    maxWidth: 560,
    background: C.bg,
    borderRadius: "20px 20px 0 0",
    padding: "10px 18px calc(22px + env(safe-area-inset-bottom))",
    animation: "sheetUp 0.25s ease",
    maxHeight: "82vh",
    overflowY: "auto",
  },
  grip: {
    width: 38,
    height: 4,
    borderRadius: 4,
    background: C.line,
    margin: "0 auto 14px",
  },
  sheetTitle: { margin: "0 0 4px", fontSize: 15, fontWeight: 700 },
  sheetItem: { margin: "0 0 16px", fontSize: 13.5, color: C.terra, lineHeight: 1.5 },
  boxGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9 },
  boxPick: {
    border: `1.5px solid ${C.line}`,
    background: C.card,
    borderRadius: 12,
    padding: "13px 10px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 3,
  },
  boxPickSpecial: { borderColor: C.terraSoft, background: "#FDF7F1" },
  boxPickLabel: { fontSize: 15, fontWeight: 700, color: C.ink },
  boxPickHint: { fontSize: 10.5, color: C.terra },
  boxPickCount: { fontSize: 11, color: "#A8A296" },

  textarea: {
    width: "100%",
    minHeight: 90,
    border: `1.5px solid ${C.line}`,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: FONT,
    resize: "vertical",
    background: C.card,
    color: C.ink,
    marginBottom: 12,
  },
  exportArea: {
    width: "100%",
    height: "46vh",
    border: `1.5px solid ${C.line}`,
    borderRadius: 10,
    padding: 12,
    fontSize: 12,
    fontFamily: "ui-monospace, monospace",
    background: C.card,
    color: C.ink,
    marginBottom: 12,
    lineHeight: 1.6,
  },
  saveBtn: {
    width: "100%",
    border: "none",
    background: C.greenDeep,
    color: "#fff",
    borderRadius: 10,
    padding: "13px 0",
    fontSize: 14.5,
    fontWeight: 700,
  },

  toast: {
    position: "fixed",
    bottom: 76,
    left: "50%",
    transform: "translateX(-50%)",
    background: C.ink,
    color: "#fff",
    padding: "9px 18px",
    borderRadius: 20,
    fontSize: 13,
    zIndex: 30,
    animation: "fadeIn 0.2s",
  },
};
