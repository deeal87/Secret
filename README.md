# Workflow Dashboard

Zentrales Dashboard für die täglichen Arbeitsabläufe: Ibis Steuerung, wmax,
PowerBI/Performance und Open Orders — ein Klick pro Aufgabe.

Reine statische Seite: HTML, CSS, JavaScript. Kein Build, kein Framework, keine
Abhängigkeiten. `index.html` im Browser öffnen genügt.

---

## Links eintragen

Alles wird in **einer** Datei gepflegt: `assets/js/config.js`.
Am Markup oder an `app.js` muss dafür nichts geändert werden.

### Ibis Steuerung (mehrere Tabs gleichzeitig)

```js
urls: [
  { label: "Übersicht",  url: "https://ibis.intern/uebersicht" },
  { label: "Auslastung", url: "https://ibis.intern/auslastung" },
  { label: "Störungen",  url: "https://ibis.intern/stoerungen" },
],
```

Beliebig viele Einträge möglich — jede Zeile wird ein eigener Tab, in genau
dieser Reihenfolge. Neben „Alle Tabs öffnen“ bekommt jede Ansicht zusätzlich
einen eigenen Button, falls mal nur eine gebraucht wird.

**Popups einmalig erlauben:** Beim ersten Klick blockiert der Browser
möglicherweise alle Tabs bis auf den ersten. In der Adressleiste erscheint ein
Popup-Symbol → *„Popups von dieser Seite immer zulassen“*. Danach geht alles
auf einen Klick auf. Solange das nicht eingerichtet ist, zeigt das Dashboard die
blockierten Ziele als Einzel-Links an, damit niemand hängen bleibt.

### wmax (lokal auf dem Rechner starten)

Ein Browser darf aus Sicherheitsgründen keine `.exe` direkt starten. Es gibt
zwei gangbare Wege — beide werden unterstützt:

**Weg 1 — Protokoll-Handler (empfohlen, funktioniert in jedem Browser)**

Einmalig auf dem Rechner registrieren, z. B. per `.reg`-Datei:

```reg
Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\wmax]
@="URL:wmax Protocol"
"URL Protocol"=""

[HKEY_CLASSES_ROOT\wmax\shell\open\command]
@="\"C:\\Programme\\wmax\\wmax.exe\" \"%1\""
```

Danach in `config.js`:

```js
launch: { mode: "protocol", target: "wmax://start" },
```

Der Pfad in der `.reg` muss auf die echte wmax-Installation zeigen. Ausgerollt
wird die Datei am besten zentral über die Softwareverteilung/Gruppenrichtlinie.

**Weg 2 — direkter Dateipfad**

```js
launch: { mode: "file", target: "file:///C:/Programme/wmax/wmax.exe" },
```

Funktioniert nur, wenn der Browser `file://`-Aufrufe von dieser Seite aus
zulässt. In verwalteten Umgebungen lässt sich das per Richtlinie freigeben
(Chrome/Edge: `URLAllowlist`). Ohne diese Freigabe passiert beim Klick nichts —
dann Weg 1 nehmen.

Zur Überbrückung hat die Kachel einen Button „Pfad kopieren“: der Startpfad
landet in der Zwischenablage und kann in *Ausführen* eingefügt werden.

### PowerBI / Performance, Open Orders und weitere Punkte

Einzelnes Ziel, ein Feld:

```js
url: "https://app.powerbi.com/…",
```

Neue Punkte werden einfach an `tiles` angehängt:

```js
{
  id: "retouren",
  group: "auftraege",          // steuerung | auswertung | auftraege
  accent: "apricot",           // lavender | apricot | blush
  title: "Retouren",
  description: "Bearbeitung der offenen Retouren.",
  icon: "orders",              // grid | desktop | chart | orders
  type: "link",
  url: "https://…",
},
```

Solange eine Adresse leer ist, zeigt die Kachel automatisch **„Link
ausstehend“** und der Button bleibt inaktiv. Es muss also nichts
auskommentiert oder entfernt werden, bis die restlichen Links da sind.

---

## Design

Der Auftritt folgt dem Corporate Design von redcare-pharmacy.com. Die Farbwerte
sind pixelgenau aus der Seite abgenommen, nicht geschätzt:

| Rolle              | Wert      |
| ------------------ | --------- |
| Signalrot          | `#D92F3C` |
| Text               | `#1B1C1B` |
| Seitenhintergrund  | `#FCF9F9` |
| Header             | `#FFFFFF` |
| Apricot (Fläche)   | `#F6D2BF` |
| Lavendel (Fläche)  | `#D2CFFB` |
| Blush (Fläche)     | `#FCEEE9` |

Prägende Merkmale, die übernommen wurden: heller, warmer Grundton statt Grau,
sehr weiche Rundungen, Buttons als vollständige Pillen, Pastellflächen als
Akzent, viel Weißraum, fast keine Schatten. Der Header ist wie im Original
aufgebaut — weiße Fläche, Bildmarke plus Wortmarke mit gesperrtem Zusatz links,
Navigation rechts, Burger-Menü auf schmalen Bildschirmen.

**Alle Werte stehen ausschließlich in `assets/css/theme.css`.** Wer etwas am
Branding ändert, ändert nur diese Datei — das ganze Dashboard zieht mit.

### Hausschrift nachrüsten

Redcare nutzt eine geometrische Grotesk mit einstöckigem „a“. Die Schriftdateien
liegen dem Projekt nicht bei (lizenzpflichtig). Bis dahin greift eine
Fallback-Kette mit gleicher Anmutung.

Zum exakten Angleichen: Schriftdateien nach `assets/fonts/` legen und in
`theme.css` den bereits vorbereiteten `@font-face`-Block aktivieren. An
`--rc-font` muss nichts geändert werden — `"Redcare Sans"` steht dort schon an
erster Stelle.

### Logo

Bildmarke und Wortmarke sind als SVG bzw. Text nachgebaut
(`index.html`, `assets/img/favicon.svg`). Sobald die offizielle Logodatei
vorliegt, ersetzt sie einfach das `<svg class="brand__mark">` im Header.

---

## Betrieb

Für den Anfang reicht Doppelklick auf `index.html`. Für den Dauerbetrieb ist
eine der beiden Varianten sinnvoller:

* **Netzlaufwerk** — Ordner ablegen, Verknüpfung auf `index.html` an alle
  Arbeitsplätze verteilen. Änderungen an `config.js` gelten sofort für alle.
* **Interner Webserver** — Ordner ausliefern und als Startseite setzen. Nötig,
  falls später Funktionen dazukommen, die `file://` nicht erlaubt.

Getestet in Chromium (Desktop und mobile Breite), keine JavaScript-Fehler,
kein horizontales Scrollen.

---

## Aufbau

```
index.html                 Struktur: Header, Seitenkopf, Kachelbereich
assets/css/theme.css       Marken-Tokens — hier wird das Branding gepflegt
assets/css/app.css         Layout und Komponenten
assets/js/config.js        ALLE LINKS — hier wird gepflegt
assets/js/app.js           baut die Kacheln, öffnet Tabs, startet wmax
assets/img/favicon.svg     Bildmarke als Favicon
```

Hinweis: Das Dashboard ist ein internes Werkzeug und verarbeitet keine
Kundendaten — es verlinkt ausschließlich bestehende Systeme.
