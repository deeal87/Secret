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
    { label: "Schulung", href: "#wissen" },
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
         Weitere Ansichten einfach als neue Zeile anhängen. */
      urls: [
        {
          label: "Pick Übersicht",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dlvdash",
        },
        {
          label: "Pick Übersicht (erX View)",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Faction%253Dsend%2526page%253Dlvdash%2526filterprio%253D0%2526filterof6%253D0%2526filterof7%253D0%2526filterof12%253D1%2526filterof18%253D0%2526filterof15%253D0%2526filterof16%253D0%2526filterof1%253D0%2526filterof13%253D0%2526filterof4%253D0%2526filterof5%253D0%2526filterof2%253D0%2526filterof17%253D0%2526filterof8%253D0%2526bgid%253D0%2526Suchen%253DSuchen",
        },
        {
          label: "Alarm",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dlvalarms",
        },
        {
          label: "Mop Übersicht",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dmopov",
        },
        {
          label: "Batch Übersicht",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Faction%253Dsend%2526page%253Dlvbatches%2526fbatchid%253D%2526filterfrom%253D%2526filterto%253D%2526fbatchstate%253D1%2526fpoolid%253D0%2526fbgid%253D0%2526forderflag%253D12%2526Suchen%253DSuchen",
        },
        {
          label: "Mopcarts",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dlvmopcarts",
        },
        {
          label: "Schichten",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dqshifts",
        },
        {
          // → Adresse steht noch aus.
          label: "Auftragsübersicht",
          url: "",
        },
        {
          label: "Mop Steuerung",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dcontrolmopcarts",
        },
        {
          label: "Priorisierung",
          url: "http://nl-ven01-wmoc01/Prod/start.htm?json=guicontent.json%253Fpage%253Dcontrolprio",
        },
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
        /* WICHTIG — warum hier "protocol" und nicht "file" steht:

           wmax ist kein eigenständiges Programm, sondern der Dynamics-AX-Client
           MIT einer Konfigurationsdatei als Argument:

             "…\Ax32.exe" "\\eavenlo…\WMAX_AX2009_LIVE_USR.axc"

           Ein file://-Aufruf kann nur eine Datei öffnen, keine Argumente
           übergeben. Ax32.exe würde also ohne die .axc starten und damit in
           der falschen Umgebung landen. Der Protokoll-Handler kann das
           Argument dagegen mitgeben — deshalb ist er hier der einzige Weg.

           Einzurichten mit tools/wmax-protokoll.reg (einmalig je Rechner,
           am besten über die Softwareverteilung). Details im README. */
        mode: "protocol",
        target: "wmax://start",

        /* Der vollständige Startbefehl. Er landet über "Befehl kopieren" in
           der Zwischenablage und lässt sich direkt in Win+R einfügen — das
           funktioniert auch ohne registrierten Handler. */
        command:
          '"C:\\Program Files (x86)\\Microsoft Dynamics AX\\50\\Client\\Bin\\Ax32.exe" ' +
          '"\\\\eavenlo.root.local\\Netlogon\\AX\\WMAX_AX2009_LIVE_USR.axc"',
      },
    },

    /* =================================================================== */
    {
      id: "einteilung",
      group: "steuerung",
      accent: "blush",
      title: "Einteilung",
      description: "Personaleinteilung der Schicht (Pick-Planung).",
      icon: "users",
      type: "link",
      /* Liegt auf dem Laufwerk X:, nicht auf einem Webserver. Als Adresse
         geschrieben heißt X:\Logistik\… also file:///X:/Logistik/… —
         Backslashes werden zu Schrägstrichen, Leerzeichen zu %20.

         Hinweis: file://-Ziele öffnen nur, wenn das Dashboard selbst über
         file:// läuft (Doppelklick oder Verknüpfung aufs Netzlaufwerk).
         Siehe README, Abschnitt "Ziele auf Netzlaufwerken". */
      url: "file:///X:/Logistik/Pick/Einteilung%20Neu%20(Beta)/Pick_Planung.html",
    },

    /* =================================================================== */
    {
      id: "einteilungs-monitor",
      group: "steuerung",
      accent: "lavender",
      title: "Einteilungs-Monitor",
      description: "Anzeige der Einteilung auf dem Hallenmonitor.",
      icon: "activity",
      type: "link",
      url: "https://igelums.sae.systems:8443/webapp/#/device-shadow/shadow/144279",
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
      url: "https://dev-powerbi.shop-apotheke.com/Reports/browse/Logistics/Picking",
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
      url: "https://app.powerbi.com/groups/me/apps/92968249-0cd2-4751-8fdc-f9f652776995/reports/e431c2df-1771-4b28-b77c-821931e9b450/ReportSection20ae8dce235b3efa7de2?ctid=215a0c23-07f8-494c-9f75-1a9a8e0c716b&experience=power-bi",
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
      url: "https://wiki.shop-apotheke.com/pages/viewpage.action?pageId=444304012",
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
      url: "https://jira.shop-apotheke.com/servicedesk/customer/portals",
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
      url: "https://jira.shop-apotheke.com/projects/FM/issues",
    },

    /* =================================================================== */
    {
      id: "workday",
      group: "support",
      accent: "apricot",
      title: "Workday",
      description: "Anmeldung bei Workday — Zeiten, Abwesenheiten, Personal.",
      icon: "clock",
      type: "link",
      url: "https://wd3-identity.myworkday.com/wday/authgwy/redcare/upc/login",
    },

    /* =================================================================== */
    {
      id: "gdp-training",
      group: "wissen",
      accent: "lavender",
      title: "GDP Training",
      description:
        "Schulung zur Guten Vertriebspraxis — komplett mit Sprecher " +
        "oder direkt zum Abschlusstest.",
      icon: "training",
      type: "choice",
      options: [
        {
          label: "Mit Voiceover",
          url: "https://elearning.easygenerator.com/1d861a33-a6c7-4ec2-bc62-e0bbcb81574f/#/login",
        },
        {
          label: "Nur Test",
          url: "https://elearning.easygenerator.com/f2bda9ef-fa26-4397-8a7a-14c4f53fc998/#/login",
        },
      ],
    },

    /* =================================================================== */
    {
      id: "pick-sop",
      group: "wissen",
      accent: "blush",
      title: "Pick SOP",
      description: "Verfahrensanweisung Kommissionierung (Kapitel 5.3).",
      icon: "book",
      type: "link",
      url: "https://wiki.shop-apotheke.com/display/DMS/Chapter+5.3+-+Picking",
    },

    /* =================================================================== */
    {
      id: "wf-standup",
      group: "wissen",
      accent: "apricot",
      title: "Workflow Standup",
      description: "Seite zum täglichen Stand-Up im Workflow.",
      icon: "chat",
      type: "link",
      url: "https://wiki.shop-apotheke.com/display/LOG/WF+Stand-Up+2026",
    },

    /* ===================================================================
       WEITERE PUNKTE EINFACH HIER ANHÄNGEN, z. B.:

       {
         id: "retouren",
         group: "auftraege",          // steuerung | auswertung | auftraege | support | wissen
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
    support: { title: "Support & Qualität", hint: "Tickets, Standards und Konten" },
    wissen: {
      title: "Schulung & Nachschlagen",
      hint: "Trainings, Anweisungen und Protokolle",
    },
  },
};
