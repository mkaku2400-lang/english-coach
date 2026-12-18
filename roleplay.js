// English Coach - Stage 2: AI client role-play with Google Gemini (free tier, the user's own key).
// The key lives only in this phone's localStorage and is sent only to Google's API.
(function () {
  "use strict";

  const KEY_STORE = "ec_gemini_key";
  const MODEL_STORE = "ec_gemini_model";
  const API = "https://generativelanguage.googleapis.com/v1beta/models/";
  // Tried in order when the setting is "auto" (stable, low-cost Flash-Lite / Flash models).
  const MODELS = ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3.1-flash-lite", "gemini-2.5-flash-lite"];
  const MAX_TURNS = 8;

  const SCENARIOS = [
    { id: "intro", ur: "نیا کلائنٹ: پہلی کال", en: "First call with a new client. You (the client) run a small HVAC company in Texas and want to automate how new leads from the website are handled. Find out who the freelancer is, what they have built, and whether they understand your need." },
    { id: "price", ur: "قیمت اور وقت کی بات", en: "You (the client) liked the freelancer's demo. Now discuss price, delivery time, what is included, and payment. Push back once, politely, on the price." },
    { id: "update", ur: "کام کی رپورٹ لینا", en: "The freelancer is building an n8n automation for you (the client). Ask for a progress update, ask what is done and what is left, and ask when you can test it." },
    { id: "delay", ur: "کام میں تاخیر", en: "The project was due today but is not finished. You (the client) are a little worried. Ask what happened, ask for a new date, and ask how you will know it works." },
    { id: "demo", ur: "اسکرین شیئر پر ڈیمو", en: "The freelancer is showing you (the client) a finished AI voice receptionist on screen share. Ask simple questions about how it works, what happens with missed calls, and what you need to do next." }
  ];

  const $ = (id) => document.getElementById(id);
  const EC = () => window.EC; // helpers from app.js (speak, SR, toast, el, countPractice)

  // ---------- settings ----------
  function getKey() { return (localStorage.getItem(KEY_STORE) || "").trim(); }
  function getModelPref() { return localStorage.getItem(MODEL_STORE) || "auto"; }

  function renderSettings() {
    const has = !!getKey();
    $("keyStatus").textContent = has ? "✓ چابی اس فون میں محفوظ ہے۔" : "ابھی کوئی چابی نہیں ڈالی گئی۔";
    $("keyStatus").className = "key-status " + (has ? "good" : "bad");
    $("keyInput").value = "";
    $("modelSelect").value = getModelPref();
    $("deleteKeyBtn").classList.toggle("hidden", !has);
  }

  function saveKey() {
    const v = $("keyInput").value.trim();
    if (v.length < 20 || /\s/.test(v)) { EC().toast("یہ چابی درست نہیں لگتی۔ AI Studio سے پوری چابی کاپی کر کے ڈالیں۔"); return; }
    localStorage.setItem(KEY_STORE, v);
    renderSettings();
    EC().toast("چابی محفوظ ہو گئی ✓");
  }
  function deleteKey() {
    localStorage.removeItem(KEY_STORE);
    renderSettings();
    EC().toast("چابی اس فون سے ہٹا دی گئی۔");
  }

  // ---------- Gemini call ----------
  function systemPrompt(sc) {
    return [
      "You are role-playing a friendly client from the USA on a video call with a freelancer from Pakistan.",
      "The freelancer builds automations: n8n workflows, GoHighLevel, AI voice agents (Vapi) and chatbots.",
      "The freelancer is a beginner English speaker practising for real client calls.",
      "Scenario: " + sc.en,
      "Rules for your client lines: simple, short, everyday English (at most 2 short sentences), ask ONE question at a time, stay in your role, be patient and kind, never switch to Urdu in client_en.",
      "The freelancer's answer comes from speech recognition, so ignore missing punctuation, capital letters and small recognition slips; judge the words, grammar and whether the answer fits the question.",
      "Reply with JSON only, exactly these keys:",
      '{"feedback_ur": string, "better_en": string, "client_en": string, "client_ur": string, "done": boolean}',
      "feedback_ur: 1-2 short sentences of feedback on the freelancer's last answer, in simple Urdu written in Urdu (Arabic) script only - never Hindi/Devanagari, never Roman Urdu. Say what was wrong and why; if it was good, praise briefly. Write numbers as digits 1 2 3, never Urdu digits.",
      "better_en: a better, natural, simple version of the freelancer's answer with the same meaning; empty string if it was already good.",
      "client_en: your next line as the client. client_ur: its meaning in simple Urdu script.",
      "done: true only when the call has naturally ended (about " + MAX_TURNS + " questions, or the freelancer says goodbye); then client_en is a short friendly goodbye.",
      "On the first turn (the message [START]) feedback_ur and better_en are empty strings and client_en opens the call with a greeting and your first question."
    ].join("\n");
  }

  function apiError(kind, detail) { const e = new Error(kind); e.kind = kind; e.detail = detail || ""; return e; }

  function classify(status, body) {
    const msg = (body && body.error && (body.error.message || "")) || "";
    const reason = JSON.stringify((body && body.error && body.error.details) || "");
    if (/API_KEY_INVALID|API key not valid|API_KEY/i.test(msg + reason) || status === 401) return apiError("key", msg);
    if (status === 403) return /permission|PERMISSION_DENIED/i.test(msg) && !/model/i.test(msg) ? apiError("key", msg) : apiError("model", msg);
    if (status === 404) return apiError("model", msg);
    if (status === 429) return /limit:\s*0\b/.test(msg) ? apiError("model", msg) : apiError("quota", msg);
    if (status >= 500) return apiError("busy", msg);
    return apiError("other", status + " " + msg);
  }

  async function callGemini(system, contents) {
    const key = getKey();
    if (!key) throw apiError("nokey");
    const pref = getModelPref();
    const remembered = localStorage.getItem("ec_gemini_working");
    let list = pref === "auto" ? MODELS.slice() : [pref];
    if (pref === "auto" && remembered && list.includes(remembered)) list = [remembered].concat(list.filter((m) => m !== remembered));
    let lastErr = null;
    for (const model of list) {
      let res;
      try {
        res = await fetch(API + model + ":generateContent", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": key },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents,
            generationConfig: { responseMimeType: "application/json", maxOutputTokens: 1024 }
          })
        });
      } catch (e) { throw apiError("offline"); }
      if (res.ok) {
        const data = await res.json();
        const cand = data.candidates && data.candidates[0];
        const text = cand && cand.content && cand.content.parts ? cand.content.parts.map((p) => (p.thought ? "" : p.text || "")).join("") : "";
        if (!text) { lastErr = apiError("empty", (cand && cand.finishReason) || ""); continue; }
        if (pref === "auto") localStorage.setItem("ec_gemini_working", model);
        return { model, text };
      }
      const body = await res.json().catch(() => ({}));
      const err = classify(res.status, body);
      if (err.kind === "model" || err.kind === "busy") { lastErr = err; continue; } // try the next model
      throw err;
    }
    throw lastErr || apiError("other");
  }

  function parseReply(text) {
    let t = text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const a = t.indexOf("{"), b = t.lastIndexOf("}");
    if (a >= 0 && b > a) t = t.slice(a, b + 1);
    const j = JSON.parse(t);
    return {
      feedback_ur: String(j.feedback_ur || ""), better_en: String(j.better_en || ""),
      client_en: String(j.client_en || ""), client_ur: String(j.client_ur || ""), done: !!j.done
    };
  }

  function errorText(e) {
    switch (e && e.kind) {
      case "nokey": return "پہلے سیٹنگز میں اپنی Gemini چابی (API key) ڈالیں۔";
      case "key": return "چابی (API key) غلط ہے یا بند ہو چکی ہے۔ سیٹنگز میں AI Studio سے نئی چابی ڈالیں۔";
      case "quota": return "Google کی مفت حد پوری ہو گئی ہے۔ 1 منٹ رک کر دوبارہ کوشش کریں۔ اگر پھر بھی یہی آئے تو آج کی مفت حد ختم ہے، کل دوبارہ مشق کریں۔";
      case "model": return "یہ AI ماڈل آپ کی مفت چابی پر دستیاب نہیں ملا۔ سیٹنگز میں ماڈل «خود چُنے» رکھیں، یا کوئی دوسرا ماڈل چُنیں۔";
      case "busy": return "Google کا سرور ابھی مصروف ہے۔ تھوڑی دیر بعد دوبارہ کوشش کریں۔";
      case "offline": return "انٹرنیٹ نہیں مل رہا۔ AI والی مشق کے لیے انٹرنیٹ چاہیے۔";
      case "empty": return "AI نے خالی جواب دیا۔ دوبارہ کوشش کریں۔";
      case "parse": return "AI کا جواب سمجھ نہیں آیا۔ دوبارہ کوشش کریں۔";
      default: return "کوئی مسئلہ آ گیا۔ دوبارہ کوشش کریں۔" + (e && e.detail ? " (" + e.detail.slice(0, 80) + ")" : "");
    }
  }

  // ---------- role-play state ----------
  let scenario = SCENARIOS[0];
  let history = [];   // Gemini contents: {role, parts:[{text}]}
  let busy = false;
  let lastClient = "";
  let turns = 0;
  let finished = false;
  let pendingAnswer = null; // answer to resend after an error

  function renderSetup() {
    const box = $("scenarioList"); box.innerHTML = "";
    SCENARIOS.forEach((s) => {
      const b = EC().el("button", "chip" + (s.id === scenario.id ? " active" : ""), s.ur);
      b.addEventListener("click", () => { scenario = s; renderSetup(); });
      box.appendChild(b);
    });
    const has = !!getKey();
    $("rpNoKey").classList.toggle("hidden", has);
    $("rpStartBtn").disabled = !has;
  }

  function showSetup() {
    stopMic();
    $("rpSetup").classList.remove("hidden");
    $("rpChatWrap").classList.add("hidden");
    renderSetup();
  }

  function bubble(cls) { const d = EC().el("div", "bubble " + cls); $("rpChat").appendChild(d); return d; }
  function scrollDown() { const c = $("rpChat"); const last = c.lastElementChild; if (last) last.scrollIntoView({ behavior: "smooth", block: "end" }); }

  function addClient(en, ur) {
    const d = bubble("client");
    d.appendChild(EC().el("div", "who", "کلائنٹ"));
    const p = EC().el("p", "en", en); p.dir = "ltr"; d.appendChild(p);
    const u = EC().el("p", "ur hidden", ur); d.appendChild(u);
    const row = EC().el("div", "bubble-actions");
    const s = EC().el("button", "mini", "🔊 دوبارہ سنیں"); s.addEventListener("click", () => EC().speak(en));
    const t = EC().el("button", "mini", "اردو مطلب"); t.addEventListener("click", () => u.classList.toggle("hidden"));
    row.appendChild(s); row.appendChild(t); d.appendChild(row);
    lastClient = en;
    scrollDown();
    EC().speak(en);
  }
  function addYou(text) {
    const d = bubble("you");
    d.appendChild(EC().el("div", "who", "آپ"));
    const p = EC().el("p", "en", text); p.dir = "ltr"; d.appendChild(p);
    scrollDown();
  }
  function addFeedback(fb, better) {
    if (!fb && !better) return;
    const d = bubble("feedback");
    d.appendChild(EC().el("div", "who", "استاد کا مشورہ"));
    if (fb) d.appendChild(EC().el("p", "ur", fb));
    if (better) {
      d.appendChild(EC().el("p", "label", "بہتر جملہ:"));
      const p = EC().el("p", "en better", better); p.dir = "ltr"; d.appendChild(p);
      const b = EC().el("button", "mini", "🔊 بہتر جملہ سنیں"); b.addEventListener("click", () => EC().speak(better));
      d.appendChild(b);
    }
    scrollDown();
  }
  function addError(e) {
    const d = bubble("error");
    d.appendChild(EC().el("p", null, errorText(e)));
    if (e && e.kind !== "nokey" && e.kind !== "key") {
      const r = EC().el("button", "mini", "↻ دوبارہ کوشش");
      r.addEventListener("click", () => { d.remove(); send(pendingAnswer); });
      d.appendChild(r);
    } else {
      const s = EC().el("button", "mini", "⚙️ سیٹنگز کھولیں");
      s.addEventListener("click", () => { location.hash = "#settings"; });
      d.appendChild(s);
    }
    scrollDown();
  }
  function setBusy(b) {
    busy = b;
    $("rpThinking").classList.toggle("hidden", !b);
    $("rpMicBtn").disabled = b || finished;
    $("rpSendBtn").disabled = b || finished;
  }

  async function send(answer) {
    // answer === null -> start of the call
    if (busy) return;
    pendingAnswer = answer;
    const userText = answer === null ? "[START] Begin the call." : answer;
    const contents = history.concat([{ role: "user", parts: [{ text: userText }] }]);
    setBusy(true);
    try {
      const { text } = await callGemini(systemPrompt(scenario), contents);
      let r;
      try { r = parseReply(text); } catch (e) { throw apiError("parse"); }
      history = contents.concat([{ role: "model", parts: [{ text: JSON.stringify(r) }] }]);
      pendingAnswer = null;
      if (answer !== null) addFeedback(r.feedback_ur, r.better_en);
      if (r.client_en) addClient(r.client_en, r.client_ur);
      if (r.done) finish();
    } catch (e) {
      addError(e);
    } finally {
      setBusy(false);
    }
  }

  function start() {
    if (!getKey()) { location.hash = "#settings"; return; }
    history = []; turns = 0; finished = false; lastClient = "";
    $("rpChat").innerHTML = "";
    $("rpSetup").classList.add("hidden");
    $("rpChatWrap").classList.remove("hidden");
    $("rpEnd").classList.add("hidden");
    $("rpControls").classList.remove("hidden");
    $("rpScenarioTitle").textContent = scenario.ur;
    send(null);
  }

  function answer(text) {
    text = (text || "").trim();
    if (!text || busy || finished) return;
    addYou(text);
    turns++;
    EC().countPractice();
    send(text);
  }

  function finish() {
    finished = true;
    stopMic();
    $("rpControls").classList.add("hidden");
    $("rpEnd").classList.remove("hidden");
  }

  // ---------- microphone ----------
  let rec = null;
  function stopMic() { if (rec) { try { rec.abort(); } catch (e) { /* ignore */ } rec = null; } }
  function mic() {
    const SR = EC().SR;
    if (!SR) { EC().toast("مائیک والی سہولت صرف Google Chrome میں چلتی ہے۔ نیچے لکھ کر جواب دیں۔"); $("rpTypeBox").classList.remove("hidden"); return; }
    if (rec) { stopMic(); return; }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    rec = new SR();
    rec.lang = "en-US"; rec.interimResults = false; rec.maxAlternatives = 1;
    const btn = $("rpMicBtn");
    btn.classList.add("listening"); btn.textContent = "⏺ سن رہا ہوں… بولیں";
    rec.onresult = (ev) => { answer(ev.results[0][0].transcript); };
    rec.onerror = (ev) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") EC().toast("مائیک کی اجازت نہیں ملی۔ براؤزر میں مائیک کی اجازت دیں۔");
      else if (ev.error === "no-speech") EC().toast("کوئی آواز نہیں سنی۔ دوبارہ بٹن دبا کر بولیں۔");
      else if (ev.error === "network") EC().toast("بولنے کی جانچ کے لیے انٹرنیٹ چاہیے۔");
    };
    rec.onend = () => { rec = null; btn.classList.remove("listening"); btn.textContent = "🎤 جواب بولیں"; };
    try { rec.start(); } catch (e) { rec = null; btn.classList.remove("listening"); btn.textContent = "🎤 جواب بولیں"; }
  }

  // ---------- wiring ----------
  function init() {
    $("saveKeyBtn").addEventListener("click", saveKey);
    $("deleteKeyBtn").addEventListener("click", deleteKey);
    $("modelSelect").addEventListener("change", (e) => {
      localStorage.setItem(MODEL_STORE, e.target.value);
      localStorage.removeItem("ec_gemini_working");
      EC().toast("ماڈل محفوظ ہو گیا۔");
    });
    $("showKeyChk").addEventListener("change", (e) => { $("keyInput").type = e.target.checked ? "text" : "password"; });
    $("rpStartBtn").addEventListener("click", start);
    $("rpGoSettings").addEventListener("click", () => { location.hash = "#settings"; });
    $("rpMicBtn").addEventListener("click", mic);
    $("rpTypeToggle").addEventListener("click", () => $("rpTypeBox").classList.toggle("hidden"));
    $("rpSendBtn").addEventListener("click", () => { const t = $("rpTypeInput"); answer(t.value); t.value = ""; });
    $("rpRepeatBtn").addEventListener("click", () => { if (lastClient) EC().speak(lastClient); });
    $("rpStopBtn").addEventListener("click", () => { if (window.speechSynthesis) window.speechSynthesis.cancel(); finish(); });
    $("rpAgainBtn").addEventListener("click", showSetup);
  }

  window.RP = { init, renderSettings, showSetup, stopMic, _parseReply: parseReply, _classify: classify, MODELS };
})();
