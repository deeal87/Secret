/* ==========================================================================
   app.js — erzeugt das Dashboard aus DASHBOARD_CONFIG (config.js)
   Beim Nachtragen neuer Links muss diese Datei nicht angefasst werden.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = DASHBOARD_CONFIG;

  /* ---------------------------------------------------------------- Icons */

  /* Kachel-Icons: grid · desktop · users · activity · chart · orders ·
     checklist · support · ticket · clock · training · book · chat. Weitere
     lassen sich hier ergänzen und dann in config.js über `icon: "…"`
     ansprechen. */
  var ICONS = {
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    desktop: "M3 4h18v12H3zM8 20h8M12 16v4",
    activity: "M2 12h4l3 8 4-16 3 8h6",
    clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6.5V12l3.5 2",
    training: "M12 3 2 8l10 5 10-5-10-5M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5M20 9v6",
    book: "M4 4a2 2 0 0 1 2-2h13v18H6a2 2 0 0 0-2 2zM6 16h13",
    chat: "M4 4h16v12h-8l-5 4v-4H4zM8 10h8",
    users:
      "M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19M12.5 5.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0M22 19v-1.5a4 4 0 0 0-3-3.87M16 2.13a4 4 0 0 1 0 7.75",
    chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    orders: "M6 2h9l5 5v15H6zM15 2v5h5M9 13h7M9 17h7",
    checklist: "M9 3h6v3H9zM15 4.5h3v17H6v-17h3M8.5 13l2 2 4-4",
    support:
      "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4.9 4.9l4.3 4.3M14.8 14.8l4.3 4.3M14.8 9.2l4.3-4.3M4.9 19.1l4.3-4.3",
    ticket:
      "M3 8V6h18v2a2 2 0 0 0 0 4v6H3v-6a2 2 0 0 0 0-4M12 6v2M12 11v2M12 16v2",
    external: "M14 3h7v7M21 3l-9 9M19 14v6H4V5h6",
    play: "M6 3l14 9-14 9z",
    copy: "M9 9h11v11H9zM5 15V4h11",
    menu: "M4 7h16M4 12h16M4 17h16",
    sun:
      "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
    moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
  };

  var SVG_NS = "http://www.w3.org/2000/svg";

  function icon(name) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.7");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", ICONS[name] || ICONS.grid);
    svg.appendChild(path);
    return svg;
  }

  /* -------------------------------------------------------------- Helfer */

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function isFilled(value) {
    return typeof value === "string" && value.trim() !== "";
  }

  /**
   * Gepflegte Ziele eines Eintrags. Funktioniert für eine ganze Kachel wie
   * auch für eine einzelne Variante einer Auswahl-Kachel: `urls` (mehrere
   * Tabs) hat Vorrang, sonst zählt `url`.
   */
  function targetsOf(node, fallbackLabel) {
    if (Array.isArray(node.urls)) {
      return node.urls.filter(function (entry) {
        return isFilled(entry.url);
      });
    }
    if (isFilled(node.url)) {
      return [{ label: node.label || fallbackLabel, url: node.url }];
    }
    return [];
  }

  /** Alle Ziele einer Kachel, die bereits gepflegt sind. */
  function readyTargets(tile) {
    if (tile.type === "local") {
      return isFilled(tile.launch && tile.launch.target)
        ? [{ label: tile.title, url: tile.launch.target }]
        : [];
    }
    if (tile.type === "choice") {
      return (tile.options || []).reduce(function (all, option) {
        return all.concat(targetsOf(option, tile.title));
      }, []);
    }
    return targetsOf(tile, tile.title);
  }

  /* -------------------------------------------------------------- Toasts */

  var toastStack = document.getElementById("toast-stack");

  function toast(message, variant) {
    var node = el("div", "toast" + (variant === "error" ? " toast--error" : ""), message);
    node.setAttribute("role", "status");
    toastStack.appendChild(node);
    window.setTimeout(function () {
      node.remove();
    }, 6000);
  }

  /* ------------------------------------------------- Aktionen der Kacheln */

  var notice = document.getElementById("popup-notice");
  var noticeLinks = document.getElementById("popup-notice-links");

  /**
   * Zeigt die blockierten Ziele als einzeln anklickbare Schaltflächen.
   * Jeder dieser Klicks ist für den Browser eine eigene Benutzeraktion und
   * wird deshalb nicht blockiert — der Ersatzweg funktioniert also immer.
   */
  function showPopupNotice(blocked) {
    noticeLinks.textContent = "";
    blocked.forEach(function (entry) {
      var link = el("a", null, entry.label || entry.url);
      link.href = entry.url;
      link.target = "_blank";
      link.rel = "noopener";
      noticeLinks.appendChild(link);
    });
    notice.hidden = false;
  }

  /**
   * Öffnet einen Tab und gibt zurück, ob das geklappt hat.
   *
   * Absichtlich OHNE das Fensterattribut "noopener": damit liefert
   * window.open() laut Spezifikation immer null zurück, ein blockierter Tab
   * wäre dann nicht mehr von einem erfolgreich geöffneten zu unterscheiden.
   * Die Verbindung zum Öffner wird stattdessen danach gekappt.
   */
  function openTab(url) {
    var win = window.open(url, "_blank");
    if (!win) return false;
    try {
      win.opener = null;
    } catch (err) {
      /* bei fremder Herkunft nicht immer erlaubt — unkritisch */
    }
    return true;
  }

  /**
   * Öffnet mehrere Tabs. Die Aufrufe erfolgen bewusst synchron innerhalb des
   * Klick-Ereignisses — nur dann wertet der Browser sie als benutzerausgelöst
   * und blockiert sie nicht als Popups. Blockierte Ziele werden gesammelt und
   * im Hinweisbanner als Einzel-Links angeboten.
   */
  function openMany(targets) {
    var blocked = [];
    targets.forEach(function (entry) {
      if (!openTab(entry.url)) blocked.push(entry);
    });

    if (blocked.length === 0) {
      notice.hidden = true;
      toast(targets.length === 1 ? "1 Tab geöffnet." : targets.length + " Tabs geöffnet.");
    } else {
      showPopupNotice(blocked);
      toast(blocked.length + " von " + targets.length + " Tabs wurden blockiert.", "error");
    }
  }

  /** Startet ein lokales Programm über Protokoll-Handler oder Dateipfad. */
  function launchLocal(tile) {
    var target = tile.launch.target;
    if (tile.launch.mode === "file") {
      var anchor = el("a");
      anchor.href = target;
      anchor.rel = "noopener";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
    } else {
      window.location.href = target;
    }
    toast(tile.title + " wird gestartet …");
  }

  function copyToClipboard(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        function () { toast(label + " kopiert."); },
        function () { toast("Kopieren nicht möglich.", "error"); }
      );
    } else {
      toast("Kopieren wird von diesem Browser nicht unterstützt.", "error");
    }
  }

  /* ---------------------------------------------------------- Kachel-Bau */

  function buildBadge(tile, targets) {
    if (targets.length === 0) return el("span", "badge badge--pending", "Link ausstehend");

    if (tile.type === "multi") {
      return el(
        "span",
        "badge badge--count",
        targets.length === 1 ? "1 Tab" : targets.length + " Tabs"
      );
    }
    if (tile.type === "choice") {
      var labels = (tile.options || [])
        .filter(function (option) { return targetsOf(option, tile.title).length > 0; })
        .map(function (option) { return option.label; });
      return el("span", "badge badge--count", labels.join(" / "));
    }
    if (tile.type === "local") return el("span", "badge badge--ready", "Lokal");
    return el("span", "badge badge--ready", "Bereit");
  }

  /**
   * Technischer Hinweis unter der Beschreibung. Bei gepflegten Kacheln steht
   * dort nur, was der Button nicht schon zeigt — bei offenen Kacheln, was noch
   * fehlt.
   */
  function buildMeta(tile, targets) {
    var meta = el("p", "card__meta");

    if (tile.type === "multi") {
      if (targets.length > 0) return null; // Liste steckt in "Einzeln öffnen"
      meta.textContent =
        "Noch keine Adressen hinterlegt (" +
        (tile.urls || []).length +
        " Ansichten vorbereitet) — Eintrag in assets/js/config.js";
      return meta;
    }

    if (tile.type === "choice") {
      var offen = (tile.options || [])
        .filter(function (option) { return targetsOf(option, tile.title).length === 0; })
        .map(function (option) { return option.label; });
      if (offen.length === 0) return null;
      meta.textContent =
        "Noch ohne Adresse: " + offen.join(", ") + " — Eintrag in assets/js/config.js";
      return meta;
    }

    if (tile.type === "local") {
      if (targets.length > 0) {
        // Wenn ein vollständiger Startbefehl hinterlegt ist, zeigt die Kachel
        // ihn — er sagt mehr aus als das interne Protokoll-Ziel.
        meta.appendChild(document.createTextNode("Start: "));
        meta.appendChild(el("code", null, tile.launch.command || tile.launch.target));
      } else {
        meta.textContent =
          (tile.launch.hint || "Startbefehl fehlt") + " — Eintrag in assets/js/config.js";
      }
      return meta;
    }

    return null;
  }

  /**
   * Einzel-Links unterhalb von "Alle Tabs öffnen". Bis zu drei Ansichten
   * stehen offen da; bei mehr wandern sie in ein Aufklappfeld, damit die
   * Kachel auch bei vielen Ibis-Ansichten kompakt bleibt.
   */
  function buildSingleLinks(targets) {
    var list = el("div", "card__links");
    targets.forEach(function (entry) {
      var single = el("a", "btn btn--soft btn--small", entry.label);
      single.href = entry.url;
      single.target = "_blank";
      single.rel = "noopener";
      list.appendChild(single);
    });

    if (targets.length <= 3) return list;

    var details = el("details", "card__more");
    details.appendChild(
      el("summary", null, "Einzeln öffnen (" + targets.length + ")")
    );
    details.appendChild(list);
    return details;
  }

  function buildCard(tile) {
    var targets = readyTargets(tile);
    var ready = targets.length > 0;

    var card = el("article", "card accent-" + (tile.accent || "blush"));
    card.id = "tile-" + tile.id;

    var top = el("div", "card__top");
    var iconWrap = el("div", "card__icon");
    iconWrap.appendChild(icon(tile.icon));
    top.appendChild(iconWrap);
    top.appendChild(buildBadge(tile, targets));
    card.appendChild(top);

    card.appendChild(el("h3", null, tile.title));
    card.appendChild(el("p", "card__desc", tile.description));

    var meta = buildMeta(tile, targets);
    if (meta) card.appendChild(meta);

    /* --- Aktionen ---------------------------------------------------- */
    var actions = el("div", "card__actions");

    /* Auswahl-Kachel (z. B. Einteilung A/B): je Variante ein Button.
       Varianten ohne Adresse bleiben inaktiv, die übrigen funktionieren. */
    if (tile.type === "choice") {
      var row = el("div", "choice");
      (tile.options || []).forEach(function (option) {
        var optionTargets = targetsOf(option, tile.title);
        var button = el("button", "btn btn--primary choice__btn", option.label);
        button.type = "button";
        button.setAttribute("aria-label", tile.title + " " + option.label + " öffnen");
        button.disabled = optionTargets.length === 0;
        if (button.disabled) {
          button.title = "Aktiv, sobald die Adresse in config.js hinterlegt ist.";
        }
        button.addEventListener("click", function () {
          openMany(targetsOf(option, tile.title));
        });
        row.appendChild(button);
      });
      actions.appendChild(row);
      card.appendChild(actions);
      return card;
    }

    var primary;

    if (tile.type === "link" && ready) {
      /* Einzelziel bewusst als echter Link, nicht als Skript-Aufruf: so
         greift kein Popup-Blocker, und Ziele auf Netzlaufwerken (file://)
         öffnen überhaupt erst — die lässt der Browser per window.open
         nicht zu. */
      primary = el("a", "btn btn--primary");
      primary.href = tile.url;
      primary.target = "_blank";
      primary.rel = "noopener";
      primary.appendChild(icon("external"));
      primary.appendChild(document.createTextNode("Öffnen"));
    } else {
      primary = el("button", "btn btn--primary");
      primary.type = "button";

      if (tile.type === "multi") {
        primary.appendChild(icon("grid"));
        primary.appendChild(document.createTextNode("Alle Tabs öffnen"));
        primary.addEventListener("click", function () {
          openMany(readyTargets(tile));
        });
      } else if (tile.type === "local") {
        primary.appendChild(icon("play"));
        primary.appendChild(document.createTextNode("Lokal starten"));
        primary.addEventListener("click", function () {
          launchLocal(tile);
        });
      } else {
        primary.appendChild(icon("external"));
        primary.appendChild(document.createTextNode("Öffnen"));
      }

      primary.disabled = !ready;
      if (!ready) {
        primary.title = "Aktiv, sobald die Adresse in config.js hinterlegt ist.";
      }
    }

    actions.appendChild(primary);

    /* Sekundäraktionen: bei Ibis je Ansicht ein einzelner Pillen-Button,
       bei wmax das Kopieren des Startpfads. */
    if (tile.type === "multi" && ready) {
      card.appendChild(actions);
      card.appendChild(buildSingleLinks(targets));
      return card;
    }

    if (tile.type === "local" && ready) {
      var hatBefehl = isFilled(tile.launch.command);
      var copyBtn = el("button", "btn btn--quiet");
      copyBtn.type = "button";
      copyBtn.appendChild(icon("copy"));
      copyBtn.appendChild(
        document.createTextNode(hatBefehl ? "Befehl kopieren" : "Pfad kopieren")
      );
      copyBtn.title = hatBefehl
        ? "Zum Einfügen in Win+R — funktioniert auch ohne registrierten Handler."
        : "";
      copyBtn.addEventListener("click", function () {
        copyToClipboard(
          hatBefehl ? tile.launch.command : tile.launch.target,
          hatBefehl ? "Startbefehl" : "Startpfad"
        );
      });
      actions.appendChild(copyBtn);
    }

    card.appendChild(actions);
    return card;
  }

  /* --------------------------------------------------------- Sektionsbau */

  function buildSections() {
    var host = document.getElementById("sections");
    var order = Object.keys(cfg.groups);

    // Gruppen, die in tiles vorkommen, aber in groups fehlen, kommen ans Ende
    // — so bleibt das Dashboard beim Erweitern heil.
    cfg.tiles.forEach(function (tile) {
      var group = tile.group || "weitere";
      if (order.indexOf(group) === -1) order.push(group);
    });

    order.forEach(function (groupKey) {
      var tiles = cfg.tiles.filter(function (tile) {
        return (tile.group || "weitere") === groupKey;
      });
      if (tiles.length === 0) return;

      var groupMeta = cfg.groups[groupKey] || { title: "Weitere", hint: "" };

      var section = el("section", "section");
      section.id = groupKey;

      var head = el("div", "section__head");
      head.appendChild(el("h2", null, groupMeta.title));
      if (groupMeta.hint) head.appendChild(el("p", "section__hint", groupMeta.hint));
      section.appendChild(head);

      var grid = el("div", "grid");
      tiles.forEach(function (tile) {
        grid.appendChild(buildCard(tile));
      });
      section.appendChild(grid);

      host.appendChild(section);
    });
  }

  /* ------------------------------------------------------------- Header */

  function buildNav() {
    var list = document.getElementById("mainnav-list");
    (cfg.nav || []).forEach(function (item) {
      var li = el("li");
      var link = el("a", "mainnav__link", item.label);
      link.href = item.href;
      if (item.current) link.setAttribute("aria-current", "page");
      li.appendChild(link);
      list.appendChild(li);
    });
  }

  function initNavToggle() {
    var toggle = document.getElementById("nav-toggle");
    var nav = document.getElementById("mainnav");
    toggle.appendChild(icon("menu"));

    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", String(!open));
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.setAttribute("aria-label", open ? "Menü öffnen" : "Menü schließen");
    });

    // Nach einem Sprung zur Sektion das mobile Menü wieder schließen.
    nav.addEventListener("click", function (event) {
      if (event.target.closest(".mainnav__link")) {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------------------------------------------------- Hell / Dunkel */

  /**
   * Umschalter für das Erscheinungsbild. Ohne gespeicherte Wahl folgt das
   * Dashboard dem Betriebssystem und reagiert auch auf spätere Wechsel; nach
   * einem Klick gilt die getroffene Wahl dauerhaft.
   *
   * Das Attribut data-theme selbst setzt bereits der kleine Vorab-Schnipsel
   * im <head> — hier geht es nur noch um Knopf und Speicherung.
   */
  function initThemeToggle() {
    var button = document.getElementById("theme-toggle");
    var systemDark = window.matchMedia("(prefers-color-scheme: dark)");

    function stored() {
      try {
        return window.localStorage.getItem("rc-theme");
      } catch (err) {
        return null; // im Firmenprofil kann der Speicher gesperrt sein
      }
    }

    function apply(theme) {
      document.documentElement.setAttribute("data-theme", theme);
      var toDark = theme !== "dark";
      button.textContent = "";
      button.appendChild(icon(toDark ? "moon" : "sun"));
      button.setAttribute(
        "aria-label",
        toDark
          ? "Dunkles Erscheinungsbild einschalten"
          : "Helles Erscheinungsbild einschalten"
      );
    }

    apply(document.documentElement.getAttribute("data-theme") || "light");

    button.addEventListener("click", function () {
      var next =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      apply(next);
      try {
        window.localStorage.setItem("rc-theme", next);
      } catch (err) {
        /* nicht kritisch — die Wahl gilt dann nur für diese Sitzung */
      }
    });

    // Systemwechsel nur übernehmen, solange niemand aktiv umgeschaltet hat.
    var onSystemChange = function (event) {
      if (!stored()) apply(event.matches ? "dark" : "light");
    };
    if (systemDark.addEventListener) {
      systemDark.addEventListener("change", onSystemChange);
    } else if (systemDark.addListener) {
      systemDark.addListener(onSystemChange); // ältere Browser
    }
  }

  function startClock() {
    var out = document.getElementById("clock");
    function tick() {
      var now = new Date();
      out.textContent =
        now.toLocaleDateString("de-DE", {
          weekday: "short",
          day: "2-digit",
          month: "2-digit",
        }) +
        " · " +
        now.toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }) +
        " Uhr";
    }
    tick();
    window.setInterval(tick, 20000);
  }

  function fillMeta() {
    document.getElementById("brand-sub").textContent = cfg.meta.wordmarkSub;
    document.getElementById("env-label").textContent = cfg.meta.environment;
  }

  document.getElementById("popup-notice-close").addEventListener("click", function () {
    notice.hidden = true;
  });

  fillMeta();
  buildNav();
  buildSections();
  initNavToggle();
  initThemeToggle();
  startClock();
})();
