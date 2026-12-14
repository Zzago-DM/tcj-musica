/* Musica della campagna — proposte dei player al Master
   - Un player (con il suo token della campagna su questo dispositivo) incolla il link di un video di YouTube,
     sceglie i tag tra quelli che ci sono o ne scrive di nuovi, e lo manda al Master. La proposta va in
     Zzago-DM/gruppo › musica.json › proposte, e al Master arriva anche un messaggio privato (la ✉ del sito).
   - Il Master (token del Master) vede le proposte in cima: le ascolta, sistema i tag e le aggiunge al catalogo
     o le scarta. Un brano aggiunto va in dati/aggiunti.json di questo sito (lo vedono tutti) se il token del
     Master può scrivere qui; altrimenti in musica.json › aggiunti (lo vedono i dispositivi con un token).
   - Il player vede lo stato delle sue proposte: in attesa, aggiunta, scartata.
   - Il Master, con «＋ Aggiungi un brano», mette un brano direttamente nel catalogo, con i suoi tag.
   Il pulsante sta accanto alla ricerca; il modulo si apre in una finestra. */
(function(){
"use strict";
if(!window.TCJM) return;
var M = window.TCJM, esc = M.esc, $ = function(id){ return document.getElementById(id); };
var OWNER = "Zzago-DM", API = "https://api.github.com/repos/";
var PG = { athena: "Athena", panlan: "Pan Lan", asonnes: "Asonnes" };
var TOK_M = M.MASTER ? (M.leggiJ("tcjgh_master").token || "") : "";
var IO = "", TOK_IO = "";
if(!M.MASTER) Object.keys(PG).some(function(k){ var s = M.leggiJ("tcjgh_" + k); if(s.token && s.repo){ IO = k; TOK_IO = s.token; return true; } });
/* senza token il pulsante c'è lo stesso, ma spiega come fare */

/* ---------- GitHub (qualsiasi repository) ---------- */
function gh(tok, metodo, repo, file, corpo){
  var h = { "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Authorization": "Bearer " + tok };
  if(corpo) h["Content-Type"] = "application/json";
  return fetch(API + repo + "/contents/" + file + (metodo === "GET" ? "?_=" + Date.now().toString(36) : ""), { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
}
function modifica(tok, repo, file, fn, msg, tent){
  tent = tent || 0;
  return gh(tok, "GET", repo, file).then(function(r){
    if(r.status === 404) return { d: {}, sha: null };
    if(!r.ok) throw r;
    return r.json().then(function(j){ var d = {}; try { d = JSON.parse(M.b64d(j.content || "")); } catch(_){} return { d: d, sha: j.sha }; });
  }).then(function(o){
    var d = o.d && typeof o.d === "object" ? o.d : {};
    if(fn(d) === false) return d;
    d.app = "the-careless-journey"; d.agg = new Date().toISOString();
    var corpo = { message: msg, content: M.b64e(JSON.stringify(d, null, 1)) }; if(o.sha) corpo.sha = o.sha;
    return gh(tok, "PUT", repo, file, corpo).then(function(r){
      if((r.status === 409 || r.status === 422) && tent < 4) return new Promise(function(ok){ setTimeout(ok, 400 + tent * 400); }).then(function(){ return modifica(tok, repo, file, fn, msg, tent + 1); });
      if(!r.ok) throw r;
      return d;
    });
  });
}
function nuovoId(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
/* dal link di YouTube: codice del video ed eventuale secondo di partenza */
function leggiLink(u){
  u = String(u || "").trim();
  var m = u.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([A-Za-z0-9_-]{11})/);
  if(!m) return null;
  var t = u.match(/[?&]t=(\d+)/);
  return { yt: m[1], da: t ? +t[1] : 0 };
}
function pulisciTag(t){ t = String(t || "").trim().replace(/\s+/g, " "); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }

/* ---------- la sezione ---------- */
var box = document.createElement("section");
box.className = "prop"; box.id = "proposte";
var dopo = $("ora"); dopo.parentNode.insertBefore(box, dopo.nextSibling);
var PROPOSTE = [], scelteTag = [];

function chipTag(tutti, scelti, attr){
  return tutti.map(function(t){ var on = scelti.indexOf(t) >= 0; return '<button type="button" class="ch' + (on ? " on" : "") + '" ' + attr + '="' + esc(t) + '" aria-pressed="' + on + '">' + esc(t) + '</button>'; }).join("");
}

/* ---------- la finestra per proporre (player) o aggiungere (Master) ---------- */
var bott = document.createElement("button");
bott.type = "button"; bott.className = "prop-apri"; bott.textContent = M.MASTER ? "＋ Aggiungi un brano" : "＋ Consiglia un brano";
document.querySelector(".cerca-riga").appendChild(bott);
var ov = document.createElement("div");
ov.className = "prop-ov"; ov.hidden = true; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", bott.textContent.slice(2));
document.body.appendChild(ov);
function apri(){ disegnaForm(); ov.hidden = false; requestAnimationFrame(function(){ ov.classList.add("on"); var i = $("prop-link"); if(i) i.focus(); }); }
function chiudi(){ ov.classList.remove("on"); setTimeout(function(){ ov.hidden = true; }, 200); bott.focus(); }
bott.addEventListener("click", apri);
ov.addEventListener("click", function(e){ if(e.target === ov || e.target.closest(".prop-x")) chiudi(); });
document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !ov.hidden) chiudi(); });
function disegnaForm(){
  var testa = '<div class="prop-fin"><div class="prop-ft"><span>' + (M.MASTER ? "🎵 Aggiungi un brano al catalogo" : "🎵 Consiglia un brano al Master") + '</span><button type="button" class="prop-x" aria-label="Chiudi">✕</button></div>';
  if(!M.MASTER && !IO){
    ov.innerHTML = testa + '<p class="prop-nota-t">Per consigliare un brano serve il tuo accesso alla campagna su questo dispositivo: apri il sito della campagna, entra nella tua Area dello Slayer con il tuo codice e poi torna qui.</p></div>';
    return;
  }
  var mie = M.MASTER ? [] : PROPOSTE.filter(function(p){ return p.da === IO; }).slice(-6).reverse();
  var stato = { attesa: "⏳ in attesa", aggiunta: "✔ aggiunta al catalogo", scartata: "✕ non aggiunta" };
  ov.innerHTML = testa + '<div class="prop-form"><label>Link del video di YouTube<input type="url" id="prop-link" placeholder="https://www.youtube.com/watch?v=…" autocomplete="off"></label>'
    + '<div class="prop-l">' + (M.MASTER ? "Tag del brano" : "Per quando lo consigli? Scegli i tag che vuoi") + '</div><div class="prop-tags" id="prop-tags">' + chipTag(M.tuttiTag(), scelteTag, "data-pt") + '</div>'
    + '<label>Tag nuovi <small>(separati da una virgola, es. Inseguimento, Festa)</small><input type="text" id="prop-nuovi" autocomplete="off"></label>'
    + (M.MASTER ? "" : '<label>Una nota per il Master <small>(facoltativa)</small><input type="text" id="prop-nota" maxlength="200" autocomplete="off"></label>')
    + '<button type="button" class="prop-invia" id="prop-invia">' + (M.MASTER ? "Aggiungi al catalogo" : "Invia al Master") + '</button><span class="prop-msg" id="prop-msg"></span></div>'
    + (mie.length ? '<div class="prop-l">Le tue proposte</div><ul class="prop-mie">' + mie.map(function(p){
        return '<li><a href="https://www.youtube.com/watch?v=' + esc(p.yt) + '" target="_blank" rel="noopener">' + esc(p.titolo || M.titolo(p.yt) || p.yt) + '</a> <span class="prop-st st-' + esc(p.stato || "attesa") + '">' + (stato[p.stato] || stato.attesa) + '</span></li>';
      }).join("") + '</ul>' : "")
    + '</div>';
}
/* il Master: le proposte in attesa */
function disegnaMaster(){
  var att = PROPOSTE.filter(function(p){ return !p.stato || p.stato === "attesa"; });
  if(!att.length){ box.innerHTML = ""; box.hidden = true; return; }
  box.hidden = false;
  var tutti = M.tuttiTag();
  box.innerHTML = '<div class="prop-box prop-master"><div class="prop-tit">📬 Proposte dei player <span class="prop-n">' + att.length + '</span></div>'
    + att.map(function(p){
        var tags = (p._tag || p.tag || []), extra = tags.filter(function(t){ return tutti.indexOf(t) < 0; });
        return '<div class="prop-card" data-id="' + esc(p.id) + '">'
          + '<a class="prop-cop" href="https://www.youtube.com/watch?v=' + esc(p.yt) + (p.da_s ? "&t=" + p.da_s + "s" : "") + '" target="_blank" rel="noopener" style="background-image:url(https://i.ytimg.com/vi/' + esc(p.yt) + '/mqdefault.jpg)" aria-label="Ascolta"></a>'
          + '<div class="prop-info"><div class="prop-chi">Da <b>' + esc(PG[p.da] || p.da) + '</b>' + (p.nota ? ' · <i>«' + esc(p.nota) + '»</i>' : "") + '</div>'
          + '<div class="prop-tit2">' + esc(p.titolo || M.titolo(p.yt) || "Brano proposto") + '</div>'
          + '<div class="prop-tags">' + chipTag(tutti.concat(extra), tags, "data-mt") + '</div>'
          + '<input type="text" class="prop-agg" placeholder="Aggiungi tag nuovi, separati da virgola" autocomplete="off">'
          + '<div class="prop-az"><a class="l-yt" href="https://www.youtube.com/watch?v=' + esc(p.yt) + (p.da_s ? "&t=" + p.da_s + "s" : "") + '" target="_blank" rel="noopener">▶ Ascolta</a>'
          + '<button type="button" class="l-cons" data-ok="' + esc(p.id) + '">✔ Aggiungi al catalogo</button>'
          + '<button type="button" class="prop-no" data-no="' + esc(p.id) + '">✕ Scarta</button></div></div></div>';
      }).join("") + '</div>';
}
function disegnaSez(){ if(M.MASTER) disegnaMaster(); else box.hidden = true; if(!ov.hidden && !M.MASTER) disegnaForm(); }

/* ---------- azioni ---------- */
ov.addEventListener("click", function(e){
  var pt = e.target.closest("[data-pt]");
  if(pt){ var t = pt.getAttribute("data-pt"), i = scelteTag.indexOf(t); if(i >= 0) scelteTag.splice(i, 1); else scelteTag.push(t); pt.classList.toggle("on", i < 0); pt.setAttribute("aria-pressed", i < 0); return; }
  if(e.target.closest("#prop-invia")){ if(M.MASTER) aggiungiDiretto(); else invia(); }
});
box.addEventListener("click", function(e){
  var mt = e.target.closest("[data-mt]");
  if(mt){ var c = mt.closest(".prop-card"), p = trova(c.getAttribute("data-id")); if(!p) return;
    p._tag = (p._tag || (p.tag || []).slice()); var x = mt.getAttribute("data-mt"), j = p._tag.indexOf(x);
    if(j >= 0) p._tag.splice(j, 1); else p._tag.push(x); mt.classList.toggle("on", j < 0); mt.setAttribute("aria-pressed", j < 0); return; }
  var ok = e.target.closest("[data-ok]"); if(ok){ aggiungi(ok.getAttribute("data-ok"), ok); return; }
  var no = e.target.closest("[data-no]"); if(no){ scarta(no.getAttribute("data-no"), no); }
});
box.addEventListener("change", function(e){
  if(!e.target.classList.contains("prop-agg")) return;
  var c = e.target.closest(".prop-card"), p = trova(c.getAttribute("data-id")); if(!p) return;
  p._tag = (p._tag || (p.tag || []).slice());
  e.target.value.split(",").map(pulisciTag).filter(Boolean).forEach(function(t){ if(p._tag.indexOf(t) < 0) p._tag.push(t); });
  disegnaMaster();
});
function trova(id){ return PROPOSTE.filter(function(p){ return p.id === id; })[0]; }
function msg(t, err){ var m = $("prop-msg"); if(m){ m.textContent = t; m.classList.toggle("err", !!err); } }

function invia(){
  var l = leggiLink($("prop-link").value);
  if(!l){ msg("Incolla il link di un video di YouTube.", true); return; }
  var tags = scelteTag.slice();
  $("prop-nuovi").value.split(",").map(pulisciTag).filter(Boolean).forEach(function(t){ if(tags.indexOf(t) < 0) tags.push(t); });
  var nota = ($("prop-nota") ? $("prop-nota").value : "").trim().slice(0, 200), bt = $("prop-invia");
  bt.disabled = true; bt.textContent = "Invio…"; msg("");
  var p = { id: nuovoId(), da: IO, yt: l.yt, da_s: l.da || undefined, tag: tags, nota: nota || undefined, titolo: M.titolo(l.yt) || undefined, t: Date.now(), stato: "attesa" };
  /* il titolo, se il sito non lo sa ancora, lo chiedo a YouTube prima di mandarla */
  (p.titolo ? Promise.resolve() : fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + l.yt)).then(function(r){ return r.json(); }).then(function(d){ if(d && d.title) p.titolo = d.title; }).catch(function(){}))
  .then(function(){
    return modifica(TOK_IO, OWNER + "/gruppo", "musica.json", function(d){
      var L = Array.isArray(d.proposte) ? d.proposte : [];
      if(L.some(function(x){ return x.yt === p.yt && (!x.stato || x.stato === "attesa"); })) return false;   /* già proposto e in attesa */
      L.push(JSON.parse(JSON.stringify(p))); d.proposte = L.slice(-60); d.tipo = "musica";
    }, "Musica: " + (PG[IO] || IO) + " propone un brano");
  })
  .then(function(){
    /* un messaggio privato al Master, così lo vede dalla ✉ del sito della campagna */
    var url = "https://www.youtube.com/watch?v=" + p.yt + (p.da_s ? "&t=" + p.da_s + "s" : "");
    return modifica(TOK_IO, OWNER + "/tcj-" + IO, "messaggi.json", function(d){
      var m = Array.isArray(d.m) ? d.m : [];
      m.push({ id: nuovoId(), da: IO, t: Date.now(), x: "🎵 Ti propongo un brano: " + (p.titolo || "") + "\n" + url + (tags.length ? "\nTag: " + tags.join(", ") : "") + (nota ? "\n«" + nota + "»" : "") });
      if(m.length > 80) m = m.slice(-80);
      d.m = m; d.tipo = "messaggi";
    }, "Messaggio di " + (PG[IO] || IO) + ": proposta di un brano").catch(function(){});
  })
  .then(function(){
    PROPOSTE.push(p); scelteTag = []; disegnaForm(); msg("Mandato al Master. Grazie!");
  })
  .catch(function(){ bt.disabled = false; bt.textContent = "Invia al Master"; msg("Non sono riuscito a mandarlo: controlla la connessione e riprova.", true); });
}

function segna(id, stato){
  return modifica(TOK_M, OWNER + "/gruppo", "musica.json", function(d){
    (d.proposte || []).forEach(function(x){ if(x.id === id) x.stato = stato; });
  }, "Musica: proposta " + (stato === "aggiunta" ? "aggiunta al catalogo" : "scartata"));
}
/* scrive un brano nel catalogo: prima nel file pubblico di questo sito, se non si può in quello del gruppo */
function nelCatalogo(brano, perChi){
  return modifica(TOK_M, OWNER + "/tcj-musica", "dati/aggiunti.json", function(d){
    var L = Array.isArray(d.brani) ? d.brani : [];
    if(!L.some(function(x){ return x.yt === brano.yt; })) L.push(brano);
    d.brani = L; d.tipo = "brani aggiunti";
  }, "Musica: aggiunto un brano" + (perChi ? " proposto da " + perChi : "")).then(function(){ return "pubblico"; }, function(){
    return modifica(TOK_M, OWNER + "/gruppo", "musica.json", function(d){
      var L = Array.isArray(d.aggiunti) ? d.aggiunti : [];
      if(!L.some(function(x){ return x.yt === brano.yt; })) L.push(brano);
      d.aggiunti = L;
    }, "Musica: aggiunto un brano" + (perChi ? " proposto da " + perChi : "")).then(function(){ return "gruppo"; });
  });
}
function aggiungiDiretto(){
  var l = leggiLink($("prop-link").value);
  if(!l){ msg("Incolla il link di un video di YouTube.", true); return; }
  var tags = scelteTag.slice();
  $("prop-nuovi").value.split(",").map(pulisciTag).filter(Boolean).forEach(function(t){ if(tags.indexOf(t) < 0) tags.push(t); });
  if(!tags.length){ msg("Scegli almeno un tag.", true); return; }
  if(window.BRANI && BRANI.some(function(x){ return x.yt === l.yt; })){ msg("Questo brano è già nel catalogo.", true); return; }
  var brano = { yt: l.yt, tag: tags }; if(l.da) brano.da = l.da;
  var bt = $("prop-invia"); bt.disabled = true; bt.textContent = "Aggiungo…"; msg("");
  nelCatalogo(brano).then(function(dove){
    M.unisci([brano]); scelteTag = []; disegnaForm();
    msg(dove === "pubblico" ? "Aggiunto al catalogo." : "Aggiunto: per ora lo vede solo chi ha un token della campagna.");
  }).catch(function(){ bt.disabled = false; bt.textContent = "Aggiungi al catalogo"; msg("Non sono riuscito ad aggiungerlo: riprova.", true); });
}
function aggiungi(id, bt){
  var p = trova(id); if(!p) return;
  var tags = (p._tag || p.tag || []).slice();
  if(!tags.length){ M.avviso("Scegli almeno un tag prima di aggiungerlo."); return; }
  var brano = { yt: p.yt, tag: tags }; if(p.da_s) brano.da = p.da_s;
  bt.disabled = true; bt.textContent = "Aggiungo…";
  nelCatalogo(brano, PG[p.da] || p.da).then(function(dove){
    return segna(id, "aggiunta").then(function(){
      p.stato = "aggiunta"; M.unisci([brano]); disegnaMaster();
      M.avviso(dove === "pubblico" ? "Aggiunto al catalogo." : "Aggiunto: per ora lo vede solo chi ha un token della campagna.");
    });
  }).catch(function(){ bt.disabled = false; bt.textContent = "✔ Aggiungi al catalogo"; M.avviso("Non sono riuscito ad aggiungerlo: riprova."); });
}
function scarta(id, bt){
  var p = trova(id); if(!p) return;
  bt.disabled = true;
  segna(id, "scartata").then(function(){ p.stato = "scartata"; disegnaMaster(); }).catch(function(){ bt.disabled = false; M.avviso("Non sono riuscito a scartarla: riprova."); });
}

/* le proposte arrivano con la lettura periodica di musica.json fatta da musica.js */
M.proposte = function(L){
  /* tengo i tag che il Master sta sistemando a mano */
  var vecchi = {}; PROPOSTE.forEach(function(p){ if(p._tag) vecchi[p.id] = p._tag; });
  PROPOSTE = L.map(function(p){ var c = JSON.parse(JSON.stringify(p)); if(vecchi[c.id]) c._tag = vecchi[c.id]; return c; });
  var attivo = document.activeElement && box.contains(document.activeElement) && /INPUT/.test(document.activeElement.tagName);
  if(!attivo) disegnaSez();
};
disegnaSez();
})();
