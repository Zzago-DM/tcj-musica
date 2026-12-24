/* I brani della campagna — li modifica il Master.
   Ogni brano: "yt" = il codice del video YouTube (quello dopo watch?v=), "tag" = luoghi e momenti in cui lo consiglio.
   "titolo" e "canale" sono quelli di YouTube, scritti qui così il sito si apre già completo; se mancano li chiede lui a YouTube.
   Più comodo: dal sito, sul dispositivo del Master, «＋ Aggiungi un brano», «✎ Cambia tag» e «✕ Togli». Quelle modifiche
   finiscono in dati/aggiunti.json e valgono sopra a questo elenco.
   "da": secondi da cui far partire il video (es. da: 237).
   Se un giorno trovo il brano preciso su Spotify o Tidal si può aggiungere "spotify": "link" e "tidal": "link";
   altrimenti il sito apre la ricerca del titolo su Spotify e su Tidal.
   I tag riconosciuti come LUOGHI e come MOMENTI sono negli elenchi qui sotto; un tag nuovo va aggiunto lì. */
var LUOGHI = ["Ramsgate", "Taverna", "Glaciale", "Ardente", "Folgorante", "Terrestre", "Radiante", "Oscure", "Maelstrom", "Nave"];
var MOMENTI = ["Combattimento", "Sfida", "Avvincente", "Solenne", "Mistero", "Paura", "Soppiatto", "Tranquillità"];
/* prima ondata, 14 dicembre 2026 */
var BRANI = [
  { yt: "Tpfp5_5Xjms", titolo: "Blue Fields", canale: "Nobuo Uematsu - Topic", tag: ["Ramsgate", "Tranquillità"] },
  { yt: "YVfmPPlNYgA", titolo: "Don't be Afraid", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  { yt: "gHyQ6xicevg", titolo: "Find Your Way", canale: "Nobuo Uematsu - Topic", tag: ["Mistero"] },
  { yt: "t5kTSFMhbGc", titolo: "SeeD", canale: "Nobuo Uematsu - Topic", tag: ["Solenne"] },
  { yt: "hSm6_VZuyok", titolo: "Force Your Way", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  { yt: "3IHTlHIRfVM", titolo: "Never Look Back", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  { yt: "84xfVKnb-UA", titolo: "Shuffle or Boogie", canale: "Nobuo Uematsu - Topic", tag: ["Sfida", "Avvincente"] },
  { yt: "Fp4iYfYgM_Q", titolo: "Fear", canale: "Nobuo Uematsu - Topic", tag: ["Oscure"] },
  { yt: "LeScjOTYl7g", titolo: "The Man with the Machine Gun", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  { yt: "TZ8QvI_6mZM", titolo: "Roses and Wine", canale: "Nobuo Uematsu - Topic", tag: ["Tranquillità"] },
  { yt: "p1dp-1t2A_4", titolo: "Junction", canale: "Nobuo Uematsu - Topic", tag: ["Oscure", "Mistero"] },
  { yt: "5bJmW1tKzN4", titolo: "Timber Owls", canale: "Nobuo Uematsu - Topic", tag: ["Avvincente"] },
  { yt: "TDTeUimEyUA", titolo: "The Mission", canale: "Nobuo Uematsu - Topic", tag: ["Solenne"] },
  { yt: "njf2TowOSmY", titolo: "Martial Law", canale: "Nobuo Uematsu - Topic", tag: ["Oscure", "Folgorante", "Glaciale"] },
  { yt: "U-ivlJ34hUw", titolo: "Only a Plank Between One and Perdition", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento", "Solenne", "Avvincente"] },
  { yt: "ITyJ9EQLlNo", titolo: "SUCCESSION OF WITCHES", canale: "Nobuo Uematsu - Topic", tag: ["Mistero", "Paura"] },
  { yt: "uNR2yc_aZpY", titolo: "Galbadia GARDEN", canale: "Nobuo Uematsu - Topic", tag: ["Solenne", "Glaciale"] },
  { yt: "PF0FtsC-C4Q", titolo: "Under Her Control", canale: "Nobuo Uematsu - Topic", tag: ["Oscure"] },
  { yt: "zkWwBxUIo0g", titolo: "The Stage is Set", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  { yt: "ziGXocpU5do", titolo: "A Sacrifice", canale: "Nobuo Uematsu - Topic", tag: ["Paura"] },
  { yt: "Ff7P91YRP7U", titolo: "FITHOS LUSEC WECOS VINOSEC", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento", "Solenne"] },
  { yt: "9FVWaOVA6Xg", titolo: "Premonition", canale: "Nobuo Uematsu - Topic", tag: ["Solenne", "Paura"] },
  { yt: "j2tgsSp583U", titolo: "Jailed", canale: "Nobuo Uematsu - Topic", tag: ["Oscure", "Glaciale", "Folgorante", "Paura"] },
  { yt: "IRiIc4ZWHHw", titolo: "Retaliation", canale: "Nobuo Uematsu - Topic", tag: ["Combattimento"] },
  /* seconda ondata, 14 dicembre 2026 */
  { yt: "O3DGGy9eHFQ", titolo: "The Musty Scent Of Fresh Pâté", canale: "Percival Schuttenbach - Topic", tag: ["Tranquillità"] },
  { yt: "x3skYa2i6Bg", titolo: "RPG | D&D Ambience - Tavern Party (cheering crowd, music, pouring drinks, shattering glasses)", canale: "The Ambience Channel", tag: ["Taverna"] },
  { yt: "8u9ZC8WLIiU", titolo: "Festival Town | D&D/TTRPG Music | 1 Hour", canale: "Bardify", tag: ["Ramsgate", "Terrestre", "Tranquillità"], da: 237 },
  { yt: "tr0dCcSM1q0", titolo: "Mods de Chocobo", canale: "Nobuo Uematsu - Topic", tag: ["Avvincente"] },
  { yt: "0TX78g2ZAZM", titolo: "Hans Landa Soundtrack Inglorious Bastards", canale: "Savior of Soundtracks", tag: ["Folgorante", "Paura"] },
  { yt: "sphRvyNAVOU", titolo: "Metal Gear Solid - Intruder 2 [EXTENDED] Music", canale: "Doomsday17died", tag: ["Soppiatto"] },
  { yt: "HvYrg2JGwSQ", titolo: "Metal Gear Solid 2 Substance OST: Yell Dead Cell", canale: "Infinity1082", tag: ["Avvincente", "Soppiatto"] },
  { yt: "ty0CIZISvr0", titolo: "Deadspace soundtrack 5: Severed Limbs Are Hazardous Waste", canale: "Goldskin 2", tag: ["Soppiatto", "Paura"] },
  { yt: "irnSaMbsb4w", titolo: "Deadspace soundtrack 1: Dead Space Theme", canale: "Goldskin 2", tag: ["Soppiatto", "Paura"] }
];
