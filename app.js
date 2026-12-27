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

/* Leitner-vakken voor de flashcards, en een logboek voor de stats.
   Vak 1 tot 3 zijn de doosjes, vak 4 is beheerst. Juist: een vak verder en later terug.
   Fout: terug naar vak 1 en nog vandaag opnieuw. Beheerst maar te lang niet herhaald: rafelt. */
const DAG = 864e5, INTERVAL = [0, 0, 1, 2, 4];
const vandaag = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / DAG);
const vakken = bewaar.lees("vakken", null) || (() => {
  const nieuw = {};
  for (const id of bewaar.lees("gekend", [])) nieuw[id] = { v: 3, due: vandaag() };
  bewaar.schrijf("vakken", nieuw);
  return nieuw;
})();
const bewaarVakken = () => bewaar.schrijf("vakken", vakken);
const vakVan = (k) => vakken[k[1]] || { v: 0, due: 0 };
const staat = (k) => { const x = vakVan(k); return x.v === 0 ? "open" : x.v === 4 ? (x.due <= vandaag() ? "rafel" : "dicht") : "half"; };
const aanDeBeurt = (k) => vakVan(k).due <= vandaag();
function beoordeel(k, juist) {
  const x = vakVan(k);
  if (juist) { x.v = Math.min(4, Math.max(x.v, 1) + 1); x.due = vandaag() + INTERVAL[x.v]; }
  else { x.v = 1; x.due = vandaag(); }
  vakken[k[1]] = x; bewaarVakken(); registreer(k[0], juist);
}
const log = () => bewaar.lees("log", { h: {}, d: {} });
function registreer(h, juist) {
  const l = log(), x = l.h[h] || (l.h[h] = { g: 0, f: 0 });
  juist ? x.g++ : x.f++;
  l.d[vandaag()] = (l.d[vandaag()] || 0) + 1;
  bewaar.schrijf("log", l);
}
const hOf = (v, sleutel) => v.h ?? (sleutel === "quiz" ? +Object.keys(HOOFDSTUKKEN).find((n) => HOOFDSTUKKEN[n] === v.label) : 4);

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
      registreer(hOf(v, sleutel), ok);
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
  baas: { naam: "Eindbaas", wat: "Versla de baas van een hoofdstuk", icoon: '<circle class="s" cx="24" cy="24" r="19"/><circle class="s" cx="24" cy="24" r="12"/><circle class="f" cx="24" cy="24" r="5"/>', start: baas },
  zespunten: { naam: "Schrijf zes punten", wat: "Eerst zelf, dan vergelijken", icoon: '<path class="s" d="M8 41l3-11L34 7l8 8-23 23z"/><path class="g" d="M30 11l8 8 4-4-8-8z"/>', start: zespunten }
};

function kaarten(begin) {
  let hfst = begin || "0", stapel = [], om = false;
  const kies = el("select", { "aria-label": "Hoofdstuk", onchange: () => { hfst = kies.value; nieuw(); } },
    el("option", { value: "0", textContent: "Alle hoofdstukken" }),
    ...Object.entries(HOOFDSTUKKEN).map(([n, t]) => el("option", { value: n, textContent: `${n}. ${t}` })));
  const vak = el("div");
  const inHfst = () => KAARTEN.filter((k) => hfst === "0" || String(k[0]) === hfst);
  const nieuw = () => { stapel = schud(inHfst().filter(aanDeBeurt)); om = false; teken(); };

  const zij = el("div", { className: "haakwerk" });
  function teken() {
    const totaal = inHfst(), st = totaal.map(staat), tel = (s) => st.filter((x) => x === s).length;
    zij.replaceChildren(patroon(st, matchMedia("(max-width: 900px)").matches ? 16 : totaal.length > 30 ? 8 : 4),
      el("b", { textContent: `${tel("dicht")} van ${totaal.length} beheerst` }),
      el("small", { className: "vaklijn", textContent: `${tel("half")} bezig, ${tel("rafel")} rafelen, ${tel("open")} nieuw` }));
    if (!stapel.length) {
      const volgende = totaal.map((k) => vakVan(k).due).filter((d) => d > vandaag());
      const over = volgende.length ? Math.min(...volgende) - vandaag() : 0;
      vak.replaceChildren(el("h2", { className: "vraag", textContent: "Alles voor vandaag gedaan" }),
        el("p", { className: "mut", textContent: over ? `Je volgende kaarten komen ${over === 1 ? "morgen" : `over ${over} dagen`} terug. Doe intussen een eindbaas of een quiz.` : "Er zijn geen kaarten meer aan de beurt in deze stapel." }),
        el("div", { className: "rij" },
          el("a", { className: "knop pri", href: "#baas" + (hfst === "0" ? "" : "-" + hfst), textContent: "Naar de eindbaas" }),
          el("button", { textContent: "Toch alles nog eens", onclick: () => { stapel = schud(totaal); om = false; teken(); } })));
      return;
    }
    const k = stapel[0], x = vakVan(k);
    const kaart = el("button", { type: "button", className: "kaart" + (om ? " om" : "") + (k[2].includes("\n") ? " lijst" : ""), textContent: om ? k[2] : k[1], onclick: () => { om = !om; teken(); } });
    vak.replaceChildren(
      el("p", { className: "mut vakkop", textContent: `${stapel.length} te gaan, ${x.v === 0 ? "nieuwe kaart" : x.v === 4 ? "rafelt, haal hem terug" : `vak ${x.v} van 3`}` }),
      kaart, el("div", { className: "rij" },
        el("button", { textContent: "Nog niet", onclick: () => { beoordeel(k, false); stapel.push(stapel.shift()); om = false; teken(); } }),
        el("button", { className: "pri", textContent: "Ken ik", onclick: () => { beoordeel(k, true); stapel.shift(); om = false; teken(); } })),
      el("p", { className: "mut", textContent: om ? "Tik op de kaart om de vraag weer te zien." : "Zeg eerst zelf het antwoord. Tik daarna op de kaart." }));
    if (document.activeElement !== document.body) kaart.focus({ preventScroll: true });
  }
  kies.value = hfst;
  app.classList.add("start");
  toon(el("div", { className: "werk kaartwerk" }, el("section", { className: "bol" }, el("h2", { textContent: "Flashcards" }), kies, zij), el("div", { className: "oef kaartvak" }, vak)));
  nieuw();
}

/* Eindbaas: elk goed antwoord doet schade, elk fout antwoord geeft de baas een levenspunt terug */
/* Lekcontrole: een vraag mag het sleutelwoord van het juiste antwoord niet al bevatten (of omgekeerd). */
const STOPWOORDEN = new Set(["waarom", "wanneer", "betekent", "verschil", "omschrijft", "onderscheidt", "hetzelfde", "waarop", "waaruit", "waarvoor", "volgens", "tussen", "andere", "welke"]);
const stammen = (t) => plat(t).split(/[^a-z]+/).filter((w) => w.length >= 6 && !STOPWOORDEN.has(w)).map((w) => w.slice(0, 6));
const lekt = (vraag, antwoord) => { const a = new Set(stammen(antwoord)); return stammen(vraag).some((x) => a.has(x)); };
const BAASTYPES = {
  quiz: () => QUIZ.map(([h, tekst, opt, uitleg]) => { const o = schud(opt); return { h, label: HOOFDSTUKKEN[h], tekst, opties: o, juist: o.indexOf(opt[0]), uitleg }; }),
  model: () => { const sl = Object.keys(MODELLEN); return MODELCASUSSEN.map(([tekst, m, uitleg]) => ({ h: 4, label: "Kies het model dat hier het best past", tekst, opties: Object.values(MODELLEN), juist: sl.indexOf(m), uitleg })); },
  kompas: () => KOMPASVRAGEN.map(([sit, zin, i, uitleg]) => ({ h: 4, label: sit, tekst: `“${zin}”`, opties: KOMPAS, juist: i, uitleg: `${uitleg} Dimensie: ${DIMENSIES[i >> 1].toLowerCase()}.`, vorm: wiel })),
  kous: () => KOUSEMAKER.map(([tekst, i, uitleg]) => ({ h: 4, label: "Tik het niveau aan", tekst, opties: NIVEAUS, juist: i, uitleg: `${uitleg} Passende hulp: ${HULP[i].toLowerCase()}.`, vorm: driehoek })),
  kaart: () => {
    const kort = KAARTEN.filter((k) => !k[2].includes("\n") && !lekt(k[1], k[2]));
    return kort.map(([h, vraag, antwoord]) => {
      const zelfde = kort.filter((k) => k[1] !== vraag && k[0] === h), rest = kort.filter((k) => k[1] !== vraag && k[0] !== h);
      const fout = [...schud(zelfde), ...schud(rest)].slice(0, 3).map((k) => k[2]), opties = schud([antwoord, ...fout]);
      return { h, label: `Kaartvraag, ${HOOFDSTUKKEN[h]}`, tekst: vraag, opties, juist: opties.indexOf(antwoord), uitleg: "Zo staat het ook op je flashcard." };
    });
  }
};
function baas(h) {
  const bazen = bewaar.lees("bazen", {});
  if (h !== "0" && !HOOFDSTUKKEN[h]) {
    stand.textContent = "";
    const kies = (n, t) => { const a = el("a", { href: "#baas-" + n }), b = bazen[n]; a.append(el("b", { textContent: t }), el("span", { textContent: b ? `Verslagen in ${b.n} vragen, ${b.pct}% juist` : "Nog niet verslagen" })); return el("li", {}, a); };
    toonOef(el("h2", { className: "vraag", textContent: "Kies je eindbaas" }),
      el("p", { className: "mut", textContent: "Elk goed antwoord doet de baas 1 schade. Drie goede antwoorden na elkaar geven dubbele schade. Een fout antwoord geeft de baas 1 levenspunt terug. Jij kan niets verliezen." }),
      el("ul", { className: "tegels" }, ...Object.entries(HOOFDSTUKKEN).map(([n, t]) => kies(n, `${n}. ${t}`)), kies("0", "Alle hoofdstukken, de eindbaas")));
    return;
  }
  const hfst = h === "0" ? 0 : +h, titel = hfst ? `${hfst}. ${HOOFDSTUKKEN[hfst]}` : "Alle hoofdstukken";
  const alle = Object.values(BAASTYPES).flatMap((f) => f()).filter((q) => !hfst || q.h === hfst);
  const MAX = Math.max(3, Math.min(hfst ? 10 : 20, Math.ceil(alle.length / 2)));
  let hp = MAX, combo = 0, n = 0, goed = 0, rest = schud(alle);
  const mis = new Map();
  const volgende = () => { if (!rest.length) rest = schud(alle); return rest.shift(); };
  const emblem = () => { const d = el("div", { className: "emblem" }); d.style.setProperty("--bk", `var(--k${hfst || 6})`); d.innerHTML = '<svg viewBox="0 0 100 100" aria-hidden="true">' + [46, 37, 28, 19, 10].map((r) => `<circle cx="50" cy="50" r="${r}"/>`).join("") + "</svg>"; return d; };

  function vraag() {
    if (hp <= 0 || n >= MAX * 3) return einde();
    const v = volgende(); n++;
    stand.textContent = `Vraag ${n}`;
    const balk = el("div", { className: "hp", role: "img" }), info = el("small", { "aria-live": "polite" });
    const teken = () => { balk.replaceChildren(...Array.from({ length: MAX }, (_, i) => el("i", { className: i < hp ? "vol" : "" }))); balk.setAttribute("aria-label", `De baas heeft ${hp} van ${MAX} levenspunten`); info.textContent = `${hp} van ${MAX} levenspunten` + (combo >= 2 ? `, combo x${combo}` : ""); };
    teken();
    const uitleg = el("div", { "aria-live": "polite" });
    let klaar = false, knoppen;
    const kies = (i) => {
      if (klaar) return;
      klaar = true;
      const ok = i === v.juist;
      registreer(v.h, ok);
      let schade = 0;
      if (ok) { goed++; combo++; schade = combo >= 3 ? 2 : 1; hp = Math.max(0, hp - schade); }
      else { combo = 0; hp = Math.min(MAX, hp + 1); mis.set(v.tekst, v); rest.splice(Math.min(4, rest.length), 0, v); }
      teken();
      knoppen.forEach((k, j) => {
        if (j === v.juist) k.classList.add("juist"); else if (j === i) k.classList.add("fout");
        if (k instanceof HTMLButtonElement) k.disabled = true;
        else { k.removeAttribute("role"); k.removeAttribute("tabindex"); }
      });
      const verder = el("button", { className: "pri", textContent: hp <= 0 ? "Bekijk je resultaat" : "Volgende", onclick: vraag });
      uitleg.append(
        el("div", { className: "uitleg" + (ok ? " goed" : "") }, el("b", { textContent: ok ? `Raak. ${schade === 2 ? "Combo, dubbele schade." : "1 schade."}` : `Mis. Het is: ${v.opties[v.juist]}. De baas herstelt 1 levenspunt.` }), el("p", { textContent: v.uitleg })),
        el("div", { className: "rij" }, verder));
      verder.focus({ preventScroll: true });
      verder.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    let vlak;
    if (v.vorm) { vlak = v.vorm(kies); knoppen = [...vlak.querySelectorAll("g")]; }
    else { knoppen = v.opties.map((o, i) => el("button", { type: "button", textContent: o, onclick: () => kies(i) })); vlak = el("div", { className: "opties" }, ...knoppen); }
    toonOef(el("div", { className: "bazen" }, emblem(), el("div", { className: "bazeninfo" }, el("b", { textContent: titel }), balk, info)),
      el("p", { className: "mut", textContent: v.label }), el("h2", { className: "vraag", textContent: v.tekst }), vlak, uitleg);
  }

  function einde() {
    stand.textContent = "";
    const gewonnen = hp <= 0, pct = Math.round((goed / n) * 100);
    if (gewonnen) { const b = bazen[h]; if (!b || n < b.n) { bazen[h] = { n, pct }; bewaar.schrijf("bazen", bazen); } bewaar.schrijf("best-baas", Object.keys(bewaar.lees("bazen", {})).length); }
    toonOef(
      el("p", { className: "score", textContent: gewonnen ? "Verslagen" : "Ontsnapt" }),
      el("h2", { className: "vraag", textContent: gewonnen ? `Je versloeg de baas van ${titel} in ${n} vragen, ${pct}% juist.` : `De baas van ${titel} ontsnapte na ${n} vragen. Bekijk eerst wat fout ging.` }),
      el("div", { className: "rij" }, el("button", { className: "pri", textContent: "Nog een keer", onclick: () => baas(h) }), el("a", { className: "knop", href: "#baas", textContent: "Andere baas" })),
      mis.size ? el("ul", { className: "fouten" }, ...[...mis.values()].map((v) => el("li", {}, el("p", { textContent: v.tekst }), el("p", {}, el("b", { textContent: v.opties[v.juist] })), el("small", { textContent: v.uitleg })))) : null);
    app.focus({ preventScroll: true });
  }
  vraag();
}

/* Stats */
function stats() {
  stand.textContent = "";
  const l = log(), nu = vandaag(), fmt = (d) => new Date(d * DAG).toLocaleDateString("nl-BE", { day: "numeric", month: "short", timeZone: "UTC" });
  const sum = Object.values(l.h).reduce((a, x) => ({ g: a.g + x.g, f: a.f + x.f }), { g: 0, f: 0 }), aantal = sum.g + sum.f;
  let reeks = 0; for (let d = l.d[nu] ? nu : nu - 1; l.d[d]; d--) reeks++;
  const st = KAARTEN.map((k) => ({ k, s: staat(k), v: vakVan(k).v }));
  const tel = (f) => st.filter(f).length;
  const kaartVakken = [["Nieuw", tel((x) => x.s === "open")], ["Vak 1", tel((x) => x.s === "half" && x.v === 1)], ["Vak 2", tel((x) => x.s === "half" && x.v === 2)], ["Vak 3", tel((x) => x.s === "half" && x.v === 3)], ["Beheerst", tel((x) => x.s === "dicht")], ["Rafelt", tel((x) => x.s === "rafel")]];
  const getal = (n, t) => el("div", {}, el("b", { textContent: n }), el("span", { textContent: t }));
  const zwak = Object.entries(HOOFDSTUKKEN).map(([n]) => { const x = l.h[n] || { g: 0, f: 0 }, t = x.g + x.f; return { n, t, pct: t ? Math.round((x.g / t) * 100) : null }; }).filter((x) => x.t >= 5).sort((a, b) => a.pct - b.pct)[0];
  const rijen = Object.entries(HOOFDSTUKKEN).map(([n, t]) => {
    const x = l.h[n] || { g: 0, f: 0 }, tot = x.g + x.f, pct = tot ? Math.round((x.g / tot) * 100) : 0, kk = st.filter((y) => y.k[0] === +n), beh = kk.filter((y) => y.s === "dicht").length;
    const bar = el("div", { className: "stbar", role: "img", "aria-label": tot ? `${pct}% juist` : "nog geen antwoorden" }, el("i")); bar.firstChild.style.width = pct + "%";
    return el("div", { className: "sthfst" }, el("a", { href: "#baas-" + n, textContent: `${n}. ${t}` }), bar,
      el("small", { textContent: `${tot ? pct + "% juist, " + tot + " vragen" : "nog geen vragen"}, ${beh} van ${kk.length} kaarten beheerst` }));
  });
  const idx = (new Date().getDay() + 6) % 7, start = nu - idx - 28, cellen = [];
  for (let i = 0; i < 35; i++) {
    const d = start + i, c = d > nu ? null : l.d[d] || 0, lvl = c === null ? "x" : c === 0 ? 0 : c < 10 ? 1 : c < 25 ? 2 : 3;
    cellen.push(el("span", { className: "hm hm" + lvl, title: c === null ? "" : `${fmt(d)}: ${c} antwoorden`, "aria-label": c === null ? "nog te komen" : `${fmt(d)}: ${c} antwoorden` }));
  }
  toon(el("h2", { textContent: "Stats" }),
    el("p", { className: "mut", textContent: aantal ? "Alles wat je in deze browser beantwoord hebt." : "Nog niets beantwoord. Doe een ronde, een flashcard of een eindbaas en je cijfers verschijnen hier." }),
    el("div", { className: "sgetallen" }, getal(aantal, "vragen beantwoord"), getal(aantal ? Math.round((sum.g / aantal) * 100) + "%" : "-", "juist"), getal(reeks, reeks === 1 ? "dag op rij" : "dagen op rij"), getal(tel((x) => vakVan(x.k).due <= nu), "kaarten aan de beurt")),
    zwak ? el("p", { className: "stzwak" }, el("b", { textContent: "Hier haal je het meeste uit: " }), el("a", { href: "#baas-" + zwak.n, textContent: `${zwak.n}. ${HOOFDSTUKKEN[zwak.n]}` }), ` (${zwak.pct}% juist over ${zwak.t} vragen).`) : null,
    el("h3", { className: "sttus", textContent: "Per hoofdstuk" }), ...rijen,
    el("h3", { className: "sttus", textContent: "Je flashcards per vak" }),
    el("div", { className: "stvakken" }, ...kaartVakken.map(([t, n]) => getal(n, t))),
    el("h3", { className: "sttus", textContent: "Laatste vijf weken" }),
    el("div", { className: "stheat" }, ...["ma", "di", "wo", "do", "vr", "za", "zo"].map((x) => el("small", { textContent: x })), ...cellen),
    el("p", { className: "mut voet", textContent: "Elk vakje is een dag. Donkerder betekent meer beantwoorde vragen. Je cijfers blijven in deze browser, dus je gsm en je pc tellen apart." }));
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
/* Modellen waar je op kan tikken. De uitleg komt uit de tekst van het onderdeel zelf. */
function maakTikbaar(nr, tekst) {
  const begint = (naam) => [...tekst.querySelectorAll("p")].find((p) => p.firstElementChild && p.firstElementChild.tagName === "STRONG" && p.firstElementChild === p.firstChild && p.textContent.startsWith(naam + "."));
  const paneel = el("div", { className: "tikuit", "aria-live": "polite" });
  const zetUit = (naam, ...n) => paneel.replaceChildren(el("h4", { textContent: naam }), ...n);
  const smal = matchMedia("(max-width: 600px)").matches, zonder = (p) => { const k = p.cloneNode(true); k.firstElementChild.remove(); return k; };
  const maak = (fig, delen, kader) => {
    if (smal) { fig.querySelector("svg").setAttribute("viewBox", kader); fig.classList.add("smal"); }
    const svg = fig.querySelector("svg"); svg.setAttribute("role", "group"); fig.classList.add("tik");
    const kies = (d) => { delen.forEach((e) => e.vormen.forEach((v) => v.classList.toggle("aan", e === d))); svg.querySelectorAll("[data-tik]").forEach((v) => v.setAttribute("aria-pressed", v.classList.contains("aan"))); zetUit(d.naam, ...d.uit()); };
    delen.forEach((d) => d.vormen.forEach((v, i) => {
      v.style.cursor = "pointer"; v.onclick = () => kies(d);
      if (i) return;
      v.dataset.tik = ""; v.setAttribute("role", "button"); v.setAttribute("tabindex", "0"); v.setAttribute("aria-label", d.naam);
      v.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); kies(d); } };
    }));
    fig.before(el("p", { className: "tiktip", textContent: "Tik een deel aan voor de uitleg." })); fig.after(paneel); kies(delen[0]);
  };
  if (nr === "1.3.2") {
    const oud = tekst.querySelector(".scroll:has(table)") || tekst.querySelector("table"); if (!oud) return;
    const S = [["Autoritaire stijl", "Veel controle en weinig warmte."], ["Autoritatieve of democratische stijl", "Veel controle en veel warmte."], ["Verwaarlozende stijl", "Weinig controle en weinig warmte. Baumrind heeft deze stijl zelf niet verder onderzocht. Andere onderzoekers voegden hem later toe."], ["Toegeeflijke of permissieve stijl", "Weinig controle en veel warmte."]];
    const kn = S.map(([naam, u]) => el("button", { type: "button", textContent: naam, onclick() { kn.forEach((k) => k.setAttribute("aria-pressed", k === this)); zetUit(naam, el("p", { textContent: u })); } }));
    const kop = (t) => el("span", { textContent: t });
    oud.replaceWith(el("p", { className: "tiktip", textContent: "Tik een stijl aan." }), el("div", { className: "vierkant" }, el("span"), kop("Weinig warmte (afwijzing)"), kop("Veel warmte"), kop("Veel controle"), kn[0], kn[1], kop("Weinig controle"), kn[2], kn[3]), paneel);
    kn[1].click(); return;
  }
  const fig = tekst.querySelector(".fig"); if (!fig) return;
  const q = (s) => [...fig.querySelectorAll(s)];
  if (nr === "4.3") maak(fig, q("path.rand").map((v, i) => { const kort = v.nextElementSibling.textContent; return { naam: `${kort} (${["autonomie-ondersteuning", "structuur", "controle", "chaos"][i >> 1]}, vitamine-${i < 4 ? "rijk" : "arm"})`, vormen: [v], uit: () => [zonder(begint(kort))] }; }), "142 8 356 456");
  if (nr === "4.4") {
    const uit = (naam) => () => { const p = begint(naam), n = [zonder(p)]; for (let e = p.nextElementSibling; e && e.tagName === "UL"; e = e.nextElementSibling) n.push(e.cloneNode(true)); return n; };
    maak(fig, [["Microsysteem", q("circle.k4")], ["Mesosysteem", q(".c3")], ["Exosysteem", q(".c2")], ["Macrosysteem", q(".c1")], ["Chronosysteem", [q("text.vet").find((t) => t.textContent.startsWith("Chrono"))]]].map(([naam, vormen]) => ({ naam, vormen, uit: uit(naam) })), "8 0 464 522");
  }
  if (nr === "4.8") {
    const v = q("path.rand"), rijen = [...tekst.querySelectorAll("tbody tr")];
    const hulp = ["Opvoedingsvoorlichting", "Opvoedingsondersteuning", "Hulpverlening", "Hulpverlening"];
    maak(fig, ["Opvoedingsvragen", "Opvoedingsspanning", "Opvoedingscrisis", "Opvoedingsnood"].map((naam, i) => ({ naam, vormen: [v[i]], uit: () => [el("dl", {}, ...rijen.flatMap((r) => { const d = el("dd"); d.innerHTML = r.cells[i + 1].innerHTML; return [el("dt", { textContent: r.cells[0].textContent }), d]; }), el("dt", { textContent: "Welke hulp past?" }), el("dd", { textContent: hulp[i] }))] })), "10 6 300 300");
  }
}
function sectie(x) {
  bewaar.schrijf("laatst", x.nr);
  const h = LES.find((y) => y.n === x.h), buren = alleSec.filter((y) => y.h === x.h), i = alleSec.indexOf(x), vorig = alleSec[i - 1], volgend = alleSec[i + 1];
  const strook = el("nav", { className: "strook", "aria-label": "Onderdelen van dit hoofdstuk" });
  const kies = el("select", { id: "kiessec", "aria-label": "Kies een onderdeel", onchange: () => { location.hash = kies.value; } });
  const tel = el("b");
  buren.forEach((y) => {
    const s = el("a", { href: "#" + y.id, title: `${y.nr} ${y.t}`, "aria-label": `${y.nr} ${y.t}`, className: gelezen.has(y.nr) ? "dicht" : "" });
    if (y === x) s.setAttribute("aria-current", "page");
    strook.append(s); kies.append(el("option", { value: y.id, textContent: `${gelezen.has(y.nr) ? "✓ " : ""}${y.nr} ${y.t}`, selected: y === x }));
  });
  const tekst = el("article", { className: "tekst" });
  tekst.innerHTML = x.html;
  tekst.prepend(el("p", { className: "bron", textContent: `${x.nr} · syllabus p. ${x.p}` }), el("h2", { textContent: x.t }));
  const knop = el("button", { type: "button" });
  const zet = () => { knop.textContent = gelezen.has(x.nr) ? "✓ Dicht gehaakt" : "Haak dit vakje dicht"; knop.setAttribute("aria-pressed", gelezen.has(x.nr)); strook.querySelector("[aria-current]").className = gelezen.has(x.nr) ? "dicht" : ""; tel.textContent = `${hfstNaam(h)}. ${telGelezen(x.h)} van ${telSec(x.h)} vakjes dicht`; };
  const bew = () => { bewaar.schrijf("gelezen", [...gelezen]); zet(); };
  knop.onclick = () => { gelezen.has(x.nr) ? gelezen.delete(x.nr) : gelezen.add(x.nr); bew(); };
  tekst.append(el("div", { className: "eind" }, el("div", { className: "rij" }, knop, x.h ? el("a", { className: "knop", href: "#kaarten-" + x.h, textContent: `Flashcards hoofdstuk ${x.h}` }) : null),
    el("div", { className: "rij" }, vorig ? el("a", { className: "knop", href: "#" + vorig.id, textContent: `← ${vorig.nr}` }) : el("span"),
      volgend ? el("div", { className: "volg" },
        el("a", { className: "knop", href: "#" + volgend.id, textContent: `Volgende: ${volgend.nr} →` }),
        el("a", { className: "knop pri", href: "#" + volgend.id, textContent: `Haak dicht, verder naar ${volgend.nr}`, onclick: () => { gelezen.add(x.nr); bew(); } })) : null)));
  zet();
  maakTikbaar(x.nr, tekst);
  const koppen = [...tekst.querySelectorAll("h3")];
  const inhoud = el("aside", { className: "inhoud" }, el("b", { textContent: "In dit onderdeel" }), ...koppen.map((k) => el("button", { type: "button", textContent: k.textContent, onclick: () => k.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }) })));
  toon(el("div", { className: "kopstrook" }, el("div", {}, tel, strook), kies), el("div", { className: "leer" }, tekst, koppen.length > 1 ? inhoud : null));
}

/* Start en overzicht van de oefeningen */
function oefenen() {
  toon(el("h2", { textContent: "Oefenen" }), el("p", { className: "mut", textContent: "Korte rondes van tien vragen. Wat je fout hebt, kun je meteen opnieuw oefenen." }), tegels());
}
function tegels() {
  return el("ul", { className: "tegels" }, ...Object.entries(MODI).map(([k, m]) => {
    const best = k === "kaarten" ? KAARTEN.filter((x) => staat(x) === "dicht").length : bewaar.lees("best-" + k, 0);
    const a = el("a", { href: "#" + k });
    a.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${m.icoon}</svg>`;
    a.append(el("b", { textContent: m.naam }), el("span", { textContent: best ? (k === "kaarten" ? `${best} van ${KAARTEN.length} beheerst` : k === "baas" ? `${best} van ${Object.keys(HOOFDSTUKKEN).length + 1} bazen verslagen` : `Beste score: ${best}%`) : m.wat }));
    return el("li", {}, a);
  }));
}
/* Eén vakje per flashcard. Toestanden: open, half (bezig), dicht (beheerst), rafel (beheerst maar te lang niet herhaald). */
function patroon(staten, rij = 12) {
  const van = staten.length, goed = staten.filter((x) => x === "dicht").length, r = Math.ceil(van / rij);
  let vak = "";
  staten.forEach((s, i) => { vak += `<rect x="${(i % rij) * 20 + 1}" y="${Math.floor(i / rij) * 20 + 1}" width="20" height="20"${s === "open" ? "" : ` class="${s}"`}/>`; });
  const d = el("div"); d.innerHTML = `<svg class="patroon" viewBox="0 0 ${rij * 20 + 2} ${r * 20 + 2}" role="img" aria-label="${goed} van ${van} kaarten beheerst">${vak}</svg>`;
  return d.firstChild;
}
function start() {
  const nKaart = KAARTEN.filter((k) => staat(k) === "dicht").length, nBeurt = KAARTEN.filter(aanDeBeurt).length;
  const scores = Object.keys(MODI).filter((k) => k !== "kaarten" && k !== "baas").map((k) => [MODI[k].naam, bewaar.lees("best-" + k, 0)]).sort((a, b) => b[1] - a[1])[0];
  const laatst = alleSec.find((x) => x.nr === bewaar.lees("laatst", ""));
  const feit = (naam, waarde, deel) => { const d = el("div", {}, el("dt", { textContent: naam }), el("dd", { textContent: waarde })); if (deel !== undefined) { const m = el("div", { className: "meter" }, el("i")); m.firstChild.style.width = deel * 100 + "%"; d.append(m); } return d; };
  toon(el("div", { className: "werk" },
    el("section", { className: "bol" },
      el("h2", { textContent: "Start" }),
      el("p", { textContent: "Elk vakje is een flashcard. Een kaart gaat door drie vakken heen. Pas dan is het vakje dicht." }),
      el("div", { className: "tel", textContent: nKaart }),
      el("p", { textContent: `van ${KAARTEN.length} kaarten beheerst` }),
      el("dl", {},
        LES.length ? feit("Leerstof gelezen", `${telGelezen()} van ${telSec()} onderdelen`, telGelezen() / telSec()) : null,
        feit("Kaarten aan de beurt", `${nBeurt} van ${KAARTEN.length}`), feit("Beste score", scores[1] ? `${scores[1]}%, ${scores[0]}` : "nog geen")),
      el("div", { className: "kn" },
        LES.length ? el("a", { className: "knop pri", href: "#" + (laatst || alleSec[1]).id, textContent: laatst ? `Verder lezen: ${laatst.nr}` : "Begin met hoofdstuk 1" }) : null,
        el("a", { className: "knop" + (LES.length ? "" : " pri"), href: "#kaarten", textContent: "Haak verder" }),
        el("a", { className: "knop", href: "#baas", textContent: "Eindbaas" }),
        el("a", { className: "knop", href: "#quiz", textContent: "Begrippenquiz" }))),
    el("div", { className: "toeren" },
      ...Object.entries(HOOFDSTUKKEN).map(([n, t]) => {
        const van = KAARTEN.filter((k) => k[0] === +n), goed = van.filter((k) => staat(k) === "dicht").length, eerste = alleSec.find((x) => x.h === +n && !gelezen.has(x.nr)) || alleSec.find((x) => x.h === +n);
        return el("section", { className: "toer" },
          el("div", {}, el("h3", { textContent: `${n}. ${t}` }),
            el("small", { textContent: `${goed} van ${van.length} beheerst` + (LES.length ? `, ${telGelezen(+n)} van ${telSec(+n)} onderdelen gelezen` : "") }),
            el("div", { className: "kn" }, eerste ? el("a", { className: "knop", href: "#" + eerste.id, textContent: "Leren" }) : null, el("a", { className: "knop", href: "#kaarten-" + n, textContent: "Flashcards" }))),
          patroon(van.map(staat)));
      }),
      LES.length ? null : el("div", { className: "rest" }, el("h3", { className: "tus", textContent: "Alle oefeningen" }), tegels()),
      el("p", { className: "mut voet", textContent: "De oefencasussen zijn zelf bedacht. Je voortgang blijft in deze browser, dus je gsm en je pc tellen apart." }))));
}

/* Navigatie: #start, #leren, #leren-1-3-1, #oefenen, #quiz, #kaarten-3 */
const lnk = (nav, lijst, nu) => nav.replaceChildren(...lijst.map(([id, t]) => { const a = el("a", { href: "#" + id, textContent: t }); if (id === nu) a.setAttribute("aria-current", "page"); return a; }));
function route() {
  const id = decodeURIComponent(location.hash.slice(1)), k = id.split("-")[0], m = MODI[k], sec = alleSec.find((x) => x.id === id);
  const groep = m || id === "oefenen" ? "oefenen" : k === "leren" && LES.length ? "leren" : id === "stats" ? "stats" : "start";
  lnk(document.getElementById("grp"), [["start", "Start"], LES.length ? ["leren", "Leren"] : null, ["oefenen", "Oefenen"], ["stats", "Stats"]].filter(Boolean), groep);
  lnk(document.getElementById("nav"), groep === "oefenen" ? Object.entries(MODI).map(([a, b]) => [a, b.naam]) : groep === "leren" ? LES.map((h) => [alleSec.find((x) => x.h === h.n).id, h.n ? `H${h.n} ${KORT[h.n]}` : "Inleiding"]) : [],
    groep === "leren" && sec ? alleSec.find((x) => x.h === sec.h).id : k);
  const cur = document.querySelector("#nav [aria-current]"); if (cur) cur.parentNode.scrollLeft = cur.offsetLeft - 40;
  stand.textContent = ""; huidig = k; document.getElementById("app").classList.toggle("start", groep === "start");
  document.title = (m ? m.naam + " · " : sec ? `${sec.nr} ${sec.t} · ` : "") + "Pedagogiek 1 studeren";
  if (m) m.start(id.split("-")[1]); else if (sec) sectie(sec); else if (groep === "leren") leren(); else if (groep === "oefenen") oefenen(); else if (groep === "stats") stats(); else start();
}
const KORT = { 1: "Opvoeden", 2: "Visies", 3: "Geschiedenis", 4: "Modellen", 5: "Orthopedagogiek" };

/* Licht, donker of automatisch */
const themaKnop = document.getElementById("thema");
const themaNu = () => document.documentElement.dataset.theme || (matchMedia("(prefers-color-scheme:dark)").matches ? "dark" : "light");
const themaToon = () => themaKnop.setAttribute("aria-checked", themaNu() === "dark");
{ const t = bewaar.lees("thema", ""); if (t) document.documentElement.dataset.theme = t; }
themaToon();
matchMedia("(prefers-color-scheme:dark)").addEventListener("change", themaToon);
themaKnop.onclick = () => { const n = themaNu() === "dark" ? "light" : "dark"; document.documentElement.dataset.theme = n; bewaar.schrijf("thema", n); themaToon(); };

addEventListener("hashchange", route);
route();
