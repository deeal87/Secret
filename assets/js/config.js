/* ==========================================================================
   config.js — ZENTRALE LINK-KONFIGURATION
   --------------------------------------------------------------------------
   Hier werden alle Ziele des Dashboards gepflegt. Am Markup oder an app.js
   muss dafür nichts geändert werden: Jede Kachel wird aus diesem Objekt
   erzeugt. Neuer Punkt = neuer Eintrag in `tiles`.

   Kachel-Typen
   ------------
   type: "multi"   → öffnet mehrere Tabs gleichzeitig (z. B. Ibis Steuerung)
   type: "choice"  → Auswahl zwischen mehreren Varianten (z. B. Einteilung A/B)
   type: "local"   → startet ein Programm auf dem Rechner (z. B. wmax)
   type: "link"    → öffnet ein einzelnes Ziel in einem neuen Tab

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
    { label: "Support", href: "#support" },
  ],

  tiles: [
    /* =================================================================== */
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

      /* Reihenfolge hier = Reihenfolge der Tabs.
         → NUR NOCH DIE url-WERTE EINTRAGEN, die Ansichten stehen schon.
         Weitere Ansichten einfach als neue Zeile anhängen. */
      urls: [
        { label: "Pick Übersicht", url: "" },
        { label: "Pick Übersicht (erX View)", url: "" },
        { label: "Alarm", url: "" },
        { label: "Mop Übersicht", url: "" },
        { label: "Batch Übersicht", url: "" },
        { label: "Schichten", url: "" },
        { label: "Auftragsübersicht", url: "" },
        { label: "Mop Control", url: "" },
      ],
    },

    /* =================================================================== */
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
        /* mode: "file" — direkter Pfad zur EXE bzw. zur Verknüpfung.
           Schreibweise: drei Schrägstriche, Laufwerksbuchstabe, Vorwärts-
           schrägstriche statt Backslashes:

             file:///C:/Programme/wmax/wmax.exe
             file:///S:/Tools/wmax/wmax.exe        (Netzlaufwerk als Buchstabe)
             file://server/freigabe/wmax/wmax.exe  (UNC-Pfad)

           Damit der Browser den Aufruf zulässt, muss der Pfad einmalig per
           Richtlinie freigegeben werden — siehe README, Abschnitt "wmax".

           Alternative ohne Richtlinie: mode: "protocol" mit target
           "wmax://start" und einmaliger Registrierung des Protokoll-Handlers. */
        mode: "file",
        // → HIER DEN EXAKTEN PFAD ZU WMAX EINTRAGEN.
        target: "",
        hint: "Pfad zur wmax.exe wird nachgetragen",
      },
    },

    /* =================================================================== */
    {
      id: "einteilung",
      group: "steuerung",
      accent: "blush",
      title: "Einteilung",
      description: "Personaleinteilung der Schicht — Bereich A oder B wählen.",
      icon: "users",
      type: "choice",
      /* Jede Variante bekommt einen eigenen Button. Eine Variante kann auch
         mehrere Tabs öffnen — dann statt `url` ein `urls`-Feld verwenden:
           { label: "A", urls: [ { label: "…", url: "…" }, … ] } */
      options: [
        { label: "A", url: "" },
        { label: "B", url: "" },
      ],
    },

    /* =================================================================== */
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

    /* =================================================================== */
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

    /* =================================================================== */
    {
      id: "5s-todo",
      group: "support",
      accent: "apricot",
      title: "5S ToDo",
      description: "Offene 5S-Aufgaben im Bereich.",
      icon: "checklist",
      type: "link",
      // → HIER DIE 5S-TODO-URL EINTRAGEN.
      url: "",
    },

    /* =================================================================== */
    {
      id: "it-ticket",
      group: "support",
      accent: "lavender",
      title: "IT-Ticket",
      description: "Störung oder Anforderung an die IT melden.",
      icon: "support",
      type: "link",
      // → HIER DIE URL DES IT-TICKETSYSTEMS EINTRAGEN.
      url: "",
    },

    /* =================================================================== */
    {
      id: "jira-ticket",
      group: "support",
      accent: "blush",
      title: "Jira-Ticket",
      description: "Vorgang in Jira anlegen oder nachverfolgen.",
      icon: "ticket",
      type: "link",
      // → HIER DIE JIRA-URL EINTRAGEN.
      url: "",
    },

    /* ===================================================================
       WEITERE PUNKTE EINFACH HIER ANHÄNGEN, z. B.:

       {
         id: "retouren",
         group: "auftraege",          // steuerung | auswertung | auftraege | support
         accent: "apricot",           // lavender | apricot | blush
         title: "Retouren",
         description: "Bearbeitung der offenen Retouren.",
         icon: "orders",              // siehe Icon-Liste in app.js
         type: "link",
         url: "https://…",
       },
       =================================================================== */
  ],

  // Abschnitte. Der Schlüssel entspricht `group` in den Kacheln.
  groups: {
    steuerung: { title: "Steuerung", hint: "Systeme für die laufende Schicht" },
    auswertung: { title: "Auswertung", hint: "Kennzahlen und Reporting" },
    auftraege: { title: "Aufträge", hint: "Offene Vorgänge" },
    support: { title: "Support & Qualität", hint: "Tickets und Standards" },
  },
};
