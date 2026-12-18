// English Coach - Stage 1 (lessons, no AI). All data stays in localStorage on this device.
(function () {
  "use strict";

  const PASS = 70; // percent needed for a "you" line to count as passed
  const STORE_KEY = "ec_progress_v1";
  const $ = (id) => document.getElementById(id);

  // ---------- progress ----------
  function loadProgress() {
    try {
      const p = JSON.parse(localStorage.getItem(STORE_KEY));
      if (p && typeof p === "object") return Object.assign({ best: {}, practised: 0, streak: 0, lastDay: "" }, p);
    } catch (e) { /* ignore broken data */ }
    return { best: {}, practised: 0, streak: 0, lastDay: "" };
  }
  let progress = loadProgress();
  function saveProgress() { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); }

  function dayKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function countPractice() {
    const today = dayKey(new Date());
    if (progress.lastDay !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      progress.streak = progress.lastDay === dayKey(y) ? progress.streak + 1 : 1;
      progress.lastDay = today;
    }
    progress.practised += 1;
    saveProgress();
  }
  function markPractice(lessonId, idx, score) {
    const k = lessonId + ":" + idx;
    progress.best[k] = Math.max(progress.best[k] || 0, score);
    countPractice();
  }
  function currentStreak() {
    // streak is broken if the last practice day was before yesterday
    const today = new Date(); const y = new Date(); y.setDate(y.getDate() - 1);
    return (progress.lastDay === dayKey(today) || progress.lastDay === dayKey(y)) ? progress.streak : 0;
  }
  function lessonStats(lesson) {
    let total = 0, passed = 0;
    lesson.lines.forEach((l, i) => {
      if (l.who !== "you") return;
      total++;
      if ((progress.best[lesson.id + ":" + i] || 0) >= PASS) passed++;
    });
    return { total, passed, done: total > 0 && passed === total };
  }

  // ---------- speech synthesis (listen) ----------
  const synth = window.speechSynthesis;
  let rate = parseFloat(localStorage.getItem("ec_rate") || "0.7");
  let enVoice = null;
  function pickVoice() {
    if (!synth) return;
    const voices = synth.getVoices();
    enVoice =
      voices.find((v) => v.lang === "en-US" && /google/i.test(v.name)) ||
      voices.find((v) => v.lang === "en-US") ||
      voices.find((v) => /^en[-_]/i.test(v.lang)) || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }

  function speak(text, onEnd) {
    if (!synth) { toast("اس براؤزر میں آواز سنانے کی سہولت نہیں ہے۔"); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US";
    if (enVoice) u.voice = enVoice;
    u.rate = rate;
    if (onEnd) { u.onend = onEnd; u.onerror = onEnd; }
    synth.speak(u);
  }

  // ---------- speech recognition (speak) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let activeRec = null;

  // ---------- word comparison ----------
  const CONTRACTIONS = {
    "i'm": "i am", "it's": "it is", "that's": "that is", "i'll": "i will", "you'll": "you will",
    "we'll": "we will", "don't": "do not", "can't": "cannot", "won't": "will not", "i've": "i have",
    "we're": "we are", "you're": "you are", "let's": "let us", "what's": "what is", "there's": "there is",
    "isn't": "is not", "doesn't": "does not", "didn't": "did not", "i'd": "i would", "we've": "we have",
    "ok": "okay"
  };
  const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
  const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
  function numWords(n) {
    if (n < 20) return ONES[n];
    if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : "");
    if (n < 1000) return ONES[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
    if (n < 1000000) return numWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numWords(n % 1000) : "");
    return String(n);
  }
  function normalize(text) {
    let t = text.toLowerCase().replace(/[’`]/g, "'");
    // "$300" -> "300 dollars"
    t = t.replace(/\$\s?([\d,]+)/g, (m, d) => d.replace(/,/g, "") + " dollars");
    t = t.replace(/\d[\d,]*/g, (d) => numWords(parseInt(d.replace(/,/g, ""), 10)));
    t = t.replace(/[^a-z' ]+/g, " ");
    return t.split(/\s+/).filter(Boolean)
      .map((w) => CONTRACTIONS[w] || w.replace(/^'+|'+$/g, ""))
      .join(" ").split(" ").filter(Boolean);
  }
  // Longest common subsequence: which expected words were heard (in order)
  function compare(expectedText, heardText) {
    const shown = expectedText.split(/\s+/).filter(Boolean);
    // map each shown word to its normalized pieces so colouring follows what the user sees
    const pieces = []; // {shownIdx, word}
    shown.forEach((w, i) => normalize(w).forEach((p) => pieces.push({ i, w: p })));
    const exp = pieces.map((p) => p.w);
    const got = normalize(heardText);
    const n = exp.length, m = got.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let a = n - 1; a >= 0; a--)
      for (let b = m - 1; b >= 0; b--)
        dp[a][b] = exp[a] === got[b] ? dp[a + 1][b + 1] + 1 : Math.max(dp[a + 1][b], dp[a][b + 1]);
    const hit = new Array(n).fill(false);
    let a = 0, b = 0;
    while (a < n && b < m) {
      if (exp[a] === got[b]) { hit[a] = true; a++; b++; }
      else if (dp[a + 1][b] >= dp[a][b + 1]) a++;
      else b++;
    }
    const shownOk = shown.map(() => true);
    pieces.forEach((p, k) => { if (!hit[k]) shownOk[p.i] = false; });
    const score = n ? Math.round((hit.filter(Boolean).length / n) * 100) : 0;
    return { shown, shownOk, score };
  }

  // ---------- UI helpers ----------
  let toastTimer = null;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg; t.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 3500);
  }
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // ---------- home screen ----------
  function renderHome() {
    $("statStreak").textContent = currentStreak();
    $("statSentences").textContent = progress.practised;
    const list = $("lessonList"); list.innerHTML = "";
    let doneCount = 0;
    LESSONS.forEach((lesson, i) => {
      const s = lessonStats(lesson);
      if (s.done) doneCount++;
      const li = el("li");
      const btn = el("button", "lesson-item" + (s.done ? " done" : ""));
      btn.appendChild(el("span", "lesson-num", s.done ? "✓" : String(i + 1)));
      const txt = el("span", "lesson-text");
      txt.appendChild(el("strong", null, lesson.title));
      const sm = el("small", null, lesson.en + "  ·  " + s.passed + "/" + s.total);
      sm.dir = "ltr";
      txt.appendChild(sm);
      const bar = el("span", "lesson-bar"); const fill = el("i");
      fill.style.width = (s.total ? (s.passed / s.total) * 100 : 0) + "%";
      bar.appendChild(fill); txt.appendChild(bar);
      btn.appendChild(txt);
      btn.addEventListener("click", () => { location.hash = "#lesson/" + lesson.id; });
      li.appendChild(btn); list.appendChild(li);
    });
    $("statLessons").textContent = doneCount + "/" + LESSONS.length;

    const notes = [];
    if (!SR) notes.push("اس براؤزر میں بولنے کی جانچ (مائیک) کام نہیں کرتی۔ فون پر Google Chrome میں کھولیں۔");
    if (!synth) notes.push("اس براؤزر میں آواز سنانے کی سہولت نہیں ہے۔");
    const sn = $("supportNote");
    sn.textContent = notes.join(" ");
    sn.classList.toggle("hidden", notes.length === 0);
  }

  // ---------- lesson screen ----------
  let currentLesson = null;
  let playAllActive = false;

  function renderLesson(lesson) {
    currentLesson = lesson;
    $("lessonEn").textContent = lesson.en;
    const box = $("lineList"); box.innerHTML = "";
    lesson.lines.forEach((line, idx) => box.appendChild(lineCard(lesson, line, idx)));
  }

  function lineCard(lesson, line, idx) {
    const card = el("article", "line " + line.who);
    card.id = "line-" + idx;
    const who = el("div", "who", line.who === "client" ? "کلائنٹ" : "آپ");
    const best = progress.best[lesson.id + ":" + idx];
    if (best != null) { const b = el("span", "best", "best " + best + "%"); b.dir = "ltr"; who.appendChild(b); }
    card.appendChild(who);
    const en = el("p", "en", line.en); en.dir = "ltr"; card.appendChild(en);
    card.appendChild(el("p", "ur", line.ur));
    const say = el("p", "say"); say.appendChild(document.createTextNode("ادائیگی: "));
    say.appendChild(el("b", null, line.say)); card.appendChild(say);

    const actions = el("div", "actions");
    const listen = el("button", "btn btn-listen", "🔊 سنیں");
    listen.addEventListener("click", () => speak(line.en));
    const spk = el("button", "btn btn-speak", "🎤 بولیں");
    spk.addEventListener("click", () => startListening(lesson, line, idx, spk, card));
    actions.appendChild(listen); actions.appendChild(spk);
    card.appendChild(actions);
    return card;
  }

  function startListening(lesson, line, idx, btn, card) {
    if (!SR) { toast("مائیک والی جانچ صرف Google Chrome میں چلتی ہے۔"); return; }
    if (activeRec) { activeRec.abort(); activeRec = null; return; }
    if (synth) synth.cancel();
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    activeRec = rec;
    let gotResult = false;
    btn.classList.add("listening"); btn.textContent = "⏺ سن رہا ہوں… بولیں";

    rec.onresult = (ev) => {
      gotResult = true;
      const alts = Array.from(ev.results[0]).map((a) => a.transcript);
      let bestR = null, heard = "";
      alts.forEach((t) => { const r = compare(line.en, t); if (!bestR || r.score > bestR.score) { bestR = r; heard = t; } });
      showResult(card, bestR, heard);
      markPractice(lesson.id, idx, bestR.score);
      const w = card.querySelector(".who .best");
      const bestVal = progress.best[lesson.id + ":" + idx];
      if (w) w.textContent = "best " + bestVal + "%";
      else { const b = el("span", "best", "best " + bestVal + "%"); b.dir = "ltr"; card.querySelector(".who").appendChild(b); }
      const s = lessonStats(lesson);
      if (s.done && line.who === "you" && bestR.score >= PASS) toast("شاباش! یہ سبق مکمل ہو گیا ✓");
    };
    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") toast("مائیک کی اجازت نہیں ملی۔ براؤزر میں مائیک کی اجازت دیں۔");
      else if (ev.error === "no-speech") toast("کوئی آواز نہیں سنی۔ دوبارہ بٹن دبا کر صاف بولیں۔");
      else if (ev.error === "network") toast("بولنے کی جانچ کے لیے انٹرنیٹ چاہیے۔");
      else if (ev.error !== "aborted") toast("مسئلہ آیا: " + ev.error);
    };
    rec.onend = () => {
      activeRec = null;
      btn.classList.remove("listening"); btn.textContent = "🎤 بولیں";
      if (!gotResult) { /* nothing heard; error toast already shown if needed */ }
    };
    try { rec.start(); } catch (e) { activeRec = null; btn.classList.remove("listening"); btn.textContent = "🎤 بولیں"; }
  }

  function showResult(card, r, heard) {
    let box = card.querySelector(".result");
    if (!box) { box = el("div", "result"); card.appendChild(box); }
    box.innerHTML = "";
    const good = r.score >= PASS;
    const msg = r.score === 100 ? "بہت خوب! سارے الفاظ صحیح ✓"
      : good ? "اچھا! سرخ الفاظ پر تھوڑی توجہ دیں۔"
      : "دوبارہ کوشش کریں۔ پہلے «سنیں» دبا کر غور سے سنیں۔";
    const sc = el("div", "score " + (good ? "good" : "bad"));
    sc.appendChild(el("span", null, "نمبر: "));
    const num = el("span", null, r.score + "%"); num.dir = "ltr"; sc.appendChild(num);
    sc.appendChild(el("span", null, " — " + msg));
    box.appendChild(sc);

    const words = el("div", "words");
    r.shown.forEach((w, i) => words.appendChild(el("span", "w " + (r.shownOk[i] ? "ok" : "miss"), w)));
    box.appendChild(words);

    const missed = r.shown.filter((w, i) => !r.shownOk[i]);
    if (missed.length) {
      const p = el("p", "heard"); p.appendChild(document.createTextNode("یہ الفاظ صحیح سنائی نہیں دیے: "));
      const s = el("span", null, missed.join(", ")); s.dir = "ltr"; p.appendChild(s); box.appendChild(p);
    }
    const h = el("p", "heard"); h.appendChild(document.createTextNode("فون نے یہ سنا: "));
    const hs = el("span", null, "“" + heard + "”"); hs.dir = "ltr"; h.appendChild(hs); box.appendChild(h);
  }

  function playAll() {
    if (!currentLesson) return;
    if (playAllActive) { stopPlayAll(); return; }
    playAllActive = true;
    $("playAllBtn").textContent = "⏹ روکیں";
    let i = 0;
    const next = () => {
      document.querySelectorAll(".line.speaking").forEach((c) => c.classList.remove("speaking"));
      if (!playAllActive || i >= currentLesson.lines.length) { stopPlayAll(); return; }
      const card = $("line-" + i);
      if (card) { card.classList.add("speaking"); card.scrollIntoView({ behavior: "smooth", block: "center" }); }
      const text = currentLesson.lines[i].en; i++;
      speak(text, () => setTimeout(next, 600));
    };
    next();
  }
  function stopPlayAll() {
    playAllActive = false;
    if (synth) synth.cancel();
    $("playAllBtn").textContent = "▶ پوری گفتگو سنیں";
    document.querySelectorAll(".line.speaking").forEach((c) => c.classList.remove("speaking"));
  }

  function setRate(r) {
    rate = r; localStorage.setItem("ec_rate", String(r));
    $("rateSlow").classList.toggle("active", r < 1);
    $("rateNormal").classList.toggle("active", r >= 1);
  }

  // ---------- routing ----------
  const SCREENS = ["homeScreen", "lessonScreen", "settingsScreen", "roleplayScreen"];
  function showScreen(id, title) {
    SCREENS.forEach((s) => $(s).classList.toggle("hidden", s !== id));
    $("backBtn").classList.toggle("hidden", id === "homeScreen");
    $("pageTitle").textContent = title;
    window.scrollTo(0, 0);
  }

  function route() {
    stopPlayAll();
    if (activeRec) { activeRec.abort(); activeRec = null; }
    if (window.RP) window.RP.stopMic();
    if (synth) synth.cancel();
    const h = location.hash;
    const m = h.match(/^#lesson\/(\w+)/);
    const lesson = m && LESSONS.find((l) => l.id === m[1]);
    if (lesson) {
      showScreen("lessonScreen", lesson.title);
      renderLesson(lesson);
    } else if (h === "#settings") {
      showScreen("settingsScreen", "سیٹنگز");
      window.RP.renderSettings();
    } else if (h === "#roleplay") {
      showScreen("roleplayScreen", "AI کلائنٹ");
      window.RP.showSetup();
    } else {
      showScreen("homeScreen", "انگلش کوچ");
      renderHome();
    }
  }

  // helpers shared with roleplay.js
  window.EC = { speak, SR, toast, el, countPractice };
  window.RP.init();

  $("backBtn").addEventListener("click", () => { location.hash = ""; });
  $("goRoleplay").addEventListener("click", () => { location.hash = "#roleplay"; });
  $("goSettings").addEventListener("click", () => { location.hash = "#settings"; });
  $("rateSlow").addEventListener("click", () => setRate(0.7));
  $("rateNormal").addEventListener("click", () => setRate(1));
  $("playAllBtn").addEventListener("click", playAll);
  window.addEventListener("hashchange", route);
  setRate(rate);
  route();

  // test hook (used only for automated checks in a desktop browser)
  window.__ec = { compare, normalize };

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
