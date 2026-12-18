(function () {
  "use strict";
  var D = window.DATA;
  var A = window.Android || null;
  var view = document.getElementById("view");
  var tabsEl = document.getElementById("tabs");

  /* ---------- ikonlar ---------- */
  var I = {
    spk: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 9.5a3.5 3.5 0 0 1 0 5"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    back: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>',
    chev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    shadow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h2M7 8v8M11 5v14M15 8v8M19 10v4M21 12h0"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 5v14l12-7z"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    layers: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h2M12 14h2M8 17h2"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-6a3 3 0 0 0-3 3"/><path d="M20 4v14h-7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>'
  };

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(sel) { return view.querySelector(sel); }

  /* ---------- kayıt ---------- */
  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var P = load("hyi_p", {});
  var S = load("hyi_s", { slow: false, listenFirst: false, hideEn: true, hideMine: false });
  function mark(id, ok) {
    var r = P[id] || { ok: 0, bad: 0, t: 0 };
    if (ok) r.ok++; else r.bad++;
    r.t = Date.now(); P[id] = r; save("hyi_p", P);
  }
  function state(id) {
    var r = P[id];
    if (!r) return "new";
    if (r.bad > r.ok) return "weak";
    if (r.ok >= 2) return "known";
    return "seen";
  }

  /* ---------- tüm cümleler ---------- */
  var ITEMS = [];
  D.scenes.forEach(function (sc) {
    sc.lines.forEach(function (l, i) {
      if (l[0] !== "m") return;
      var prev = sc.lines[i - 1];
      ITEMS.push({ id: "s:" + sc.id + ":" + i, en: l[1], tr: l[2], parts: l[3], src: sc.title,
        ctx: prev && prev[0] === "t" ? { en: prev[1], tr: prev[2] } : null });
    });
  });
  var SETS = (D.sets || []).slice();
  var HIDE_G = SETS.length ? { kalip: 1 } : {};
  var VERBS = D.verbs.filter(function (v) { return !HIDE_G[v.g]; });
  SETS.forEach(function (st) {
    st.items.forEach(function (e, i) { ITEMS.push({ id: "d:" + st.id + ":" + i, tr: e[0], en: e[1], parts: e[2] || null, hint: e[3] || null, src: st.title }); });
  });
  VERBS.forEach(function (v) {
    v.ex.forEach(function (e, i) { ITEMS.push({ id: "v:" + v.id + ":" + i, tr: e[0], en: e[1], parts: e[2], src: v.v }); });
  });
  var TRICKY = D.tricky.map(function (t, i) { return { id: "k:" + i, tr: t[0], en: t[1], hint: t[2], src: "Zorlandıkların" }; });
  ITEMS = ITEMS.concat(TRICKY);
  var BYID = {}; ITEMS.forEach(function (it) { BYID[it.id] = it; });

  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function mixedDeck(pool, n) {
    var weak = [], fresh = [], rest = [];
    pool.forEach(function (it) { var s = state(it.id); if (s === "weak") weak.push(it); else if (s === "new") fresh.push(it); else rest.push(it); });
    rest.sort(function (a, b) { return (P[a.id].t || 0) - (P[b.id].t || 0); });
    return shuffle(weak).concat(shuffle(fresh), rest).slice(0, n);
  }

  /* ---------- ses ---------- */
  var cbs = {}, sid = 0, webSpeakCb = null;
  window.onSpeakDone = function (id) { var f = cbs[id]; delete cbs[id]; if (f) f(); };
  function speak(text, opt) {
    opt = opt || {};
    var slow = opt.slow != null ? opt.slow : S.slow;
    var rate = slow ? 0.62 : 0.92;
    var id = "u" + (++sid);
    if (opt.onDone) cbs[id] = opt.onDone;
    if (song.el && !song.el.paused) song.el.pause();
    if (!S.deviceVoice && playRecorded(text, slow, id)) return;
    deviceSpeak(text, rate, id);
  }
  // Ritimli tekrar parçaları (songs/A1.mp3 ...): ekran değişse de çalmaya devam eder
  var song = { el: null, key: null, l: null, p: 0, n: 0, start: 1 };
  function mmss(x) { x = Math.max(0, Math.floor(x || 0)); return Math.floor(x / 60) + ":" + ("0" + (x % 60)).slice(-2); }
  function songRange() { var a = song.start + (song.p - 1) * 5; return a + "–" + (a + 4); }
  function songInfo() {
    var el = document.getElementById("songInfo"); if (!el || !song.key) return;
    var a = song.el;
    el.textContent = song.key + " · cümle " + songRange() + " · " + mmss(a.currentTime) + (isFinite(a.duration) ? " / " + mmss(a.duration) : "");
  }
  function songRefresh() { if (cur().n === "set") rerender(); }
  function songPlay(l, p, n, start) {
    var key = l + p;
    if (!song.el) {
      var a = song.el = new Audio(); a.preload = "auto";
      a.ontimeupdate = songInfo;
      a.onplay = songRefresh; a.onpause = songRefresh;
      a.onended = function () { if (song.p < song.n) songPlay(song.l, song.p + 1, song.n, song.start); else { song.key = null; songRefresh(); } };
      a.onerror = function () { song.key = null; toast("Parça açılamadı, internetini kontrol et"); songRefresh(); };
    }
    if (song.key === key) { if (song.el.paused) song.el.play(); else song.el.pause(); return; }
    if (player) { try { player.pause(); } catch (e) {} }
    if (window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
    song.key = key; song.l = l; song.p = p; song.n = n; song.start = start;
    song.el.src = "songs/" + key + ".mp3";
    var pr = song.el.play(); if (pr && pr.catch) pr.catch(function () {});
    try {
      if (navigator.mediaSession && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: "Set " + key + " · cümle " + songRange(), artist: "Ritimli tekrar", album: "Her Yerde İngilizce" });
    } catch (e) {}
    songRefresh();
  }
  function songCard(st) {
    if (!st.songs || !st.letter) return "";
    var h = '<section class="lesson" style="margin:12px 0 8px"><div class="lt">Ritimli tekrar</div><div class="ls">İngilizce, Türkçesi, yine İngilizce, sonra boşlukta sen söyle. Parçalar sırayla devam eder.</div><div class="btns grow" style="flex-wrap:nowrap;gap:6px">';
    for (var p = 1; p <= st.songs; p++) {
      var k = st.letter + p, on = song.key === k, pl = on && song.el && !song.el.paused;
      h += '<button class="btn' + (on ? " primary" : "") + '" style="padding:0 4px;min-width:0;gap:4px" data-act="song" data-l="' + st.letter + '" data-p="' + p + '" data-n="' + st.songs + '" data-s="' + (st.start || 1) + '" aria-label="' + k + (pl ? " durdur" : " çal") + '">' + (pl ? I.stop : "") + k + "</button>";
    }
    return h + '</div><div class="ls" id="songInfo" style="margin-top:0;font-variant-numeric:tabular-nums">' + (song.key && song.l === st.letter ? song.key + " · cümle " + songRange() : "Dinlemek için bir parçaya dokun") + "</div></section>";
  }
  // Kayıtlı doğal ses (audio/index.json); yoksa telefonun sesi
  var player = null;
  function playRecorded(text, slow, id) {
    var AU = window.AUDIO, f = AU && AU.files && AU.files[String(text).trim()];
    if (!f) return false;
    try {
      if (!player) { player = new Audio(); player.preload = "auto"; }
      player.onended = function () { window.onSpeakDone(id); };
      player.onerror = function () { player.onerror = null; deviceSpeak(text, slow ? 0.62 : 0.92, id); };
      player.src = (AU.base || "audio/") + f;
      player.playbackRate = slow ? 0.75 : 1;
      try { player.preservesPitch = true; player.webkitPreservesPitch = true; } catch (e) {}
      var pr = player.play();
      if (pr && pr.catch) pr.catch(function () { deviceSpeak(text, slow ? 0.62 : 0.92, id); });
      return true;
    } catch (e) { return false; }
  }
  function deviceSpeak(text, rate, id) {
    if (A && A.speak) { try { A.speak(text, rate, id); return; } catch (e) {} }
    if (window.speechSynthesis) {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = rate;
      var pick = chosenVoice();
      if (pick) { try { u.voice = pick; u.lang = pick.lang; } catch (e) {} }
      u.onend = function () { window.onSpeakDone(id); };
      speechSynthesis.speak(u);
    } else if (opt.onDone) { setTimeout(function () { window.onSpeakDone(id); }, 600); }
  }
  // En doğal İngilizce sesleri öne al: Premium > Enhanced/Geliştirilmiş > bilinen iyi sesler
  function voiceScore(v) {
    var n = v.name + " " + (v.voiceURI || ""), sc = 0;
    if (/premium/i.test(n)) sc += 100;
    if (/enhanced|geliştirilmiş|gelistirilmis|natural|neural/i.test(n)) sc += 60;
    if (/^en[-_]US/i.test(v.lang)) sc += 10; else if (/^en[-_]GB/i.test(v.lang)) sc += 8;
    if (/Ava|Zoe|Evan|Nathan|Samantha|Allison|Susan|Joelle|Noelle|Tom|Serena|Daniel|Google US|Google UK/i.test(n)) sc += 5;
    if (/compact/i.test(n)) sc -= 3;
    if (/eloquence|Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Ralph|Kathy|Grandma|Grandpa|Rocko|Shelley|Sandy|Flo|Reed|Eddy/i.test(n)) sc -= 100;
    return sc;
  }
  function enVoices() {
    if (!window.speechSynthesis) return [];
    return speechSynthesis.getVoices().filter(function (x) { return /^en[-_]/i.test(x.lang) && voiceScore(x) > -50; })
      .sort(function (a, b) { return voiceScore(b) - voiceScore(a); });
  }
  function chosenVoice() {
    var vs = enVoices(); if (!vs.length) return null;
    if (S.voice) { var m = vs.filter(function (x) { return x.voiceURI === S.voice; })[0]; if (m) return m; }
    return vs[0];
  }
  function voiceLabel(v) {
    var q = /premium/i.test(v.name) ? "Premium" : /enhanced|geliştirilmiş|gelistirilmis/i.test(v.name) ? "Geliştirilmiş" : "";
    var acc = /^en[-_]US/i.test(v.lang) ? "Amerikan" : /^en[-_]GB/i.test(v.lang) ? "İngiliz" : /^en[-_]AU/i.test(v.lang) ? "Avustralya" : /^en[-_]IE/i.test(v.lang) ? "İrlanda" : /^en[-_]IN/i.test(v.lang) ? "Hint" : v.lang;
    return { name: v.name.replace(/\s*\((Premium|Enhanced|Geliştirilmiş)\)/i, ""), q: q, acc: acc };
  }
  if (window.speechSynthesis && speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", function () { if (cur && cur().n === "voices") rerender(); });

  function stopSpeak() { cbs = {}; if (player) { try { player.onended = null; player.pause(); } catch (e) {} } if (A && A.stop) { try { A.stop(); } catch (e) {} } else if (window.speechSynthesis) speechSynthesis.cancel(); }

  var heardCb = null;
  window.onHeard = function (arr) { var f = heardCb; heardCb = null; if (f) f(arr || [], null); };
  window.onHeardError = function (msg) { var f = heardCb; heardCb = null; if (f) f([], msg || "Ses alınamadı"); };
  function listen(cb) {
    stopSpeak();
    heardCb = cb;
    if (A && A.listen) { try { A.listen(); return; } catch (e) {} }
    var R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) { window.onHeardError("Bu cihazda konuşma tanıma yok"); return; }
    var r = new R(); r.lang = "en-US"; r.maxAlternatives = 5;
    r.onresult = function (e) { var out = []; for (var i = 0; i < e.results[0].length; i++) out.push(e.results[0][i].transcript); window.onHeard(out); };
    r.onerror = function () { window.onHeardError("Ses alınamadı"); };
    r.start();
  }

  /* ---------- söylediğini karşılaştır ---------- */
  function normTokens(s) {
    s = String(s).toLowerCase().replace(/[’`]/g, "'");
    s = s.replace(/\bcan't\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/\blet's\b/g, "let us")
      .replace(/n't\b/g, " not").replace(/'ll\b/g, " will").replace(/'re\b/g, " are").replace(/'m\b/g, " am")
      .replace(/'d\b/g, " would").replace(/'ve\b/g, " have").replace(/'s\b/g, " is");
    s = s.replace(/\bcannot\b/g, "can not").replace(/\bwanna\b/g, "want to").replace(/\bok\b/g, "okay");
    s = s.replace(/\$/g, " ").replace(/[^a-z0-9' ]+/g, " ");
    return s.split(/\s+/).filter(Boolean);
  }
  function compare(expected, heardList) {
    var words = expected.split(/\s+/);
    var best = null;
    heardList.forEach(function (h) {
      var bag = {}; normTokens(h).forEach(function (t) { bag[t] = (bag[t] || 0) + 1; });
      var total = 0, hit = 0, miss = [];
      words.forEach(function (w, wi) {
        var ts = normTokens(w), ok = true;
        ts.forEach(function (t) { total++; if (bag[t]) { bag[t]--; hit++; } else ok = false; });
        if (!ok && ts.length) miss.push(wi);
      });
      var sc = total ? hit / total : 0;
      if (!best || sc > best.score) best = { score: sc, heard: h, miss: miss };
    });
    return best || { score: 0, heard: "", miss: words.map(function (_, i) { return i; }) };
  }
  function markMissing(en, miss) {
    var ms = {}; (miss || []).forEach(function (i) { ms[i] = 1; });
    return en.split(/\s+/).map(function (w, i) { return ms[i] ? '<span class="miss">' + esc(w) + "</span>" : esc(w); }).join(" ");
  }
  function heardBox(res) {
    if (!res) return "";
    if (res.err) return '<div class="heard bad"><b>Mikrofon</b>' + esc(res.err) + "</div>";
    var cls = res.score >= 0.9 ? "good" : res.score >= 0.6 ? "warn" : "bad";
    var head = res.score >= 0.9 ? "Çok iyi!" : res.score >= 0.6 ? "Yaklaştın" : "Bir daha dene";
    return '<div class="heard ' + cls + '"><b>' + head + " · %" + Math.round(res.score * 100) + "</b>Duyduğum: “" + esc(res.heard || "…") + "”</div>";
  }

  /* ---------- yönlendirme ---------- */
  var TABS = [
    { id: "home", name: "Bugün", ic: I.home },
    { id: "sets", name: "Derslerim", ic: I.cal },
    { id: "scenes", name: "Sahneler", ic: I.chat },
    { id: "verbs", name: "Fiiller", ic: I.layers },
    { id: "rules", name: "Kurallar", ic: I.book }
  ];
  var tab = "home", stack = [{ n: "home" }];
  function go(n, a) { stopSpeak(); stack.push({ n: n, a: a || {} }); render(); }
  function back() { stopSpeak(); if (stack.length > 1) { stack.pop(); render(true); return true; } if (tab !== "home") { setTab("home"); return true; } return false; }
  window.onBack = back;
  function setTab(t) { stopSpeak(); tab = t; stack = [{ n: t }]; render(); }
  function cur() { return stack[stack.length - 1]; }

  function renderTabs() {
    var hide = ["prac", "shadow"].indexOf(cur().n) >= 0;
    tabsEl.hidden = hide;
    tabsEl.innerHTML = TABS.map(function (t) {
      return '<button data-tab="' + t.id + '"' + (t.id === tab ? ' aria-current="page"' : "") + '><span class="pill">' + t.ic + "</span>" + t.name + "</button>";
    }).join("");
  }
  tabsEl.addEventListener("click", function (e) { var b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab); });

  var keepScroll = false;
  function render(restoring) {
    var c = cur();
    var y = view.scrollTop;
    renderTabs();
    var html = SCREENS[c.n](c.a || {}, c);
    view.innerHTML = '<div class="wrap">' + html + "</div>";
    if (keepScroll) view.scrollTop = y;
    else if (restoring && c.y != null) view.scrollTop = c.y;
    else view.scrollTop = 0;
    keepScroll = false;
  }
  function rerender() { keepScroll = true; render(); }
  view.addEventListener("scroll", function () { cur().y = view.scrollTop; }, { passive: true });

  function top(title, sub, canBack) {
    return '<header class="top">' + (canBack ? '<button class="back" data-act="back" aria-label="Geri">' + I.back + "</button>" : "") +
      "<h1>" + esc(title) + (sub ? '<span class="sub">' + esc(sub) + "</span>" : "") + "</h1></header>";
  }

  var toastT;
  function toast(msg) { var t = document.getElementById("toast"); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 2200); }

  /* ---------- ekranlar ---------- */
  var resetArm = false;
  var SCREENS = {
    home: function () {
      var total = ITEMS.length, known = 0, weak = 0;
      ITEMS.forEach(function (it) { var s = state(it.id); if (s === "known") known++; else if (s === "weak") weak++; });
      var ttsBad = A && A.ttsOk && !A.ttsOk() && ttsChecked;
      var coreSets = SETS.filter(function (x) { return x.start; }).sort(function (a, b) { return a.start - b.start; });
      var nextSet = coreSets.filter(function (x) { var t = setStats(x); return t.k < t.n; })[0] || coreSets[coreSets.length - 1];
      var lastSet = nextSet || SETS[SETS.length - 1];
      var lastLabel = nextSet ? "Sıradaki set · " + nextSet.date : "Son ders · " + (lastSet ? lastSet.date : "");
      return top("Her Yerde İngilizce", "Claude ile derslerimiz") +
        (ttsBad ? '<div class="banner"><div><b>İngilizce ses bulunamadı.</b> Telefonda Ayarlar › Metin okuma bölümünden Google ses motorunu seç ve İngilizce (ABD) sesi indir.</div><div class="btns"><button class="btn small" data-act="ttsSettings">Ses ayarlarını aç</button></div></div>' : "") +
        '<section class="hero"><div><h2>Günün tekrarı</h2><p>10 karışık cümle. Önce zorlandıkların, sonra hiç görmediklerin gelir.</p></div>' +
        '<button class="btn" data-act="startMixed">' + I.play + "Başla</button></section>" +
        (lastSet ? '<div class="label">' + esc(lastLabel) + '</div>' + lessonCard(lastSet) : "") +
        '<div class="label">İlerleme</div><div class="stats">' +
        '<div class="stat"><b>' + total + "</b><span>Cümle</span></div>" +
        '<div class="stat good"><b>' + known + "</b><span>Öğrendim</span></div>" +
        '<div class="stat bad"><b>' + weak + "</b><span>Zorlanıyorum</span></div></div>" +
        '<div class="label">Çalış</div><div class="list">' +
        (weak ? '<button class="row" data-act="startWeak"><div class="main"><div class="t">Zorlandıklarım</div><div class="s">' + weak + " cümle tekrar bekliyor</div></div>" + '<span class="chev">' + I.chev + "</span></button>" : "") +
        '<button class="row" data-act="startTricky"><div class="main"><div class="t">Derste en çok takıldıklarım</div><div class="s">ran, sort it out, tap, to + -ing…</div></div><span class="chev">' + I.chev + "</span></button>" +
        (SETS.length > 1 ? '<button class="row" data-act="tab" data-t="sets"><div class="main"><div class="t">Tüm derslerim</div><div class="s">' + SETS.length + " ders</div></div><span class=\"chev\">" + I.chev + "</span></button>" : "") +
        '<button class="row" data-act="startAllVerbs"><div class="main"><div class="t">Tüm phrasal verb’ler</div><div class="s">' + VERBS.length + " fiil, karışık 15 cümle</div></div><span class=\"chev\">" + I.chev + "</span></button>" +
        "</div>" +
        '<div class="label">Ayarlar</div><div class="list">' +
        toggleRow("slow", "Yavaş okuma", "Cümleler daha yavaş seslendirilir") +
        toggleRow("listenFirst", "Kartta önce ben dinleyeyim", "Cevap açılır ve okunur, sen tekrar edersin") +
        toggleRow("hideEn", "Fiillerde İngilizceyi gizle", "Önce Türkçeden kendin kurmaya çalış") +
        (!(A && A.speak) && window.speechSynthesis ? '<button class="row" data-act="voices"><div class="main"><div class="t">Ses seçimi</div><div class="s">' + (!S.deviceVoice && window.AUDIO ? "Doğal kayıtlı ses" : chosenVoice() ? esc(voiceLabel(chosenVoice()).name + (voiceLabel(chosenVoice()).q ? " · " + voiceLabel(chosenVoice()).q : "")) : "Ses bulunamadı") + '</div></div><span class="chev">' + I.chev + "</span></button>" : "") +
        '<button class="row" data-act="update"><div class="main"><div class="t">Yeni dersleri kontrol et</div><div class="s">Ders sürümü ' + (D.version || 1) + " · " + esc(D.updated || "") + '</div></div><span class="chev">' + I.chev + "</span></button>" +
        (A && A.openTtsSettings ? '<button class="row" data-act="ttsSettings"><div class="main"><div class="t">Ses ayarları</div><div class="s">Telefonun metin okuma ayarları</div></div><span class="chev">' + I.chev + "</span></button>" : "") +
        '<button class="row" data-act="reset"><div class="main"><div class="t" style="color:var(--bad)">' + (resetArm ? "Emin misin? Silmek için tekrar dokun" : "İlerlemeyi sıfırla") + '</div><div class="s">Öğrendim / zorlanıyorum kayıtları silinir</div></div></button>' +
        "</div>" +
        '<p class="lead" style="margin:18px 2px 8px;font-size:13px">' + esc(D.updated || "") + " dersine kadar · " + D.scenes.length + " sahne, " + SETS.length + " ders, " + VERBS.length + " fiil, " + D.rules.length + " kural</p>";
    },

    voices: function () {
      var vs = enVoices(), cv = chosenVoice();
      var good = vs.filter(function (v) { return voiceScore(v) >= 60; }).length;
      return top("Ses seçimi", "Dokun, dinle, seç", true) +
        '<div class="list" style="margin-bottom:12px">' + toggleRow("deviceVoice", "Telefonun sesini kullan", "Kapalıyken uygulamadaki doğal kayıtlı ses çalar (önerilen)") + "</div>" +
        (S.deviceVoice ? "" : '<p class="lead">Şu an doğal kayıtlı ses kullanılıyor. Aşağıdaki telefon sesleri sadece kaydı olmayan cümlelerde ya da internetsiz, daha önce açılmamış cümlelerde devreye girer.</p>') +
        (good ? "" : '<div class="banner"><div><b>Doğal ses yüklü değil.</b> iPhone’da Ayarlar › Erişilebilirlik › Sesli İçerik › Sesler › İngilizce bölümüne gir. Ava, Zoe ya da Evan sesinin <b>Premium</b> veya <b>Geliştirilmiş</b> sürümünü indir. Sonra uygulamayı kapatıp aç, ses burada en üstte çıkar.</div></div>') +
        '<p class="lead" style="margin-top:12px">En doğal sesler en üstte. Birine dokununca örnek cümle okunur ve o ses seçilir.</p>' +
        '<div class="list" style="margin-top:12px">' + (vs.length ? vs.map(function (v) {
          var l = voiceLabel(v), on = cv && v.voiceURI === cv.voiceURI;
          return '<button class="row" data-act="pickVoice" data-v="' + esc(v.voiceURI) + '"><div class="main"><div class="t">' + esc(l.name) + (l.q ? ' <span class="chip" style="font-size:11.5px;padding:2px 8px;margin-left:4px">' + l.q + "</span>" : "") + '</div><div class="s">' + esc(l.acc) + "</div></div>" +
            (on ? '<span style="color:var(--accent);font-weight:800">Seçili</span>' : "") + "</button>";
        }).join("") : '<div class="row"><div class="main"><div class="s">Bu cihazda İngilizce ses bulunamadı.</div></div></div>') + "</div>";
    },

    sets: function () {
      var core = SETS.filter(function (x) { return x.start; }).sort(function (a, b) { return a.start - b.start; });
      var other = SETS.filter(function (x) { return !x.start; }).reverse();
      return top("Derslerim", "Setler ve sesli dersler") +
        (core.length ? '<div class="label">En çok kullanılan ' + core.reduce(function (t, x) { return t + x.items.length; }, 0) + ' cümle</div><div class="list">' + core.map(setRow).join("") + "</div>" : "") +
        (other.length ? '<div class="label">Sesli derslerden</div><div class="list">' + other.map(setRow).join("") + "</div>" : "") +
        (SETS.length ? "" : '<p class="lead" style="margin-top:16px">Henüz ders eklenmedi.</p>');
    },

    set: function (a, c) {
      var st = SETS.filter(function (x) { return x.id === a.id; })[0];
      c.rev = c.rev || {};
      return top(st.title, st.date, true) +
        (st.sub ? '<p class="lead">' + esc(st.sub) + "</p>" : "") +
        '<div class="list" style="margin:12px 0 8px">' + toggleRow("hideEn", "İngilizceyi gizle", "Önce kendin kur, sonra dokun") + "</div>" + songCard(st) +
        '<div class="list">' + st.items.map(function (e, i) {
          var id = "d:" + st.id + ":" + i, hid = S.hideEn && !c.rev[i];
          return '<div class="ex' + (c.playing === i ? " playing" : "") + '" data-i="' + i + '"><span class="num">' + ((st.start || 1) + i) + '</span><button class="tx" data-act="setTap" data-i="' + i + '"><div class="tr">' + esc(e[0]) + '</div><div class="en' + (hid ? ' hid">Göstermek için dokun' : '">' + esc(e[1])) + "</div>" +
            (e[3] && !hid ? '<div class="hint">' + esc(e[3]) + "</div>" : "") + "</button>" +
            dots(id) +
            '<button class="btn icon small" data-act="say" data-t="' + esc(e[1]) + '" aria-label="Dinle">' + I.spk + "</button>" +
            '<button class="btn icon small" data-act="shadowSet" data-i="' + i + '" aria-label="Gölgele">' + I.shadow + "</button></div>";
        }).join("") + "</div>" +
        '<div class="stickybar">' +
        (c.playing != null ? '<button class="btn" data-act="stopSet">' + I.stop + "Durdur</button>" : '<button class="btn" data-act="playSet">' + I.play + "Hepsini dinle</button>") +
        '<button class="btn primary" data-act="setDrill" data-id="' + st.id + '">Çalış</button></div>';
    },

    scenes: function () {
      return top("Sahneler", "Bir günün akışı") +
        '<p class="lead">Kafeden çıkıp havalimanına kadar. Senin cümlelerin yeşil balonda.</p>' +
        '<div class="label">Sırayla</div><div class="list">' +
        D.scenes.map(function (sc, i) {
          var mine = sc.lines.filter(function (l) { return l[0] === "m"; }).length;
          var known = 0; sc.lines.forEach(function (l, j) { if (l[0] === "m" && state("s:" + sc.id + ":" + j) === "known") known++; });
          return '<button class="row" data-act="scene" data-id="' + sc.id + '"><span class="num">' + (i + 1) + '</span><div class="main"><div class="t">' + esc(sc.title) + '</div><div class="s">' + esc(sc.sub) + " · " + known + "/" + mine + ' öğrenildi</div></div><span class="chev">' + I.chev + "</span></button>";
        }).join("") + "</div>";
    },

    scene: function (a, c) {
      var sc = D.scenes.filter(function (s) { return s.id === a.id; })[0];
      c.rev = c.rev || {};
      return top(sc.title, sc.sub, true) +
        '<div class="list" style="margin-bottom:12px">' + toggleRow("hideMine", "Benim cümlelerimi gizle", "Balona dokununca açılır") + "</div>" +
        '<div class="chat">' + sc.lines.map(function (l, i) {
          var hid = S.hideMine && l[0] === "m" && !c.rev[i];
          return '<div class="bub ' + l[0] + (hid ? " hid" : "") + (c.playing === i ? " playing" : "") + '" data-act="bub" data-i="' + i + '" role="button" tabindex="0">' +
            '<div class="tx"><div class="who">' + (l[0] === "m" ? "Sen" : "Karşı taraf") + '</div><div class="en"><span>' + esc(l[1]) + '</span></div><div class="tr">' + esc(l[2]) + "</div></div>" +
            '<button class="btn icon small ic" data-act="shadowLine" data-i="' + i + '" aria-label="Gölgele" style="background:transparent;color:inherit">' + I.shadow + "</button></div>";
        }).join("") + "</div>" +
        '<div class="stickybar">' +
        (c.playing != null ? '<button class="btn" data-act="stopAll">' + I.stop + "Durdur</button>" : '<button class="btn" data-act="playAll">' + I.play + "Hepsini dinle</button>") +
        '<button class="btn primary" data-act="sceneDrill">Cümlelerimi çalış</button></div>';
    },

    verbs: function () {
      return top("Phrasal verb’ler", VERBS.length + " fiil") +
        '<div class="btns grow" style="margin-top:4px"><button class="btn primary" data-act="startAllVerbs">' + I.play + "Karışık çalış</button></div>" +
        D.groups.filter(function (g) { return !HIDE_G[g.id]; }).map(function (g) {
          return '<div class="label">' + esc(g.title) + "</div><div class=\"list\">" +
            D.verbs.filter(function (v) { return v.g === g.id; }).map(verbRow).join("") + "</div>";
        }).join("");
    },

    verb: function (a, c) {
      var v = D.verbs.filter(function (x) { return x.id === a.id; })[0];
      c.rev = c.rev || {};
      return top(v.v, "", true) +
        '<div class="vhead"><div class="verb">' + esc(v.v) + '</div><div class="mean">' + esc(v.m) + "</div>" +
        '<div class="chips"><span class="chip mono">geçmiş: ' + esc(v.past) + "</span>" + '<button class="chip" data-act="say" data-t="' + esc(v.v) + '">' + "Dinle</button></div>" +
        (v.note ? '<div class="note">' + esc(v.note) + "</div>" : "") + "</div>" +
        '<div class="label">Örnekler · ' + v.ex.length + '</div><div class="list" style="margin-bottom:8px">' + toggleRow("hideEn", "İngilizceyi gizle", "Önce kendin kur, sonra dokun") + "</div>" +
        '<div class="list">' + v.ex.map(function (e, i) {
          var id = "v:" + v.id + ":" + i, hid = S.hideEn && !c.rev[i];
          return '<div class="ex"><button class="tx" data-act="exTap" data-i="' + i + '"><div class="tr">' + esc(e[0]) + '</div><div class="en' + (hid ? ' hid">Göstermek için dokun' : '">' + esc(e[1])) + "</div></button>" +
            dots(id) +
            '<button class="btn icon small" data-act="say" data-t="' + esc(e[1]) + '" aria-label="Dinle">' + I.spk + "</button>" +
            '<button class="btn icon small" data-act="shadowEx" data-i="' + i + '" aria-label="Gölgele">' + I.shadow + "</button></div>";
        }).join("") + "</div>" +
        '<div class="stickybar"><button class="btn primary" data-act="verbDrill">' + I.play + "Bu fiili çalış</button></div>";
    },

    rules: function () {
      return top("Kurallar", "Derste çıkan kısa yollar") +
        '<p class="lead">İngilizce cümleye dokununca okunur.</p>' +
        '<div class="list" style="margin-top:12px">' + D.rules.map(function (r) {
          return '<div class="rule"><h3>' + esc(r.t) + "</h3><p>" + esc(r.b) + '</p><div class="exs">' +
            r.ex.map(function (x) { return '<button class="say" data-act="say" data-t="' + esc(x) + '">' + I.spk + esc(x) + "</button>"; }).join("") + "</div></div>";
        }).join("") + "</div>";
    },

    prac: function (a, c) {
      var p = c.p;
      if (p.i >= p.deck.length) {
        return top(p.title, "", true) +
          '<div class="done"><div class="tag">Tur bitti</div><div class="big">' + p.ok + " / " + (p.ok + p.bad) + '</div><div class="muted">Bildiğin / toplam cevap</div>' +
          (p.bad ? '<p class="muted" style="max-width:30ch">Takıldığın cümleler “Zorlandıklarım” listesine eklendi.</p>' : '<p class="muted">Hepsini bildin, harika!</p>') +
          '<div class="btns grow" style="width:100%;margin-top:10px"><button class="btn" data-act="back">Bitir</button><button class="btn primary" data-act="again">Bir tur daha</button></div></div>';
      }
      var it = p.deck[p.i];
      var pct = Math.round(p.i / p.deck.length * 100);
      return top(p.title, "", true) +
        '<div class="prac"><div><div class="meta"><span>' + (p.i + 1) + " / " + p.deck.length + "</span><span>" + esc(it.src || "") + '</span></div><div class="bar" style="margin-top:6px"><i style="width:' + pct + '%"></i></div></div>' +
        '<div class="qcard">' +
        (it.ctx ? '<div class="ctx">Karşı taraf:<b>' + esc(it.ctx.en) + "</b>" + esc(it.ctx.tr) + "</div>" : "") +
        '<div class="tag">Türkçe</div><div class="q">' + esc(it.tr) + "</div>" +
        (it.hint && p.shown ? '<div class="muted" style="font-size:14px">İpucu: ' + esc(it.hint) + "</div>" : "") +
        (p.shown ? '<div class="ans"><div class="tag" style="margin-bottom:6px">İngilizce</div><div class="a">' + (p.res && p.res.miss ? markMissing(it.en, p.res.miss) : esc(it.en)) + "</div></div>" : "") +
        heardBox(p.res) +
        '<div class="btns grow">' +
        '<button class="btn" data-act="pSay">' + I.spk + "Dinle</button>" +
        '<button class="btn" data-act="pSlow">' + I.slow + "Yavaş</button>" +
        '<button class="btn" data-act="pMic">' + I.mic + "Söyle</button></div>" +
        (p.shown ? '<div class="btns grow"><button class="btn" data-act="pShadow">' + I.shadow + "Parça parça gölgele</button></div>" : "") +
        "</div>" +
        (p.shown ? '<div class="grade"><button class="btn bad" data-act="gradeBad">Tekrar sor</button><button class="btn good" data-act="gradeOk">Bildim</button></div>'
          : '<div class="grade" style="grid-template-columns:1fr"><button class="btn primary" data-act="pShow">' + I.eye + "Cevabı göster</button></div>") +
        "</div>";
    },

    shadow: function (a, c) {
      var s = c.s, parts = s.parts, n = parts.length;
      var full = s.i >= n;
      return top("Gölgeleme", s.tr, true) +
        '<p class="lead">Dinle, sonra aynısını yüksek sesle söyle. Parçalar bitince cümlenin tamamı gelir.</p>' +
        '<div class="parts" style="margin-top:14px">' + parts.map(function (pt, i) {
          return '<button class="part' + (i === s.i ? " cur" : i < s.i ? " ok" : "") + '" data-act="part" data-i="' + i + '"><span class="n">' + (i + 1) + "</span>" + esc(pt) + "</button>";
        }).join("") +
        '<button class="part full' + (full ? " cur" : "") + '" data-act="part" data-i="' + n + '"><span class="n">' + I.play.replace("<svg", '<svg width="14" height="14"') + "</span>" + esc(s.en) + "</button></div>" +
        '<div style="margin-top:14px">' + heardBox(s.res) + "</div>" +
        '<div class="stickybar" style="flex-direction:column">' +
        '<div class="btns grow" style="width:100%"><button class="btn" data-act="sSay">' + I.spk + "Dinle</button><button class=\"btn\" data-act=\"sSlow\">" + I.slow + "Yavaş</button><button class=\"btn\" data-act=\"sMic\">" + I.mic + "Söyle</button></div>" +
        '<div class="btns grow" style="width:100%"><button class="btn" data-act="sPrev"' + (s.i === 0 ? " disabled" : "") + ">" + I.prev + "Önceki</button>" +
        (full ? '<button class="btn primary" data-act="back">Bitir</button>' : '<button class="btn primary" data-act="sNext">Sonraki' + I.next + "</button>") + "</div></div>";
    }
  };

  function setStats(st) {
    var k = 0; st.items.forEach(function (_, i) { if (state("d:" + st.id + ":" + i) === "known") k++; });
    return { k: k, n: st.items.length };
  }
  function setRow(st) {
    var x = setStats(st);
    return '<button class="row" data-act="set" data-id="' + st.id + '"><span class="num">' + esc(st.letter || x.n) + '</span><div class="main"><div class="t">' + esc(st.title) + '</div><div class="s">' + esc(st.date) + " · " + x.k + "/" + x.n + ' öğrenildi</div></div><span class="chev">' + I.chev + "</span></button>";
  }
  function lessonCard(st) {
    var x = setStats(st), pct = x.n ? Math.round(x.k / x.n * 100) : 0;
    return '<section class="lesson"><div class="lt">' + esc(st.title) + '</div><div class="ls">' + x.n + " cümle · " + x.k + " öğrenildi</div>" +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="btns grow"><button class="btn" data-act="set" data-id="' + st.id + '">Cümleler</button><button class="btn primary" data-act="setDrill" data-id="' + st.id + '">' + I.play + "Çalış</button></div></section>";
  }
  function verbRow(v) {
    var n = v.ex.length, k = 0;
    v.ex.forEach(function (_, i) { if (state("v:" + v.id + ":" + i) === "known") k++; });
    return '<button class="row" data-act="verb" data-id="' + v.id + '"><div class="main"><div class="t">' + esc(v.v) + '</div><div class="s">' + esc(v.m) + "</div></div>" +
      '<span class="s muted" style="font-size:13px;font-variant-numeric:tabular-nums">' + k + "/" + n + '</span><span class="chev">' + I.chev + "</span></button>";
  }
  function toggleRow(key, t, s) {
    return '<button class="toggle" data-act="toggle" data-k="' + key + '" role="switch" aria-checked="' + !!S[key] + '"><div class="main" style="flex:1;min-width:0"><div class="t" style="font-weight:700">' + esc(t) + '</div><div class="s muted" style="font-size:13.5px">' + esc(s) + '</div></div><span class="switch' + (S[key] ? " on" : "") + '"></span></button>';
  }
  function dots(id) {
    var r = P[id]; var ok = r ? Math.min(r.ok, 3) : 0; var bad = r && r.bad > r.ok;
    var h = '<span class="dots" aria-hidden="true">';
    for (var i = 0; i < 3; i++) h += "<i" + (bad && i === 0 ? ' class="no"' : i < ok ? ' class="ok"' : "") + "></i>";
    return h + "</span>";
  }

  var BREAK = { of: 1, to: 1, at: 1, in: 1, on: 1, from: 1, for: 1, and: 1, but: 1, because: 1, with: 1, until: 1, how: 1, what: 1, why: 1, where: 1, over: 1, by: 1 };
  function splitWords(w) {
    var mid = w.length / 2, best = -1, bd = 99;
    for (var i = 2; i < w.length - 1; i++) {
      if (BREAK[w[i].toLowerCase()] && Math.abs(i - mid) < bd) { bd = Math.abs(i - mid); best = i; }
    }
    if (best < 0) best = Math.ceil(mid);
    return [w.slice(0, best).join(" "), w.slice(best).join(" ")];
  }
  function autoParts(en, parts) {
    if (parts && parts.length) return parts;
    var chunks0 = en.match(/[^,.?!]+[,.?!]*/g) || [en];
    chunks0 = chunks0.map(function (x) { return x.trim(); }).filter(Boolean);
    var res = [];
    chunks0.forEach(function (ch) { var w = ch.split(/\s+/); if (w.length > 5) res = res.concat(splitWords(w)); else res.push(ch); });
    if (res.length === 1) { var w1 = en.split(/\s+/); if (w1.length >= 4) res = splitWords(w1); }
    return res;
  }
  function autoPartsOld(en, parts) {
    if (parts && parts.length) return parts;
    var chunks = en.match(/[^,.?!]+[,.?!]*/g) || [en];
    chunks = chunks.map(function (x) { return x.trim(); }).filter(Boolean);
    var out = [];
    chunks.forEach(function (ch) {
      var w = ch.split(/\s+/);
      if (w.length > 6) { var h = Math.ceil(w.length / 2); out.push(w.slice(0, h).join(" ")); out.push(w.slice(h).join(" ")); }
      else out.push(ch);
    });
    if (out.length === 1) { var ww = en.split(/\s+/); if (ww.length >= 4) { var hh = Math.ceil(ww.length / 2); out = [ww.slice(0, hh).join(" "), ww.slice(hh).join(" ")]; } }
    return out;
  }
  function openShadow(en, tr, parts) {
    var ps = autoParts(en, parts);
    stack.push({ n: "shadow", a: {}, s: { en: en, tr: tr, parts: ps, i: 0, res: null } });
    render();
    setTimeout(function () { speak(ps[0]); }, 250);
  }
  function startPractice(title, deck) {
    if (!deck.length) { toast("Çalışılacak cümle yok"); return; }
    stopSpeak();
    stack.push({ n: "prac", a: {}, p: { title: title, deck: deck, src: deck.slice(), i: 0, shown: false, res: null, ok: 0, bad: 0, rep: {} } });
    render(); cardEnter();
  }
  function cardEnter() {
    var c = cur(); if (c.n !== "prac") return;
    var p = c.p; if (p.i >= p.deck.length) return;
    if (S.listenFirst) { p.shown = true; rerender(); setTimeout(function () { speak(p.deck[p.i].en); }, 200); }
  }

  /* ---------- dokunmalar ---------- */
  view.addEventListener("click", function (e) {
    var el = e.target.closest("[data-act]"); if (!el) return;
    var act = el.dataset.act, c = cur();
    e.stopPropagation();
    switch (act) {
      case "back": back(); break;
      case "toggle": S[el.dataset.k] = !S[el.dataset.k]; save("hyi_s", S); if (el.dataset.k === "hideMine" || el.dataset.k === "hideEn") c.rev = {}; rerender(); break;
      case "say": speak(el.dataset.t); break;
      case "update": manualCheck = true;
        if (A && A.checkUpdate) { A.checkUpdate(); toast("Kontrol ediliyor…"); }
        else if (window.webCheckUpdate) { window.webCheckUpdate(); toast("Kontrol ediliyor…"); }
        else toast("Sadece telefonda çalışır");
        break;
      case "ttsSettings": if (A && A.openTtsSettings) A.openTtsSettings(); break;
      case "reset":
        if (!resetArm) { resetArm = true; rerender(); setTimeout(function () { resetArm = false; if (cur().n === "home") rerender(); }, 4000); }
        else { resetArm = false; P = {}; save("hyi_p", P); toast("İlerleme sıfırlandı"); rerender(); }
        break;
      case "startMixed": startPractice("Günün tekrarı", mixedDeck(ITEMS, 10)); break;
      case "startWeak": startPractice("Zorlandıklarım", shuffle(ITEMS.filter(function (it) { return state(it.id) === "weak"; }))); break;
      case "startTricky": startPractice("En çok takıldıklarım", shuffle(TRICKY)); break;
      case "startAllVerbs": startPractice("Phrasal verb’ler", mixedDeck(ITEMS.filter(function (it) { return it.id.indexOf("v:") === 0; }), 15)); break;
      case "scene": go("scene", { id: el.dataset.id }); break;
      case "verb": go("verb", { id: el.dataset.id }); break;
      case "set": go("set", { id: el.dataset.id }); break;
      case "song": songPlay(el.dataset.l, +el.dataset.p, +el.dataset.n, +el.dataset.s); break;
      case "tab": setTab(el.dataset.t); break;
      case "voices": go("voices"); break;
      case "pickVoice": S.voice = el.dataset.v; S.deviceVoice = true; save("hyi_s", S); rerender(); speak("Hi! I'm on my way. Let me know if you need anything."); break;
      case "setTap": {
        var st0 = SETS.filter(function (x) { return x.id === c.a.id; })[0], k0 = +el.dataset.i;
        if (S.hideEn && !c.rev[k0]) { c.rev[k0] = 1; rerender(); }
        speak(st0.items[k0][1]); break;
      }
      case "shadowSet": { var st1 = SETS.filter(function (x) { return x.id === c.a.id; })[0], e1 = st1.items[+el.dataset.i]; openShadow(e1[1], e1[0], e1[2]); break; }
      case "setDrill": { var sid = el.dataset.id; var st2 = SETS.filter(function (x) { return x.id === sid; })[0]; startPractice(st2.title, shuffle(ITEMS.filter(function (it) { return it.id.indexOf("d:" + sid + ":") === 0; }))); break; }
      case "playSet": playSet(0); break;
      case "stopSet": stopSpeak(); c.playing = null; rerender(); break;

      case "bub": {
        var sc = D.scenes.filter(function (s) { return s.id === c.a.id; })[0], i = +el.dataset.i, l = sc.lines[i];
        if (S.hideMine && l[0] === "m" && !c.rev[i]) { c.rev[i] = 1; rerender(); }
        speak(l[1]); break;
      }
      case "shadowLine": { var sc2 = D.scenes.filter(function (s) { return s.id === c.a.id; })[0], l2 = sc2.lines[+el.dataset.i]; openShadow(l2[1], l2[2], l2[3]); break; }
      case "playAll": playAll(0); break;
      case "stopAll": stopSpeak(); c.playing = null; rerender(); break;
      case "sceneDrill": {
        var sc3 = D.scenes.filter(function (s) { return s.id === c.a.id; })[0];
        startPractice(sc3.title, ITEMS.filter(function (it) { return it.id.indexOf("s:" + sc3.id + ":") === 0; })); break;
      }

      case "exTap": {
        var v = D.verbs.filter(function (x) { return x.id === c.a.id; })[0], k = +el.dataset.i;
        if (S.hideEn && !c.rev[k]) { c.rev[k] = 1; rerender(); }
        speak(v.ex[k][1]); break;
      }
      case "shadowEx": { var v2 = D.verbs.filter(function (x) { return x.id === c.a.id; })[0], ex = v2.ex[+el.dataset.i]; openShadow(ex[1], ex[0], ex[2]); break; }
      case "verbDrill": { var v3 = D.verbs.filter(function (x) { return x.id === c.a.id; })[0]; startPractice(v3.v, shuffle(ITEMS.filter(function (it) { return it.id.indexOf("v:" + v3.id + ":") === 0; }))); break; }

      case "pShow": c.p.shown = true; rerender(); break;
      case "pSay": c.p.shown = true; rerender(); speak(c.p.deck[c.p.i].en); break;
      case "pSlow": c.p.shown = true; rerender(); speak(c.p.deck[c.p.i].en, { slow: true }); break;
      case "pMic": {
        var p = c.p, item = p.deck[p.i];
        toast("Dinliyorum… İngilizcesini söyle");
        listen(function (arr, err) {
          if (cur() !== c) return;
          p.res = err ? { err: err } : compare(item.en, arr);
          p.shown = true; rerender();
        });
        break;
      }
      case "pShadow": { var it2 = c.p.deck[c.p.i]; openShadow(it2.en, it2.tr, it2.parts); break; }
      case "gradeOk": case "gradeBad": {
        var pp = c.p, cur1 = pp.deck[pp.i], ok = act === "gradeOk";
        mark(cur1.id, ok);
        if (ok) pp.ok++; else {
          pp.bad++;
          pp.rep[cur1.id] = (pp.rep[cur1.id] || 0) + 1;
          if (pp.rep[cur1.id] <= 2) pp.deck.splice(Math.min(pp.i + 4, pp.deck.length), 0, cur1);
        }
        pp.i++; pp.shown = false; pp.res = null; stopSpeak(); render(); cardEnter(); break;
      }
      case "again": {
        var t = c.p.title, src = c.p.src;
        stack.pop();
        startPractice(t, t === "Günün tekrarı" ? mixedDeck(ITEMS, 10) : shuffle(src.filter(function (x, i, a) { return a.indexOf(x) === i; })));
        break;
      }

      case "part": c.s.i = +el.dataset.i; c.s.res = null; rerender(); speak(shadowText(c.s)); break;
      case "sSay": speak(shadowText(c.s)); break;
      case "sSlow": speak(shadowText(c.s), { slow: true }); break;
      case "sMic": {
        var s = c.s, exp = shadowText(s);
        toast("Dinliyorum… şimdi sen söyle");
        listen(function (arr, err) { if (cur() !== c) return; s.res = err ? { err: err } : compare(exp, arr); rerender(); });
        break;
      }
      case "sNext": c.s.i = Math.min(c.s.i + 1, c.s.parts.length); c.s.res = null; rerender(); speak(shadowText(c.s)); break;
      case "sPrev": c.s.i = Math.max(c.s.i - 1, 0); c.s.res = null; rerender(); speak(shadowText(c.s)); break;
    }
  });
  view.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.matches(".bub")) { e.preventDefault(); e.target.click(); } });

  function shadowText(s) { return s.i >= s.parts.length ? s.en : s.parts[s.i]; }

  function playSet(i) {
    var c = cur(); if (c.n !== "set") return;
    var st = SETS.filter(function (x) { return x.id === c.a.id; })[0];
    if (i >= st.items.length) { c.playing = null; rerender(); return; }
    c.playing = i; c.rev[i] = 1; rerender();
    var b = view.querySelector('.ex[data-i="' + i + '"]');
    if (b && b.scrollIntoView) b.scrollIntoView({ block: "center", behavior: "smooth" });
    speak(st.items[i][1], { onDone: function () { setTimeout(function () { if (cur() === c && c.playing === i) playSet(i + 1); }, 900); } });
  }
  function playAll(i) {
    var c = cur(); if (c.n !== "scene") return;
    var sc = D.scenes.filter(function (s) { return s.id === c.a.id; })[0];
    if (i >= sc.lines.length) { c.playing = null; rerender(); return; }
    c.playing = i; rerender();
    var b = view.querySelector('.bub[data-i="' + i + '"]');
    if (b && b.scrollIntoView) b.scrollIntoView({ block: "center", behavior: "smooth" });
    speak(sc.lines[i][1], { onDone: function () { setTimeout(function () { if (cur() === c && c.playing === i) playAll(i + 1); }, 450); } });
  }

  window.onLessons = function (v) {
    if (v > (D.version || 0)) {
      try { sessionStorage.setItem("hyi_new", "1"); } catch (e) {}
      if (cur().n === "home" || cur().n === "sets" || cur().n === "scenes" || cur().n === "verbs" || cur().n === "rules") location.reload();
      else toast("Yeni dersler indi. Ana sayfaya dönünce görünecek.");
    } else if (manualCheck) toast("Dersler güncel");
    manualCheck = false;
  };
  window.onLessonsError = function () { if (manualCheck) toast("İnternet yok, daha sonra tekrar dene"); manualCheck = false; };
  var manualCheck = false;
  try { if (sessionStorage.getItem("hyi_new")) { sessionStorage.removeItem("hyi_new"); setTimeout(function () { toast("Yeni dersler eklendi"); }, 400); } } catch (e) {}

  var ttsChecked = false;
  setTimeout(function () { ttsChecked = true; if (cur().n === "home" && A && A.ttsOk && !A.ttsOk()) rerender(); }, 2500);

  render();
})();
