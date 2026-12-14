/* I brani della campagna — li modifica il Master.
   Ogni brano: "yt" = il codice del video YouTube (quello dopo watch?v=), "tag" = luoghi e momenti in cui lo consiglio.
   Titolo e copertina il sito li scarica da solo da YouTube. Per correggere un titolo si può aggiungere "titolo": "…".
   "da": secondi da cui far partire il video (es. da: 237).
   Se un giorno trovo il brano preciso su Spotify o Tidal si può aggiungere "spotify": "link" e "tidal": "link";
   altrimenti il sito apre la ricerca del titolo su Spotify e su Tidal.
   I tag riconosciuti come LUOGHI e come MOMENTI sono negli elenchi qui sotto; un tag nuovo va aggiunto lì. */
var LUOGHI = ["Ramsgate", "Taverna", "Glaciale", "Ardente", "Folgorante", "Terrestre", "Radiante", "Oscure", "Maelstrom", "Nave"];
var MOMENTI = ["Combattimento", "Sfida", "Avvincente", "Solenne", "Mistero", "Paura", "Soppiatto", "Tranquillità"];
/* prima ondata, 14 dicembre 2026 */
var BRANI = [
  { yt: "Tpfp5_5Xjms", tag: ["Ramsgate", "Tranquillità"] },
  { yt: "YVfmPPlNYgA", tag: ["Combattimento"] },
  { yt: "gHyQ6xicevg", tag: ["Mistero"] },
  { yt: "t5kTSFMhbGc", tag: ["Solenne"] },
  { yt: "hSm6_VZuyok", tag: ["Combattimento"] },
  { yt: "3IHTlHIRfVM", tag: ["Combattimento"] },
  { yt: "84xfVKnb-UA", tag: ["Sfida", "Avvincente"] },
  { yt: "Fp4iYfYgM_Q", tag: ["Oscure"] },
  { yt: "LeScjOTYl7g", tag: ["Combattimento"] },
  { yt: "TZ8QvI_6mZM", tag: ["Tranquillità"] },
  { yt: "p1dp-1t2A_4", tag: ["Oscure", "Mistero"] },
  { yt: "5bJmW1tKzN4", tag: ["Avvincente"] },
  { yt: "TDTeUimEyUA", tag: ["Solenne"] },
  { yt: "njf2TowOSmY", tag: ["Oscure", "Folgorante", "Glaciale"] },
  { yt: "U-ivlJ34hUw", tag: ["Combattimento", "Solenne", "Avvincente"] },
  { yt: "ITyJ9EQLlNo", tag: ["Mistero", "Paura"] },
  { yt: "uNR2yc_aZpY", tag: ["Solenne", "Glaciale"] },
  { yt: "PF0FtsC-C4Q", tag: ["Oscure"] },
  { yt: "zkWwBxUIo0g", tag: ["Combattimento"] },
  { yt: "ziGXocpU5do", tag: ["Paura"] },
  { yt: "Ff7P91YRP7U", tag: ["Combattimento", "Solenne"] },
  { yt: "9FVWaOVA6Xg", tag: ["Solenne", "Paura"] },
  { yt: "j2tgsSp583U", tag: ["Oscure", "Glaciale", "Folgorante", "Paura"] },
  { yt: "IRiIc4ZWHHw", tag: ["Combattimento"] },
  /* seconda ondata, 14 dicembre 2026 */
  { yt: "O3DGGy9eHFQ", tag: ["Tranquillità"] },
  { yt: "x3skYa2i6Bg", tag: ["Taverna"] },
  { yt: "8u9ZC8WLIiU", tag: ["Ramsgate", "Terrestre", "Tranquillità"], da: 237 },
  { yt: "tr0dCcSM1q0", tag: ["Avvincente"] },
  { yt: "0TX78g2ZAZM", tag: ["Folgorante", "Paura"] },
  { yt: "sphRvyNAVOU", tag: ["Soppiatto"] },
  { yt: "HvYrg2JGwSQ", tag: ["Avvincente", "Soppiatto"] },
  { yt: "ty0CIZISvr0", tag: ["Soppiatto", "Paura"] },
  { yt: "irnSaMbsb4w", tag: ["Soppiatto", "Paura"] }
];
