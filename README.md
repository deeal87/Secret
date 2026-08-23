# Workflow Dashboard

Zentrales Dashboard für die täglichen Arbeitsabläufe — ein Klick pro Aufgabe.

Reine statische Seite: HTML, CSS, JavaScript. Kein Build, kein Framework, keine
Abhängigkeiten. `index.html` im Browser öffnen genügt.

## Aktueller Stand

Alle Kacheln sind angelegt; es fehlen nur noch die Adressen. Was noch gebraucht
wird:

| Kachel | Stand |
| --- | --- |
| Ibis Steuerung | 8 von 9 Ansichten eingetragen — **Auftragsübersicht** fehlt noch |
| Open Orders | eingetragen (PowerBI-Report) |
| wmax | `file://`-Pfad zur wmax.exe **und** die Browser-Freigabe dafür (siehe unten) |
| Einteilung | je eine URL für A und B |
| PowerBI / Performance | 1 URL |
| 5S ToDo | 1 URL |
| IT-Ticket | 1 URL |
| Jira-Ticket | 1 URL |

Zwei Punkte zum Nachschärfen bei Ibis:

* **Mopcarts** trägt dieselbe Adresse wie **Batch Übersicht** (`page=lvbatches`
  mit identischen Filtern) — so übermittelt. Beide öffnen damit denselben
  Aufruf. Sobald die richtige Mopcarts-Adresse vorliegt, in `config.js`
  ersetzen; die Zeile ist dort markiert.
* **Mop Steuerung** heißt die Ansicht, die in der ersten Liste als „Mop
  Control" geführt war (`page=controlmopcarts`).

Bis eine Adresse eingetragen ist, zeigt die Kachel **„Link ausstehend“** und
der Button bleibt inaktiv — das Dashboard ist also schon jetzt benutzbar und
wächst Stück für Stück mit.

---

## Links eintragen

Alles wird in **einer** Datei gepflegt: `assets/js/config.js`.
Am Markup oder an `app.js` muss dafür nichts geändert werden.

### Ibis Steuerung (mehrere Tabs gleichzeitig)

Neun Ansichten sind angelegt, acht davon mit Adresse:

```js
urls: [
  { label: "Pick Übersicht",            url: "…page%253Dlvdash" },
  { label: "Pick Übersicht (erX View)", url: "…page%253Dlvdash + Filter" },
  { label: "Alarm",                     url: "…page%253Dlvalarms" },
  { label: "Mop Übersicht",             url: "…page%253Dmopov" },
  { label: "Batch Übersicht",           url: "…page%253Dlvbatches + Filter" },
  { label: "Mopcarts",                  url: "…page%253Dlvbatches + Filter" },
  { label: "Schichten",                 url: "…page%253Dqshifts" },
  { label: "Auftragsübersicht",         url: "" },          // steht noch aus
  { label: "Mop Steuerung",             url: "…page%253Dcontrolmopcarts" },
],
```

Alle laufen über denselben Host `nl-ven01-wmoc01`; die vollständigen Adressen
stehen in `config.js`.

Jede Zeile wird ein eigener Tab, in genau dieser Reihenfolge. Weitere Ansichten
einfach als neue Zeile anhängen — die Kachel zählt automatisch mit und zeigt
gerade „8 Tabs“, weil eine Adresse noch fehlt.

Neben „Alle Tabs öffnen“ liegt unter **Einzeln öffnen** je Ansicht ein eigener
Button, falls mal nur eine gebraucht wird. Ab vier Ansichten klappt diese Liste
zu, damit die Kachel kompakt bleibt.

**Popups einmalig erlauben:** Beim ersten Klick blockiert der Browser
möglicherweise alle Tabs bis auf den ersten. In der Adressleiste erscheint ein
Popup-Symbol → *„Popups von dieser Seite immer zulassen“*. Danach geht alles
auf einen Klick auf. Solange das nicht eingerichtet ist, zeigt das Dashboard die
blockierten Ziele als Einzel-Links an, damit niemand hängen bleibt.

### wmax (lokal auf dem Rechner starten)

Eingestellt auf `file://`, wie besprochen. Es fehlt nur der Pfad:

```js
launch: { mode: "file", target: "file:///C:/Programme/wmax/wmax.exe" },
```

Schreibweise: **drei** Schrägstriche, danach Laufwerksbuchstabe und
Vorwärtsschrägstriche statt Backslashes.

```
file:///C:/Programme/wmax/wmax.exe      lokale Installation
file:///S:/Tools/wmax/wmax.exe          Netzlaufwerk als Laufwerksbuchstabe
file://server/freigabe/wmax/wmax.exe    UNC-Pfad
```

**Einmalige Freigabe nötig.** Browser blockieren `file://`-Aufrufe von einer
Seite aus standardmäßig — ohne Freigabe passiert beim Klick schlicht nichts.
In einer verwalteten Umgebung gibt die IT das per Richtlinie frei
(Chrome/Edge: `URLAllowlist` mit `file:///C:/Programme/wmax/*`). Das ist ein
Punkt fürs IT-Ticket, bevor die Kachel im Alltag genutzt wird.

**Falls die Freigabe nicht kommt**, gibt es einen Weg ohne Richtlinie: einen
Protokoll-Handler einmalig registrieren und in `config.js` auf
`mode: "protocol"` umstellen.

```reg
Windows Registry Editor Version 5.00

[HKEY_CLASSES_ROOT\wmax]
@="URL:wmax Protocol"
"URL Protocol"=""

[HKEY_CLASSES_ROOT\wmax\shell\open\command]
@="\"C:\\Programme\\wmax\\wmax.exe\" \"%1\""
```

```js
launch: { mode: "protocol", target: "wmax://start" },
```

Der Pfad in der `.reg` muss auf die echte wmax-Installation zeigen; verteilt
wird sie am besten zentral über die Softwareverteilung.

In beiden Fällen hat die Kachel zusätzlich einen Button „Pfad kopieren“: der
Startpfad landet in der Zwischenablage und lässt sich in *Ausführen* einfügen.

### Einteilung (Auswahl zwischen A und B)

Kacheltyp `choice` — jede Variante bekommt einen eigenen, gleich breiten
Button:

```js
type: "choice",
options: [
  { label: "A", url: "" },
  { label: "B", url: "" },
],
```

Varianten ohne Adresse bleiben inaktiv, die übrigen funktionieren schon —
A kann also live gehen, während B noch fehlt. Weitere Varianten (C, D …) sind
einfach weitere Zeilen. Soll eine Variante mehrere Tabs öffnen, statt `url`
ein `urls`-Feld verwenden:

```js
{ label: "A", urls: [
    { label: "Einteilung A – Übersicht", url: "https://…" },
    { label: "Einteilung A – Details",   url: "https://…" },
] },
```

### Einzelne Ziele

PowerBI/Performance, Open Orders, 5S ToDo, IT-Ticket und Jira-Ticket brauchen
jeweils nur ein Feld:

```js
url: "https://app.powerbi.com/…",
```

Neue Punkte werden einfach an `tiles` angehängt:

```js
{
  id: "retouren",
  group: "auftraege",   // steuerung | auswertung | auftraege | support
  accent: "apricot",    // lavender | apricot | blush
  title: "Retouren",
  description: "Bearbeitung der offenen Retouren.",
  icon: "orders",       // grid desktop users chart orders checklist support ticket
  type: "link",
  url: "https://…",
},
```

Ein neuer Abschnitt entsteht, indem in `groups` ein Schlüssel ergänzt und in
`nav` ein Navigationspunkt darauf gesetzt wird.

Solange eine Adresse leer ist, zeigt die Kachel automatisch **„Link
ausstehend“** und der Button bleibt inaktiv. Es muss also nichts
auskommentiert oder entfernt werden, bis die restlichen Links da sind.

---

## Design

Es gibt zwei Erscheinungsbilder. Umgeschaltet wird über den Knopf rechts im
Header; ohne aktive Wahl folgt das Dashboard der Einstellung des
Betriebssystems und reagiert auch auf spätere Wechsel. Nach einem Klick gilt
die getroffene Wahl dauerhaft (gespeichert im Browser des Arbeitsplatzes,
nicht in der Konfiguration). Lässt eine Richtlinie den Browserspeicher nicht
zu, gilt die Wahl nur für die laufende Sitzung — sonst ändert sich nichts.

### Hell — Corporate Design

Folgt redcare-pharmacy.com. Die Farbwerte sind pixelgenau aus der Seite
abgenommen, nicht geschätzt:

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

### Dunkel — Neon

Ebenfalls aus der Vorlage abgemessen:

| Rolle | Wert |
| --- | --- |
| Überschriften (Cyan) | `#7BEDF7` |
| Aktionen (Magenta) | `#F53DAE` |
| Marke / Logo | `#FF5C86` |
| Grundton | `#03060F` |
| Rasterlinien | `#4870C2` |
| Icon-Flächen | Indigo `#2E275A` · Rose `#582838` · Pflaume `#4B2B40` |

Aufbau, Abstände und Rundungen bleiben identisch — getauscht werden nur
Farbwerte und die Leuchteffekte. Hintergrundraster und die beiden weichen
Lichtquellen liegen in einer eigenen Ebene hinter dem Inhalt und bleiben beim
Scrollen stehen. Die drei Icon-Farbfamilien des hellen Auftritts bleiben auch
im Dunkeln unterscheidbar, nur eben als tiefe, gesättigte Töne.

**Alle Werte beider Erscheinungsbilder stehen ausschließlich in
`assets/css/theme.css`.** Wer etwas am Branding ändert, ändert nur diese
Datei — das ganze Dashboard zieht mit.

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

Getestet in Chromium, hell und dunkel, Desktop- und Handybreite, über
`file://` und über einen Webserver: keine JavaScript-Fehler, kein
horizontales Scrollen, Umschalter und Speicherung funktionieren.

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
