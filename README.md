# Musica della campagna · The Careless Journey

https://zzago-dm.github.io/tcj-musica/

## I brani

- `dati/brani.js`: l'elenco di base (codice del video YouTube, titolo, canale, tag di luogo e di momento). Non lo tocca nessun programma.
- `dati/aggiunti.json`: quello che il Master fa dal sito. `brani` = brani in più; `modifiche` = tag cambiati, per codice del video; `tolti` = brani tolti. Vale sopra all'elenco di base.
- Dal sito, sul dispositivo del Master: «＋ Aggiungi un brano», «✎ Cambia tag» e «✕ Togli» su ogni brano. Online si vede dopo circa un minuto; sul dispositivo del Master subito.
- Titoli e canali sono scritti nei file. Se a un brano mancano, il sito li chiede a YouTube (noembed.com).

## Come sceglie

Con un luogo e un momento insieme vengono prima i brani che hanno tutti e due i tag, poi quelli senza luogo (vanno bene ovunque) o senza momento (vanno bene sempre). Con un solo filtro valgono solo i brani che hanno quel tag.
Il link tiene i filtri: `?dove=Oscure&momento=Combattimento&cerca=fear`.

## Gli altri siti

- «Consiglia ora a tutti» scrive in `gruppo/musica.json` (campo `ora`) e nella chat di gruppo. Lo legge anche `careless-journey/js/siti-menu.js`, che avvisa i player su tutti i siti. Il riquadro in cima sparisce dopo 6 ore.
- Le proposte dei player stanno in `gruppo/musica.json` (campo `proposte`).
- Caratteri: gli stessi file di careless-journey.

Cambiando `stile.css`, `musica.js`, `proposte.js` o `dati/brani.js`, alzare il numero dopo `?v=` in `index.html`.
