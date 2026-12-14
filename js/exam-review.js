// 考前複習模組：自選範圍（單元／小節）→ 考前重點提示 → 考前最終測驗
// 七科網站共用同一支模組，只讀取已整理的各單元資料，不改動原始課文。
import { getExamSvg } from "./diagrams.js";

const KEYS = ["A", "B", "C", "D"];

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getReadyChapters(curriculum, chaptersMap) {
  return curriculum
    .filter((c) => c.status === "ready" && chaptersMap[c.id])
    .map((c) => chaptersMap[c.id]);
}

function isSectionSelected(selectedKeys, chapId, secId) {
  return selectedKeys.has(`${chapId}::${secId}`);
}

function getChapterSelectionState(selectedKeys, chap) {
  const secs = chap.sections || [];
  if (!secs.length) return { count: 0, total: 0, all: false, some: false };
  const count = secs.filter((s) => isSectionSelected(selectedKeys, chap.id, s.id)).length;
  return {
    count,
    total: secs.length,
    all: count === secs.length,
    some: count > 0 && count < secs.length,
  };
}

function formatTrapHtml(trap) {
  if (!trap) return "";
  const text = String(trap).trim();

  // 1. 優先依圈號 ①②③... 拆分
  let parts = text.split(/(?=[①②③④⑤⑥⑦⑧⑨⑩])/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const hasLead = !/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(parts[0]);
    const lead = hasLead ? parts.shift() : "";
    return `
      ${lead ? `<div class="review-trap-lead">${lead}</div>` : ""}
      <ul class="review-trap-list">
        ${parts.map((p) => `<li>${p}</li>`).join("")}
      </ul>
    `;
  }

  // 2. 其次依 (1) / （1） 拆分
  parts = text.split(/(?=[（(]\d+[）)])/).map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) {
    const hasLead = !/^[（(]\d+[）)]/.test(parts[0]);
    const lead = hasLead ? parts.shift() : "";
    return `
      ${lead ? `<div class="review-trap-lead">${lead}</div>` : ""}
      <ul class="review-trap-list">
        ${parts.map((p) => `<li>${p}</li>`).join("")}
      </ul>
    `;
  }

  // 3. 若無編號但有中文分號「；」拆出多條重點
  const semiParts = text.split("；").map((s) => s.trim()).filter(Boolean);
  if (semiParts.length >= 2) {
    return `
      <ul class="review-trap-list">
        ${semiParts.map((p) => `<li>${p}</li>`).join("")}
      </ul>
    `;
  }

  return `
    <ul class="review-trap-list">
      <li>${text}</li>
    </ul>
  `;
}

function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function canShuffleOptions(options) {
  if (!Array.isArray(options) || options.length < 2) return false;
  const ban = /(以上皆|皆是|皆非|皆對|皆錯|均是|均非|均對|\([A-D]\)|（[A-D]）|[A-D]、[A-D])/;
  return options.every((opt) => !ban.test(stripHtml(opt)));
}

function shuffleQuestionOptions(q) {
  if (!canShuffleOptions(q.options) || typeof q.answer !== "number") return q;
  const indexed = q.options.map((opt, idx) => ({ opt, isAns: idx === q.answer }));
  const mixed = shuffle(indexed);
  return {
    ...q,
    options: mixed.map((m) => m.opt),
    answer: mixed.findIndex((m) => m.isAns),
  };
}

function extractKeywordsFromSections(sections) {
  const kws = new Set();
  const re = /<span[^>]*class=['"]?kw['"]?[^>]*>([\s\S]*?)<\/span>/gi;
  for (const sec of sections) {
    for (const blk of sec.blocks || []) {
      for (const pt of blk.points || []) {
        let m;
        re.lastIndex = 0;
        while ((m = re.exec(String(pt))) !== null) {
          const clean = stripHtml(m[1]);
          if (clean.length >= 2 && clean.length <= 16 && !/[。！？]$/.test(clean)) {
            kws.add(clean);
          }
        }
      }
    }
  }
  return [...kws];
}

function pickDistractors(target, pool, count = 3) {
  const tClean = stripHtml(target);
  const candidates = shuffle(pool).filter((item) => {
    const c = stripHtml(item);
    if (!c || c === tClean) return false;
    if (c.includes(tClean) || tClean.includes(c)) return false;
    return true;
  });
  const picked = [];
  const seen = new Set([tClean]);
  for (const cand of candidates) {
    const c = stripHtml(cand);
    if (!seen.has(c)) {
      seen.add(c);
      picked.push(c);
      if (picked.length === count) break;
    }
  }
  return picked;
}

function buildClozeQuestions(chap, chosenSecs, globalKwPool) {
  const results = [];
  const kwRe = /<span[^>]*class=['"]?kw['"]?[^>]*>([\s\S]*?)<\/span>/gi;
  const localKwPool = extractKeywordsFromSections(chosenSecs);
  const pool = localKwPool.length >= 6 ? localKwPool : globalKwPool;

  chosenSecs.forEach((sec, si) => {
    (sec.blocks || []).forEach((blk, bi) => {
      (blk.points || []).forEach((pt, pi) => {
        const raw = String(pt);
        const matches = [...raw.matchAll(kwRe)];
        if (!matches.length) return;
        const plainFull = stripHtml(raw);
        if (plainFull.length < 16 || plainFull.length > 130) return;

        // 隨機選這句裡一個適合挖空的關鍵字
        const validMatches = matches.filter((m) => {
          const kw = stripHtml(m[1]);
          return kw.length >= 2 && kw.length <= 16 && !/[。！？]$/.test(kw);
        });
        if (!validMatches.length) return;

        const chosenMatch = validMatches[Math.floor(Math.random() * validMatches.length)];
        const answerKw = stripHtml(chosenMatch[1]);
        const distractors = pickDistractors(answerKw, pool, 3);
        if (distractors.length < 3) return;

        // 只挖空被選中的那一次出現，其餘 HTML 標籤剝除
        const before = stripHtml(raw.slice(0, chosenMatch.index));
        const after = stripHtml(raw.slice(chosenMatch.index + chosenMatch[0].length));
        const clozeStem = `${before}【 ＿＿＿＿ 】${after}`;

        results.push(
          shuffleQuestionOptions({
            _uid: `${chap.id}_dyn_cloze_${si}_${bi}_${pi}`,
            _chapId: chap.id,
            _chapCode: chap.code,
            _chapTitle: chap.title,
            _sourceType: "⚡ 靈活填空變形",
            _isDynamic: true,
            sec: sec.code,
            stem: `根據「${sec.code} ${sec.title}」重點，下列敘述畫線空格處應填入何者？<br><span style="display:inline-block;margin-top:8px;font-weight:700;">${clozeStem}</span>`,
            options: [answerKw, ...distractors],
            answer: 0,
            explain: `完整正確敘述：${plainFull}`,
          })
        );
      });
    });
  });
  return results;
}

function isQuestionLike(text) {
  return /[？?]|^(為何|為什麼|請問|如何|怎麼|哪些|什麼)|嗎[？?]?$|舉.*例/.test(text);
}

function buildFlashcardQuestions(chap, chosenSecs, allSecsChosen, globalFlashcards) {
  const chosenCodes = new Set(chosenSecs.map((s) => s.code));
  const unitCards = (allSecsChosen
    ? chap.flashcards || []
    : (chap.flashcards || []).filter((f) => matchSectionCode(f.sec, chosenCodes))
  ).filter((f) => f.q && f.a);

  const poolCards = unitCards.length >= 6 ? unitCards : globalFlashcards;
  const results = [];

  unitCards.forEach((card, ci) => {
    const qText = stripHtml(card.q);
    const aText = stripHtml(card.a);
    const canForward = aText.length >= 3 && aText.length <= 50;
    // 只有當 card.q 是「純概念名詞」（非問句）時，才適合出成選項當反向題
    const canReverse = !isQuestionLike(qText) && qText.length >= 2 && qText.length <= 24;
    if (!canForward && !canReverse) return;

    const useReverse = canReverse && (!canForward || Math.random() < 0.45);
    if (useReverse) {
      const poolQ = poolCards
        .map((c) => stripHtml(c.q))
        .filter((t) => !isQuestionLike(t) && t.length >= 2 && t.length <= 26);
      const distractors = pickDistractors(qText, poolQ, 3);
      if (distractors.length < 3) return;
      results.push(
        shuffleQuestionOptions({
          _uid: `${chap.id}_dyn_fcR_${ci}`,
          _chapId: chap.id,
          _chapCode: chap.code,
          _chapTitle: chap.title,
          _sourceType: "🃏 概念配對變形",
          _isDynamic: true,
          sec: card.sec || chap.code,
          stem: `下列哪一個核心概念最符合此說明？<br><span style="display:inline-block;margin-top:8px;font-weight:700;">「${aText}」</span>`,
          options: [qText, ...distractors],
          answer: 0,
          explain: `對應概念為「${qText}」：${aText}`,
        })
      );
    } else if (canForward) {
      const poolA = poolCards.map((c) => stripHtml(c.a)).filter((t) => t.length >= 3 && t.length <= 55);
      const distractors = pickDistractors(aText, poolA, 3);
      if (distractors.length < 3) return;
      const stemText = isQuestionLike(qText)
        ? qText
        : `關於「${qText}」，下列哪一項說明最正確？`;
      results.push(
        shuffleQuestionOptions({
          _uid: `${chap.id}_dyn_fcF_${ci}`,
          _chapId: chap.id,
          _chapCode: chap.code,
          _chapTitle: chap.title,
          _sourceType: "🃏 概念配對變形",
          _isDynamic: true,
          sec: card.sec || chap.code,
          stem: stemText,
          options: [aText, ...distractors],
          answer: 0,
          explain: `「${qText.replace(/[？?]+$/, "")}」核心重點：${aText}`,
        })
      );
    }
  });

  return results;
}

function buildTableQuestions(chap, chosenSecs) {
  const results = [];
  chosenSecs.forEach((sec, si) => {
    const tbl = sec.table;
    if (!tbl || !Array.isArray(tbl.headers) || !Array.isArray(tbl.rows)) return;
    if (tbl.headers.length < 3 || tbl.rows.length < 2) return;

    // 蒐集所有有效儲存格：(rowLabel, colHeader, val)
    const entries = [];
    tbl.rows.forEach((row, ri) => {
      const rowLabel = stripHtml(row[0]);
      if (!rowLabel) return;
      for (let ci = 1; ci < Math.min(row.length, tbl.headers.length); ci++) {
        const colHeader = stripHtml(tbl.headers[ci]);
        const val = stripHtml(row[ci]);
        if (!colHeader || val.length < 2 || val.length > 50) continue;
        entries.push({ ri, ci, rowLabel, colHeader, val });
      }
    });
    if (entries.length < 4) return;

    entries.forEach((target) => {
      const correctOpt = `「${target.colHeader}」的「${target.rowLabel}」：${target.val}`;
      // 製作「張冠李戴」的錯配誘答（同欄不同列，或同列不同欄，且值確實不同）
      const wrongCandidates = shuffle(entries)
        .filter((other) => {
          if (other.ri === target.ri && other.ci === target.ci) return false;
          if (other.val === target.val) return false;
          // 優先同列不同欄，或同欄不同列
          return other.ri === target.ri || other.ci === target.ci;
        })
        .map((other) => `「${target.colHeader}」的「${target.rowLabel}」：${other.val}`);

      // 若同列／同欄不足 3 個，改用其他項目的錯配敘述補齊
      if (wrongCandidates.length < 3) {
        for (const other of shuffle(entries)) {
          if (other.val === target.val) continue;
          const stmt = `「${target.colHeader}」的「${other.rowLabel}」：${other.val}`;
          const actual = entries.find((e) => e.ci === target.ci && e.rowLabel === other.rowLabel);
          if (actual && actual.val === other.val) continue;
          if (!wrongCandidates.includes(stmt)) wrongCandidates.push(stmt);
          if (wrongCandidates.length >= 6) break;
        }
      }

      const uniqueWrong = [];
      for (const w of wrongCandidates) {
        if (w !== correctOpt && !uniqueWrong.includes(w)) {
          uniqueWrong.push(w);
          if (uniqueWrong.length === 3) break;
        }
      }
      if (uniqueWrong.length < 3) return;

      results.push(
        shuffleQuestionOptions({
          _uid: `${chap.id}_dyn_tbl_${si}_${target.ri}_${target.ci}`,
          _chapId: chap.id,
          _chapCode: chap.code,
          _chapTitle: chap.title,
          _sourceType: "📊 表格比較變形",
          _isDynamic: true,
          sec: sec.code,
          stem: `關於「${stripHtml(tbl.title)}」，下列配對敘述何者正確？`,
          options: [correctOpt, ...uniqueWrong],
          answer: 0,
          explain: `出自 ${sec.code} 比較表「${stripHtml(tbl.title)}」：${correctOpt}。`,
        })
      );
    });
  });
  return results;
}

function matchSectionCode(itemSec, selectedSecCodes) {
  if (!itemSec) return false;
  if (selectedSecCodes.has(itemSec)) return true;
  for (const code of selectedSecCodes) {
    if (itemSec.includes(code) || code.includes(itemSec)) return true;
  }
  return false;
}

function collectScopeData(readyChapters, selectedKeys) {
  const selectedUnits = [];
  let totalPoints = 0;
  let totalTraps = 0;

  // 先蒐集所選範圍的全局關鍵字與學習卡池，作為小範圍誘答補充
  const globalSections = [];
  const globalFlashcards = [];
  for (const chap of readyChapters) {
    const secs = chap.sections || [];
    const chosenSecs = secs.filter((s) => isSectionSelected(selectedKeys, chap.id, s.id));
    if (!chosenSecs.length) continue;
    globalSections.push(...chosenSecs);
    const chosenCodes = new Set(chosenSecs.map((s) => s.code));
    const allSecsChosen = chosenSecs.length === secs.length;
    const fc = (allSecsChosen
      ? chap.flashcards || []
      : (chap.flashcards || []).filter((f) => matchSectionCode(f.sec, chosenCodes))
    ).filter((f) => f.q && f.a);
    globalFlashcards.push(...fc);
  }
  const globalKwPool = extractKeywordsFromSections(globalSections);

  for (const chap of readyChapters) {
    const secs = chap.sections || [];
    const chosenSecs = secs.filter((s) => isSectionSelected(selectedKeys, chap.id, s.id));
    if (!chosenSecs.length) continue;

    const allSecsChosen = chosenSecs.length === secs.length;
    const chosenCodes = new Set(chosenSecs.map((s) => s.code));

    // 收集原題庫（選項隨機洗牌）
    const quizPool = (allSecsChosen
      ? chap.quiz || []
      : (chap.quiz || []).filter((q) => matchSectionCode(q.sec, chosenCodes))
    ).map((q, i) =>
      shuffleQuestionOptions({
        ...q,
        _uid: `${chap.id}_q_${q.id ?? i}`,
        _chapId: chap.id,
        _chapCode: chap.code,
        _chapTitle: chap.title,
        _sourceType: "觀念測驗",
        _isDynamic: false,
      })
    );

    const examPool = (allSecsChosen
      ? chap.exams || []
      : (chap.exams || []).filter((e) => matchSectionCode(e.sec, chosenCodes))
    ).map((e, i) =>
      shuffleQuestionOptions({
        ...e,
        _uid: `${chap.id}_e_${e.id ?? i}`,
        _chapId: chap.id,
        _chapCode: chap.code,
        _chapTitle: chap.title,
        _sourceType: e.year || "會考／素養",
        _isDynamic: false,
      })
    );

    // 動態生成變形題（填空＋學習卡配對＋表格比較）
    const dynamicPool = [
      ...buildClozeQuestions(chap, chosenSecs, globalKwPool),
      ...buildFlashcardQuestions(chap, chosenSecs, allSecsChosen, globalFlashcards),
      ...buildTableQuestions(chap, chosenSecs),
    ];

    const unitBlocksCount = chosenSecs.reduce(
      (sum, s) => sum + (s.blocks || []).reduce((bSum, b) => bSum + (b.points || []).length, 0),
      0
    );
    const unitTrapsCount = chosenSecs.filter((s) => Boolean(s.trap)).length;
    totalPoints += unitBlocksCount;
    totalTraps += unitTrapsCount;

    selectedUnits.push({
      chapter: chap,
      sections: chosenSecs,
      allSecsChosen,
      pool: [...quizPool, ...examPool],
      dynamicPool,
    });
  }

  const totalClassicQuestions = selectedUnits.reduce((sum, u) => sum + u.pool.length, 0);
  const totalDynamicQuestions = selectedUnits.reduce((sum, u) => sum + u.dynamicPool.length, 0);
  return {
    selectedUnits,
    totalPoints,
    totalTraps,
    totalQuestions: totalClassicQuestions,
    totalDynamicQuestions,
    totalAllQuestions: totalClassicQuestions + totalDynamicQuestions,
  };
}

function drawBalancedQuestions(selectedUnits, limit, examMode = "flexible") {
  const unitPools = selectedUnits
    .map((u) => {
      if (examMode === "classic") {
        return shuffle(u.pool);
      }
      // 靈活變形挑戰：每個單元交錯混搭「動態變形題」與「經典題庫（已洗牌選項）」
      const dyn = shuffle(u.dynamicPool || []);
      const cls = shuffle(u.pool || []);
      const mixed = [];
      while (dyn.length || cls.length) {
        if (dyn.length) mixed.push(dyn.pop());
        if (cls.length) mixed.push(cls.pop());
        if (dyn.length && Math.random() < 0.35) mixed.push(dyn.pop());
      }
      return mixed;
    })
    .filter((p) => p.length > 0);

  if (limit === "all") {
    return shuffle(unitPools.flat());
  }

  const target = Number(limit) || 15;
  const picked = [];
  let cursor = 0;

  while (picked.length < target && unitPools.some((p) => p.length > 0)) {
    const pool = unitPools[cursor % unitPools.length];
    if (pool.length > 0) {
      picked.push(pool.shift());
    }
    cursor++;
  }
  return shuffle(picked);
}

export function renderReviewView(container, curriculum, chaptersMap, options = {}) {
  const readyChapters = getReadyChapters(curriculum, chaptersMap);
  if (!readyChapters.length) {
    container.innerHTML = `<div class="card"><p class="muted">目前尚未載入可複習的單元資料。</p></div>`;
    return;
  }

  const defaultChap = options.currentChapter && chaptersMap[options.currentChapter.id]
    ? options.currentChapter
    : readyChapters[0];

  const selectedKeys = new Set();
  (defaultChap.sections || []).forEach((s) => selectedKeys.add(`${defaultChap.id}::${s.id}`));

  const expandedChaps = new Set();
  let step = "scope"; // "scope" | "tips" | "test"
  let tipsTab = "all"; // "all" | "trap" | "points"
  let questionLimit = "15"; // "10" | "15" | "20" | "all"
  let examMode = "flexible"; // "flexible" | "classic"
  let testQuestions = [];
  let picks = {};
  let submitted = false;
  let isWrongRetry = false;

  function selectUnitAll(chap, checked) {
    (chap.sections || []).forEach((s) => {
      const key = `${chap.id}::${s.id}`;
      if (checked) selectedKeys.add(key);
      else selectedKeys.delete(key);
    });
  }

  function renderStepBar() {
    const steps = [
      { id: "scope", num: "1", label: "自選複習範圍" },
      { id: "tips", num: "2", label: "考前重點提示" },
      { id: "test", num: "3", label: "考前最終測驗" },
    ];
    return `
      <div class="review-stepper" role="navigation" aria-label="考前複習步驟">
        ${steps
          .map((st, idx) => {
            const active = step === st.id;
            const passed =
              (step === "tips" && idx === 0) ||
              (step === "test" && idx < 2);
            return `
              <div class="review-step-item ${active ? "active" : ""} ${passed ? "passed" : ""}">
                <span class="review-step-num">${passed ? "✓" : st.num}</span>
                <span>${st.label}</span>
              </div>
              ${idx < steps.length - 1 ? `<div class="review-step-line"></div>` : ""}
            `;
          })
          .join("")}
      </div>
    `;
  }

  function renderScopeStep() {
    const scope = collectScopeData(readyChapters, selectedKeys);
    const hasSelection = scope.selectedUnits.length > 0;

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="section-pill">考前衝刺模式・第 1 步</span>
            <h2>🎯 考前複習｜自選考試範圍</h2>
            <p class="muted" style="margin:6px 0 0;">
              勾選這次考試要複習的單元（或展開細選小節），系統會為你整理該範圍的<strong>考前重點提示</strong>，並出題進行<strong>最終模擬測驗</strong>！
            </p>
          </div>
        </div>

        ${renderStepBar()}

        <div class="review-quickbar">
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-outline" id="rvSelectAll">☑️ 全選全冊（${readyChapters.length} 單元）</button>
            <button class="btn-outline" id="rvSelectCurrent">📍 只選目前單元（${defaultChap.code}）</button>
            <button class="btn-outline" id="rvClearAll">🧹 清除勾選</button>
          </div>
          <div class="review-summary-pill">
            已選 <strong>${scope.selectedUnits.length}</strong> 單元・<strong>${scope.totalTraps}</strong> 條陷阱提醒・<strong>${scope.totalQuestions}</strong> 題可用題庫
          </div>
        </div>

        <div class="review-unit-grid">
          ${readyChapters
            .map((chap) => {
              const st = getChapterSelectionState(selectedKeys, chap);
              const isExpanded = expandedChaps.has(chap.id);
              const qCount = (chap.quiz || []).length + (chap.exams || []).length;
              return `
                <div class="review-unit-card ${st.all ? "checked" : st.some ? "partial" : ""}">
                  <div class="review-unit-top">
                    <label class="review-check-label">
                      <input type="checkbox" class="review-chap-cb" data-cid="${chap.id}" ${st.all ? "checked" : ""} />
                      <div>
                        <div class="review-unit-code">${chap.code} ${chap.id === defaultChap.id ? '<span class="review-tag-now">目前單元</span>' : ""}</div>
                        <div class="review-unit-title">${chap.title}</div>
                      </div>
                    </label>
                    <button type="button" class="review-expand-btn" data-expand="${chap.id}" aria-expanded="${isExpanded}">
                      ${isExpanded ? "收合小節 ▲" : `細選小節 (${st.count}/${st.total}) ▼`}
                    </button>
                  </div>

                  <div class="review-unit-meta">
                    <span>📖 ${(chap.sections || []).length} 個小節</span>
                    <span>✍️ ${qCount} 題題庫</span>
                  </div>

                  ${
                    isExpanded
                      ? `<div class="review-sec-list">
                          ${(chap.sections || [])
                            .map((sec) => {
                              const secChecked = isSectionSelected(selectedKeys, chap.id, sec.id);
                              return `
                                <label class="review-sec-item">
                                  <input type="checkbox" class="review-sec-cb" data-cid="${chap.id}" data-sid="${sec.id}" ${secChecked ? "checked" : ""} />
                                  <span><strong>${sec.code}</strong> ${sec.title}</span>
                                </label>
                              `;
                            })
                            .join("")}
                        </div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>

        <div class="review-footer-bar">
          <div class="muted">
            ${
              hasSelection
                ? `已鎖定範圍：${scope.selectedUnits.map((u) => `${u.chapter.code}（${u.sections.length} 節）`).join("、")}`
                : "⚠️ 請至少勾選 1 個單元或小節才能產生重點提示。"
            }
          </div>
          <button class="btn-primary review-cta" id="rvGoTips" ${hasSelection ? "" : "disabled"}>
            ✨ 產生考前重點提示 →
          </button>
        </div>
      </div>
    `;

    // 設部分勾選的 indeterminate 狀態
    readyChapters.forEach((chap) => {
      const st = getChapterSelectionState(selectedKeys, chap);
      const cb = container.querySelector(`.review-chap-cb[data-cid="${chap.id}"]`);
      if (cb) cb.indeterminate = st.some;
    });

    container.querySelector("#rvSelectAll").addEventListener("click", () => {
      readyChapters.forEach((c) => selectUnitAll(c, true));
      render();
    });
    container.querySelector("#rvSelectCurrent").addEventListener("click", () => {
      selectedKeys.clear();
      selectUnitAll(defaultChap, true);
      render();
    });
    container.querySelector("#rvClearAll").addEventListener("click", () => {
      selectedKeys.clear();
      render();
    });

    container.querySelectorAll(".review-chap-cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        const chap = chaptersMap[cb.dataset.cid];
        if (chap) selectUnitAll(chap, cb.checked);
        render();
      });
    });

    container.querySelectorAll(".review-sec-cb").forEach((cb) => {
      cb.addEventListener("change", () => {
        const key = `${cb.dataset.cid}::${cb.dataset.sid}`;
        if (cb.checked) selectedKeys.add(key);
        else selectedKeys.delete(key);
        render();
      });
    });

    container.querySelectorAll("[data-expand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.expand;
        if (expandedChaps.has(cid)) expandedChaps.delete(cid);
        else expandedChaps.add(cid);
        render();
      });
    });

    const goTips = container.querySelector("#rvGoTips");
    if (goTips) {
      goTips.addEventListener("click", () => {
        if (options.stopSpeech) options.stopSpeech();
        step = "tips";
        tipsTab = "all";
        render();
        window.scrollTo({ top: 140, behavior: "smooth" });
      });
    }
  }

  function renderTipsStep() {
    const scope = collectScopeData(readyChapters, selectedKeys);
    if (!scope.selectedUnits.length) {
      step = "scope";
      render();
      return;
    }

    const totalAvail = examMode === "flexible" ? scope.totalAllQuestions : scope.totalQuestions;
    const countOptions = [10, 15, 20].filter((n) => n < totalAvail);
    if (questionLimit !== "all" && Number(questionLimit) > totalAvail) {
      questionLimit = countOptions.length ? String(countOptions[countOptions.length - 1]) : "all";
    }

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="section-pill">考前衝刺模式・第 2 步</span>
            <h2>📌 考前重點提示（已選 ${scope.selectedUnits.length} 單元）</h2>
            <p class="muted" style="margin:6px 0 0;">
              考前先快速掃過必避陷阱與核心觀念；可搭配右上角「🙈 遮罩」自我抽背關鍵字！
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="para-speak-btn" id="rvSpeakTips" title="朗讀目前的考前重點">🔊 唸這段</button>
            <button class="btn-outline" id="rvBackScope">← 重新調整範圍</button>
          </div>
        </div>

        ${renderStepBar()}

        <div class="subnav" style="margin-bottom:16px;">
          <button class="subnav-btn ${tipsTab === "all" ? "active" : ""}" data-ttab="all">📋 全部重點（陷阱＋核心）</button>
          <button class="subnav-btn ${tipsTab === "trap" ? "active" : ""}" data-ttab="trap">⚠️ 只看必避陷阱（${scope.totalTraps} 條）</button>
          <button class="subnav-btn ${tipsTab === "points" ? "active" : ""}" data-ttab="points">💡 只看核心觀念</button>
        </div>

        <div id="rvTipsContent" class="review-tips-list">
          ${scope.selectedUnits
            .map(
              (u) => `
            <article class="review-tip-unit">
              <div class="review-tip-unit-head">
                <span class="badge" style="background:#0f172a;color:#fde68a;">${u.chapter.code}</span>
                <h3>${u.chapter.title}</h3>
                <span class="muted" style="font-size:0.85rem;">涵蓋 ${u.sections.length} 個小節</span>
              </div>

              ${u.sections
                .map((sec) => {
                  const showTrap = (tipsTab === "all" || tipsTab === "trap") && sec.trap;
                  const showBlocks = tipsTab === "all" || tipsTab === "points";
                  return `
                    <div class="review-tip-sec">
                      <div class="review-tip-sec-title">${sec.code}｜${sec.title}</div>

                      ${
                        showTrap
                          ? `<div class="callout callout-trap review-trap-box" style="margin:10px 0;">
                              <div class="callout-ico">⚠️</div>
                              <div class="review-trap-body">
                                <div class="review-trap-heading">必避考點陷阱</div>
                                ${formatTrapHtml(sec.trap)}
                              </div>
                            </div>`
                          : ""
                      }

                      ${
                        showBlocks
                          ? `<div class="review-tip-blocks">
                              ${(sec.blocks || [])
                                .map(
                                  (b) => `
                                <div class="concept-box ${b.kind || "normal"}">
                                  <h4>${b.title}</h4>
                                  <ul>
                                    ${(b.points || []).map((pt) => `<li>${pt}</li>`).join("")}
                                  </ul>
                                </div>
                              `
                                )
                                .join("")}
                            </div>`
                          : ""
                      }
                    </div>
                  `;
                })
                .join("")}
            </article>
          `
            )
            .join("")}
        </div>

        <div class="review-launch-box">
          <div>
            <h3 style="margin:0 0 4px;">🔥 準備好驗收成果了嗎？</h3>
            <p class="muted" style="margin:0;">
              已備妥 <strong>${scope.totalQuestions}</strong> 題經典題庫 ＋ <strong>${scope.totalDynamicQuestions}</strong> 題範圍變形題，每次抽題皆會重排選項順序！
            </p>
          </div>
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <label class="review-count-label">
              出題模式：
              <select id="rvExamMode" class="review-select">
                <option value="flexible" ${examMode === "flexible" ? "selected" : ""}>🎲 靈活變形挑戰（題庫＋動態變形）</option>
                <option value="classic" ${examMode === "classic" ? "selected" : ""}>📝 經典題庫（原題庫＋選項洗牌）</option>
              </select>
            </label>
            <label class="review-count-label">
              測驗題數：
              <select id="rvQuestionLimit" class="review-select">
                ${countOptions
                  .map(
                    (n) =>
                      `<option value="${n}" ${questionLimit === String(n) ? "selected" : ""}>${n} 題（均衡抽題）</option>`
                  )
                  .join("")}
                <option value="all" ${questionLimit === "all" ? "selected" : ""}>全部 ${totalAvail} 題（完整實戰）</option>
              </select>
            </label>
            <button class="btn-primary review-cta" id="rvStartTest" ${totalAvail === 0 ? "disabled" : ""}>
              🚀 進入考前最終測驗 →
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-ttab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        tipsTab = btn.dataset.ttab;
        render();
      });
    });

    const speakBtn = container.querySelector("#rvSpeakTips");
    if (speakBtn && options.speakText) {
      speakBtn.addEventListener("click", () => {
        const target = container.querySelector("#rvTipsContent");
        if (target) options.speakText(target.innerText, speakBtn);
      });
    }

    container.querySelector("#rvBackScope").addEventListener("click", () => {
      if (options.stopSpeech) options.stopSpeech();
      step = "scope";
      render();
    });

    const modeSel = container.querySelector("#rvExamMode");
    if (modeSel) {
      modeSel.addEventListener("change", () => {
        examMode = modeSel.value;
        render();
      });
    }

    const limitSel = container.querySelector("#rvQuestionLimit");
    if (limitSel) {
      limitSel.addEventListener("change", () => {
        questionLimit = limitSel.value;
      });
    }

    const startBtn = container.querySelector("#rvStartTest");
    if (startBtn) {
      startBtn.addEventListener("click", () => {
        if (options.stopSpeech) options.stopSpeech();
        const freshScope = collectScopeData(readyChapters, selectedKeys);
        testQuestions = drawBalancedQuestions(freshScope.selectedUnits, questionLimit, examMode);
        picks = {};
        submitted = false;
        isWrongRetry = false;
        step = "test";
        render();
        window.scrollTo({ top: 140, behavior: "smooth" });
      });
    }
  }

  function renderTestStep() {
    const scope = collectScopeData(readyChapters, selectedKeys);
    const answeredCount = Object.keys(picks).length;
    const correctCount = submitted
      ? testQuestions.filter((q) => picks[q._uid] === q.answer).length
      : 0;
    const score = submitted && testQuestions.length
      ? Math.round((correctCount / testQuestions.length) * 100)
      : 0;

    // 各單元成績分析
    const unitStats = [];
    if (submitted) {
      const byChap = new Map();
      testQuestions.forEach((q) => {
        if (!byChap.has(q._chapId)) {
          byChap.set(q._chapId, { code: q._chapCode, title: q._chapTitle, total: 0, correct: 0 });
        }
        const entry = byChap.get(q._chapId);
        entry.total++;
        if (picks[q._uid] === q.answer) entry.correct++;
      });
      byChap.forEach((v) => unitStats.push(v));
    }

    const wrongQuestions = submitted
      ? testQuestions.filter((q) => picks[q._uid] !== q.answer)
      : [];

    container.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div>
            <span class="section-pill">考前衝刺模式・第 3 步</span>
            <h2>🏆 考前最終測驗（共 ${testQuestions.length} 題${isWrongRetry ? "・錯題重練" : ""}）</h2>
            <p class="muted" style="margin:4px 0 0;">
              範圍：${scope.selectedUnits.map((u) => u.chapter.code).join("、")}｜全部作答完點「交卷批改」看成績與弱點分析。
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn-outline" id="rvBackTips">📖 回重點提示</button>
            <button class="btn-outline" id="rvTestChangeScope">🔧 重選範圍</button>
          </div>
        </div>

        ${renderStepBar()}

        ${
          submitted
            ? `
          <div class="callout ${score >= 80 ? "callout-tip" : "callout-trap"}" style="justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:16px;">
            <div>
              <strong style="font-size:1.1rem;">🏁 最終測驗成績：${score} 分（答對 ${correctCount} / ${testQuestions.length} 題）</strong>
              <div style="font-size:0.92rem;margin-top:4px;">
                ${
                  score >= 85
                    ? "🌟 太強了！考前準備非常扎實，保持這個手感上考場吧！"
                    : score >= 60
                    ? "👏 基礎不錯！把下方紅色錯題與弱點單元再看過一次就能衝高分！"
                    : "💪 考前發現盲點就是賺到！建議先看錯題解析與重點提示，再重練一次！"
                }
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${wrongQuestions.length ? `<button class="btn-again" id="rvRetryWrong">🎯 只重練錯題（${wrongQuestions.length} 題）</button>` : ""}
              <button class="btn-primary" id="rvNewPaper">🔄 再抽一份新題卷</button>
            </div>
          </div>

          <div class="review-unit-analysis">
            <h4 style="margin:0 0 10px;">📊 各單元掌握度分析</h4>
            <div class="review-analysis-grid">
              ${unitStats
                .map((st) => {
                  const pct = Math.round((st.correct / st.total) * 100);
                  const weak = pct < 70;
                  return `
                    <div class="review-analysis-item ${weak ? "weak" : "good"}">
                      <div style="display:flex;justify-content:space-between;font-weight:800;font-size:0.9rem;">
                        <span>${st.code} ${st.title}</span>
                        <span>${st.correct}/${st.total} (${pct}%)</span>
                      </div>
                      <div class="progress-track" style="margin:6px 0 4px;height:8px;">
                        <div class="progress-fill" style="width:${pct}%;background:${weak ? "#f59e0b" : "#10b981"};"></div>
                      </div>
                      <div style="font-size:0.78rem;color:${weak ? "#b45309" : "#047857"};">
                        ${weak ? "⚠️ 建議考前再複習此單元重點" : "✅ 掌握良好"}
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
          `
            : `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;background:#f8fafc;padding:12px 16px;border-radius:12px;border:1px solid #e2e8f0;margin-bottom:18px;">
            <div>目前作答進度：<strong>${answeredCount} / ${testQuestions.length} 題</strong></div>
            <button class="btn-primary" id="rvSubmitTest">📝 交卷批改並看弱點分析</button>
          </div>
          `
        }

        <div style="display:flex;flex-direction:column;gap:18px;">
          ${testQuestions
            .map((q, i) => {
              const sel = picks[q._uid];
              return `
                <article style="border:1.5px solid #e2e8f0;border-radius:16px;padding:18px;background:#fff;">
                  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px;">
                    <span class="badge" style="background:#0f172a;color:#fde68a;">${q._chapCode}</span>
                    <span class="section-pill" style="margin:0;">${q.sec || q._chapTitle}</span>
                    <span class="badge" style="background:#e0f2fe;color:#0369a1;">${q._sourceType}</span>
                    <span class="muted" style="font-size:0.85rem;">第 ${i + 1} 題</span>
                  </div>
                  <div class="q-stem" style="margin-top:4px;">${q.stem}</div>
                  ${q.svgType ? `<div class="q-svg-box">${getExamSvg(q.svgType)}</div>` : ""}
                  <div class="opt-list">
                    ${(q.options || [])
                      .map((opt, oi) => {
                        let cls = "opt-btn";
                        if (submitted) {
                          if (oi === q.answer) cls += " correct";
                          else if (oi === sel) cls += " wrong";
                        } else if (oi === sel) {
                          cls += " active";
                        }
                        const activeStyle = !submitted && oi === sel ? "border-color:#0f766e;background:#f0fdfa;" : "";
                        return `<button class="${cls}" style="${activeStyle}" data-ruid="${q._uid}" data-ropt="${oi}" ${submitted ? "disabled" : ""}>
                          <span class="opt-key" style="${!submitted && oi === sel ? "background:#0f766e;color:#fff;" : ""}">${KEYS[oi]}</span>
                          <span>${opt}</span>
                        </button>`;
                      })
                      .join("")}
                  </div>
                  ${
                    submitted
                      ? `<div class="explain-box">
                          <div style="font-weight:900;color:${sel === q.answer ? "#059669" : "#e11d48"};margin-bottom:4px;">
                            ${sel === q.answer ? "✅ 回答正確！" : sel === undefined ? `⚠️ 未作答｜正確答案：(${KEYS[q.answer]})` : `❌ 答錯了｜正確答案：(${KEYS[q.answer]})`}
                          </div>
                          <div>${q.explain || ""}</div>
                        </div>`
                      : ""
                  }
                </article>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    container.querySelector("#rvBackTips").addEventListener("click", () => {
      step = "tips";
      render();
      window.scrollTo({ top: 140, behavior: "smooth" });
    });
    container.querySelector("#rvTestChangeScope").addEventListener("click", () => {
      step = "scope";
      render();
      window.scrollTo({ top: 140, behavior: "smooth" });
    });

    container.querySelectorAll("[data-ruid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        picks[btn.dataset.ruid] = Number(btn.dataset.ropt);
        render();
      });
    });

    const subBtn = container.querySelector("#rvSubmitTest");
    if (subBtn) {
      subBtn.addEventListener("click", () => {
        submitted = true;
        render();
        window.scrollTo({ top: 140, behavior: "smooth" });
      });
    }

    const retryBtn = container.querySelector("#rvRetryWrong");
    if (retryBtn) {
      retryBtn.addEventListener("click", () => {
        testQuestions = shuffle(wrongQuestions);
        picks = {};
        submitted = false;
        isWrongRetry = true;
        render();
        window.scrollTo({ top: 140, behavior: "smooth" });
      });
    }

    const newBtn = container.querySelector("#rvNewPaper");
    if (newBtn) {
      newBtn.addEventListener("click", () => {
        const freshScope = collectScopeData(readyChapters, selectedKeys);
        testQuestions = drawBalancedQuestions(freshScope.selectedUnits, questionLimit, examMode);
        picks = {};
        submitted = false;
        isWrongRetry = false;
        render();
        window.scrollTo({ top: 140, behavior: "smooth" });
      });
    }
  }

  function render() {
    if (step === "scope") renderScopeStep();
    else if (step === "tips") renderTipsStep();
    else renderTestStep();
  }

  render();
}
