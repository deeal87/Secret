/* ==========================================================================
   app.js — erzeugt das Dashboard aus DASHBOARD_CONFIG (config.js)
   Beim Nachtragen neuer Links muss diese Datei nicht angefasst werden.
   ========================================================================== */

(function () {
  "use strict";

  var cfg = DASHBOARD_CONFIG;

  /* ---------------------------------------------------------------- Icons */

  var ICONS = {
    grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
    desktop: "M3 4h18v12H3zM8 20h8M12 16v4",
    chart: "M4 20V10M10 20V4M16 20v-7M22 20H2",
    orders: "M6 2h9l5 5v15H6zM15 2v5h5M9 13h7M9 17h7",
    external: "M14 3h7v7M21 3l-9 9M19 14v6H4V5h6",
    play: "M6 3l14 9-14 9z",
    copy: "M9 9h11v11H9zM5 15V4h11",
    menu: "M4 7h16M4 12h16M4 17h16",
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

  /** Alle Ziele einer Kachel, die bereits gepflegt sind. */
  function readyTargets(tile) {
    if (tile.type === "multi") {
      return (tile.urls || []).filter(function (entry) {
        return isFilled(entry.url);
      });
    }
    if (tile.type === "local") {
      return isFilled(tile.launch && tile.launch.target)
        ? [{ label: tile.title, url: tile.launch.target }]
        : [];
    }
    return isFilled(tile.url) ? [{ label: tile.title, url: tile.url }] : [];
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

  function showPopupNotice(blocked) {
    noticeLinks.textContent = "";
    blocked.forEach(function (entry, index) {
      if (index > 0) noticeLinks.appendChild(document.createTextNode(" · "));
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
    if (tile.type === "local") return el("span", "badge badge--ready", "Lokal");
    return el("span", "badge badge--ready", "Bereit");
  }

  function buildMeta(tile, targets) {
    var meta = el("p", "card__meta");

    if (tile.type === "multi") {
      if (targets.length > 0) {
        meta.textContent = targets
          .map(function (entry) { return entry.label; })
          .join("  ·  ");
      } else {
        meta.textContent =
          "Noch keine Ibis-Adressen hinterlegt — Eintrag in assets/js/config.js";
      }
      return meta;
    }

    if (tile.type === "local") {
      if (targets.length > 0) {
        meta.appendChild(document.createTextNode("Start: "));
        meta.appendChild(el("code", null, tile.launch.target));
      } else {
        meta.textContent =
          (tile.launch.hint || "Startbefehl fehlt") + " — Eintrag in assets/js/config.js";
      }
      return meta;
    }

    return null;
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
    var primary = el("button", "btn btn--primary");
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
      primary.addEventListener("click", function () {
        if (!openTab(tile.url)) {
          showPopupNotice([{ label: tile.title, url: tile.url }]);
          toast("Der Browser hat den Tab blockiert.", "error");
        }
      });
    }

    primary.disabled = !ready;
    if (!ready) {
      primary.title = "Aktiv, sobald die Adresse in config.js hinterlegt ist.";
    }
    actions.appendChild(primary);

    /* Sekundäraktionen: bei Ibis je Ansicht ein einzelner Pillen-Button,
       bei wmax das Kopieren des Startpfads. */
    if (tile.type === "multi" && ready) {
      targets.forEach(function (entry) {
        var single = el("a", "btn btn--soft", entry.label);
        single.href = entry.url;
        single.target = "_blank";
        single.rel = "noopener";
        actions.appendChild(single);
      });
    } else if (tile.type === "local" && ready) {
      var copyBtn = el("button", "btn btn--quiet");
      copyBtn.type = "button";
      copyBtn.appendChild(icon("copy"));
      copyBtn.appendChild(document.createTextNode("Pfad kopieren"));
      copyBtn.addEventListener("click", function () {
        copyToClipboard(tile.launch.target, "Startpfad");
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
  startClock();
})();
