const app = document.getElementById("app");
const terug = document.querySelector(".terug");
const stand = document.querySelector(".stand");
const PER_RONDE = 10;

// Opslaan in de browser. Lukt dat niet, dan werkt alles gewoon zonder.
const bewaar = {
  lees(k, anders) { try { return JSON.parse(localStorage.getItem("ped-" + k)) ?? anders; } catch { return anders; } },
  schrijf(k, v) { try { localStorage.setItem("ped-" + k, JSON.stringify(v)); } catch {} }
};

const el = (tag, eig = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(eig)) k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.filter(Boolean));
  return n;
};
const schud = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const toon = (...n) => { app.replaceChildren(...n.filter(Boolean)); window.scrollTo(0, 0); };

/* Tekeningen: elk onderdeel is een knop */
const NS = "http://www.w3.org/2000/svg";
function tekening(klasse, viewBox, label, delen, kies) {
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", viewBox); svg.setAttribute("class", "teken " + klasse);
  svg.setAttribute("role", "group"); svg.setAttribute("aria-label", label);
  delen.forEach((d, i) => {
    const g = document.createElementNS(NS, "g");
    g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", d.naam);
    const p = document.createElementNS(NS, "path"); p.setAttribute("d", d.pad);
    const t = document.createElementNS(NS, "text"); t.setAttribute("x", d.x); t.setAttribute("y", d.y); t.textContent = d.kort || d.naam;
    g.append(p, t);
    g.onclick = () => kies(i);
    g.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kies(i); } };
    svg.append(g);
  });
  return svg;
}
function wiel(kies) {
  const R = 192, punt = (gr, r) => [Math.sin(gr * Math.PI / 180) * r, -Math.cos(gr * Math.PI / 180) * r].map((v) => v.toFixed(1));
  return tekening("wiel", "-200 -200 400 400", "Opvoedingskompas", KOMPAS.map((naam, i) => {
    const [x1, y1] = punt(i * 45, R), [x2, y2] = punt(i * 45 + 45, R), [x, y] = punt(i * 45 + 22.5, 150);
    return { naam, x, y, pad: `M0 0L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z` };
  }), kies);
}
function driehoek(kies) {
  // Van breed naar smal: vraag onderaan, nood bovenaan
  const H = 300, B = 190, lagen = [[300, 222], [222, 150], [150, 84], [84, 0]];
  const b = (y) => (y / H) * B;
  return tekening("drie", "-200 -8 400 316", "Niveaus van Kousemaker", NIVEAUS.map((naam, i) => {
    const [o, t] = lagen[i];
    return { naam, kort: ["Vraag", "Spanning", "Crisis", "Nood"][i], x: 0, y: i === 3 ? 60 : (o + t) / 2, pad: `M${-b(o)} ${o}L${b(o)} ${o}L${b(t)} ${t}L${-b(t)} ${t}Z` };
  }), kies);
}

/* Een ronde vragen. Elke vraag: {label, tekst, opties, juist, uitleg, vorm} */
function ronde(sleutel, alle, herhaal) {
  const vragen = schud(alle).slice(0, PER_RONDE);
  const mis = [];
  let nr = 0, goed = 0;

  function vraag() {
    const v = vragen[nr];
    stand.textContent = `${nr + 1} van ${vragen.length}`;
    const balk = el("div", { className: "balk" }, el("i"));
    balk.firstChild.style.width = (nr / vragen.length) * 100 + "%";
    const uitleg = el("div", { "aria-live": "polite" });
    let klaar = false, knoppen;

    const kies = (i) => {
      if (klaar) return;
      klaar = true;
      const ok = i === v.juist;
      ok ? goed++ : mis.push(v);
      knoppen.forEach((k, j) => {
        if (j === v.juist) k.classList.add("juist"); else if (j === i) k.classList.add("fout");
        if (k instanceof HTMLButtonElement) k.disabled = true;
        else { k.removeAttribute("role"); k.removeAttribute("tabindex"); }
      });
      const verder = el("button", { className: "knop", textContent: nr + 1 < vragen.length ? "Volgende" : "Bekijk je score", onclick: () => { nr++; nr < vragen.length ? vraag() : einde(); } });
      uitleg.append(
        el("div", { className: "uitleg" + (ok ? " goed" : "") }, el("b", { textContent: ok ? "Juist" : `Niet juist. Het is: ${v.opties[v.juist]}` }), el("p", { textContent: v.uitleg })),
        el("div", { className: "rij" }, verder));
      verder.focus({ preventScroll: true });
      verder.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };

    let vlak;
    if (v.vorm) { vlak = v.vorm(kies); knoppen = [...vlak.querySelectorAll("g")]; }
    else {
      knoppen = v.opties.map((o, i) => el("button", { type: "button", textContent: o, onclick: () => kies(i) }));
      vlak = el("div", { className: "opties" }, ...knoppen);
    }
    toon(balk, el("p", { className: "label", textContent: v.label }), el("h1", { className: "vraag", textContent: v.tekst }), vlak, uitleg);
  }

  function einde() {
    stand.textContent = "";
    const pct = Math.round((goed / vragen.length) * 100);
    if (vragen.length >= PER_RONDE) bewaar.schrijf("best-" + sleutel, Math.max(pct, bewaar.lees("best-" + sleutel, 0)));
    toon(
      el("p", { className: "score", textContent: `${goed}/${vragen.length}` }),
      el("h1", { className: "vraag", textContent: mis.length ? "Dit kan je nog eens bekijken" : "Alles juist" }),
      el("div", { className: "rij" },
        mis.length ? el("button", { className: "knop", textContent: "Oefen je fouten", onclick: () => ronde(sleutel, mis, herhaal) }) : null,
        el("button", { className: "knop licht", textContent: "Nieuwe ronde", onclick: herhaal })),
      mis.length ? el("ul", { className: "fouten" }, ...mis.map((v) => el("li", {}, el("p", { textContent: v.tekst }), el("p", {}, el("b", { textContent: v.opties[v.juist] })), el("small", { textContent: v.uitleg })))) : null);
    app.focus({ preventScroll: true });
  }
  vraag();
}

const MODI = {
  kaarten: { naam: "Flashcards", wat: `${KAARTEN.length} kaarten, per hoofdstuk`, icoon: '<rect class="s" x="13" y="6" width="28" height="22" rx="4"/><rect class="g" x="5" y="17" width="30" height="24" rx="4"/>', start: kaarten },
  quiz: { naam: "Begrippenquiz", wat: "Welk begrip past bij de situatie?", icoon: '<circle class="f" cx="24" cy="24" r="19"/><path class="g" d="M21 30h6v6h-6zM16 19a8 8 0 1 1 11 7v2h-6v-5c3 0 5-2 5-4a2 2 0 0 0-4 0z"/>', start() {
    ronde("quiz", QUIZ.map(([h, tekst, opt, uitleg]) => { const o = schud(opt); return { label: HOOFDSTUKKEN[h], tekst, opties: o, juist: o.indexOf(opt[0]), uitleg }; }), this.start.bind(this));
  } },
  model: { naam: "Welk model kies je?", wat: "Zeven modellen, nieuwe casussen", icoon: '<path class="s" d="M24 43V26M24 26L9 10M24 26l15-16"/><circle class="g" cx="9" cy="10" r="6"/><circle class="f" cx="39" cy="10" r="6"/><circle class="f" cx="24" cy="26" r="6"/>', start() {
    const sl = Object.keys(MODELLEN);
    ronde("model", MODELCASUSSEN.map(([tekst, m, uitleg]) => ({ label: "Kies het model dat hier het best past", tekst, opties: Object.values(MODELLEN), juist: sl.indexOf(m), uitleg })), this.start.bind(this));
  } },
  kompas: { naam: "Lees het kompas", wat: "Tik de juiste stijl aan", icoon: '<circle class="s" cx="24" cy="24" r="19"/><path class="f" d="M24 9l6 15H18z"/><path class="g" d="M24 39l6-15H18z"/>', start() {
    ronde("kompas", KOMPASVRAGEN.map(([sit, zin, i, uitleg]) => ({ label: sit, tekst: `“${zin}”`, opties: KOMPAS, juist: i, uitleg: `${uitleg} Dimensie: ${DIMENSIES[i >> 1].toLowerCase()} (${i < 4 ? "vitamine-rijk" : "vitamine-arm"}).`, vorm: wiel })), this.start.bind(this));
  } },
  kousemaker: { naam: "Hoe ernstig is het?", wat: "Zoek het niveau van Kousemaker", icoon: '<path class="f" d="M24 5l8 14H16z"/><path class="g" d="M14.500 22h19l9 16H5.500z"/>', start() {
    ronde("kousemaker", KOUSEMAKER.map(([tekst, i, uitleg]) => ({ label: "Tik het niveau aan", tekst, opties: NIVEAUS, juist: i, uitleg: `${uitleg} Passende hulp: ${HULP[i].toLowerCase()}.`, vorm: driehoek })), this.start.bind(this));
  } },
  zespunten: { naam: "Schrijf zes punten", wat: "Eerst zelf, dan vergelijken", icoon: '<path class="s" d="M8 41l3-11L34 7l8 8-23 23z"/><path class="g" d="M30 11l8 8 4-4-8-8z"/>', start: zespunten }
};

function kaarten() {
  let gekend = new Set(bewaar.lees("gekend", [])), hfst = "0", stapel = [], om = false;
  const kies = el("select", { "aria-label": "Hoofdstuk", onchange: () => { hfst = kies.value; nieuw(); } },
    el("option", { value: "0", textContent: "Alle hoofdstukken" }),
    ...Object.entries(HOOFDSTUKKEN).map(([n, t]) => el("option", { value: n, textContent: `${n}. ${t}` })));
  const vak = el("div");
  const inHfst = () => KAARTEN.filter((k) => hfst === "0" || String(k[0]) === hfst);
  const nieuw = () => { stapel = schud(inHfst().filter((k) => !gekend.has(k[1]))); om = false; teken(); };
  const op = () => bewaar.schrijf("gekend", [...gekend]);

  function teken() {
    const totaal = inHfst();
    stand.textContent = `${totaal.filter((k) => gekend.has(k[1])).length} van ${totaal.length} gekend`;
    if (!stapel.length) {
      vak.replaceChildren(el("h1", { className: "vraag", textContent: "Je kent alle kaarten in deze stapel" }),
        el("button", { className: "knop", textContent: "Opnieuw beginnen", onclick: () => { totaal.forEach((k) => gekend.delete(k[1])); op(); nieuw(); } }));
      return;
    }
    const k = stapel[0];
    const kaart = el("button", { type: "button", className: "kaart" + (om ? " om" : "") + (k[2].includes("\n") ? " lijst" : ""), textContent: om ? k[2] : k[1], onclick: () => { om = !om; teken(); } });
    vak.replaceChildren(kaart, om
      ? el("div", { className: "rij" },
          el("button", { className: "knop licht", textContent: "Nog niet", onclick: () => { stapel.push(stapel.shift()); om = false; teken(); } }),
          el("button", { className: "knop", textContent: "Ken ik", onclick: () => { gekend.add(k[1]); op(); stapel.shift(); om = false; teken(); } }))
      : el("p", { className: "tip", textContent: "Zeg eerst zelf het antwoord. Tik daarna op de kaart." }));
    kaart.focus({ preventScroll: true });
  }
  toon(el("div", { className: "keuze" }, kies), vak);
  nieuw();
}

function zespunten() {
  stand.textContent = "";
  let i = Math.floor(Math.random() * ZESPUNTEN.length);
  const kies = el("select", { "aria-label": "Begrip", onchange: () => { i = +kies.value; teken(); } }, ...ZESPUNTEN.map(([n], j) => el("option", { value: j, textContent: n })));
  const vak = el("div");
  function teken() {
    kies.value = i;
    const [naam, punten] = ZESPUNTEN[i];
    const veld = el("textarea", { "aria-label": `Jouw uitleg over ${naam}`, placeholder: "Schrijf in volzinnen, met uitleg bij elk punt." });
    const onder = el("div");
    onder.append(el("div", { className: "rij" }, el("button", { className: "knop", textContent: "Vergelijk", onclick: () => {
      const tel = el("p", { className: "label", "aria-live": "polite" });
      const lijst = el("ul", { className: "punten" }, ...punten.map((p) => el("li", {}, el("label", {}, el("input", { type: "checkbox", onchange: telop }), el("span", { textContent: p })))));
      function telop() { const n = lijst.querySelectorAll(":checked").length; tel.textContent = `${n} van 6 punten uitgelegd`; }
      onder.replaceChildren(lijst, tel, el("div", { className: "rij" }, el("button", { className: "knop", textContent: "Volgend begrip", onclick: () => { i = (i + 1) % ZESPUNTEN.length; teken(); window.scrollTo(0, 0); } })));
      tel.textContent = "Vink aan wat je echt hebt uitgelegd, niet enkel genoemd.";
      lijst.querySelector("input").focus();
    } })));
    vak.replaceChildren(el("h1", { className: "vraag", textContent: `Leg uit: ${naam}` }), veld, onder);
  }
  toon(el("div", { className: "keuze" }, kies), vak);
  teken();
}

function start() {
  stand.textContent = "";
  const lijst = el("ul", { className: "modi" }, ...Object.entries(MODI).map(([k, m]) => {
    const best = k === "kaarten" ? bewaar.lees("gekend", []).length : bewaar.lees("best-" + k, 0);
    const a = el("a", { href: "#" + k });
    a.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${m.icoon}</svg>`;
    a.append(el("div", {}, el("b", { textContent: m.naam }), el("span", { textContent: m.wat })));
    if (best) a.append(el("span", { className: "best", textContent: k === "kaarten" ? `${best} gekend` : `Beste: ${best}%` }));
    return el("li", {}, a);
  }));
  toon(el("div", { className: "start" }, el("h1", { textContent: "Pedagogiek oefenen" }),
    el("p", { textContent: "Korte rondes van tien vragen. Wat je fout hebt, kan je meteen opnieuw oefenen." }), lijst,
    el("p", { className: "voet", textContent: "De casussen zijn zelf bedacht. Je scores blijven enkel in deze browser." })));
}

function route() {
  const m = MODI[location.hash.slice(1)];
  terug.hidden = !m;
  document.title = m ? `${m.naam} · Pedagogiek oefenen` : "Pedagogiek oefenen";
  m ? m.start() : start();
}
addEventListener("hashchange", route);
route();
