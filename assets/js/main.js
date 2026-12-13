(function () {
  "use strict";

  var SITE = window.SITE;
  if (!SITE) return;

  var SVG_NS = "http://www.w3.org/2000/svg";

  var ICONS = {
    pin: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    external: '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
  };

  var BRAND_ICONS = {
    apple: '<path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/>',
    googleplay: '<path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z"/>',
  };

  function el(tag, attrs) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        if (key === "class") node.className = value;
        else node.setAttribute(key, value === true ? "" : value);
      });
    }
    for (var i = 2; i < arguments.length; i++) append(node, arguments[i]);
    return node;
  }

  function append(node, child) {
    if (child === null || child === undefined || child === false) return;
    if (Array.isArray(child)) child.forEach(function (c) { append(node, c); });
    else node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }

  function icon(name) {
    var brand = Object.prototype.hasOwnProperty.call(BRAND_ICONS, name);
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", brand ? "icon icon-brand" : "icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = brand ? BRAND_ICONS[name] : ICONS[name];
    return svg;
  }

  function rich(text) {
    var frag = document.createDocumentFragment();
    String(text)
      .split(/(\*\*[^*]+\*\*)/g)
      .forEach(function (part) {
        if (!part) return;
        if (/^\*\*[^*]+\*\*$/.test(part)) frag.append(el("strong", null, keepHyphenated(part.slice(2, -2))));
        else frag.append(keepHyphenated(part));
      });
    return frag;
  }

  function keepHyphenated(text) {
    var frag = document.createDocumentFragment();
    text.split(/([A-Za-z0-9+]+(?:-[A-Za-z0-9+]+)+)/g).forEach(function (part, i) {
      if (!part) return;
      frag.append(i % 2 ? el("span", { class: "nowrap" }, part) : document.createTextNode(part));
    });
    return frag;
  }

  function withTrailingIcon(text, name) {
    var cut = text.lastIndexOf(" ") + 1;
    return [text.slice(0, cut), el("span", { class: "nowrap" }, text.slice(cut), icon(name))];
  }

  function external(href, children, className) {
    return el(
      "a",
      { href: href, class: className, target: "_blank", rel: "noopener" },
      children,
      el("span", { class: "visually-hidden" }, " (opens in a new tab)")
    );
  }

  function hostname(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch (e) {
      return url;
    }
  }

  function mount(id, node) {
    var target = document.getElementById(id);
    if (target) target.replaceChildren(node);
  }

  function phone(src, alt, className, eager) {
    return el(
      "div",
      { class: "device " + className },
      el("span", { class: "device-island", "aria-hidden": "true" }),
      el("img", { src: src, alt: alt || "", loading: eager ? "eager" : "lazy", decoding: "async" })
    );
  }

  function splitChars(text) {
    return text.split("").map(function (ch) {
      return el("span", { class: "char" }, ch);
    });
  }

  function pad2(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function seeded(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
  }

  function svgEl(className, viewBox, markup) {
    var svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("viewBox", viewBox);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.innerHTML = markup;
    return svg;
  }

  var MONOGRAM = '<rect x="1.5" y="1.5" width="29" height="29" rx="8"/><path d="M6.75 23 11.25 9l4.5 14M8.4 18h5.7"/><path d="M25.25 9h-6v14h6M19.25 16h5"/>';

  function wheelScreens() {
    var rounds = [];
    SITE.projects.forEach(function (p) {
      var screens = (p.screens || []).slice();
      if (screens.length === 3) screens = [screens[1], screens[0], screens[2]];
      screens.forEach(function (s, k) {
        (rounds[k] = rounds[k] || []).push({ src: s.src, app: p.name, color: p.color, url: p.url });
      });
    });
    return [].concat.apply([], rounds);
  }

  function thumbOf(src) {
    return src.replace(/([^/]+)\.\w+$/, "thumbs/$1.webp");
  }

  function wheelCard(s) {
    var attrs = { class: "wheel-card", tabindex: "-1", draggable: "false" };
    if (s.url) {
      attrs.href = s.url;
      attrs.target = "_blank";
      attrs.rel = "noopener";
      attrs["data-cursor"] = "Visit";
    }
    return el(
      s.url ? "a" : "span",
      attrs,
      el(
        "span",
        { class: "wheel-face wheel-front" },
        el("span", { class: "wheel-island" }),
        el("img", { src: thumbOf(s.src), "data-full": s.src, alt: "", draggable: "false", decoding: "async" }),
        el("span", { class: "wheel-tag" }, el("i", { style: "background: " + (s.color || "var(--accent)") }), s.app)
      ),
      el(
        "span",
        { class: "wheel-face wheel-back" },
        el("span", { class: "wheel-cam" }, el("i"), el("i"), el("b")),
        svgEl("wheel-mark", "0 0 32 32", MONOGRAM)
      )
    );
  }

  function renderWheel() {
    var screens = wheelScreens();
    var copies = Math.max(2, Math.ceil(32 / Math.max(1, screens.length)));
    var cards = [];
    for (var k = 0; k < copies; k++) cards = cards.concat(screens.map(wheelCard));
    return el("div", { class: "wheel", "data-cursor": "Drag" }, el("div", { class: "wheel-world" }, cards));
  }

  function renderStars() {
    var rand = seeded(1984);
    var stars = [];
    for (var i = 0; i < 220; i++) {
      var mag = Math.pow(rand(), 2.6);
      stars.push(
        el("i", {
          style:
            "--x: " + (rand() * 100).toFixed(2) + "%; --y: " + (Math.pow(rand(), 1.3) * 82).toFixed(2) + "%; " +
            "--s: " + (1 + mag * 1.8).toFixed(2) + "px; --o: " + (0.3 + mag * 0.7).toFixed(2) + "; " +
            "--t: " + (3 + rand() * 5).toFixed(2) + "s; --d: " + (-rand() * 8).toFixed(2) + "s",
        })
      );
    }
    return el("span", { class: "sky-stars" }, stars);
  }

  function renderHero() {
    var c = SITE.contact;
    var name = el(
      "h1",
      { id: "hero-title", class: "hero-name" },
      el("span", { class: "visually-hidden" }, SITE.name),
      SITE.name.split(" ").map(function (line, i) {
        return el(
          "span",
          { class: "line line-" + (i + 1), "aria-hidden": "true" },
          el("span", { class: "line-inner" }, splitChars(line))
        );
      })
    );

    var text = el(
      "div",
      { class: "hero-text" },
      el("p", { class: "eyebrow" }, SITE.title),
      name,
      el("p", { class: "about" }, rich(SITE.about)),
      el(
        "div",
        { class: "hero-actions" },
        el(
          "a",
          { class: "btn btn-primary", href: SITE.cv, download: "Abdulrahman-Ellafi-CV.pdf" },
          icon("download"),
          "Download CV"
        ),
        el("a", { class: "btn btn-secondary", href: "mailto:" + c.email }, icon("mail"), "Email me")
      ),
      el(
        "ul",
        { class: "meta-row", "aria-label": "Location and profiles" },
        el("li", null, icon("pin"), SITE.location),
        el("li", null, external(c.linkedin, [icon("linkedin"), "LinkedIn"])),
        el("li", null, external(c.github, [icon("github"), "GitHub"]))
      )
    );

    var frame = el(
      "div",
      { class: "hero-frame", "aria-hidden": "true" },
      el("div", { class: "hero-sky" }, el("span", { class: "sky-glow" }), renderStars()),
      renderWheel(),
      el("span", { class: "hero-window" })
    );

    var frag = document.createDocumentFragment();
    frag.append(frame, el("div", { class: "wrap hero-inner" }, text));
    return frag;
  }

  function renderMarquee() {
    var words = SITE.marquee || [];
    function row(list, className) {
      var items = [];
      for (var k = 0; k < 2; k++) {
        list.forEach(function (w, i) {
          items.push(el("span", { class: "mq-word" + (i % 2 ? " mq-outline" : "") }, w));
          items.push(el("span", { class: "mq-dot" }));
        });
      }
      return el("div", { class: "marquee-row " + className }, el("div", { class: "marquee-track" }, items));
    }
    return el("div", { class: "marquee", "aria-hidden": "true" }, row(words, "mq-a"), row(words.slice().reverse(), "mq-b"));
  }

  function renderStatement() {
    var frag = document.createDocumentFragment();
    String(SITE.statement || "")
      .split(/(\*\*[^*]+\*\*)/g)
      .forEach(function (part) {
        if (!part) return;
        var highlight = /^\*\*[^*]+\*\*$/.test(part);
        (highlight ? part.slice(2, -2) : part).split(/(\s+)/).forEach(function (token) {
          if (!token) return;
          if (/^\s+$/.test(token)) frag.append(" ");
          else frag.append(el("span", { class: highlight ? "w hl" : "w" }, token));
        });
      });
    return frag;
  }

  function renderStats() {
    var frag = document.createDocumentFragment();
    (SITE.stats || []).forEach(function (s) {
      frag.append(
        el(
          "li",
          { class: "stat" },
          el("p", { class: "stat-figure" }, el("span", { class: "stat-num", "data-value": s.value }, String(s.value)), s.suffix || ""),
          el("p", { class: "stat-label" }, s.label)
        )
      );
    });
    return frag;
  }

  function storeLink(href, logo, store, label) {
    var a = external(href, [icon(logo), el("span", { class: "visually-hidden" }, label)], "store-link");
    a.setAttribute("title", store);
    return a;
  }

  function isDarkColour(hex) {
    var n = parseInt(String(hex || "#ffffff").replace("#", ""), 16);
    var lin = function (c) {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    var l = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
    return l < 0.3;
  }

  function renderPanel(p, i, all) {
    var screens = p.screens || [];
    var phones = screens.map(function (s, k) {
      var role = screens.length === 3 && k !== 1 ? "panel-phone-side" : "panel-phone-main";
      return phone(s.src, s.alt, "panel-phone " + role, false);
    });

    var browser = p.desktop
      ? el(
          "div",
          { class: "browser" },
          el("div", { class: "browser-bar", "aria-hidden": "true" }, el("span"), el("span"), el("span")),
          el("img", { src: p.desktop.src, alt: p.desktop.alt || "", loading: "lazy", decoding: "async" })
        )
      : null;

    var mediaClass = "panel-media" + (p.desktop ? " panel-media-web" : "");
    var media = p.url
      ? el(
          "a",
          { class: mediaClass, href: p.url, target: "_blank", rel: "noopener", tabindex: "-1", "aria-hidden": "true", "data-cursor": "Visit" },
          browser,
          phones
        )
      : el("div", { class: mediaClass }, browser, phones);

    var links = [];
    if (p.appStore) links.push(storeLink(p.appStore, "apple", "App Store", p.name + " on the App Store"));
    if (p.googlePlay) links.push(storeLink(p.googlePlay, "googleplay", "Google Play", p.name + " on Google Play"));
    if (p.url) links.push(external(p.url, [hostname(p.url), icon("external")], "case-site"));
    var footer = links.length
      ? el("div", { class: "case-links" }, links)
      : p.tech
        ? el("p", { class: "panel-tech" }, p.tech)
        : null;

    return el(
      "li",
      { class: "panel " + (isDarkColour(p.color) ? "panel-dark" : "panel-light"), style: "--panel-bg: " + (p.color || "var(--tint)") },
      el(
        "div",
        { class: "panel-text" },
        el("p", { class: "panel-index", "aria-hidden": "true" }, pad2(i + 1) + " / " + pad2(all.length)),
        el("h3", { class: "panel-name" }, p.name),
        el("p", { class: "panel-summary" }, rich(p.summary)),
        footer
      ),
      media
    );
  }

  function renderProjects() {
    return el("div", { class: "hscroll" }, el("ul", { class: "track" }, SITE.projects.map(renderPanel)));
  }

  function renderProjectsNote() {
    return el("div", { class: "wrap" }, SITE.projectsNote ? el("p", { class: "projects-note" }, rich(SITE.projectsNote)) : null);
  }

  function renderScreens() {
    var speeds = [1.4, 0.75, 1.15, 0.7, 1.3, 0.95, 1.2, 0.8, 1.35, 0.85, 1.1, 0.9];
    return el(
      "div",
      { class: "screens-inner" },
      el("p", { class: "screens-word", "aria-hidden": "true" }, "Screens"),
      el(
        "ul",
        { class: "shots" },
        (SITE.gallery || []).map(function (g, i) {
          return el(
            "li",
            { class: "shot", "data-speed": speeds[i % speeds.length] },
            phone(g.src, "Screen from " + g.app, "shot-phone", false),
            el("span", { class: "shot-cap" }, g.app)
          );
        })
      )
    );
  }

  function renderPoints(points) {
    return el(
      "ul",
      { class: "points" },
      points.map(function (pt) {
        return el("li", null, rich(pt));
      })
    );
  }

  function renderJob(job) {
    if (job.roles.length === 1) {
      var role = job.roles[0];
      return el(
        "li",
        { class: "job" },
        el("div", { class: "job-head" }, el("h3", null, role.title), el("p", { class: "period" }, role.period)),
        el("p", { class: "job-org" }, [job.company, job.detail].filter(Boolean).join(" · ")),
        renderPoints(role.points)
      );
    }

    return el(
      "li",
      { class: "job" },
      el(
        "div",
        { class: "job-head" },
        el("h3", null, job.company, job.detail ? el("span", { class: "job-detail" }, " · " + job.detail) : null),
        job.period ? el("p", { class: "period" }, job.period) : null
      ),
      el(
        "ol",
        { class: "roles" },
        job.roles.map(function (r) {
          return el(
            "li",
            { class: "role" },
            el("div", { class: "role-head" }, el("h4", null, r.title), el("p", { class: "period" }, r.period)),
            renderPoints(r.points)
          );
        })
      )
    );
  }

  function renderExperience() {
    return el(
      "div",
      { class: "jobs-wrap" },
      el("span", { class: "jobs-line", "aria-hidden": "true" }, el("span", { class: "jobs-progress" })),
      el("ol", { class: "jobs" }, SITE.experience.map(renderJob))
    );
  }

  function renderSkills() {
    return el(
      "dl",
      { class: "skills" },
      SITE.skills.map(function (s) {
        var items = s.items.split(/,\s*/).map(function (item, i, all) {
          return el("span", { class: "skill" }, item + (i < all.length - 1 ? "," : ""));
        });
        var spaced = [];
        items.forEach(function (node, i) {
          if (i) spaced.push(" ");
          spaced.push(node);
        });
        return el("div", null, el("dt", null, s.group), el("dd", null, spaced));
      })
    );
  }

  function renderEducation() {
    var frag = document.createDocumentFragment();
    SITE.education.forEach(function (e) {
      frag.append(
        el(
          "div",
          { class: "edu" },
          el("p", { class: "edu-degree" }, e.degree),
          el("p", { class: "edu-school" }, e.school),
          el("p", { class: "edu-school" }, e.period)
        )
      );
    });
    return frag;
  }

  function renderAchievements() {
    return el(
      "ul",
      { class: "awards" },
      SITE.achievements.map(function (a) {
        var title = a.url ? external(a.url, withTrailingIcon(a.title, "external")) : a.title;
        return el("li", null, el("p", { class: "award-title" }, title), el("p", { class: "award-detail" }, a.detail));
      })
    );
  }

  function renderLanguages() {
    return el(
      "dl",
      { class: "langs" },
      SITE.languages.map(function (l) {
        return el("div", null, el("dt", null, l.name), el("dd", null, l.level));
      })
    );
  }

  function renderContact() {
    var c = SITE.contact;
    return el(
      "div",
      null,
      el("a", { class: "contact-email", href: "mailto:" + c.email }, c.email),
      el(
        "ul",
        { class: "contact-actions" },
        el("li", null, external(c.linkedin, [icon("linkedin"), "LinkedIn"], "btn btn-secondary")),
        el("li", null, external(c.github, [icon("github"), "GitHub"], "btn btn-secondary")),
        el(
          "li",
          null,
          el(
            "a",
            { class: "btn btn-primary", href: SITE.cv, download: "Abdulrahman-Ellafi-CV.pdf" },
            icon("download"),
            "Download CV"
          )
        )
      )
    );
  }

  function addStructuredData() {
    var current = SITE.experience[0];
    var data = {
      "@context": "https://schema.org",
      "@type": "Person",
      name: SITE.name,
      url: "https://abdulrahman.ly/",
      jobTitle: current.roles[0].title,
      worksFor: { "@type": "Organization", name: current.company },
      email: "mailto:" + SITE.contact.email,
      address: { "@type": "PostalAddress", addressLocality: "Tripoli", addressCountry: "LY" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "University of Tripoli" },
      knowsAbout: SITE.skills.map(function (s) { return s.items; }).join(", ").split(", "),
      sameAs: [SITE.contact.linkedin, SITE.contact.github],
    };
    var script = el("script", { type: "application/ld+json" });
    script.textContent = JSON.stringify(data);
    document.head.append(script);
  }

  function setupTheme() {
    var root = document.documentElement;
    var button = document.querySelector(".theme-toggle");
    var media = window.matchMedia("(prefers-color-scheme: dark)");

    function effective() {
      return root.dataset.theme || (media.matches ? "dark" : "light");
    }

    function sync() {
      var theme = effective();
      root.dataset.themeCurrent = theme;
      if (button) button.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }

    if (button) {
      button.addEventListener("click", function () {
        var next = effective() === "dark" ? "light" : "dark";
        root.dataset.theme = next;
        try {
          localStorage.setItem("theme", next);
        } catch (e) {}
        sync();
      });
    }
    if (media.addEventListener) media.addEventListener("change", sync);
    sync();
  }

  function setupHeader() {
    var header = document.querySelector(".site-header");
    if (!header) return;
    var lastY = window.scrollY;
    var onScroll = function () {
      var y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 8);
      header.classList.toggle("is-hidden", y > lastY && y > 240 && !header.contains(document.activeElement));
      lastY = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  mount("hero", renderHero());
  mount("marquee", renderMarquee());
  mount("statement", renderStatement());
  mount("stats", renderStats());
  mount("projects", renderProjects());
  mount("projects-note", renderProjectsNote());
  mount("screens", renderScreens());
  mount("experience-list", renderExperience());
  mount("skills-list", renderSkills());
  mount("education-list", renderEducation());
  mount("achievements-list", renderAchievements());
  mount("languages-list", renderLanguages());
  mount("contact-body", renderContact());

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  addStructuredData();
  setupTheme();
  setupHeader();
})();
