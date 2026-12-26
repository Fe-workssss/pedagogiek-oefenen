const app = document.getElementById("app");
const el = (tag, eig = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(eig)) k in n ? (n[k] = v) : n.setAttribute(k, v);
  n.append(...kids.filter((x) => x));
  return n;
};
const LES = typeof LEERSTOF === "undefined" ? [] : LEERSTOF;
const stand = el("span", { "aria-live": "polite" });
const PER_RONDE = 10;

// Opslaan in de browser. Lukt dat niet, dan werkt alles gewoon zonder.
const bewaar = {
  lees(k, anders) { try { return JSON.parse(localStorage.getItem("ped-" + k)) ?? anders; } catch { return anders; } },
  schrijf(k, v) { try { localStorage.setItem("ped-" + k, JSON.stringify(v)); } catch {} }
};

const schud = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const boven = () => window.scrollTo(0, Math.min(window.scrollY, document.querySelector(".navbar").offsetTop));
const toon = (...n) => { app.replaceChildren(...n.filter(Boolean)); boven(); };
// Een oefening: naam links, stand rechts
let huidig = "";
const toonOef = (...n) => toon(el("div", { className: "oef" }, el("div", { className: "boven" }, el("span", { textContent: MODI[huidig].naam }), stand), ...n));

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
    const [x1, y1] = punt(i * 45, R), [x2, y2] = punt(i * 45 + 45, R), [x, y] = punt(i * 45 + 22.5, 139);
    return { naam, x: i === 3 ? +x + 6 : x, y, pad: `M0 0L${x1} ${y1}A${R} ${R} 0 0 1 ${x2} ${y2}Z` };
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
      const verder = el("button", { className: "pri", textContent: nr + 1 < vragen.length ? "Volgende" : "Bekijk je score", onclick: () => { nr++; nr < vragen.length ? vraag() : einde(); } });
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
    toonOef(balk, el("p", { className: "mut", textContent: v.label }), el("h2", { className: "vraag", textContent: v.tekst }), vlak, uitleg);
  }

  function einde() {
    stand.textContent = "";
    const pct = Math.round((goed / vragen.length) * 100);
    if (vragen.length >= PER_RONDE) bewaar.schrijf("best-" + sleutel, Math.max(pct, bewaar.lees("best-" + sleutel, 0)));
    toonOef(
      el("p", { className: "score", textContent: `${goed}/${vragen.length}` }),
      el("h2", { className: "vraag", textContent: mis.length ? "Dit kun je nog eens bekijken" : "Alles juist" }),
      el("div", { className: "rij" },
        mis.length ? el("button", { className: "pri", textContent: "Oefen je fouten", onclick: () => ronde(sleutel, mis, herhaal) }) : null,
        el("button", { textContent: "Nieuwe ronde", onclick: herhaal })),
      mis.length ? el("ul", { className: "fouten" }, ...mis.map((v) => el("li", {}, el("p", { textContent: v.tekst }), el("p", {}, el("b", { textContent: v.opties[v.juist] })), el("small", { textContent: v.uitleg })))) : null);
    app.focus({ preventScroll: true });
  }
  vraag();
}

const MODI = {
  kaarten: { naam: "Flashcards", wat: `${KAARTEN.length} kaarten, per hoofdstuk`, icoon: '<rect class="s" x="13" y="6" width="28" height="22" rx="4"/><rect class="g" x="5" y="17" width="30" height="24" rx="4"/>', start: kaarten },
  quiz: { naam: "Begrippenquiz", wat: "Welk begrip past bij de situatie?", icoon: '<circle class="s" cx="24" cy="24" r="19"/><path class="f" d="M21 30h6v6h-6zM16 19a8 8 0 1 1 11 7v2h-6v-5c3 0 5-2 5-4a2 2 0 0 0-4 0z"/>', start() {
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

function kaarten(begin) {
  let gekend = new Set(bewaar.lees("gekend", [])), hfst = begin || "0", stapel = [], om = false;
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
      vak.replaceChildren(el("h2", { className: "vraag", textContent: "Je kent alle kaarten in deze stapel" }),
        el("button", { className: "pri", textContent: "Opnieuw beginnen", onclick: () => { totaal.forEach((k) => gekend.delete(k[1])); op(); nieuw(); } }));
      return;
    }
    const k = stapel[0];
    const kaart = el("button", { type: "button", className: "kaart" + (om ? " om" : "") + (k[2].includes("\n") ? " lijst" : ""), textContent: om ? k[2] : k[1], onclick: () => { om = !om; teken(); } });
    vak.replaceChildren(kaart, om
      ? el("div", { className: "rij" },
          el("button", { textContent: "Nog niet", onclick: () => { stapel.push(stapel.shift()); om = false; teken(); } }),
          el("button", { className: "pri", textContent: "Ken ik", onclick: () => { gekend.add(k[1]); op(); stapel.shift(); om = false; teken(); } }))
      : el("p", { className: "mut", textContent: "Zeg eerst zelf het antwoord. Tik daarna op de kaart." }));
    kaart.focus({ preventScroll: true });
  }
  kies.value = hfst;
  toonOef(el("div", { className: "keuze" }, kies), vak);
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
    onder.append(el("div", { className: "rij" }, el("button", { className: "pri", textContent: "Vergelijk", onclick: () => {
      const tel = el("p", { className: "mut", "aria-live": "polite" });
      const lijst = el("ul", { className: "punten" }, ...punten.map((p) => el("li", {}, el("label", {}, el("input", { type: "checkbox", onchange: telop }), el("span", { textContent: p })))));
      function telop() { const n = lijst.querySelectorAll(":checked").length; tel.textContent = `${n} van 6 punten uitgelegd`; }
      onder.replaceChildren(lijst, tel, el("div", { className: "rij" }, el("button", { className: "pri", textContent: "Volgend begrip", onclick: () => { i = (i + 1) % ZESPUNTEN.length; teken(); boven(); } })));
      tel.textContent = "Vink aan wat je echt hebt uitgelegd, niet enkel genoemd.";
      lijst.querySelector("input").focus();
    } })));
    vak.replaceChildren(el("h2", { className: "vraag", textContent: `Leg uit: ${naam}` }), veld, onder);
  }
  toonOef(el("div", { className: "keuze" }, kies), vak);
  teken();
}

/* Leerstof */
const alleSec = LES.flatMap((h) => h.s.map((x) => ({ ...x, h: h.n, id: "leren-" + x.nr.replaceAll(".", "-") })));
const gelezen = new Set(bewaar.lees("gelezen", []));
const telGelezen = (n) => alleSec.filter((x) => (n === undefined || x.h === n) && gelezen.has(x.nr)).length;
const telSec = (n) => alleSec.filter((x) => n === undefined || x.h === n).length;
const plat = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const hfstNaam = (h) => (h.n ? `Hoofdstuk ${h.n}: ` : "") + h.t;

function secLink(x, extra) {
  return el("li", {}, el("a", { href: "#" + x.id }, el("span", { className: "nr", textContent: x.nr }), el("span", { textContent: x.t }), el("span", { className: "ok", textContent: gelezen.has(x.nr) ? "✓ gelezen" : "" }), extra));
}
function leren() {
  const laatst = alleSec.find((x) => x.nr === bewaar.lees("laatst", ""));
  const zoek = el("input", { type: "search", id: "zoek", placeholder: "Zoek in de leerstof, bijvoorbeeld: mesosysteem", "aria-label": "Zoek in de leerstof" });
  const vak = el("div", { "aria-live": "polite" });
  const lijst = () => vak.replaceChildren(...LES.map((h) => el("details", { className: "hst", open: laatst ? h.n === laatst.h : h.n === 1 },
    el("summary", {}, el("span", { textContent: hfstNaam(h) }), el("small", { textContent: `${telGelezen(h.n)} van ${telSec(h.n)} gelezen` })),
    el("ul", { className: "lijst" }, ...alleSec.filter((x) => x.h === h.n).map((x) => secLink(x))))));
  zoek.oninput = () => {
    const q = plat(zoek.value.trim());
    if (q.length < 2) return lijst();
    const uit = alleSec.map((x) => {
      const d = el("div"); d.innerHTML = x.html.replace(/<\/(p|li|td|h3|h4|text)>/g, "$& ");
      const tekst = d.textContent.replace(/\s+/g, " "), i = plat(tekst).indexOf(q), titel = plat(x.t).includes(q);
      return i < 0 && !titel ? null : { x, titel, i, tekst };
    }).filter(Boolean).sort((a, b) => b.titel - a.titel);
    vak.replaceChildren(el("p", { className: "mut", textContent: uit.length ? `${uit.length} ${uit.length === 1 ? "onderdeel" : "onderdelen"} gevonden` : "Niets gevonden. Probeer een ander of korter woord." }),
      el("ul", { className: "lijst" }, ...uit.map(({ x, i, tekst }) => secLink(x, i < 0 ? null : el("p", {}, (i > 60 ? "… " : "") + tekst.slice(Math.max(0, i - 60), i), el("mark", { textContent: tekst.slice(i, i + q.length) }), tekst.slice(i + q.length, i + q.length + 90) + " …")))));
  };
  lijst();
  toon(el("h2", { textContent: "Leerstof" }), el("p", { className: "mut", textContent: "De volledige syllabus in eenvoudige taal. Bij elk onderdeel staat de pagina in je syllabus." }), zoek, vak);
}
function sectie(x) {
  bewaar.schrijf("laatst", x.nr);
  const h = LES.find((y) => y.n === x.h), buren = alleSec.filter((y) => y.h === x.h), i = alleSec.indexOf(x), vorig = alleSec[i - 1], volgend = alleSec[i + 1];
  const zij = el("div", { className: "zij", role: "navigation", "aria-label": "Onderdelen van dit hoofdstuk" }, el("b", { textContent: hfstNaam(h) }));
  const kies = el("select", { id: "kiessec", "aria-label": "Kies een onderdeel", onchange: () => { location.hash = kies.value; } });
  buren.forEach((y) => {
    const a = el("a", { href: "#" + y.id, textContent: `${y.nr} ${y.t}`, className: gelezen.has(y.nr) ? "gel" : "" });
    if (y === x) a.setAttribute("aria-current", "page");
    zij.append(a); kies.append(el("option", { value: y.id, textContent: `${y.nr} ${y.t}`, selected: y === x }));
  });
  const tekst = el("article", { className: "tekst" });
  tekst.innerHTML = x.html;
  tekst.prepend(el("p", { className: "bron", textContent: `${x.nr} · syllabus p. ${x.p}` }), el("h2", { textContent: x.t }));
  const knop = el("button", { type: "button" });
  const zet = () => { knop.textContent = gelezen.has(x.nr) ? "✓ Gelezen" : "Markeer als gelezen"; knop.setAttribute("aria-pressed", gelezen.has(x.nr)); zij.querySelector("[aria-current]").className = gelezen.has(x.nr) ? "gel" : ""; };
  const bew = () => { bewaar.schrijf("gelezen", [...gelezen]); zet(); };
  knop.onclick = () => { gelezen.has(x.nr) ? gelezen.delete(x.nr) : gelezen.add(x.nr); bew(); };
  tekst.append(el("div", { className: "eind" }, el("div", { className: "rij" }, knop, x.h ? el("a", { className: "knop", href: "#kaarten-" + x.h, textContent: `Flashcards hoofdstuk ${x.h}` }) : null),
    el("div", { className: "rij" }, vorig ? el("a", { className: "knop", href: "#" + vorig.id, textContent: `← ${vorig.nr}` }) : el("span"),
      volgend ? el("a", { className: "knop pri", href: "#" + volgend.id, textContent: `Gelezen, verder naar ${volgend.nr} →`, onclick: () => { gelezen.add(x.nr); bew(); } }) : null)));
  zet();
  toon(el("div", { className: "leer" }, zij, el("div", {}, kies, tekst)));
  const nu = zij.querySelector("[aria-current]"); zij.scrollTop = nu.offsetTop - zij.offsetTop - 80;
}

/* Start en overzicht van de oefeningen */
function oefenen() {
  toon(el("h2", { textContent: "Oefenen" }), el("p", { className: "mut", textContent: "Korte rondes van tien vragen. Wat je fout hebt, kun je meteen opnieuw oefenen." }), tegels());
}
function tegels() {
  return el("ul", { className: "tegels" }, ...Object.entries(MODI).map(([k, m]) => {
    const best = k === "kaarten" ? bewaar.lees("gekend", []).length : bewaar.lees("best-" + k, 0);
    const a = el("a", { href: "#" + k });
    a.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${m.icoon}</svg>`;
    a.append(el("b", { textContent: m.naam }), el("span", { textContent: best ? (k === "kaarten" ? `${best} van ${KAARTEN.length} gekend` : `Beste score: ${best}%`) : m.wat }));
    return el("li", {}, a);
  }));
}
/* Eén vakje per flashcard, twaalf op een rij. Gekend is dicht gehaakt. */
function patroon(goed, van) {
  const rij = 12, r = Math.ceil(van / rij);
  let vak = "";
  for (let i = 0; i < van; i++) vak += `<rect x="${(i % rij) * 20 + 1}" y="${Math.floor(i / rij) * 20 + 1}" width="20" height="20"${i < goed ? ' class="dicht"' : ""}/>`;
  const d = el("div"); d.innerHTML = `<svg class="patroon" viewBox="0 0 ${rij * 20 + 2} ${r * 20 + 2}" role="img" aria-label="${goed} van ${van} vakjes dicht">${vak}</svg>`;
  return d.firstChild;
}
function start() {
  const gekend = new Set(bewaar.lees("gekend", [])), nKaart = KAARTEN.filter((k) => gekend.has(k[1])).length;
  const scores = Object.keys(MODI).filter((k) => k !== "kaarten").map((k) => [MODI[k].naam, bewaar.lees("best-" + k, 0)]).sort((a, b) => b[1] - a[1])[0];
  const laatst = alleSec.find((x) => x.nr === bewaar.lees("laatst", ""));
  const feit = (naam, waarde, deel) => { const d = el("div", {}, el("dt", { textContent: naam }), el("dd", { textContent: waarde })); if (deel !== undefined) { const m = el("div", { className: "meter" }, el("i")); m.firstChild.style.width = deel * 100 + "%"; d.append(m); } return d; };
  toon(el("div", { className: "werk" },
    el("section", { className: "bol" },
      el("h2", { textContent: "Start" }),
      el("p", { textContent: "Elk vakje is een flashcard. Ken je de kaart, dan haak je het vakje dicht." }),
      el("div", { className: "tel", textContent: nKaart }),
      el("p", { textContent: `van ${KAARTEN.length} vakjes dicht` }),
      el("dl", {},
        LES.length ? feit("Leerstof gelezen", `${telGelezen()} van ${telSec()} onderdelen`, telGelezen() / telSec()) : null,
        feit("Beste score", scores[1] ? `${scores[1]}%, ${scores[0]}` : "nog geen")),
      el("div", { className: "kn" },
        LES.length ? el("a", { className: "knop pri", href: "#" + (laatst || alleSec[1]).id, textContent: laatst ? `Verder lezen: ${laatst.nr}` : "Begin met hoofdstuk 1" }) : null,
        el("a", { className: "knop" + (LES.length ? "" : " pri"), href: "#kaarten", textContent: "Haak verder" }),
        el("a", { className: "knop", href: "#quiz", textContent: "Begrippenquiz" }))),
    el("div", { className: "toeren" },
      ...Object.entries(HOOFDSTUKKEN).map(([n, t]) => {
        const van = KAARTEN.filter((k) => k[0] === +n), goed = van.filter((k) => gekend.has(k[1])).length, eerste = alleSec.find((x) => x.h === +n && !gelezen.has(x.nr)) || alleSec.find((x) => x.h === +n);
        return el("section", { className: "toer" },
          el("div", {}, el("h3", { textContent: `${n}. ${t}` }),
            el("small", { textContent: `${goed} van ${van.length} dicht` + (LES.length ? `, ${telGelezen(+n)} van ${telSec(+n)} onderdelen gelezen` : "") }),
            el("div", { className: "kn" }, eerste ? el("a", { className: "knop", href: "#" + eerste.id, textContent: "Leren" }) : null, el("a", { className: "knop", href: "#kaarten-" + n, textContent: "Flashcards" }))),
          patroon(goed, van.length));
      }),
      LES.length ? null : el("div", { className: "rest" }, el("h3", { className: "tus", textContent: "Alle oefeningen" }), tegels()),
      el("p", { className: "mut voet", textContent: "De oefencasussen zijn zelf bedacht. Je voortgang blijft in deze browser, dus je gsm en je pc tellen apart." }))));
}

/* Navigatie: #start, #leren, #leren-1-3-1, #oefenen, #quiz, #kaarten-3 */
const lnk = (nav, lijst, nu) => nav.replaceChildren(...lijst.map(([id, t]) => { const a = el("a", { href: "#" + id, textContent: t }); if (id === nu) a.setAttribute("aria-current", "page"); return a; }));
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), k = id.split("-")[0], m = MODI[k], sec = alleSec.find((x) => x.id === id);
  const groep = m || id === "oefenen" ? "oefenen" : k === "leren" && LES.length ? "leren" : "start";
  lnk(document.getElementById("grp"), [["start", "Start"], LES.length ? ["leren", "Leren"] : null, ["oefenen", "Oefenen"]].filter(Boolean), groep);
  lnk(document.getElementById("nav"), groep === "oefenen" ? Object.entries(MODI).map(([a, b]) => [a, b.naam]) : groep === "leren" ? LES.map((h) => [alleSec.find((x) => x.h === h.n).id, h.n ? `H${h.n} ${KORT[h.n]}` : "Inleiding"]) : [],
    groep === "leren" && sec ? alleSec.find((x) => x.h === sec.h).id : k);
  const cur = document.querySelector("#nav [aria-current]"); if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 40;
  stand.textContent = ""; huidig = k; document.getElementById("app").classList.toggle("start", groep === "start");
  document.title = (m ? m.naam + " · " : sec ? `${sec.nr} ${sec.t} · ` : "") + "Pedagogiek 1 studeren";
  if (m) m.start(id.split("-")[1]); else if (sec) sectie(sec); else if (groep === "leren") leren(); else if (groep === "oefenen") oefenen(); else start();
}
const KORT = { 1: "Opvoeden", 2: "Visies", 3: "Geschiedenis", 4: "Modellen", 5: "Orthopedagogiek" };

/* Licht, donker of automatisch */
const themaKnop = document.getElementById("thema"), THEMAS = ["", "light", "dark"];
const zetThema = (t) => { if (t) document.documentElement.dataset.theme = t; themaKnop.textContent = { "": "Automatisch", light: "Licht", dark: "Donker" }[t]; };
zetThema(bewaar.lees("thema", ""));
themaKnop.onclick = () => { const t = THEMAS[(THEMAS.indexOf(bewaar.lees("thema", "")) + 1) % 3]; if (!t) delete document.documentElement.dataset.theme; bewaar.schrijf("thema", t); zetThema(t); };

addEventListener("hashchange", route);
route();
