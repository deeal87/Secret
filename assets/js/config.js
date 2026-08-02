/* ==========================================================================
   config.js — ZENTRALE LINK-KONFIGURATION
   --------------------------------------------------------------------------
   Hier werden alle Ziele des Dashboards gepflegt. Am Markup oder an app.js
   muss dafür nichts geändert werden: Jede Kachel wird aus diesem Objekt
   erzeugt. Neuer Punkt = neuer Eintrag in `tiles`.

   Kachel-Typen
   ------------
   type: "multi"  → öffnet mehrere Tabs gleichzeitig (z. B. Ibis Steuerung)
   type: "local"  → startet ein Programm auf dem lokalen Rechner (z. B. wmax)
   type: "link"   → öffnet ein einzelnes Ziel in einem neuen Tab

   Solange bei einer Kachel keine Adresse hinterlegt ist (leerer String), wird
   sie automatisch als "Link ausstehend" markiert und der Button ist inaktiv.
   Es muss also nichts auskommentiert werden.

   accent: "lavender" | "apricot" | "blush"  — Pastellton der Icon-Fläche,
   entspricht dem Farbmosaik von redcare-pharmacy.com.
   ========================================================================== */

const DASHBOARD_CONFIG = {
  meta: {
    // Zusatz unter der Wortmarke im Logo (Pendant zu "PHARMACY").
    wordmarkSub: "Workflow",
    // Kleine rote Zeile über der Überschrift.
    environment: "Interne Steuerung",
  },

  // Navigationspunkte im Header. `href: "#id"` springt zur Sektion.
  nav: [
    { label: "Dashboard", href: "#dashboard", current: true },
    { label: "Steuerung", href: "#steuerung" },
    { label: "Auswertung", href: "#auswertung" },
    { label: "Aufträge", href: "#auftraege" },
  ],

  tiles: [
    /* ------------------------------------------------------------------ */
    {
      id: "ibis",
      group: "steuerung",
      accent: "lavender",
      title: "Ibis Steuerung",
      description:
        "Öffnet alle Ibis-Ansichten der Steuerung in einem Rutsch — " +
        "je Ansicht ein eigener Tab.",
      icon: "grid",
      type: "multi",
      // Reihenfolge hier = Reihenfolge der Tabs. Beliebig viele Einträge.
      // → HIER DIE IBIS-URLS EINTRAGEN, z. B.:
      //   { label: "Ibis – Übersicht", url: "https://ibis.intern/uebersicht" },
      urls: [
        { label: "Ibis – Ansicht 1", url: "" },
        { label: "Ibis – Ansicht 2", url: "" },
        { label: "Ibis – Ansicht 3", url: "" },
      ],
    },

    /* ------------------------------------------------------------------ */
    {
      id: "wmax",
      group: "steuerung",
      accent: "apricot",
      title: "wmax",
      description:
        "Startet wmax lokal auf diesem Rechner — nicht im Browser-Tab.",
      icon: "desktop",
      type: "local",
      launch: {
        /* Zwei Wege stehen zur Verfügung (Details im README):

           mode: "protocol"  — empfohlen, funktioniert in jedem Browser.
             Einmalig wird auf dem Rechner ein Protokoll-Handler registriert,
             z. B. wmax://start. Der Browser reicht den Aufruf an Windows
             weiter, Windows startet das Programm.
             target: "wmax://start"

           mode: "file"  — direkter Pfad zur EXE bzw. Verknüpfung. Klappt nur,
             wenn der Browser file://-Aufrufe von dieser Seite zulässt
             (im Firmennetz per Richtlinie freischaltbar).
             target: "file:///C:/Programme/wmax/wmax.exe"
        */
        mode: "protocol",
        // → HIER DEN EXAKTEN START-LINK / PFAD ZU WMAX EINTRAGEN.
        target: "",
        hint: "Startpfad wird nachgetragen",
      },
    },

    /* ------------------------------------------------------------------ */
    {
      id: "powerbi",
      group: "auswertung",
      accent: "blush",
      title: "PowerBI / Performance",
      description:
        "Aktuelle Performance-Kennzahlen und Auswertungen im PowerBI-Report.",
      icon: "chart",
      type: "link",
      // → HIER DIE POWERBI-REPORT-URL EINTRAGEN.
      url: "",
    },

    /* ------------------------------------------------------------------ */
    {
      id: "open-orders",
      group: "auftraege",
      accent: "lavender",
      title: "Open Orders",
      description: "Übersicht der offenen Aufträge für die laufende Schicht.",
      icon: "orders",
      type: "link",
      // → HIER DIE URL DER OFFENEN AUFTRÄGE EINTRAGEN.
      url: "",
    },

    /* ------------------------------------------------------------------
       WEITERE PUNKTE EINFACH HIER ANHÄNGEN, z. B.:

       {
         id: "retouren",
         group: "auftraege",
         accent: "apricot",
         title: "Retouren",
         description: "Bearbeitung der offenen Retouren.",
         icon: "orders",
         type: "link",
         url: "https://…",
       },
       ------------------------------------------------------------------ */
  ],

  // Abschnitte. Der Schlüssel entspricht `group` in den Kacheln.
  groups: {
    steuerung: { title: "Steuerung", hint: "Systeme für die laufende Schicht" },
    auswertung: { title: "Auswertung", hint: "Kennzahlen und Reporting" },
    auftraege: { title: "Aufträge", hint: "Offene Vorgänge" },
  },
};
