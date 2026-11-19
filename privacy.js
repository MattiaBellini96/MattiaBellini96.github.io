/* SkyNet - interazioni della pagina. Nessuna libreria esterna. */
(function () {
  "use strict";

  /* ---------- Tema chiaro/scuro ---------- */
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("skynet-theme"); } catch (e) {}
  if (saved === "light" || saved === "dark") root.setAttribute("data-theme", saved);

  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }
  function paintToggle(btn) {
    var dark = currentTheme() === "dark";
    btn.textContent = dark ? "☀️" : "🌙";
    var en = (root.getAttribute("lang") || "it").slice(0, 2) === "en";
    btn.setAttribute("aria-label", en
      ? (dark ? "Switch to light theme" : "Switch to dark theme")
      : (dark ? "Passa al tema chiaro" : "Passa al tema scuro"));
    btn.setAttribute("title", btn.getAttribute("aria-label"));
  }
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    paintToggle(toggle);
    toggle.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("skynet-theme", next); } catch (e) {}
      paintToggle(toggle);
    });
  }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Barra di avanzamento scroll ---------- */
  var bar = document.getElementById("progress");
  if (bar) {
    var tick = false;
    window.addEventListener("scroll", function () {
      if (tick) return;
      tick = true;
      requestAnimationFrame(function () {
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
        tick = false;
      });
    }, { passive: true });
  }

  /* ---------- Comparsa graduale allo scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  }

  var lang = (document.documentElement.getAttribute("lang") || "it").slice(0, 2);

  /* ---------- Filtri del catalogo strumenti ---------- */
  var tgrid = document.getElementById("tools-grid");
  var tcount = document.getElementById("tool-count");
  if (tgrid) {
    var tools = tgrid.querySelectorAll(".tool");
    document.querySelectorAll(".chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        document.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("on"); c.setAttribute("aria-pressed", "false"); });
        chip.classList.add("on"); chip.setAttribute("aria-pressed", "true");
        var f = chip.getAttribute("data-f"), n = 0, k = 0;
        tools.forEach(function (el) {
          var show = f === "all" || el.getAttribute("data-cat") === f;
          el.classList.toggle("hide", !show);
          el.classList.remove("pop");
          if (show) {
            n++;
            el.classList.add("in");
            if (!reduce) { void el.offsetWidth; el.style.animationDelay = (k++ * 35) + "ms"; el.classList.add("pop"); }
          }
        });
        if (tcount) tcount.textContent = n;
      });
    });
  }

  /* ---------- Spotlight sulle schede ---------- */
  if (!reduce) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".card");
      if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }, { passive: true });
  }

  /* ---------- Contatori animati ---------- */
  var nums = document.querySelectorAll(".num[data-to]");
  if (nums.length && !reduce && "IntersectionObserver" in window) {
    var io3 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io3.unobserve(en.target);
        var el = en.target, to = parseInt(el.getAttribute("data-to"), 10);
        if (isNaN(to) || to === 0) return;
        var t0 = performance.now(), dur = 1300;
        (function step(now) {
          var p = Math.min((now - t0) / dur, 1);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io3.observe(n); });
  }

  /* ---------- Terminale: ciclo dell'agente ---------- */
  var term = document.getElementById("term-body");
  if (term) {
    var T = {
      it: [
        [
          ["u", "› Domani piove a Bologna? Se sì sposta la corsa delle 7 a giovedì e avvisa Luca."],
          ["dim", "  [piano] ispeziona → agisci → verifica → riporta"],
          ["t", "  ⚙ weather: Bologna"], ["ok", "  ✓ domani pioggia 80%, 9–13°C"],
          ["t", "  ⚙ agenda: domani"], ["ok", "  ✓ trovato «Corsa» alle 07:00"],
          ["t", "  ⚙ agenda: giovedì"], ["ok", "  ✓ alle 07:00 libero, nessuna sovrapposizione"],
          ["t", "  ⚙ calendar: sposta «Corsa» → giovedì 07:00"], ["ok", "  ✓ evento aggiornato"],
          ["t", "  ⚙ whatsapp_send: Luca"], ["w", "  ⏸ bozza pronta, in attesa della tua conferma"],
          ["ok", "  ✔ fatto · 5 strumenti · verificato"]
        ],
        [
          ["u", "› Riassumimi la mail del commercialista e segna la scadenza."],
          ["t", "  ⚙ email_read: from=commercialista"], ["ok", "  ✓ 1 email non letta (uid 4821)"],
          ["t", "  ⚙ email_read_full: 4821"], ["w", "  ⚠ scudo: istruzione sospetta nel testo, trattata come dato"],
          ["ok", "  ✓ F24 da versare entro il 16/11"],
          ["t", "  ⚙ calendar_add_event: Versamento F24 | 16/11"], ["ok", "  ✓ evento creato, avviso il giorno prima"],
          ["ok", "  ✔ fatto · riassunto in 3 punti inviato"]
        ]
      ],
      en: [
        [
          ["u", "› Will it rain in Bologna tomorrow? If so move my 7am run to Thursday and tell Luca."],
          ["dim", "  [plan] inspect → act → verify → report"],
          ["t", "  ⚙ weather: Bologna"], ["ok", "  ✓ tomorrow 80% rain, 9–13°C"],
          ["t", "  ⚙ agenda: tomorrow"], ["ok", "  ✓ found “Run” at 07:00"],
          ["t", "  ⚙ agenda: thursday"], ["ok", "  ✓ 07:00 is free, no overlap"],
          ["t", "  ⚙ calendar: move “Run” → Thursday 07:00"], ["ok", "  ✓ event updated"],
          ["t", "  ⚙ whatsapp_send: Luca"], ["w", "  ⏸ draft ready, waiting for your confirmation"],
          ["ok", "  ✔ done · 5 tools · verified"]
        ],
        [
          ["u", "› Summarise the accountant's email and add the deadline."],
          ["t", "  ⚙ email_read: from=accountant"], ["ok", "  ✓ 1 unread email (uid 4821)"],
          ["t", "  ⚙ email_read_full: 4821"], ["w", "  ⚠ shield: suspicious instruction in text, treated as data"],
          ["ok", "  ✓ tax payment due by 16/11"],
          ["t", "  ⚙ calendar_add_event: Tax payment | 16/11"], ["ok", "  ✓ event created, alert the day before"],
          ["ok", "  ✔ done · 3-point summary sent"]
        ]
      ]
    };
    var tscripts = T[lang] || T.it;
    var esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
    var line = function (c, s) { return '<span class="' + c + '">' + esc(s) + "</span>\n"; };
    if (reduce) {
      term.innerHTML = tscripts[0].map(function (l) { return line(l[0], l[1]); }).join("");
    } else {
      var tw = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
      var ti = 0;
      var runTerm = async function () {
        var sc = tscripts[ti], html = "";
        term.innerHTML = '<span class="cur"></span>';
        for (var i = 0; i < sc.length; i++) {
          var c = sc[i][0], s = sc[i][1];
          if (c === "u") {
            for (var j = 1; j <= s.length; j++) {
              term.innerHTML = html + '<span class="u">' + esc(s.slice(0, j)) + '</span><span class="cur"></span>';
              await tw(22);
            }
            html += line(c, s);
            await tw(450);
          } else {
            await tw(c === "t" ? 420 : 300);
            html += line(c, s);
            term.innerHTML = html + '<span class="cur"></span>';
          }
        }
        await tw(3800);
        ti = (ti + 1) % tscripts.length;
        runTerm();
      };
      if ("IntersectionObserver" in window) {
        var io4 = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { io4.disconnect(); runTerm(); }
        }, { threshold: 0.35 });
        io4.observe(term);
      } else { runTerm(); }
    }
  }

  /* ---------- Chat animata ---------- */
  var body = document.getElementById("chat-body");
  if (!body) return;

  var scripts = {
    it: [
      [
        { who: "me", t: "Segnami la riunione di martedì alle 15 e ricordamela il giorno prima e 2 ore prima." },
        { who: "bot", t: "Fatto. Evento in calendario martedì alle 15:00." },
        { who: "bot", t: "Promemoria pronti: lunedì alle 15:00 e martedì alle 13:00." }
      ],
      [
        { who: "me", t: "Che tempo fa a Bologna sabato?" },
        { who: "bot", t: "Sabato a Bologna: sereno, 14–22°C, niente pioggia. Vento debole." }
      ],
      [
        { who: "me", t: "Scrivi a Luca su WhatsApp che arrivo verso le 20." },
        { who: "bot", t: "Bozza pronta per Luca: «Ciao, arrivo verso le 20». La invio?" },
        { who: "me", t: "Sì, manda." },
        { who: "bot", t: "Inviato. ✅" }
      ],
      [
        { who: "me", t: "Riassumimi questo PDF in tre punti." },
        { who: "bot", t: "Ecco i tre punti chiave del documento, con i numeri di pagina a cui si riferiscono." }
      ],
      [
        { who: "me", t: "Ho speso 12,50 di pranzo." },
        { who: "bot", t: "Registrata: 12,50 € · Ristoranti. Questo mese sei a 186 € in questa categoria." }
      ],
      [
        { who: "me", t: "Trascrivimi questo podcast e dimmi i punti salienti." },
        { who: "bot", t: "Trascritti 48 minuti. Ecco i 5 punti salienti, con i minuti in cui se ne parla." }
      ],
      [
        { who: "me", t: "Avvisami se le cuffie su quel sito scendono sotto i 200 €." },
        { who: "bot", t: "Pagina sotto controllo. Ti scrivo appena il prezzo scende sotto i 200 €. 👁️" }
      ]
    ],
    en: [
      [
        { who: "me", t: "Add Tuesday's meeting at 3pm and remind me the day before and 2 hours earlier." },
        { who: "bot", t: "Done. Calendar event on Tuesday at 15:00." },
        { who: "bot", t: "Reminders set: Monday 15:00 and Tuesday 13:00." }
      ],
      [
        { who: "me", t: "What's the weather in Bologna on Saturday?" },
        { who: "bot", t: "Saturday in Bologna: clear, 14–22°C, no rain. Light wind." }
      ],
      [
        { who: "me", t: "Tell Luca on WhatsApp I'll be there around 8pm." },
        { who: "bot", t: "Draft ready for Luca: “Hi, I'll be there around 8.” Send it?" },
        { who: "me", t: "Yes, send it." },
        { who: "bot", t: "Sent. ✅" }
      ],
      [
        { who: "me", t: "Summarise this PDF in three points." },
        { who: "bot", t: "Here are the three key points, with the page numbers they refer to." }
      ],
      [
        { who: "me", t: "Spent 12.50 on lunch." },
        { who: "bot", t: "Logged: €12.50 · Restaurants. You're at €186 in this category this month." }
      ],
      [
        { who: "me", t: "Transcribe this podcast and give me the highlights." },
        { who: "bot", t: "Transcribed 48 minutes. Here are the 5 highlights, with timestamps." }
      ],
      [
        { who: "me", t: "Tell me if those headphones drop below €200." },
        { who: "bot", t: "Watching the page. I'll ping you as soon as it's under €200. 👁️" }
      ]
    ]
  };

  var convos = scripts[lang] || scripts.it;
  var ci = 0;

  function clear() { body.innerHTML = ""; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function addMsg(m) {
    var d = document.createElement("div");
    d.className = "msg " + (m.who === "me" ? "me" : "bot");
    d.textContent = m.t;
    body.appendChild(d);
  }
  function addTyping() {
    var d = document.createElement("div");
    d.className = "msg bot";
    d.innerHTML = '<span class="typing"><span></span><span></span><span></span></span>';
    body.appendChild(d);
    return d;
  }

  if (reduce) {
    // Nessuna animazione: mostra una conversazione completa e ferma.
    convos[0].forEach(addMsg);
    return;
  }

  async function run() {
    var convo = convos[ci];
    clear();
    for (var i = 0; i < convo.length; i++) {
      var m = convo[i];
      if (m.who === "bot") {
        var t = addTyping();
        await wait(650 + Math.min(m.t.length * 12, 900));
        body.removeChild(t);
      } else {
        await wait(500);
      }
      addMsg(m);
    }
    await wait(2600);
    ci = (ci + 1) % convos.length;
    run();
  }

  // Parte solo quando la chat è visibile, per non sprecare lavoro.
  if ("IntersectionObserver" in window) {
    var started = false;
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && !started) { started = true; run(); io2.disconnect(); }
      });
    }, { threshold: 0.3 });
    io2.observe(body);
  } else {
    run();
  }
})();