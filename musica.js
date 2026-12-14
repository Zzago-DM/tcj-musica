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

/* i filtri: solo i tag usati davvero */
function usati(elenco){ return elenco.filter(function(t){ return BRANI.some(function(b){ return b.tag.indexOf(t) >= 0; }); }); }
function bottoni(box, elenco, tipo){
  usati(elenco).forEach(function(t){
    var b = document.createElement("button"); b.type = "button"; b.className = "ch"; b.textContent = t; b.dataset.v = t;
    b.setAttribute("aria-pressed", "false");
    b.addEventListener("click", function(){
      var L = scelti[tipo], i = L.indexOf(t);
      if(i >= 0) L.splice(i, 1); else L.push(t);
      b.classList.toggle("on", i < 0); b.setAttribute("aria-pressed", i < 0 ? "true" : "false");
      disegna(); scriviIndirizzo();
    });
    box.appendChild(b);
  });
}
bottoni($("f-luoghi"), LUOGHI, "luogo");
bottoni($("f-momenti"), MOMENTI, "momento");
/* un tag che non è né luogo né momento finisce comunque tra i momenti, così non si perde */
var extra = [];
BRANI.forEach(function(b){ b.tag.forEach(function(t){ if(LUOGHI.indexOf(t) < 0 && MOMENTI.indexOf(t) < 0 && extra.indexOf(t) < 0) extra.push(t); }); });
if(extra.length){ MOMENTI = MOMENTI.concat(extra); bottoni($("f-momenti"), extra, "momento"); }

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
    + '<a class="l-td" href="' + td + '" target="_blank" rel="noopener" title="' + (b.tidal ? "Apri su Tidal" : "Cerca su Tidal") + '">Tidal</a></div>'
    + '</div></article>';
}
function disegna(){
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

/* titoli e canali da YouTube, uno alla volta, solo per i brani che il dispositivo non conosce ancora */
var mancano = BRANI.filter(function(b){ return !b.titolo && !info[b.yt]; });
(function prossimo(){
  var b = mancano.shift(); if(!b) return;
  fetch("https://noembed.com/embed?url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + b.yt))
    .then(function(r){ return r.json(); })
    .then(function(d){
      if(d && d.title){ info[b.yt] = { t: d.title, c: d.author_name || "" }; salvaCache(); }
      else info[b.yt] = { t: "Video non disponibile", c: "" };
    })
    .catch(function(){})
    .then(function(){ aggiornaCarta(b); setTimeout(prossimo, 120); });
})();
function aggiornaCarta(b){
  [].forEach.call(document.querySelectorAll('.brano[data-yt="' + b.yt + '"]'), function(el){
    var tmp = document.createElement("div"); tmp.innerHTML = carta(b, el.classList.contains("consigliato"));
    el.replaceWith(tmp.firstChild);
  });
}
})();
