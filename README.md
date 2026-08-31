# Workflow Dashboard

Zentrales Dashboard für die täglichen Arbeitsabläufe — ein Klick pro Aufgabe.

Reine statische Seite: HTML, CSS, JavaScript. Kein Build, kein Framework, keine
Abhängigkeiten. `index.html` im Browser öffnen genügt.

## Aktueller Stand

Dreizehn Kacheln in fünf Abschnitten:

| Abschnitt | Kacheln |
| --- | --- |
| Steuerung | Ibis Steuerung · wmax · Einteilung · Einteilungs-Monitor |
| Auswertung | PowerBI / Performance |
| Aufträge | Open Orders |
| Support & Qualität | 5S ToDo · IT-Ticket · Jira-Ticket · Workday |
| Schulung & Nachschlagen | GDP Training · Pick SOP · Workflow Standup |

Alle Kacheln sind mit Adressen belegt. Offen sind nur noch zwei Punkte:

* die **Auftragsübersicht** bei Ibis (deshalb steht dort „9 Tabs", nicht 10),
* die einmalige IT-Einrichtung: **Popups erlauben** (sonst öffnet Ibis nur einen
  Tab) und der **wmax**-Protokoll-Handler. Beides unten beschrieben.

Bis eine Adresse eingetragen ist, zeigt die Kachel **„Link ausstehend“** und
der Button bleibt inaktiv — das Dashboard ist also schon jetzt benutzbar und
wächst Stück für Stück mit.

---

## Links eintragen

Alles wird in **einer** Datei gepflegt: `assets/js/config.js`.
Am Markup oder an `app.js` muss dafür nichts geändert werden.

### Ibis Steuerung (mehrere Tabs gleichzeitig)

Zehn Ansichten sind angelegt, neun davon mit Adresse:

```js
urls: [
  { label: "Pick Übersicht",            url: "…page%253Dlvdash" },
  { label: "Pick Übersicht (erX View)", url: "…page%253Dlvdash + Filter" },
  { label: "Alarm",                     url: "…page%253Dlvalarms" },
  { label: "Mop Übersicht",             url: "…page%253Dmopov" },
  { label: "Batch Übersicht",           url: "…page%253Dlvbatches + Filter" },
  { label: "Mopcarts",                  url: "…page%253Dlvmopcarts" },
  { label: "Schichten",                 url: "…page%253Dqshifts" },
  { label: "Auftragsübersicht",         url: "" },          // steht noch aus
  { label: "Mop Steuerung",             url: "…page%253Dcontrolmopcarts" },
  { label: "Priorisierung",             url: "…page%253Dcontrolprio" },
],
```

Alle laufen über denselben Host `nl-ven01-wmoc01`; die vollständigen Adressen
stehen in `config.js`.

Jede Zeile wird ein eigener Tab, in genau dieser Reihenfolge. Weitere Ansichten
einfach als neue Zeile anhängen — die Kachel zählt automatisch mit und zeigt
gerade „9 Tabs“, weil eine Adresse noch fehlt.

Neben „Alle Tabs öffnen“ liegt unter **Einzeln öffnen** je Ansicht ein eigener
Button, falls mal nur eine gebraucht wird. Ab vier Ansichten klappt diese Liste
zu, damit die Kachel kompakt bleibt.

### Popups einmalig erlauben — sonst öffnet nur ein Tab

**Das ist der häufigste Stolperstein.** Aus einem einzigen Klick lässt jeder
Browser nur **einen** neuen Tab zu; die übrigen acht verwirft er stillschweigend
als Popups. Das ist so gewollt und lässt sich technisch nicht umgehen — die
Erlaubnis muss einmal erteilt werden.

**Je Arbeitsplatz, 5 Sekunden:** Nach dem Klick erscheint rechts in der
Adressleiste ein Symbol mit durchgestrichenem Fenster. Darauf klicken →
*„Popups und Weiterleitungen von … immer zulassen"* → *Fertig*. Danach „Alle
Tabs öffnen" noch einmal drücken, und alle Ansichten gehen auf.

**Zentral für alle Arbeitsplätze** (empfohlen, gehört zum selben IT-Ticket wie
der wmax-Handler): Chrome/Edge-Richtlinie `PopupsAllowedForUrls`. Der Eintrag
richtet sich danach, wie das Dashboard ausgeliefert wird:

```
file:///X:/…/Workflow-Dashboard/*     bei Ablage auf dem Netzlaufwerk
http://<interner-host>/*              bei Auslieferung über einen Webserver
```

**Bis das eingerichtet ist**, bleibt niemand hängen: Das Dashboard erkennt die
blockierten Ziele und bietet sie im Hinweisbanner als einzelne Schaltflächen an.
Jeder dieser Klicks ist für den Browser eine eigene Benutzeraktion und wird
deshalb nie blockiert.

### wmax (lokal auf dem Rechner starten)

**Der `file://`-Weg funktioniert hier nicht — das musste umgestellt werden.**
Grund: wmax ist kein eigenständiges Programm, sondern der Dynamics-AX-Client
**mit einer Konfigurationsdatei als Argument**:

```
"C:\Program Files (x86)\Microsoft Dynamics AX\50\Client\Bin\Ax32.exe" "\\eavenlo.root.local\Netlogon\AX\WMAX_AX2009_LIVE_USR.axc"
```

Ein `file://`-Aufruf kann nur eine Datei öffnen und **keine Argumente
übergeben**. Ax32.exe würde also ohne die `.axc` starten und in der falschen
Umgebung landen. Die Kachel steht deshalb auf `mode: "protocol"` — der
Protokoll-Handler kann das Argument mitgeben.

```js
launch: {
  mode: "protocol",
  target: "wmax://start",
  command: '"C:\\Program Files (x86)\\…\\Ax32.exe" "\\\\eavenlo…\\WMAX_AX2009_LIVE_USR.axc"',
},
```

**Einzurichten:** `tools/wmax-protokoll.reg` per Doppelklick ausführen —
einmalig je Rechner, Administratorrechte nötig. Die Datei enthält den Befehl
oben bereits vollständig; für den Rollout auf alle Arbeitsplätze am besten
über die Softwareverteilung verteilen. Das ist der eine Punkt fürs IT-Ticket.

**Bis dahin — und als dauerhafte Rückfallebene** hat die Kachel den Knopf
**„Befehl kopieren"**: der vollständige Startbefehl landet in der
Zwischenablage und lässt sich direkt in **Win+R** einfügen. Das funktioniert
ohne jede Einrichtung.

Zur Sicherheit: Der `.reg`-Befehl reicht den aufgerufenen Text bewusst **nicht**
als `%1` weiter. Der Startbefehl steht vollständig in der Registry und lässt
sich über die URL nicht verändern.

### Einteilung

Einzelner Link auf die Pick-Planung. Die Datei liegt auf Laufwerk `X:`, nicht
auf einem Webserver — deshalb als `file://`-Adresse:

```js
type: "link",
url: "file:///X:/Logistik/Pick/Einteilung%20Neu%20(Beta)/Pick_Planung.html",
```

Umrechnung eines Windows-Pfads: `X:\Logistik\…` wird zu `file:///X:/Logistik/…`
— Backslashes werden Schrägstriche, Leerzeichen werden `%20`.

### Ziele auf Netzlaufwerken (file://)

Der Einteilungs-Link öffnet nur, wenn **das Dashboard selbst über `file://`
läuft** — also per Doppelklick oder über eine Verknüpfung aufs Netzlaufwerk.
Wird das Dashboard über einen internen Webserver ausgeliefert, blockiert der
Browser den Sprung von `http://` auf `file://`, und beim Klick passiert nichts.

Solange also Ziele auf Laufwerken dabei sind, ist die Netzlaufwerk-Variante die
richtige (siehe **Betrieb**). Aus demselben Grund werden Einzelziele im
Dashboard als echte Links gerendert und nicht per JavaScript geöffnet — nur so
lässt der Browser `file://` überhaupt zu.

### Einzelne Ziele

Die meisten Kacheln brauchen nur ein Feld — Einteilung, Einteilungs-Monitor,
PowerBI/Performance, Open Orders, 5S ToDo, IT-Ticket, Jira-Ticket, Workday,
Pick SOP und Workflow Standup sind alle so gebaut:

```js
url: "https://app.powerbi.com/…",
```

Neue Punkte werden einfach an `tiles` angehängt:

```js
{
  id: "retouren",
  group: "auftraege",   // steuerung | auswertung | auftraege | support | wissen
  accent: "apricot",    // lavender | apricot | blush
  title: "Retouren",
  description: "Bearbeitung der offenen Retouren.",
  icon: "orders",       // grid desktop users activity chart orders checklist
                        // support ticket clock training book chat
  type: "link",
  url: "https://…",
},
```

Ein neuer Abschnitt entsteht, indem in `groups` ein Schlüssel ergänzt und in
`nav` ein Navigationspunkt darauf gesetzt wird.

Neben `link`, `multi` und `local` gibt es den Typ `choice`: mehrere
gleichwertige Varianten nebeneinander, jede mit eigenem Button. Genutzt wird er
vom **GDP Training** (mit Sprecher oder nur Abschlusstest):

```js
type: "choice",
options: [
  { label: "Mit Voiceover", url: "https://…" },
  { label: "Nur Test",      url: "https://…" },
],
```

Passen die Beschriftungen nicht nebeneinander, rutscht jede Variante auf eine
eigene Zeile. Varianten ohne Adresse bleiben inaktiv, die übrigen
funktionieren schon.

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
tools/wmax-protokoll.reg   registriert wmax:// auf dem Rechner (einmalig)
```

Hinweis: Das Dashboard ist ein internes Werkzeug und verarbeitet keine
Kundendaten — es verlinkt ausschließlich bestehende Systeme.
