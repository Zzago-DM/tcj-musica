/* Musica della campagna — le finestre: proporre un brano (player), aggiungerlo, cambiarne i tag o toglierlo (Master)
   - Un player (con il suo token della campagna su questo dispositivo) incolla il link di un video di YouTube,
     sceglie i tag tra quelli che ci sono o ne scrive di nuovi, e lo manda al Master. La proposta va in
     Zzago-DM/gruppo › musica.json › proposte, e al Master arriva anche un messaggio privato (la ✉ del sito).
     Se il brano è già nel catalogo o già proposto, il sito lo dice e non manda niente.
   - Il Master (token del Master) vede le proposte in cima: le ascolta, sistema i tag e le aggiunge al catalogo o le scarta.
   - Il player vede lo stato delle sue proposte: in attesa, aggiunta, scartata.
   - Il Master, con «＋ Aggiungi un brano», mette un brano direttamente nel catalogo; con «✎ Cambia tag» e «✕ Togli», su ogni
     brano, corregge il resto (24/12/2026).
   Tutto quello che fa il Master finisce in dati/aggiunti.json di questo sito, e lo vedono tutti:
     brani: i brani in più · modifiche: { codice del video: [tag nuovi] } · tolti: [codici dei video]
   Se il suo token non può scrivere qui, i brani in più vanno in musica.json › aggiunti (li vedono i dispositivi con un token). */
(function(){
"use strict";
if(!window.TCJM) return;
var M = window.TCJM, esc = M.esc, $ = function(id){ return document.getElementById(id); };
var PG = { athena: "Athena", panlan: "Pan Lan", asonnes: "Asonnes" };
var IO = "", TOK_IO = "";
if(!M.MASTER) Object.keys(PG).some(function(k){ var s = M.leggiJ("tcjgh_" + k); if(s.token && s.repo){ IO = k; TOK_IO = s.token; return true; } });
/* senza token il pulsante c'è lo stesso, ma spiega come fare */

function nuovoId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
/* dal link di YouTube: codice del video ed eventuale secondo di partenza (t=90, t=90s, t=2m30s, t=1h2m3s, start=90) */
function leggiLink(u){
  u = String(u || "").trim();
  var m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})(?![\w-])/); if(!m) return null;
  var t = (u.match(/[?&#](?:t|start)=([0-9hms]+)/) || [])[1] || "", p = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/) || [];
  return { yt: m[1], da: (+p[1] || 0) * 3600 + (+p[2] || 0) * 60 + (+p[3] || 0) };
}
function pulisciTag(t){ t = String(t || "").trim().replace(/\s+/g, " "); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }
/* i tag scritti a mano, separati da virgola: quelli che esistono già si prendono com'erano scritti */
function conNuovi(tag, scritti){
  var L = tag.slice(), tutti = M.tag();
  String(scritti || "").split(",").map(pulisciTag).filter(Boolean).forEach(function(t){
    t = tutti.filter(function(x){ return x.toLowerCase() === t.toLowerCase(); })[0] || t; if(L.indexOf(t) < 0) L.push(t); });
  return L;
}
function chipTag(tutti, scelti, attr){
  return tutti.map(function(t){ var on = scelti.indexOf(t) >= 0; return '<button type="button" class="ch' + (on ? " on" : "") + '" ' + attr + '="' + esc(t) + '" aria-pressed="' + on + '">' + esc(t) + '</button>'; }).join("");
}
function linkYt(p){ return "https://www.youtube.com/watch?v=" + p.yt + (+p.da_s ? "&t=" + (+p.da_s) + "s" : ""); }

/* ---------- la finestra ---------- */
var PROPOSTE = [], scelteTag = [], ATTIVA = { tipo: "", yt: "" }, ritorno = null;
var bott = document.createElement("button");
bott.type = "button"; bott.className = "prop-apri"; bott.textContent = M.MASTER ? "＋ Aggiungi un brano" : "＋ Consiglia un brano";
document.querySelector(".cerca-riga").appendChild(bott);
var ov = document.createElement("div");
ov.className = "prop-ov"; ov.hidden = true; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "prop-titolo");
document.body.appendChild(ov);
function finestra(titolo, corpo){
  ov.innerHTML = '<div class="prop-fin"><div class="prop-ft"><span id="prop-titolo">' + titolo + '</span><button type="button" class="prop-x" aria-label="Chiudi">✕</button></div>' + corpo + '</div>';
}
function mostra(da){
  ritorno = da; ov.hidden = false;
  requestAnimationFrame(function(){ ov.classList.add("on"); var i = $("prop-link") || ov.querySelector(".prop-invia,.prop-x"); if(i) i.focus(); });
}
function chiudi(){ ov.classList.remove("on"); setTimeout(function(){ if(!ov.classList.contains("on")) ov.hidden = true; }, 200); if(ritorno && ritorno.isConnected) ritorno.focus(); }
/* chiusa per sbaglio e riaperta, la finestra ritrova quello che c'era scritto */
bott.addEventListener("click", function(){
  var scritto = ATTIVA.tipo === "nuovo" && ["prop-link", "prop-nuovi", "prop-nota"].some(function(id){ return $(id) && $(id).value.trim(); });
  if(!scritto) disegnaForm(); mostra(bott);
});
ov.addEventListener("click", function(e){ if(e.target === ov || e.target.closest(".prop-x,.prop-lascia")) chiudi(); });
document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !ov.hidden) chiudi(); });
function campoTag(tag){
  return '<div class="prop-tags">' + chipTag(M.tag().concat(tag.filter(function(t){ return M.tag().indexOf(t) < 0; })), tag, "data-pt") + '</div>'
    + '<label>Tag nuovi <small>(separati da una virgola, es. Inseguimento, Festa)</small><input type="text" id="prop-nuovi" autocomplete="off"></label>';
}
function fondo(testo){ return '<button type="button" class="prop-invia" id="prop-invia">' + testo + '</button><span class="prop-msg" id="prop-msg" role="status"></span>'; }
function disegnaForm(){
  ATTIVA = { tipo: "nuovo", yt: "" };
  if(!M.MASTER && !IO){
    finestra("🎵 Consiglia un brano al Master", '<p class="prop-nota-t">Per consigliare un brano serve il tuo accesso alla campagna su questo dispositivo: apri il sito della campagna, entra nella tua Area dello Slayer con il tuo codice e poi torna qui.</p>');
    return;
  }
  finestra(M.MASTER ? "🎵 Aggiungi un brano al catalogo" : "🎵 Consiglia un brano al Master",
    '<div class="prop-form"><label>Link del video di YouTube<input type="url" id="prop-link" placeholder="https://www.youtube.com/watch?v=…" autocomplete="off"></label>'
    + '<div class="prop-l">' + (M.MASTER ? "Tag del brano" : "Per quando lo consigli? Scegli i tag che vuoi") + '</div>' + campoTag(scelteTag)
    + (M.MASTER ? "" : '<label>Una nota per il Master <small>(facoltativa)</small><input type="text" id="prop-nota" maxlength="200" autocomplete="off"></label>')
    + fondo(M.MASTER ? "Aggiungi al catalogo" : "Invia al Master") + '</div><div id="prop-mie"></div>');
  disegnaMie();
}
/* le proposte del player, sotto al modulo: si aggiornano da sole senza toccare quello che sta scrivendo */
function disegnaMie(){
  var box2 = $("prop-mie"); if(!box2 || M.MASTER) return;
  var mie = PROPOSTE.filter(function(p){ return p.da === IO; }).slice(-6).reverse(), stato = { attesa: "⏳ in attesa", aggiunta: "✔ aggiunta al catalogo", scartata: "✕ non aggiunta" };
  box2.innerHTML = mie.length ? '<div class="prop-l">Le tue proposte</div><ul class="prop-mie">' + mie.map(function(p){
    return '<li><a href="' + linkYt(p) + '" target="_blank" rel="noopener">' + esc(p.titolo || M.titolo(p.yt) || "Brano di YouTube") + '</a> <span class="prop-st st-' + esc(p.stato || "attesa") + '">' + (stato[p.stato] || stato.attesa) + '</span></li>';
  }).join("") + '</ul>' : "";
}
/* il Master: cambiare i tag di un brano, o toglierlo */
function disegnaTag(yt){
  var b = M.brano(yt); if(!b) return false;
  ATTIVA = { tipo: "tag", yt: yt, tag: b.tag.slice() };
  finestra("✎ Cambia i tag", '<p class="prop-nome">' + esc(M.titolo(yt)) + '</p><div class="prop-form">' + campoTag(ATTIVA.tag) + fondo("Salva i tag") + '</div>');
  return true;
}
function disegnaVia(yt){
  if(!M.brano(yt)) return false;
  ATTIVA = { tipo: "via", yt: yt };
  finestra("✕ Togli dal catalogo", '<p class="prop-nome">' + esc(M.titolo(yt)) + '</p><p class="prop-nota-t">Sparisce dal sito per tutti. Per rimetterlo: «＋ Aggiungi un brano», con lo stesso link.</p><div class="prop-due">'
    + fondo("Togli il brano") + '<button type="button" class="prop-lascia">Lascialo</button></div>');
  return true;
}
document.addEventListener("click", function(e){
  var t = e.target.closest("[data-tag],[data-via]"); if(!t || !M.MASTER) return;
  var via = t.getAttribute("data-via"); if(via ? disegnaVia(via) : disegnaTag(t.getAttribute("data-tag"))) mostra(t);
});

/* ---------- il Master: le proposte in attesa ---------- */
var box = document.createElement("section");
box.className = "prop"; box.id = "proposte"; box.hidden = true;
$("ora").parentNode.insertBefore(box, $("ora").nextSibling);
function disegnaMaster(){
  var att = PROPOSTE.filter(function(p){ return !p.stato || p.stato === "attesa"; });
  box.hidden = !att.length; if(!att.length){ box.innerHTML = ""; return; }
  var tutti = M.tag();
  box.innerHTML = '<div class="prop-box"><div class="prop-tit">📬 Proposte dei player <span class="prop-n">' + att.length + '</span></div>'
    + att.map(function(p){
        var tags = p._tag || p.tag, extra = tags.filter(function(t){ return tutti.indexOf(t) < 0; });
        return '<div class="prop-card" data-id="' + esc(p.id) + '">'
          + '<a class="prop-cop" href="' + linkYt(p) + '" target="_blank" rel="noopener" aria-label="Ascolta"><img src="https://i.ytimg.com/vi/' + p.yt + '/mqdefault.jpg" alt="" width="320" height="180" loading="lazy" decoding="async"></a>'
          + '<div class="prop-info"><div class="prop-chi">Da <b>' + esc(PG[p.da] || p.da) + '</b>' + (p.nota ? ' · <i>«' + esc(p.nota) + '»</i>' : "") + '</div>'
          + '<div class="prop-tit2">' + esc(p.titolo || M.titolo(p.yt) || "Brano proposto") + '</div>'
          + (M.brano(p.yt) ? '<div class="prop-chi">È già nel catalogo: se lo aggiungi cambi solo i suoi tag.</div>' : "")
          + '<div class="prop-tags">' + chipTag(tutti.concat(extra), tags, "data-mt") + '</div>'
          + '<input type="text" class="prop-agg" placeholder="Aggiungi tag nuovi, separati da virgola" aria-label="Tag nuovi" autocomplete="off">'
          + '<div class="prop-az"><a class="l-yt" href="' + linkYt(p) + '" target="_blank" rel="noopener">▶ Ascolta</a>'
          + '<button type="button" class="l-cons" data-ok="' + esc(p.id) + '">✔ Aggiungi al catalogo</button>'
          + '<button type="button" class="prop-no" data-no="' + esc(p.id) + '">✕ Scarta</button></div></div></div>';
      }).join("") + '</div>';
}
function trova(id){ return PROPOSTE.filter(function(p){ return p.id === id; })[0]; }
function tagDi(p){ return p._tag || (p._tag = p.tag.slice()); }   /* i tag che il Master sta sistemando a mano */
function scatta(b, L, attr){ var t = b.getAttribute(attr), i = L.indexOf(t); if(i >= 0) L.splice(i, 1); else L.push(t); b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", String(i < 0)); }
box.addEventListener("click", function(e){
  var c = e.target.closest(".prop-card"), p = c && trova(c.getAttribute("data-id")); if(!p) return;
  var mt = e.target.closest("[data-mt]"); if(mt){ scatta(mt, tagDi(p), "data-mt"); return; }
  var ok = e.target.closest("[data-ok]"); if(ok){ aggiungi(p, ok); return; }
  var no = e.target.closest("[data-no]"); if(no) scarta(p, no);
});
box.addEventListener("change", function(e){
  if(!e.target.classList.contains("prop-agg")) return;
  var p = trova(e.target.closest(".prop-card").getAttribute("data-id")); if(!p) return;
  p._tag = conNuovi(tagDi(p), e.target.value); disegnaMaster();
});

/* ---------- azioni ---------- */
ov.addEventListener("click", function(e){
  var pt = e.target.closest("[data-pt]"); if(pt){ scatta(pt, ATTIVA.tag || scelteTag, "data-pt"); return; }
  if(!e.target.closest("#prop-invia")) return;
  if(ATTIVA.tipo === "tag") salvaTag(); else if(ATTIVA.tipo === "via") via(); else if(M.MASTER) aggiungiDiretto(); else invia();
});
function msg(t, err){ var m = $("prop-msg"); if(m){ m.textContent = t; m.classList.toggle("err", !!err); } }
function occupato(testo){ var b = $("prop-invia"), prima = b.textContent; b.disabled = true; b.textContent = testo; msg(""); return function(t){ b.disabled = false; b.textContent = prima; msg(t, true); }; }

function invia(){
  var l = leggiLink($("prop-link").value); if(!l){ msg("Incolla il link di un video di YouTube.", true); return; }
  if(M.brano(l.yt)){ msg("«" + M.titolo(l.yt) + "» è già nel catalogo.", true); return; }
  var tags = conNuovi(scelteTag, $("prop-nuovi").value), nota = $("prop-nota").value.trim().slice(0, 200), libera = occupato("Invio…"), gia = null;
  var p = { id: nuovoId(), da: IO, yt: l.yt, da_s: l.da || undefined, tag: tags, nota: nota || undefined, t: Date.now(), stato: "attesa" };
  /* il titolo lo chiedo a YouTube prima di mandarla */
  M.chiedi(l.yt).then(function(x){
    if(x && x.manca) throw "manca";
    if(x) p.titolo = x.t;
    return M.modifica(TOK_IO, "gruppo", "musica.json", function(d){
      var L = Array.isArray(d.proposte) ? d.proposte : [];
      gia = L.filter(function(x){ return x.yt === p.yt && (!x.stato || x.stato === "attesa"); })[0]; if(gia) return false;
      d.proposte = L.concat(JSON.parse(JSON.stringify(p))).slice(-60); d.tipo = "musica";
    }, "Musica: " + PG[IO] + " propone un brano");
  }).then(function(){
    if(gia){ libera(gia.da === IO ? "L'hai già proposto: è in attesa del Master." : "L'ha già proposto " + (PG[gia.da] || "un altro player") + ": è in attesa del Master."); return; }
    PROPOSTE.push(p); scelteTag = []; disegnaForm(); msg("Mandato al Master. Grazie!");
    /* un messaggio privato al Master, così lo vede dalla ✉ del sito della campagna */
    return M.modifica(TOK_IO, "tcj-" + IO, "messaggi.json", function(d){
      d.m = (Array.isArray(d.m) ? d.m : []).concat({ id: nuovoId(), da: IO, t: Date.now(), x: "🎵 Ti propongo un brano: " + (p.titolo || "") + "\n" + linkYt(p) + (tags.length ? "\nTag: " + tags.join(", ") : "") + (nota ? "\n«" + nota + "»" : "") }).slice(-80);
      d.tipo = "messaggi";
    }, "Messaggio di " + PG[IO] + ": proposta di un brano").catch(function(){});
  }).catch(function(e){ libera(e === "manca" ? "YouTube non trova questo video: controlla il link." : "Non sono riuscito a mandarlo: controlla la connessione e riprova."); });
}

/* dati/aggiunti.json: ogni modifica del Master passa da qui */
function salva(fn, messaggio){
  return M.modifica(M.TOK_M, "tcj-musica", "dati/aggiunti.json", function(d){
    d.brani = Array.isArray(d.brani) ? d.brani : []; d.modifiche = d.modifiche || {}; d.tolti = Array.isArray(d.tolti) ? d.tolti : [];
    fn(d);
    if(!Object.keys(d.modifiche).length) delete d.modifiche; if(!d.tolti.length) delete d.tolti;
    d.tipo = "brani aggiunti";
  }, messaggio).then(function(d){ M.salvato(d); return "tutti"; });
}
function senza(L, yt){ return L.filter(function(x){ return (x.yt || x) !== yt; }); }
function diBase(yt){ return BRANI.some(function(x){ return x.yt === yt; }); }
/* mette un brano nel catalogo, o lo rimette se era stato tolto */
function nelCatalogo(b, perChi){
  var testo = "Musica: aggiunto un brano" + (perChi ? " proposto da " + perChi : "");
  return salva(function(d){
    d.tolti = senza(d.tolti, b.yt); d.brani = senza(d.brani, b.yt); delete d.modifiche[b.yt];
    if(diBase(b.yt)) d.modifiche[b.yt] = b.tag; else d.brani.push(b);
  }, testo).catch(function(){
    return M.modifica(M.TOK_M, "gruppo", "musica.json", function(d){ d.aggiunti = senza(Array.isArray(d.aggiunti) ? d.aggiunti : [], b.yt).concat(b); }, testo).then(function(){ M.aggiuntoAlGruppo(b); return "gruppo"; });
  });
}
function esito(dove){ return dove === "tutti" ? "Aggiunto al catalogo." : "Aggiunto: per ora lo vede solo chi ha un token della campagna."; }
/* il brano da salvare, con titolo e canale: così nessun dispositivo deve più chiederli a YouTube */
function prepara(yt, da, tag, titolo){
  return M.chiedi(yt).then(function(x){
    if(x && x.manca) throw "manca";
    var b = { yt: yt, titolo: x ? x.t : titolo, canale: x && x.c || undefined, tag: tag, da: da || undefined };
    return JSON.parse(JSON.stringify(b));
  });
}
function aggiungiDiretto(){
  var l = leggiLink($("prop-link").value); if(!l){ msg("Incolla il link di un video di YouTube.", true); return; }
  if(M.brano(l.yt)){ msg("«" + M.titolo(l.yt) + "» è già nel catalogo: per i tag usa «✎ Cambia tag» sul brano.", true); return; }
  var tags = conNuovi(scelteTag, $("prop-nuovi").value); if(!tags.length){ msg("Scegli almeno un tag.", true); return; }
  var libera = occupato("Aggiungo…");
  prepara(l.yt, l.da, tags).then(nelCatalogo).then(function(dove){ scelteTag = []; disegnaForm(); msg(esito(dove)); })
    .catch(function(e){ libera(e === "manca" ? "YouTube non trova questo video: controlla il link." : "Non sono riuscito ad aggiungerlo: riprova."); });
}
function salvaTag(){
  var yt = ATTIVA.yt, tags = conNuovi(ATTIVA.tag, $("prop-nuovi").value); if(!tags.length){ msg("Lascia almeno un tag.", true); return; }
  var libera = occupato("Salvo…");
  salva(function(d){
    var b = d.brani.filter(function(x){ return x.yt === yt; })[0];
    if(b){ b.tag = tags; delete d.modifiche[yt]; } else d.modifiche[yt] = tags;
  }, "Musica: cambiati i tag di un brano").then(function(){ chiudi(); M.avviso("Tag salvati."); }).catch(function(){ libera("Non sono riuscito a salvarli: riprova."); });
}
function via(){
  var yt = ATTIVA.yt, libera = occupato("Tolgo…");
  salva(function(d){ d.brani = senza(d.brani, yt); delete d.modifiche[yt]; d.tolti = senza(d.tolti, yt).concat(yt); }, "Musica: tolto un brano")
    .then(function(){ chiudi(); M.avviso("Tolto dal catalogo."); }).catch(function(){ libera("Non sono riuscito a toglierlo: riprova."); });
}
function segna(p, stato){
  return M.modifica(M.TOK_M, "gruppo", "musica.json", function(d){
    (d.proposte || []).forEach(function(x){ if(x.id === p.id) x.stato = stato; });
  }, "Musica: proposta " + (stato === "aggiunta" ? "aggiunta al catalogo" : "scartata")).then(function(){ p.stato = stato; disegnaMaster(); });
}
function aggiungi(p, bt){
  var tags = (p._tag || p.tag).slice(); if(!tags.length){ M.avviso("Scegli almeno un tag prima di aggiungerlo."); return; }
  bt.disabled = true; bt.textContent = "Aggiungo…";
  prepara(p.yt, p.da_s, tags, p.titolo).then(function(b){ return nelCatalogo(b, PG[p.da] || p.da); })
    .then(function(dove){ return segna(p, "aggiunta").then(function(){ M.avviso(esito(dove)); }); })
    .catch(function(e){ bt.disabled = false; bt.textContent = "✔ Aggiungi al catalogo"; M.avviso(e === "manca" ? "YouTube non trova più questo video." : "Non sono riuscito ad aggiungerlo: riprova."); });
}
function scarta(p, bt){
  bt.disabled = true;
  segna(p, "scartata").catch(function(){ bt.disabled = false; M.avviso("Non sono riuscito a scartarla: riprova."); });
}

/* le proposte arrivano con la lettura di musica.json fatta da musica.js */
M.proposte = function(L){
  var vecchi = {}; PROPOSTE.forEach(function(p){ if(p._tag) vecchi[p.id] = p._tag; });
  PROPOSTE = L.filter(function(p){ return p && /^[\w-]{11}$/.test(p.yt); }).map(function(p){ return Object.assign({}, p, { tag: Array.isArray(p.tag) ? p.tag : [] }, vecchi[p.id] ? { _tag: vecchi[p.id] } : {}); });
  if(!M.MASTER){ disegnaMie(); return; }
  if(!(document.activeElement && box.contains(document.activeElement) && document.activeElement.tagName === "INPUT")) disegnaMaster();   /* sta scrivendo un tag: aspetto */
};
if(M.arrivate) M.proposte(M.arrivate);
})();
