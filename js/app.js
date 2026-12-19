/* =========================================================
   Bonjour ! 기초 프랑스어 체험 — 앱 로직 (빌드 도구 없이 동작)
   ========================================================= */
(() => {
  "use strict";

  const $ = (sel, el = document) => el.querySelector(sel);
  const app = $("#app");
  const STORE = "bonjour-fr-v1";

  /* ---------------- 상태 ---------------- */
  const saved = JSON.parse(localStorage.getItem(STORE) || "{}");
  const state = {
    profile: Object.assign({ name: "", age: 12, gender: "m" }, saved.profile),
    stamps: saved.stamps || {},          // { scenarioId: score }
    scenario: null,
    step: 0,                             // 0 어휘 · 1 문장 · 2 대화 · 3 퀴즈 · 4 결과
    startedAt: null,
  };
  const save = () => localStorage.setItem(STORE, JSON.stringify({ profile: state.profile, stamps: state.stamps }));

  const STEPS = [
    { ko: "기본 어휘", fr: "Vocabulaire", time: "약 1분" },
    { ko: "기본 문장", fr: "Phrases", time: "약 1분" },
    { ko: "역할 대화", fr: "Dialogue", time: "약 2분" },
    { ko: "퀴즈 타임", fr: "Quiz", time: "약 1분" },
  ];

  /* ---------------- 템플릿 치환 (자기소개 개인화) ---------------- */
  function tpl(s) {
    if (typeof s !== "string") return s;
    const p = state.profile;
    const age = AGES[p.age] || AGES[12];
    const f = p.gender === "f";
    const map = {
      name: p.name.trim() || (f ? "Minji" : "Minjun"),
      age: age.fr,
      agePr: age.pr,
      ageKo: String(p.age),
      nat: f ? "coréenne" : "coréen",
      natPr: f ? "꼬레엔" : "꼬레앙",
      ench: f ? "Enchantée" : "Enchanté",
    };
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in map ? map[k] : m));
  }
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const T = (s) => esc(tpl(s));

  /* ---------------- 음성 (TTS) ---------------- */
  let frVoice = null;
  function pickVoice() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices().filter((v) => /^fr(-|_|$)/i.test(v.lang));
    const rank = (v) =>
      (/fr[-_]FR/i.test(v.lang) ? 10 : 0) +
      (/google|premium|enhanced|natural|amélie|amelie|thomas|audrey|denise|henri/i.test(v.name) ? 5 : 0) +
      (v.localService ? 1 : 0);
    frVoice = vs.sort((a, b) => rank(b) - rank(a))[0] || null;
  }
  if ("speechSynthesis" in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function stopSpeech() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); }
  function speak(text, rate = 0.9, btn) {
    if (!("speechSynthesis" in window)) { toast("이 브라우저는 음성 듣기를 지원하지 않아요 🙏"); return; }
    const clean = tpl(text).replace(/…/g, " ").replace(/\s+/g, " ").trim();
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    u.lang = "fr-FR";
    if (frVoice) u.voice = frVoice;
    u.rate = rate;
    if (btn) {
      btn.classList.add("playing");
      u.onend = u.onerror = () => btn.classList.remove("playing");
    }
    speechSynthesis.speak(u);
  }

  /* ---------------- 음성 인식 (지원 브라우저만) ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const norm = (s) =>
    tpl(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, "'").replace(/[^a-z0-9' ]/g, " ").replace(/\s+/g, " ").trim();
  function similarity(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return 1 - d[m][n] / Math.max(m, n);
  }

  /* ---------------- 토스트 ---------------- */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2200);
  }

  /* ---------------- 타이머 (목표 5분) ---------------- */
  const GOAL = 300;
  let timerInt = null;
  function startTimer() {
    state.startedAt = Date.now();
    $("#timer").hidden = false;
    clearInterval(timerInt);
    tick();
    timerInt = setInterval(tick, 1000);
  }
  function stopTimer(hide = true) {
    clearInterval(timerInt);
    if (hide) $("#timer").hidden = true;
  }
  function tick() {
    const s = Math.floor((Date.now() - state.startedAt) / 1000);
    $("#timerText").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    $("#timerRing").style.strokeDashoffset = 97.4 * (1 - Math.min(s / GOAL, 1));
    $("#timer").classList.toggle("over", s > GOAL);
  }

  /* =========================================================
     홈
     ========================================================= */
  function renderHome() {
    stopTimer();
    stopSpeech();
    state.scenario = null;
    const p = state.profile;
    const ageOpts = Object.keys(AGES).map((a) => `<option value="${a}" ${+a === +p.age ? "selected" : ""}>${a}살</option>`).join("");

    app.innerHTML = `
      <section class="view">
        <div class="hero">
          <span class="eyebrow">Voyage en France</span>
          <h1>Bonjour <em>!</em></h1>
          <p>프랑스로 여행을 떠나 볼까요? 상황을 하나 골라<br>
             <b>어휘 → 문장 → 역할 대화 → 퀴즈</b> 순서로 5분 동안 프랑스어를 체험해요.</p>
        </div>

        <form class="profile" id="profile" autocomplete="off" onsubmit="return false">
          <label>이름 <input id="pName" maxlength="14" placeholder="예) Minjun" value="${esc(p.name)}" /></label>
          <label>나이 <select id="pAge">${ageOpts}</select></label>
          <div class="seg" role="group" aria-label="성별 (프랑스어 형태가 달라져요)">
            <button type="button" data-g="m" class="${p.gender === "m" ? "on" : ""}">남 · il</button>
            <button type="button" data-g="f" class="${p.gender === "f" ? "on" : ""}">여 · elle</button>
          </div>
        </form>

        <div class="ornament">✦</div>

        <div class="cards">
          ${SCENARIOS.map((s, i) => `
            <button class="card" data-id="${s.id}" data-color="${s.color}">
              <span class="card-num">N° ${i + 1}</span>
              <span class="card-emoji" aria-hidden="true">${s.emoji}</span>
              <span class="card-fr">${s.titleFr}</span>
              <span class="card-ko">${s.titleKo}</span>
              <span class="card-desc">${s.desc}</span>
              <span class="card-go"><span>어휘 · 문장 · 대화 · 퀴즈</span><b>Commencer →</b></span>
              ${state.stamps[s.id] != null ? `<span class="stamp-mini">Validé ✓</span>` : ""}
            </button>`).join("")}
        </div>

        <div class="passport">
          <h3>Mon passeport · 나의 여권 도장</h3>
          <div class="passport-row">
            ${SCENARIOS.map((s) => `<div class="pstamp ${state.stamps[s.id] != null ? "on" : ""}" title="${s.titleKo}"><span>${s.emoji}</span></div>`).join("")}
          </div>
        </div>
      </section>`;

    const nameEl = $("#pName");
    nameEl.addEventListener("input", () => { state.profile.name = nameEl.value; save(); });
    $("#pAge").addEventListener("change", (e) => { state.profile.age = +e.target.value; save(); });
    app.querySelectorAll(".seg button").forEach((b) =>
      b.addEventListener("click", () => {
        state.profile.gender = b.dataset.g; save();
        app.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
      }));
    app.querySelectorAll(".card").forEach((c) => c.addEventListener("click", () => openScenario(c.dataset.id)));
  }

  /* =========================================================
     상황 화면 공통
     ========================================================= */
  function openScenario(id) {
    state.scenario = SCENARIOS.find((s) => s.id === id);
    state.step = 0;
    startTimer();
    renderScene();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goStep(n) {
    state.step = n;
    stopSpeech();
    renderScene();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderScene() {
    const s = state.scenario;
    const head = `
      <div class="scene-head">
        <button class="back" id="backHome" aria-label="상황 선택으로">←</button>
        <span class="scene-emoji" aria-hidden="true">${s.emoji}</span>
        <div class="scene-title"><span class="fr">${s.titleFr}</span><span class="ko">${s.titleKo}</span></div>
      </div>
      <nav class="stepper" aria-label="진행 단계">
        ${STEPS.map((st, i) => `
          <button class="step ${i === state.step ? "active" : ""} ${i < state.step ? "done" : ""}" data-step="${i}">
            <span class="n">${i < state.step ? "✓" : i + 1}</span>
            <span class="l"><b>${st.ko}</b><small>${st.fr} · ${st.time}</small></span>
          </button>`).join("")}
      </nav>
      <section class="panel view" id="panel"></section>`;
    app.innerHTML = `<div>${head}</div>`;
    $("#backHome").onclick = renderHome;
    app.querySelectorAll(".step").forEach((b) => (b.onclick = () => goStep(+b.dataset.step)));

    const panel = $("#panel");
    [renderVocab, renderSentences, renderDialogue, renderQuiz, renderResult][state.step](panel, s);
  }

  const navHTML = (prevLabel, nextLabel, nextClass = "") => `
    <div class="nav">
      ${prevLabel ? `<button class="btn line" id="prev">← ${prevLabel}</button>` : "<span></span>"}
      ${nextLabel ? `<button class="btn ${nextClass}" id="next">${nextLabel} →</button>` : ""}
    </div>`;

  /* ---------------- 1. 기본 어휘 ---------------- */
  function renderVocab(panel, s) {
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Vocabulaire <small>기본 어휘</small></h2>
        <span class="hint">카드를 눌러 뒤집고, 소리를 들으며 따라 말해 보세요 🔊</span>
      </div>
      <div class="vocab">
        ${s.vocab.map((v, i) => `
          <div class="flip" role="button" tabindex="0" data-i="${i}" aria-label="${T(v.fr)}">
            <div class="flip-in">
              <div class="face front"><span class="em">${v.emoji}</span><span class="w">${T(v.fr)}</span><span class="tap">TOUCHER · 눌러 보기</span></div>
              <div class="face rear"><span class="w">${T(v.fr)}</span><span class="ko">${T(v.ko)}</span><span class="pr">[${T(v.pr)}]</span></div>
            </div>
          </div>`).join("")}
      </div>
      ${navHTML("", "기본 문장으로")}`;
    panel.querySelectorAll(".flip").forEach((f) => {
      const flip = () => {
        f.classList.toggle("on");
        f.classList.add("seen");
        speak(s.vocab[+f.dataset.i].fr, 0.85);
      };
      f.addEventListener("click", flip);
      f.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
    });
    $("#next").onclick = () => goStep(1);
  }

  /* ---------------- 2. 기본 문장 ---------------- */
  function renderSentences(panel, s) {
    let idx = 0;
    const seen = new Set([0]);
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Phrases <small>기본 문장</small></h2>
        <span class="hint">듣고 → 천천히 듣고 → 큰 소리로 따라 말해요</span>
      </div>
      <div class="sentence-stage">
        <div class="sentence-card" id="sc"></div>
        <div class="s-nav">
          <button class="icon-btn" id="sPrev" aria-label="이전 문장">‹</button>
          <div class="dots" id="dots"></div>
          <button class="icon-btn" id="sNext" aria-label="다음 문장">›</button>
        </div>
      </div>
      ${navHTML("기본 어휘", "역할 대화로")}`;

    function draw() {
      const x = s.sentences[idx];
      $("#sc").innerHTML = `
        <span class="count">${idx + 1} / ${s.sentences.length}</span>
        <div class="fr">${T(x.fr)}</div>
        <div class="pr">[${T(x.pr)}]</div>
        <div class="ko">${T(x.ko)}</div>
        <div class="controls">
          <button class="pill" id="play">🔊 듣기</button>
          <button class="pill" id="slow">🐢 천천히</button>
          ${SR ? `<button class="pill mic" id="mic">🎤 말해 보기</button>` : ""}
        </div>
        <div class="heard" id="heard"></div>`;
      $("#dots").innerHTML = s.sentences.map((_, i) =>
        `<button class="${i === idx ? "on" : ""} ${seen.has(i) ? "seen" : ""}" data-i="${i}" aria-label="${i + 1}번 문장"></button>`).join("");
      $("#dots").querySelectorAll("button").forEach((b) => (b.onclick = () => go(+b.dataset.i)));
      $("#play").onclick = (e) => speak(x.fr, 0.9, e.currentTarget);
      $("#slow").onclick = (e) => speak(x.fr, 0.55, e.currentTarget);
      if (SR) $("#mic").onclick = (e) => listen(x.fr, e.currentTarget);
      $("#sPrev").disabled = idx === 0;
      $("#sNext").disabled = idx === s.sentences.length - 1;
    }
    function go(i) {
      idx = Math.max(0, Math.min(s.sentences.length - 1, i));
      seen.add(idx);
      draw();
      speak(s.sentences[idx].fr, 0.9);
    }
    $("#sPrev").onclick = () => go(idx - 1);
    $("#sNext").onclick = () => go(idx + 1);
    $("#prev").onclick = () => goStep(0);
    $("#next").onclick = () => goStep(2);
    draw();
  }

  let rec = null;
  function listen(target, btn) {
    if (rec) { rec.abort(); return; }
    stopSpeech();
    const out = $("#heard");
    rec = new SR();
    rec.lang = "fr-FR";
    rec.interimResults = false;
    rec.maxAlternatives = 3;
    btn.classList.add("rec");
    btn.textContent = "🎙️ 듣고 있어요…";
    out.textContent = "";
    rec.onresult = (e) => {
      const alts = Array.from(e.results[0]);
      const best = alts.map((a) => ({ t: a.transcript, s: similarity(a.transcript, target) })).sort((a, b) => b.s - a.s)[0];
      const stars = best.s > 0.85 ? 3 : best.s > 0.6 ? 2 : 1;
      const msg = ["", "좋은 시작이에요! 한 번 더 💪", "Très bien ! 거의 완벽해요 👏", "Parfait ! 완벽해요 🎉"][stars];
      out.innerHTML = `<span class="stars">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</span><br>“${esc(best.t)}” — ${msg}`;
    };
    rec.onerror = (e) => {
      out.textContent = e.error === "not-allowed" ? "마이크 권한을 허용해 주세요 🎤" : e.error === "aborted" ? "" : "잘 들리지 않았어요. 다시 해 볼까요?";
    };
    rec.onend = () => {
      btn.classList.remove("rec");
      btn.textContent = "🎤 말해 보기";
      rec = null;
    };
    try { rec.start(); } catch (_) { rec = null; }
  }

  /* ---------------- 3. 역할 대화 ---------------- */
  function renderDialogue(panel, s) {
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Dialogue <small>A · B 역할 대화</small></h2>
        <span class="hint">학생이 맡을 역할을 골라 주세요. 선생님이 다른 역할을 맡아요!</span>
      </div>
      <div class="role-pick">
        ${["A", "B"].map((r) => `
          <button class="role ${r}" data-r="${r}">
            <span class="badge">${r}</span>
            <b>${esc(s.roles[r])}</b>
            <small>${s.dialogue.filter((l) => l.who === r).length}개 대사</small>
          </button>`).join("")}
      </div>
      ${navHTML("기본 문장", "")}`;
    panel.querySelectorAll(".role").forEach((b) => (b.onclick = () => runDialogue(panel, s, b.dataset.r)));
    $("#prev").onclick = () => goStep(1);
  }

  function runDialogue(panel, s, me) {
    let shown = 0;
    const opts = { ko: true, pr: true };
    const other = me === "A" ? "B" : "A";
    panel.innerHTML = `
      <div class="panel-head">
        <h2>Dialogue <small>나는 <b style="color:var(${me === "A" ? "--bleu" : "--rouge"})">${me}</b> · ${esc(s.roles[me])}</small></h2>
        <div class="chat-tools">
          <button class="toggle on" id="tKo">한국어 뜻</button>
          <button class="toggle on" id="tPr">한글 발음</button>
          <button class="toggle" id="swap">⇄ 역할 바꾸기</button>
          <button class="toggle" id="restart">↺ 처음부터</button>
        </div>
      </div>
      <div class="chat" id="chat"></div>
      <div class="turn-banner" id="banner"></div>
      <div class="nav">
        <button class="btn line" id="prev">← 기본 문장</button>
        <button class="btn" id="next">다음 대사 ↓</button>
      </div>`;
    const chat = $("#chat");

    function addLine() {
      const l = s.dialogue[shown];
      const isMe = l.who === me;
      const div = document.createElement("div");
      div.className = `line ${l.who} ${isMe ? "me" : ""}`;
      div.innerHTML = `
        <div class="avatar">${l.who}</div>
        <div class="bubble">
          <button class="icon-btn say" aria-label="듣기">🔊</button>
          <div class="who">${isMe ? `<span class="me-tag">내 차례!</span>` : ""}<span>${esc(s.roles[l.who])}</span></div>
          <div class="fr">${T(l.fr)}</div>
          <div class="pr">[${T(l.pr)}]</div>
          <div class="ko">${T(l.ko)}</div>
        </div>`;
      $(".say", div).onclick = (e) => speak(l.fr, 0.85, e.currentTarget);
      chat.appendChild(div);
      shown++;
      // 상대 역할의 대사는 자동으로 읽어 주고, 내 대사는 학생이 직접 말하도록 둠
      if (!isMe) speak(l.fr, 0.88);
      updateBanner();
      div.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    function updateBanner() {
      const next = s.dialogue[shown];
      const b = $("#banner"), n = $("#next");
      if (!next) {
        b.innerHTML = "Bravo ! 대화를 끝까지 해냈어요 👏";
        n.innerHTML = "퀴즈 타임! →";
        n.classList.add("red");
        return;
      }
      const last = s.dialogue[shown - 1];
      b.innerHTML = last && last.who === me
        ? `큰 소리로 말했나요? 이제 <b>${other}</b>의 차례예요`
        : last ? `이제 <b>내 차례!</b> 위 대사를 큰 소리로 말해 보세요 🎤` : "";
      n.innerHTML = "다음 대사 ↓";
      n.classList.remove("red");
    }
    $("#next").onclick = () => (shown < s.dialogue.length ? addLine() : goStep(3));
    $("#prev").onclick = () => goStep(1);
    $("#tKo").onclick = (e) => { opts.ko = !opts.ko; e.currentTarget.classList.toggle("on", opts.ko); chat.classList.toggle("hide-ko", !opts.ko); };
    $("#tPr").onclick = (e) => { opts.pr = !opts.pr; e.currentTarget.classList.toggle("on", opts.pr); chat.classList.toggle("hide-pr", !opts.pr); };
    $("#swap").onclick = () => runDialogue(panel, s, other);
    $("#restart").onclick = () => runDialogue(panel, s, me);
    addLine();
  }

  /* ---------------- 4. 퀴즈 ---------------- */
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const QTYPE = {
    meaning: { tag: "MEANING · 뜻 고르기", prompt: "이 표현의 뜻은 무엇일까요?" },
    listen: { tag: "ÉCOUTE · 듣고 고르기", prompt: "잘 듣고 알맞은 표현을 골라 보세요" },
    situation: { tag: "SITUATION · 상황 퀴즈", prompt: "" },
    reverse: { tag: "TRADUCTION · 프랑스어로", prompt: "프랑스어로 무엇일까요?" },
    build: { tag: "PHRASE · 문장 만들기", prompt: "" },
  };

  function renderQuiz(panel, s) {
    let qi = 0, score = 0;
    const total = s.quiz.length;

    function draw() {
      const q = s.quiz[qi];
      const meta = QTYPE[q.type];
      const frOptions = q.type !== "meaning";
      let body = "";
      if (q.type === "meaning") body = `<div class="qword">${T(q.q)}</div>`;
      if (q.type === "reverse") body = `<div class="qword ko">${T(q.q)}</div>`;
      if (q.type === "situation") body = `<div class="qword ko">${T(q.q)}</div>`;
      if (q.type === "listen") body = `<button class="listen-big" id="qListen" aria-label="다시 듣기">🔊</button>`;
      if (q.type === "build") body = `<div class="qprompt" style="margin-bottom:14px">${T(q.q)}</div>`;

      panel.innerHTML = `
        <div class="panel-head"><h2>Quiz <small>퀴즈 타임!</small></h2><span class="hint">점수: <b style="color:var(--rouge)">${score}</b> / ${total}</span></div>
        <div class="quiz-top"><div class="bar"><i style="width:${(qi / total) * 100}%"></i></div><span class="qnum">Question ${qi + 1} / ${total}</span></div>
        <div style="text-align:center">
          <span class="qtype">${meta.tag}</span>
          ${meta.prompt ? `<div class="qprompt">${meta.prompt}</div>` : ""}
          ${body}
        </div>
        ${q.type === "build" ? buildHTML(q) : `
          <div class="options">
            ${shuffle(q.options).map((o, i) => `<button class="opt ${frOptions ? "frtxt" : ""}" data-v="${esc(o)}"><span class="k">${"ABCD"[i]}</span><span>${T(o)}</span></button>`).join("")}
          </div>`}
        <div class="feedback" id="fb"></div>
        <div class="nav"><button class="btn line" id="prev">← 역할 대화</button><button class="btn" id="next" hidden>${qi < total - 1 ? "다음 문제" : "결과 보기"} →</button></div>`;

      $("#prev").onclick = () => goStep(2);
      $("#next").onclick = () => { if (qi < total - 1) { qi++; draw(); } else { finish(); } };

      if (q.type === "listen") {
        $("#qListen").onclick = () => speak(q.q, 0.85);
        setTimeout(() => speak(q.q, 0.85), 350);
      }
      if (q.type === "build") return wireBuild(q);

      panel.querySelectorAll(".opt").forEach((b) =>
        b.addEventListener("click", () => {
          const ok = b.dataset.v === q.answer;
          panel.querySelectorAll(".opt").forEach((x) => {
            x.disabled = true;
            if (x.dataset.v === q.answer) x.classList.add("ok");
          });
          if (!ok) b.classList.add("no");
          answered(ok, q.answer, q.type === "meaning" ? q.q : q.answer);
        }));
    }

    function buildHTML(q) {
      const tiles = shuffle(q.answer.map((w, i) => ({ w, i })));
      return `
        <div class="build-answer" id="ba"></div>
        <div class="tiles" id="tiles">${tiles.map((t) => `<button class="tile" data-i="${t.i}">${esc(t.w)}</button>`).join("")}</div>
        <div class="controls"><button class="pill" id="bReset">↺ 다시</button><button class="btn red" id="bCheck" disabled>확인하기</button></div>`;
    }
    function wireBuild(q) {
      const ba = $("#ba"), picked = [];
      const refresh = () => ($("#bCheck").disabled = picked.length !== q.answer.length);
      panel.querySelectorAll("#tiles .tile").forEach((t) =>
        t.addEventListener("click", () => {
          if (t.classList.contains("used") || ba.dataset.done) return;
          t.classList.add("used");
          picked.push(t);
          const c = document.createElement("button");
          c.className = "tile";
          c.textContent = t.textContent;
          c.onclick = () => {
            if (ba.dataset.done) return;
            const k = picked.indexOf(t);
            picked.splice(k, 1);
            t.classList.remove("used");
            c.remove();
            refresh();
          };
          ba.appendChild(c);
          speak(t.textContent, 0.9);
          refresh();
        }));
      $("#bReset").onclick = () => {
        if (ba.dataset.done) return;
        picked.length = 0;
        ba.innerHTML = "";
        panel.querySelectorAll("#tiles .tile").forEach((t) => t.classList.remove("used"));
        refresh();
      };
      $("#bCheck").onclick = () => {
        const ok = picked.map((t) => t.textContent).join(" ") === q.answer.join(" ");
        ba.dataset.done = "1";
        ba.classList.add(ok ? "ok" : "no");
        $("#bCheck").disabled = true;
        const full = q.answer.join(" ").replace(/ ([!?])/g, "\u00a0$1");
        answered(ok, full, full);
      };
    }

    function answered(ok, show, say) {
      if (ok) score++;
      const fb = $("#fb");
      fb.className = `feedback ${ok ? "ok" : "no"}`;
      fb.innerHTML = ok
        ? ["Très bien ! 정답이에요 🎉", "Bravo ! 맞았어요 👏", "Parfait ! 훌륭해요 ✨"][Math.floor(Math.random() * 3)]
        : `아쉬워요! 정답은 <span class="fr">${T(show)}</span>`;
      panel.querySelector(".panel-head .hint").innerHTML = `점수: <b style="color:var(--rouge)">${score}</b> / ${total}`;
      speak(say, 0.88);
      $("#next").hidden = false;
      $("#next").focus({ preventScroll: true });
    }

    function finish() {
      state.lastScore = { score, total };
      state.stamps[s.id] = Math.max(state.stamps[s.id] || 0, score);
      save();
      goStep(4);
    }

    draw();
  }

  /* ---------------- 결과 ---------------- */
  function renderResult(panel, s) {
    stopTimer(false);
    const { score = 0, total = s.quiz.length } = state.lastScore || {};
    const title = score === total ? "Parfait !" : score >= total - 2 ? "Bravo !" : "Bien joué !";
    const sec = state.startedAt ? Math.floor((Date.now() - state.startedAt) / 1000) : 0;
    const all = SCENARIOS.every((x) => state.stamps[x.id] != null);
    panel.innerHTML = `
      <div class="result">
        <div class="big-stamp"><span class="e">${s.emoji}</span><span class="t">${title}</span><span class="s">VALIDÉ · ${new Date().getFullYear()}</span></div>
        <h2>Félicitations${state.profile.name.trim() ? ", " + esc(state.profile.name.trim()) : ""} !</h2>
        <p class="score">퀴즈 점수 <b>${score}</b> / ${total} · 체험 시간 ${Math.floor(sec / 60)}분 ${sec % 60}초</p>
        <p class="hint">오늘 배운 표현</p>
        <div class="learned">${s.vocab.map((v) => `<span>${T(v.fr)}</span>`).join("")}</div>
        ${all ? `<p style="margin-top:22px;font-family:var(--serif);font-size:1.3rem;color:var(--rouge)"><i>Incroyable !</i> 네 가지 여권 도장을 모두 모았어요! 🇫🇷</p>` : ""}
        <div class="actions">
          <button class="btn line" id="again">↺ 다시 하기</button>
          <button class="btn" id="home">다른 상황 고르기 →</button>
        </div>
      </div>`;
    $("#again").onclick = () => openScenario(s.id);
    $("#home").onclick = renderHome;
    confetti();
    speak(title.replace("!", "") + " Félicitations !", 0.9);
  }

  /* ---------------- 꽃가루 (파랑·하양·빨강) ---------------- */
  function confetti() {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = $("#confetti"), ctx = c.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    ctx.scale(dpr, dpr);
    const colors = ["#002654", "#ffffff", "#ce1126", "#b08d57"];
    const ps = Array.from({ length: 160 }, () => ({
      x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35,
      vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4,
      w: 6 + Math.random() * 6, h: 8 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .3,
      c: colors[Math.floor(Math.random() * colors.length)],
    }));
    let frame = 0;
    (function loop() {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ps.forEach((p) => {
        p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c; ctx.strokeStyle = "rgba(0,38,84,.15)";
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.strokeRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (++frame < 200) requestAnimationFrame(loop);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }

  /* ---------------- 헤더 버튼 ---------------- */
  $("#homeBtn").onclick = renderHome;
  $("#newStudentBtn").onclick = () => {
    if (!confirm("다음 학생을 위해 이름·도장 기록을 초기화할까요?")) return;
    state.profile = { name: "", age: 12, gender: "m" };
    state.stamps = {};
    save();
    renderHome();
    toast("새 학생을 맞이할 준비 완료! Bienvenue 🇫🇷");
  };

  // 첫 음성 재생을 위한 iOS 워밍업 (사용자 첫 터치 시)
  document.addEventListener("pointerdown", function warm() {
    if ("speechSynthesis" in window) { const u = new SpeechSynthesisUtterance(""); speechSynthesis.speak(u); }
    document.removeEventListener("pointerdown", warm);
  }, { once: true });

  renderHome();
})();
