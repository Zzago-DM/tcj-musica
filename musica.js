/* Musica della campagna · The Careless Journey
   Il catalogo: i brani di dati/brani.js, più quelli che il Master aggiunge dal sito (dati/aggiunti.json). In quel file
   stanno anche i tag che ha cambiato e i brani che ha tolto: dati/brani.js non lo tocca nessun programma.
   Titolo e canale sono scritti nei due file. Se a un brano mancano li chiedo a YouTube (servizio noembed.com) e il
   dispositivo se li ricorda. Spotify e Tidal: link preciso se scritto in brani.js, altrimenti la ricerca di titolo e autore. */
(function(){
"use strict";
if(typeof BRANI === "undefined") return;   /* i brani non sono arrivati: lo dice la pagina (nonArriva in index.html) */
var $ = function(id){ return document.getElementById(id); };
/* anche le virgolette: titoli e tag finiscono dentro gli attributi */
function esc(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, function(c){ return "&#" + c.charCodeAt(0) + ";"; }); }
function piano(t){ return String(t || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function leggiJ(k){ try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch(_){ return {}; } }
function scriviJ(k, v){ try { if(v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch(_){} }

/* ---------- il catalogo ---------- */
var AGG = {}, DAL_GRUPPO = [], LISTA = [];   /* AGG = dati/aggiunti.json; DAL_GRUPPO = musica.json › aggiunti (se il token non può scrivere qui) */
var K_COPIA = "tcj-musica-catalogo";         /* quello che il Master ha appena salvato: il file pubblico va online dopo un minuto */
function elenco(x){ return Array.isArray(x) ? x : []; }
function ricomponi(){
  var visti = {}, tolti = elenco(AGG.tolti), mod = AGG.modifiche || {};
  LISTA = [];
  BRANI.concat(elenco(AGG.brani), DAL_GRUPPO).forEach(function(b){
    if(!b || !/^[\w-]{11}$/.test(b.yt) || !Array.isArray(b.tag) || visti[b.yt] || tolti.indexOf(b.yt) >= 0) return;
    visti[b.yt] = true;
    LISTA.push(Array.isArray(mod[b.yt]) ? Object.assign({}, b, { tag: mod[b.yt] }) : b);
  });
  filtri(); disegna(); mancanti();
}
function brano(yt){ return LISTA.filter(function(b){ return b.yt === yt; })[0]; }
function tuttiTag(){ var L = []; LISTA.forEach(function(b){ b.tag.forEach(function(t){ if(L.indexOf(t) < 0) L.push(t); }); }); return L; }

var CACHE = "tcj-musica-titoli", info = leggiJ(CACHE), provvisori = {};   /* titoli presi da YouTube; provvisori: solo per questa visita */
function titolo(b){ return b.titolo || (info[b.yt] && info[b.yt].t) || provvisori[b.yt] || "Brano in caricamento…"; }
function canale(b){ return b.canale || (info[b.yt] && info[b.yt].c) || ""; }
function autore(b){ var m = canale(b).match(/^(.+) - Topic$/); return m ? m[1] : ""; }   /* «Nobuo Uematsu - Topic»: il canale automatico dell'autore */
function link(b){ return "https://www.youtube.com/watch?v=" + b.yt + (b.da ? "&t=" + (+b.da) + "s" : ""); }
/* per le ricerche su Spotify e Tidal tolgo le aggiunte tipiche dei titoli di YouTube e metto l'autore: solo «Fear» trova altro */
function perCercare(b){
  return (titolo(b).replace(/\s*[\(\[][^\)\]]*[\)\]]/g, " ").replace(/\b(official|video|audio|lyrics?|hd|4k|ost|soundtrack|extended|version)\b/gi, " ")
    .replace(/[|•–—\-]+/g, " ") + " " + autore(b)).replace(/\s+/g, " ").trim();
}

/* ---------- i filtri ---------- */
var scelti = { luogo: [], momento: [] };
var attesi = { luogo: [], momento: [] };   /* tag scritti nel link che il catalogo non ha ancora: arrivano con i brani aggiunti dal sito */
function bottoni(box, tag, tipo){
  attesi[tipo] = attesi[tipo].filter(function(t){ if(tag.indexOf(t) < 0) return true; if(scelti[tipo].indexOf(t) < 0) scelti[tipo].push(t); return false; });
  scelti[tipo] = scelti[tipo].filter(function(t){ return tag.indexOf(t) >= 0; });   /* un tag che non usa più nessuno non resta scelto di nascosto */
  [].forEach.call(box.querySelectorAll(".ch"), function(x){ x.remove(); });
  tag.forEach(function(t){
    var on = scelti[tipo].indexOf(t) >= 0;
    var b = document.createElement("button"); b.type = "button"; b.className = "ch" + (on ? " on" : ""); b.textContent = t; b.dataset.v = t;
    b.setAttribute("aria-pressed", String(on));
    b.addEventListener("click", function(){
      var L = scelti[tipo], i = L.indexOf(t);
      if(i >= 0) L.splice(i, 1); else L.push(t);
      b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", String(i < 0));
      attesi = { luogo: [], momento: [] };
      disegna(); scriviIndirizzo();
    });
    box.appendChild(b);
  });
}
/* solo i tag usati davvero. Uno che non è né luogo né momento (es. proposto da un player) finisce tra i momenti, così non si perde */
function filtri(){
  var usati = tuttiTag(), c = function(t){ return usati.indexOf(t) >= 0; };
  bottoni($("f-luoghi"), LUOGHI.filter(c), "luogo");
  bottoni($("f-momenti"), MOMENTI.filter(c).concat(usati.filter(function(t){ return LUOGHI.indexOf(t) < 0 && MOMENTI.indexOf(t) < 0; })), "momento");
}
/* quanto è adatto un brano ai filtri: 2 = ha proprio quei tag, 1 = va bene lo stesso, 0 = no.
   Con un luogo e un momento insieme, un brano senza luogo vale ovunque e uno senza momento vale sempre (24/12/2026):
   prima dovevano esserci tutti e due i tag e 47 coppie su 54 erano vuote. */
function quanto(b){
  var luoghi = b.tag.filter(function(t){ return LUOGHI.indexOf(t) >= 0; }), momenti = b.tag.filter(function(t){ return LUOGHI.indexOf(t) < 0; });
  var insieme = scelti.luogo.length && scelti.momento.length;
  function parte(voglio, suoi){ return !voglio.length || voglio.some(function(t){ return suoi.indexOf(t) >= 0; }) ? 2 : insieme && !suoi.length ? 1 : 0; }
  return Math.min(parte(scelti.luogo, luoghi), parte(scelti.momento, momenti));
}

/* ---------- le schede dei brani ---------- */
function carta(b){
  var q = encodeURIComponent(perCercare(b)), url = link(b);
  var sp = b.spotify || ("https://open.spotify.com/search/" + q), td = b.tidal || ("https://listen.tidal.com/search?q=" + q);
  return '<article class="brano" data-yt="' + b.yt + '">'
    + '<a class="cop" href="' + url + '" target="_blank" rel="noopener" aria-label="Apri su YouTube: ' + esc(titolo(b)) + '"><img src="https://i.ytimg.com/vi/' + b.yt + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async"></a>'
    + '<div class="info"><div class="tit">' + esc(titolo(b)) + '</div>' + (canale(b) ? '<div class="can">' + esc(autore(b) || canale(b)) + '</div>' : "")
    + '<div class="tags">' + b.tag.map(function(t){ return '<span class="tag">' + esc(t) + '</span>'; }).join("") + '</div>'
    + '<div class="link"><a class="l-yt" href="' + url + '" target="_blank" rel="noopener">▶ YouTube</a>'
    + '<a class="l-sp" href="' + esc(sp) + '" target="_blank" rel="noopener" title="' + (b.spotify ? "Apri su Spotify" : "Cerca su Spotify") + '">Spotify</a>'
    + '<a class="l-td" href="' + esc(td) + '" target="_blank" rel="noopener" title="' + (b.tidal ? "Apri su Tidal" : "Cerca su Tidal") + '">Tidal</a>'
    + (MASTER ? '<button type="button" class="l-cons" data-cons="' + b.yt + '" title="Consiglialo ora a tutti: compare in cima qui e nella chat di gruppo">' + CONSIGLIA + '</button>'
      + '<div class="l-mast"><button type="button" data-tag="' + b.yt + '">✎ Cambia tag</button><button type="button" data-via="' + b.yt + '">✕ Togli</button></div>' : "")
    + '</div></div></article>';
}
/* le schede si disegnano una volta sola e poi si spostano: scrivendo nella ricerca non si rifà tutto e le copertine non lampeggiano */
var CONSIGLIA = "📣 Consiglia ora a tutti", NODI = {};
function nodo(b, dove, colorata){
  var html = carta(b), k = dove + b.yt, n = NODI[k];
  if(!n || n.html !== html){ var t = document.createElement("div"); t.innerHTML = html; n = NODI[k] = { html: html, el: t.firstChild }; }
  n.el.classList.toggle("consigliato", !!colorata);
  [].forEach.call(n.el.querySelectorAll(".tag"), function(x){ x.classList.toggle("si", scelti.luogo.concat(scelti.momento).indexOf(x.textContent) >= 0); });
  if(MASTER) n.el.querySelector(".l-cons").classList.toggle("on", oraValido() && ORA.yt === b.yt);
  return n.el;
}
function riempi(box, lista, colorata){
  var f = document.createDocumentFragment(); lista.forEach(function(b){ f.appendChild(nodo(b, "", colorata)); });
  box.textContent = ""; box.appendChild(f);
}
function disegnaOra(){
  var box = $("ora"), b = oraValido() && brano(ORA.yt), el = b && nodo(b, "ora ", true);
  if(b && $("ora-brano").firstChild !== el){ $("ora-brano").textContent = ""; $("ora-brano").appendChild(el); }
  $("ora-togli").hidden = !MASTER; box.hidden = !b;
}
function disegna(){
  disegnaOra();
  var c = piano($("cerca").value.trim()), filtro = scelti.luogo.length || scelti.momento.length;
  var vis = LISTA.filter(function(b){ return !c || piano(titolo(b) + " " + canale(b) + " " + b.tag.join(" ")).indexOf(c) >= 0; });
  var per = [[], [], []]; vis.forEach(function(b){ per[quanto(b)].push(b); });
  var si = per[2].concat(per[1]), no = per[0];
  riempi($("consigliati"), si, filtro); riempi($("altri"), no, false);
  $("t-consigliati").hidden = !filtro || !si.length;
  $("anche").hidden = !per[1].length;
  $("anche").textContent = per[2].length ? "Prima quelli con tutti e due i tag, poi quelli che vanno bene comunque." : "Nessun brano ha tutti e due i tag: questi vanno bene comunque.";
  $("t-altri").hidden = !no.length;
  $("vuoto").hidden = vis.length > 0;
  $("conta").textContent = filtro ? si.length + (si.length === 1 ? " consigliato su " : " consigliati su ") + vis.length : vis.length + (vis.length === 1 ? " brano" : " brani");
}
var attesa; $("cerca").addEventListener("input", function(){ clearTimeout(attesa); attesa = setTimeout(function(){ disegna(); scriviIndirizzo(); }, 120); });

/* filtri nell'indirizzo: si può mandare ai player il link già filtrato (es. …/tcj-musica/?dove=Oscure&momento=Combattimento) */
function scriviIndirizzo(){
  var p = new URLSearchParams();
  if(scelti.luogo.length) p.set("dove", scelti.luogo.join(","));
  if(scelti.momento.length) p.set("momento", scelti.momento.join(","));
  if($("cerca").value.trim()) p.set("cerca", $("cerca").value.trim());
  history.replaceState(null, "", location.pathname + (p.toString() ? "?" + p : ""));
}

/* ---------- GitHub: leggere e salvare i file della campagna ---------- */
var TOK_M = leggiJ("tcjgh_master").token || "", MASTER = !!TOK_M;
var TOK = TOK_M || ["athena", "panlan", "asonnes"].map(function(k){ return leggiJ("tcjgh_" + k).token; }).filter(Boolean)[0] || "";
function gh(tok, metodo, repo, file, corpo, extra){
  var h = Object.assign({ "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Authorization": "Bearer " + tok }, extra);
  if(corpo) h["Content-Type"] = "application/json";
  return fetch("https://api.github.com/repos/Zzago-DM/" + repo + "/contents/" + file + (metodo === "GET" ? "?_=" + Date.now().toString(36) : ""),
    { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
}
function b64e(t){ var by = new TextEncoder().encode(t), bin = ""; for(var i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); }
function b64d(b){ var bin = atob(String(b).replace(/\s/g, "")), by = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return new TextDecoder().decode(by); }
/* legge un file, lo cambia con fn e lo salva (riprova se qualcun altro l'ha appena cambiato). Se fn restituisce false non salva niente.
   Se il file non si riesce a leggere ci si ferma: riscriverlo vorrebbe dire cancellare quello che c'era. */
function modifica(tok, repo, file, fn, msg, tent){
  tent = tent || 0;
  return gh(tok, "GET", repo, file).then(function(r){
    if(r.status === 404) return { d: {}, sha: null };
    if(!r.ok) throw r;
    return r.json().then(function(j){ return { d: JSON.parse(b64d(j.content)), sha: j.sha }; });
  }).then(function(o){
    var d = o.d;
    if(fn(d) === false) return d;
    d.app = "the-careless-journey"; d.agg = new Date().toISOString();
    var corpo = { message: msg, content: b64e(JSON.stringify(d, null, repo === "tcj-musica" ? 1 : 0)) }; if(o.sha) corpo.sha = o.sha;
    return gh(tok, "PUT", repo, file, corpo).then(function(r){
      if((r.status === 409 || r.status === 422) && tent < 4) return new Promise(function(ok){ setTimeout(ok, 400 + tent * 400); }).then(function(){ return modifica(tok, repo, file, fn, msg, tent + 1); });
      if(!r.ok) throw r;
      return d;
    });
  });
}
function avviso(t){
  var a = document.createElement("div"); a.className = "avviso"; a.setAttribute("role", "status"); a.textContent = t; document.body.appendChild(a);
  setTimeout(function(){ a.classList.add("via"); }, 3500); setTimeout(function(){ a.remove(); }, 4200);
}

/* ---------- il brano consigliato ora dal Master ----------
   Sta nel repository privato del gruppo (Zzago-DM/gruppo, file musica.json: { ora: { yt, titolo, t } }).
   Lo leggono i dispositivi che hanno un token della campagna (quello del Master o di un player, salvato dal sito della
   campagna: i siti zzago-dm.github.io condividono la memoria del browser). Lo scrive solo il Master, che con
   «📣 Consiglia» manda anche il brano nella chat di gruppo del sito. Dopo 6 ore, il tempo di una sessione, sparisce da solo. */
var ORA = null, etag = null, SCADE = 6 * 36e5;
function oraValido(){ return !!ORA && Date.now() - ORA.t < SCADE; }
function ricevi(d){
  var g = JSON.stringify(elenco(d.aggiunti)) !== JSON.stringify(DAL_GRUPPO), n = d.ora && d.ora.yt && d.ora.t ? d.ora : null, o = JSON.stringify(n) !== JSON.stringify(ORA);
  ORA = n;
  if(g){ DAL_GRUPPO = elenco(d.aggiunti); ricomponi(); } else if(o) disegna();
  TCJM.arrivate = elenco(d.proposte); if(TCJM.proposte) TCJM.proposte(TCJM.arrivate);   /* se proposte.js non è ancora pronto, le legge quando parte */
}
function leggiOra(){
  if(document.hidden) return;
  if(ORA && !oraValido()) disegna();   /* scaduto a pagina aperta */
  gh(TOK, "GET", "gruppo", "musica.json", null, Object.assign({ "Accept": "application/vnd.github.raw+json" }, etag ? { "If-None-Match": etag } : {})).then(function(r){
    if(r.status === 404){ ricevi({}); return; }
    if(!r.ok) return;   /* anche 304: niente di nuovo */
    etag = r.headers.get("ETag");
    return r.json().then(ricevi);
  }).catch(function(){});
}
function consiglia(yt, bottone){
  var b = brano(yt); if(!b || !MASTER) return;
  var url = link(b), tit = titolo(b) === "Brano in caricamento…" ? "Brano della campagna" : titolo(b), ora = { yt: b.yt, titolo: tit, t: Date.now() };
  bottone.disabled = true; bottone.textContent = "Invio…";
  modifica(TOK_M, "gruppo", "musica.json", function(d){ d.ora = ora; d.tipo = "musica"; }, "Musica: il Master consiglia " + tit)
    .then(function(){
      ORA = ora; etag = null; disegna();
      /* e nella chat di gruppo del sito, con copertina e link */
      return modifica(TOK_M, "gruppo", "chat-gruppo.json", function(d){
        d.m = elenco(d.m).concat({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), da: "master", t: Date.now(), x: "🎵 Brano consigliato: " + tit + "\n" + url, brano: { yt: b.yt, titolo: tit, url: url } }).slice(-80);
        d.tipo = "messaggi";
      }, "Chat di gruppo: brano consigliato dal Master");
    })
    .then(function(){ avviso("Consigliato a tutti: «" + tit + "»"); })
    .catch(function(){ avviso("Non sono riuscito a mandarlo: controlla la connessione e riprova."); })
    .then(function(){ bottone.disabled = false; bottone.textContent = CONSIGLIA; });
}
function togliConsiglio(bottone){
  bottone.disabled = true;
  modifica(TOK_M, "gruppo", "musica.json", function(d){ d.ora = null; d.tipo = "musica"; }, "Musica: consiglio tolto")
    .then(function(){ ORA = null; etag = null; disegna(); }).catch(function(){ avviso("Non sono riuscito a togliere il consiglio."); })
    .then(function(){ bottone.disabled = false; });
}
document.addEventListener("click", function(e){
  var c = e.target.closest("[data-cons]"); if(c){ consiglia(c.getAttribute("data-cons"), c); return; }
  c = e.target.closest("#ora-togli"); if(c) togliConsiglio(c);
});

/* ---------- titoli che mancano ----------
   Li chiedo a YouTube uno alla volta. Risposta: { t: titolo, c: canale }, { manca: true } se il video non esiste o è privato, null se non risponde. */
function chiedi(yt){
  if(info[yt]) return Promise.resolve(info[yt]);
  var stop = window.AbortController ? new AbortController() : null, fine = setTimeout(function(){ if(stop) stop.abort(); }, 6000);
  return fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + yt), stop ? { signal: stop.signal } : {})
    .then(function(r){ return r.json(); })
    .then(function(d){
      if(d && d.title){ info[yt] = { t: String(d.title), c: String(d.author_name || "") }; scriviJ(CACHE, info); return info[yt]; }
      return /40[034]/.test(d && d.error) ? { manca: true } : null;
    })
    .catch(function(){ return null; })
    .then(function(x){ clearTimeout(fine); return x; });
}
var chiesti = {}, coda = [], girando = false;
function mancanti(){
  LISTA.forEach(function(b){ if(!b.titolo && !info[b.yt] && !chiesti[b.yt]){ chiesti[b.yt] = true; coda.push(b); } });
  if(!girando) prossimo();
}
function prossimo(){
  var b = coda.shift(); girando = !!b; if(!b) return;
  chiedi(b.yt).then(function(x){
    if(!x || x.manca) provvisori[b.yt] = x ? "Video non più disponibile" : "Brano di YouTube";
    disegna(); setTimeout(prossimo, 120);
  });
}

/* ---------- per proposte.js ---------- */
window.TCJM = {
  MASTER: MASTER, TOK_M: TOK_M, leggiJ: leggiJ, esc: esc, avviso: avviso, modifica: modifica, chiedi: chiedi, tag: tuttiTag, brano: brano,
  titolo: function(yt){ var b = brano(yt) || { yt: yt }; return b.titolo || (info[yt] && info[yt].t) || ""; },
  /* il Master ha appena salvato dati/aggiunti.json: uso subito quello, senza aspettare che vada online */
  salvato: function(d){ AGG = d; scriviJ(K_COPIA, d); ricomponi(); },
  aggiuntoAlGruppo: function(b){ DAL_GRUPPO = DAL_GRUPPO.concat(b); ricomponi(); }
};

/* ---------- si parte ---------- */
(function(){
  var q = new URLSearchParams(location.search);
  attesi.luogo = (q.get("dove") || "").split(",").filter(Boolean);
  attesi.momento = (q.get("momento") || "").split(",").filter(Boolean);
  if(q.get("cerca")) $("cerca").value = q.get("cerca");
})();
Object.keys(info).forEach(function(k){ if(info[k].t === "Video non disponibile") delete info[k]; });   /* li salvava la versione di prima, anche per un intoppo di un momento */
ricomponi();
fetch("dati/aggiunti.json?_=" + Date.now().toString(36), { cache: "no-store" }).then(function(r){ return r.ok ? r.json() : null; }).catch(function(){ return null; }).then(function(d){
  var copia = leggiJ(K_COPIA);
  if(copia.agg && (!d || copia.agg > (d.agg || ""))) d = copia; else scriviJ(K_COPIA, null);
  if(d){ AGG = d; ricomponi(); }
});
if(TOK){
  leggiOra();
  var giro = setInterval(leggiOra, 15000);
  document.addEventListener("visibilitychange", function(){ if(giro) leggiOra(); });
  /* sui dispositivi dei player lo stesso file lo legge già il menu dei siti (js/siti-menu.js), per gli avvisi: appena risponde lui, qui si smette */
  window.addEventListener("tcj-musica", function(e){ clearInterval(giro); giro = 0; ricevi(e.detail || {}); });
  setInterval(function(){ if(!giro && ORA && !oraValido() && !$("ora").hidden) disegna(); }, 60000);
}
})();
