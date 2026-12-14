/* Musica della campagna · The Careless Journey
   I brani stanno in dati/brani.js. Titolo, canale e copertina arrivano da YouTube a ogni apertura
   (servizio noembed.com, il dispositivo se li ricorda). Spotify e Tidal: link preciso se scritto in brani.js,
   altrimenti la ricerca del titolo su quel servizio. */
(function(){
"use strict";
var $ = function(id){ return document.getElementById(id); };
var scelti = { luogo: [], momento: [] };
var info = {};
var CACHE = "tcj-musica-titoli";
try { info = JSON.parse(localStorage.getItem(CACHE) || "{}") || {}; } catch(_){ info = {}; }
function salvaCache(){ try { localStorage.setItem(CACHE, JSON.stringify(info)); } catch(_){} }
function esc(t){ var d = document.createElement("div"); d.textContent = t == null ? "" : String(t); return d.innerHTML; }
function piano(t){ return String(t || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
function titolo(b){ return b.titolo || (info[b.yt] && info[b.yt].t) || "Brano in caricamento…"; }
function canale(b){ return (info[b.yt] && info[b.yt].c) || ""; }
/* per le ricerche su Spotify e Tidal tolgo le aggiunte tipiche dei titoli di YouTube */
function perCercare(b){
  return titolo(b).replace(/\s*[\(\[][^\)\]]*[\)\]]/g, " ").replace(/\b(official|video|audio|lyrics?|hd|4k|ost|soundtrack|extended|version)\b/gi, " ")
    .replace(/[|•–—\-]+/g, " ").replace(/\s+/g, " ").trim();
}

/* i filtri: solo i tag usati davvero; si ricostruiscono quando arrivano brani nuovi */
function usati(elenco){ return elenco.filter(function(t){ return BRANI.some(function(b){ return b.tag.indexOf(t) >= 0; }); }); }
function tuttiTag(){ var L = []; BRANI.forEach(function(b){ b.tag.forEach(function(t){ if(L.indexOf(t) < 0) L.push(t); }); }); return L; }
function bottoni(box, elenco, tipo){
  [].forEach.call(box.querySelectorAll(".ch"), function(x){ x.remove(); });
  usati(elenco).forEach(function(t){
    var on = scelti[tipo].indexOf(t) >= 0;
    var b = document.createElement("button"); b.type = "button"; b.className = "ch" + (on ? " on" : ""); b.textContent = t; b.dataset.v = t;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.addEventListener("click", function(){
      var L = scelti[tipo], i = L.indexOf(t);
      if(i >= 0) L.splice(i, 1); else L.push(t);
      b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0 ? "true" : "false");
      disegna(); scriviIndirizzo();
    });
    box.appendChild(b);
  });
}
/* un tag che non è né luogo né momento (es. uno nuovo proposto da un player) finisce tra i momenti, così non si perde */
function filtri(){
  var extra = tuttiTag().filter(function(t){ return LUOGHI.indexOf(t) < 0 && MOMENTI.indexOf(t) < 0; });
  bottoni($("f-luoghi"), LUOGHI, "luogo");
  bottoni($("f-momenti"), MOMENTI.concat(extra), "momento");
}
filtri();

/* adatto = ha almeno uno dei luoghi scelti (se ne ho scelti) E almeno uno dei momenti scelti (se ne ho scelti) */
function adatto(b){
  var ok = true;
  if(scelti.luogo.length) ok = scelti.luogo.some(function(t){ return b.tag.indexOf(t) >= 0; });
  if(ok && scelti.momento.length) ok = scelti.momento.some(function(t){ return b.tag.indexOf(t) >= 0; });
  return ok;
}
function carta(b, colorata){
  var q = encodeURIComponent(perCercare(b)), url = "https://www.youtube.com/watch?v=" + b.yt + (b.da ? "&t=" + b.da + "s" : "");
  var sp = b.spotify || ("https://open.spotify.com/search/" + q), td = b.tidal || ("https://listen.tidal.com/search?q=" + q);
  var tags = b.tag.map(function(t){ var si = scelti.luogo.indexOf(t) >= 0 || scelti.momento.indexOf(t) >= 0; return '<span class="tag' + (si ? " si" : "") + '">' + esc(t) + '</span>'; }).join("");
  return '<article class="brano' + (colorata ? " consigliato" : "") + '" data-yt="' + b.yt + '">'
    + '<a class="cop" href="' + url + '" target="_blank" rel="noopener" aria-label="Apri su YouTube: ' + esc(titolo(b)) + '" style="background-image:url(https://i.ytimg.com/vi/' + b.yt + '/mqdefault.jpg)"></a>'
    + '<div class="info"><div class="tit">' + esc(titolo(b)) + '</div>' + (canale(b) ? '<div class="can">' + esc(canale(b)) + '</div>' : "")
    + '<div class="tags">' + tags + '</div>'
    + '<div class="link"><a class="l-yt" href="' + url + '" target="_blank" rel="noopener">▶ YouTube</a>'
    + '<a class="l-sp" href="' + sp + '" target="_blank" rel="noopener" title="' + (b.spotify ? "Apri su Spotify" : "Cerca su Spotify") + '">Spotify</a>'
    + '<a class="l-td" href="' + td + '" target="_blank" rel="noopener" title="' + (b.tidal ? "Apri su Tidal" : "Cerca su Tidal") + '">Tidal</a>'
    + (MASTER ? '<button type="button" class="l-cons' + (ORA && ORA.yt === b.yt ? " on" : "") + '" data-cons="' + b.yt + '" title="Consiglialo ora a tutti: compare in cima qui e nella chat di gruppo">📣 Consiglia ora a tutti</button>' : "")
    + '</div>'
    + '</div></article>';
}
function disegnaOra(){
  var box = $("ora"), b = ORA && BRANI.filter(function(x){ return x.yt === ORA.yt; })[0];
  if(!b){ box.hidden = true; return; }
  box.hidden = false; $("ora-togli").hidden = !MASTER;
  $("ora-brano").innerHTML = carta(b, true);
}
function disegna(){
  disegnaOra();
  var c = piano($("cerca").value.trim()), filtro = scelti.luogo.length || scelti.momento.length;
  var vis = BRANI.filter(function(b){ return !c || piano(titolo(b) + " " + canale(b) + " " + b.tag.join(" ")).indexOf(c) >= 0; });
  var si = vis.filter(adatto), no = filtro ? vis.filter(function(b){ return !adatto(b); }) : [];
  $("consigliati").innerHTML = si.map(function(b){ return carta(b, filtro); }).join("");
  $("altri").innerHTML = no.map(function(b){ return carta(b, false); }).join("");
  $("t-consigliati").hidden = !filtro || !si.length;
  $("t-altri").hidden = !no.length;
  $("vuoto").hidden = vis.length > 0;
  $("conta").textContent = filtro ? si.length + " consigliati su " + vis.length : vis.length + " brani";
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
(function(){
  var q = new URLSearchParams(location.search);
  function prendi(k, tipo, box){
    (q.get(k) || "").split(",").filter(Boolean).forEach(function(t){
      var b = box.querySelector('.ch[data-v="' + t.replace(/"/g, "") + '"]'); if(!b) return;
      scelti[tipo].push(t); b.classList.add("on"); b.setAttribute("aria-pressed", "true");
    });
  }
  prendi("dove", "luogo", $("f-luoghi")); prendi("momento", "momento", $("f-momenti"));
  if(q.get("cerca")) $("cerca").value = q.get("cerca");
})();
disegna();

/* ---------- il brano consigliato ora dal Master ----------
   Sta nel repository privato del gruppo (Zzago-DM/gruppo, file musica.json: { ora: { yt, titolo, t } }).
   Lo leggono i dispositivi che hanno un token della campagna (quello del Master o di un giocatore, salvato dal sito
   della campagna: i siti zzago-dm.github.io condividono la memoria del browser). Lo scrive solo il Master, che
   con «📣 Consiglia» manda anche il brano nella chat di gruppo del sito. */
var GRUPPO = "https://api.github.com/repos/Zzago-DM/gruppo/contents/";
function leggiJ(k){ try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch(_){ return {}; } }
var TOK_M = leggiJ("tcjgh_master").token || "", MASTER = !!TOK_M;
function tokLettura(){ if(TOK_M) return TOK_M; var L = ["athena", "panlan", "asonnes"]; for(var i = 0; i < L.length; i++){ var s = leggiJ("tcjgh_" + L[i]); if(s.token) return s.token; } return ""; }
var ORA = null, etagOra = null;
function gh(tok, metodo, file, corpo, extra){
  var h = { "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Authorization": "Bearer " + tok };
  if(corpo) h["Content-Type"] = "application/json";
  if(extra) Object.keys(extra).forEach(function(k){ h[k] = extra[k]; });
  return fetch(GRUPPO + file + (metodo === "GET" ? "?_=" + Date.now().toString(36) : ""), { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
}
function b64e(t){ var by = new TextEncoder().encode(t), bin = ""; for(var i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); }
function b64d(b){ var bin = atob(String(b).replace(/\s/g, "")), by = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return new TextDecoder().decode(by); }
function leggiOra(){
  var tok = tokLettura(); if(!tok || document.hidden) return;
  var ex = { "Accept": "application/vnd.github.raw+json" }; if(etagOra) ex["If-None-Match"] = etagOra;
  gh(tok, "GET", "musica.json", null, ex).then(function(r){
    if(r.status === 304) return;
    if(r.status === 404){ if(ORA){ ORA = null; disegna(); } return; }
    if(!r.ok) return;
    etagOra = r.headers.get("ETag");
    return r.json().then(function(d){
      if(d && Array.isArray(d.aggiunti)) unisci(d.aggiunti);
      if(window.TCJM && TCJM.proposte) TCJM.proposte(d && Array.isArray(d.proposte) ? d.proposte : []);
      var n = d && d.ora && d.ora.yt ? d.ora : null; if(JSON.stringify(n) !== JSON.stringify(ORA)){ ORA = n; disegna(); }
    });
  }).catch(function(){});
}
/* legge, cambia e salva un file del gruppo (riprova se qualcun altro l'ha appena cambiato) */
function modifica(file, fn, msg, tent){
  tent = tent || 0;
  return gh(TOK_M, "GET", file).then(function(r){
    if(r.status === 404) return { d: {}, sha: null };
    if(!r.ok) throw r;
    return r.json().then(function(j){ var d = {}; try { d = JSON.parse(b64d(j.content || "")); } catch(_){} return { d: d, sha: j.sha }; });
  }).then(function(o){
    var d = o.d && typeof o.d === "object" ? o.d : {};
    fn(d); d.app = "the-careless-journey"; d.agg = new Date().toISOString();
    var corpo = { message: msg, content: b64e(JSON.stringify(d)) }; if(o.sha) corpo.sha = o.sha;
    return gh(TOK_M, "PUT", file, corpo).then(function(r){
      if((r.status === 409 || r.status === 422) && tent < 4) return new Promise(function(ok){ setTimeout(ok, 400 + tent * 400); }).then(function(){ return modifica(file, fn, msg, tent + 1); });
      if(!r.ok) throw r;
    });
  });
}
function consiglia(yt, bottone){
  var b = BRANI.filter(function(x){ return x.yt === yt; })[0]; if(!b || !MASTER) return;
  var url = "https://www.youtube.com/watch?v=" + b.yt + (b.da ? "&t=" + b.da + "s" : ""), tit = b.titolo || (info[b.yt] && info[b.yt].t) || "Brano della campagna";
  if(bottone){ bottone.disabled = true; bottone.textContent = "Invio…"; }
  var ora = { yt: b.yt, titolo: tit, t: Date.now() };
  modifica("musica.json", function(d){ d.ora = ora; d.tipo = "musica"; }, "Musica: il Master consiglia " + tit)
    .then(function(){
      ORA = ora; etagOra = null; disegna();
      /* e nella chat di gruppo del sito, con copertina e link */
      return modifica("chat-gruppo.json", function(d){
        var m = Array.isArray(d.m) ? d.m : [];
        m.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), da: "master", t: Date.now(), x: "🎵 Brano consigliato: " + tit + "\n" + url, brano: { yt: b.yt, titolo: tit, url: url } });
        if(m.length > 80) m = m.slice(-80);
        d.m = m; d.tipo = "messaggi";
      }, "Chat di gruppo: brano consigliato dal Master");
    })
    .then(function(){ avviso("Consigliato a tutti: «" + tit + "»"); })
    .catch(function(){ avviso("Non sono riuscito a mandarlo: controlla la connessione e riprova."); disegna(); });
}
function togli(){
  if(!MASTER) return;
  modifica("musica.json", function(d){ d.ora = null; d.tipo = "musica"; }, "Musica: consiglio tolto")
    .then(function(){ ORA = null; etagOra = null; disegna(); }).catch(function(){ avviso("Non sono riuscito a togliere il consiglio."); });
}
function avviso(t){
  var a = document.createElement("div"); a.className = "avviso"; a.textContent = t; document.body.appendChild(a);
  setTimeout(function(){ a.classList.add("via"); }, 3500); setTimeout(function(){ a.remove(); }, 4200);
}
document.addEventListener("click", function(e){
  var c = e.target.closest("[data-cons]"); if(c){ consiglia(c.getAttribute("data-cons"), c); return; }
  if(e.target.closest("#ora-togli")) togli();
});
if(MASTER) disegna();   /* i pulsanti «📣 Consiglia» compaiono solo sul dispositivo del Master */

/* ---------- brani aggiunti dal Master dalle proposte dei player ----------
   Finiscono in dati/aggiunti.json di questo sito (li vedono tutti) se il token del Master può scrivere qui;
   altrimenti nel file del gruppo (musica.json › aggiunti), che vedono solo i dispositivi con un token. */
function unisci(L){
  var nuovi = 0;
  (L || []).forEach(function(b){ if(b && b.yt && Array.isArray(b.tag) && !BRANI.some(function(x){ return x.yt === b.yt; })){ BRANI.push(b); nuovi++; } });
  if(nuovi){ filtri(); disegna(); mancanti(); }
}
fetch("dati/aggiunti.json?_=" + Date.now().toString(36), { cache: "no-store" }).then(function(r){ return r.ok ? r.json() : null; }).then(function(d){ if(d) unisci(d.brani); }).catch(function(){});
window.TCJM = {
  MASTER: MASTER, tokLettura: tokLettura, leggiJ: leggiJ, gh: gh, modifica: modifica, b64e: b64e, b64d: b64d, esc: esc,
  unisci: unisci, tuttiTag: tuttiTag, avviso: avviso, titolo: function(yt){ return info[yt] && info[yt].t; }
};
if(tokLettura()){ leggiOra(); setInterval(leggiOra, 15000); document.addEventListener("visibilitychange", leggiOra); }

/* titoli e canali da YouTube, uno alla volta, solo per i brani che il dispositivo non conosce ancora */
var inCoda = {}, coda = [], girando = false;
function mancanti(){
  BRANI.forEach(function(b){ if(!b.titolo && !info[b.yt] && !inCoda[b.yt]){ inCoda[b.yt] = 1; coda.push(b); } });
  if(!girando) prossimo();
}
function prossimo(){
  var b = coda.shift(); if(!b){ girando = false; return; } girando = true;
  fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + b.yt))
    .then(function(r){ return r.json(); })
    .then(function(d){
      if(d && d.title){ info[b.yt] = { t: d.title, c: d.author_name || "" }; salvaCache(); }
      else info[b.yt] = { t: "Video non disponibile", c: "" };
    })
    .catch(function(){})
    .then(function(){ aggiornaCarta(b); setTimeout(prossimo, 120); });
}
mancanti();
function aggiornaCarta(b){
  [].forEach.call(document.querySelectorAll('.brano[data-yt="' + b.yt + '"]'), function(el){
    var tmp = document.createElement("div"); tmp.innerHTML = carta(b, el.classList.contains("consigliato"));
    el.replaceWith(tmp.firstChild);
  });
}
})();
