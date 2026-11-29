/* =========================================================
   [FC] AI 101 — shared JavaScript
   Plain JS, no frameworks, no tracking, no storage.
   Each feature only runs if its markup is on the page.
   ========================================================= */
(function () {
  "use strict";

  document.documentElement.classList.remove("no-js");

  /* ---------- Helpers ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }
  function icon(name) {
    return el("span", { "class": "material-symbols-rounded", "aria-hidden": "true", text: name });
  }

  /* ---------- 1. Mobile navigation ---------- */
  var navToggle = $(".nav-toggle");
  var nav = $(".site-nav");
  if (navToggle && nav) {
    navToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* ---------- 2. Tabs (keyboard: arrow keys, Home, End) ---------- */
  $all("[role='tablist']").forEach(function (list) {
    var tabs = $all("[role='tab']", list);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });
      tab.addEventListener("keydown", function (e) {
        var next = null;
        if (e.key === "ArrowRight" || e.key === "ArrowDown") next = tabs[(i + 1) % tabs.length];
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === "Home") next = tabs[0];
        if (e.key === "End") next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- 4. "Where do I get started?" quiz (Home) ---------- */
  var ROUTES = {
    "exp-new":       { href: "overview.html#terms", label: "Start with plain-language AI terms", page: "AI Overview" },
    "exp-some":      { href: "overview.html#rules", label: "Review the rules for using AI for County work", page: "AI Overview" },
    "exp-lots":      { href: "best-practices.html#check-verify", label: "Practice checking and verifying AI output", page: "Best Practices" },
    "goal-basics":   { href: "overview.html#terms", label: "Learn what AI is and how it works", page: "AI Overview" },
    "goal-tools":    { href: "tools.html#tools-table", label: "See which AI tools are approved or in pilot", page: "Tools and Resources" },
    "goal-allowed":  { href: "best-practices.html#approval-flow", label: "Check whether your use case is likely to be approved", page: "Best Practices" },
    "goal-cite":     { href: "best-practices.html#disclose", label: "Learn how to disclose and cite AI", page: "Best Practices" },
    "goal-buy":      { href: "tools.html#review-framework", label: "Follow the AI Review Framework for new AI systems", page: "Tools and Resources" },
    "goal-other":    { href: "contact.html", label: "Your question is outside what this site covers. Reach out for help.", page: "Contact and Help", outOfScope: true },
    "data-public":   { href: "index.html#risk-matrix", label: "Confirm your use is low risk with the risk level guide", page: "Home" },
    "data-personal": { href: "best-practices.html#security", label: "Read the security and privacy guidance", page: "Best Practices" },
    "data-sensitive":{ href: "contact.html", label: "Highly sensitive data needs IT approval first. Contact IT before you start.", page: "Contact and Help", outOfScope: true },
    "data-unsure":   { href: "index.html#risk-matrix", label: "Use the risk level guide to sort out what kind of information you have", page: "Home" },
    "acct-county":   { href: "tools.html#tools-table", label: "Confirm you have access to the tool you plan to use", page: "Tools and Resources" },
    "acct-personal": { href: "best-practices.html#personal-accounts", label: "Read why personal AI accounts shouldn't be used for County work", page: "Best Practices" },
    "acct-unsure":   { href: "tools.html#tools-table", label: "Find out how to check which tools you can use", page: "Tools and Resources" },
    "train-basic":   { href: "tools.html#training", label: "Start the basic AI training for all County workers", page: "Tools and Resources" },
    "train-adv":     { href: "tools.html#training", label: "Look at advanced training for power users", page: "Tools and Resources" },
    "train-none":    null,
    "train-dept":    { href: "contact.html", label: "Department-specific training or guidance isn't covered here yet. Contact us.", page: "Contact and Help", outOfScope: true }
  };

  var quiz = $("#start-quiz");
  if (quiz) {
    var steps = $all(".quiz-step", quiz);
    var bar = $(".progress-bar", quiz);
    var progress = $(".progress", quiz);
    var backBtn = $("#quiz-back", quiz);
    var nextBtn = $("#quiz-next", quiz);
    var results = $("#quiz-results", quiz);
    var controls = $(".quiz-controls", quiz);
    var current = 0;

    function answered(i) { return !!$("input:checked", steps[i]); }
    function show(i, moveFocus) {
      current = i;
      steps.forEach(function (s, n) { s.hidden = n !== i; });
      var pct = Math.round((i / steps.length) * 100);
      bar.style.width = pct + "%";
      progress.setAttribute("aria-valuenow", String(pct));
      progress.setAttribute("aria-valuetext", "Question " + (i + 1) + " of " + steps.length);
      backBtn.disabled = i === 0;
      nextBtn.disabled = !answered(i);
      nextBtn.textContent = i === steps.length - 1 ? "See my results" : "Next question";
      if (moveFocus) {
        var legend = $("legend", steps[i]);
        legend.setAttribute("tabindex", "-1");
        legend.focus();
      }
    }
    function finish() {
      var picks = $all("input:checked", quiz).map(function (inp) { return inp.value; });
      var seen = {};
      var recs = [];
      var out = false;
      picks.forEach(function (v) {
        var r = ROUTES[v];
        if (!r) return;
        if (r.outOfScope) out = true;
        if (seen[r.href] && !r.outOfScope) return;
        seen[r.href] = true;
        recs.push(r);
      });
      // Out-of-scope answers put Contact first.
      recs.sort(function (a, b) { return (b.outOfScope ? 1 : 0) - (a.outOfScope ? 1 : 0); });

      steps.forEach(function (s) { s.hidden = true; });
      controls.hidden = true;
      bar.style.width = "100%";
      progress.setAttribute("aria-valuenow", "100");
      progress.setAttribute("aria-valuetext", "Finished");

      results.innerHTML = "";
      var h = el("h3", { tabindex: "-1", text: out ? "Some of your answers go beyond this site" : "Here's where to start" });
      results.appendChild(h);
      results.appendChild(el("p", { text: out
        ? "We've put the best contact first, followed by the pages that fit your other answers."
        : "Based on your answers, these sections will help most. Work through them in order." }));
      var ul = el("ul");
      recs.forEach(function (r) {
        var a = el("a", { href: r.href, text: r.label });
        var meta = el("span", { "class": "muted", text: " (" + r.page + ")" });
        ul.appendChild(el("li", null, [icon(r.outOfScope ? "support_agent" : "arrow_forward"), el("span", null, [a, meta])]));
      });
      results.appendChild(ul);
      var restart = el("button", { type: "button", "class": "btn btn-secondary", text: "Start over" });
      restart.addEventListener("click", function () {
        $all("input", quiz).forEach(function (inp) { inp.checked = false; });
        results.hidden = true;
        controls.hidden = false;
        show(0, true);
      });
      results.appendChild(el("div", { "class": "btn-row" }, [restart]));
      results.hidden = false;
      h.focus();
    }

    $all("input[type='radio']", quiz).forEach(function (inp) {
      inp.addEventListener("change", function () { nextBtn.disabled = !answered(current); });
    });
    nextBtn.addEventListener("click", function () {
      if (!answered(current)) return;
      if (current < steps.length - 1) show(current + 1, true);
      else finish();
    });
    backBtn.addEventListener("click", function () { if (current > 0) show(current - 1, true); });
    show(0, false);
  }

  /* ---------- 5. "Check and verify" practice scenarios (Best Practices) ----------
     Correct answers highlight in mint with a check icon.
     Incorrect answers use a neutral gray state, not red. */
  $all(".scenario").forEach(function (sc) {
    var choices = $all(".choice", sc);
    var fb = $(".feedback", sc);
    choices.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var correct = btn.getAttribute("data-correct") === "true";
        choices.forEach(function (c) {
          c.classList.remove("is-correct", "is-incorrect");
          c.setAttribute("aria-pressed", "false");
          var ic = $(".material-symbols-rounded", c);
          if (ic) ic.textContent = "check_circle";
        });
        btn.setAttribute("aria-pressed", "true");
        if (correct) {
          btn.classList.add("is-correct");
        } else {
          btn.classList.add("is-incorrect");
          $(".material-symbols-rounded", btn).textContent = "info";
          var right = choices.filter(function (c) { return c.getAttribute("data-correct") === "true"; })[0];
          if (right) right.classList.add("is-correct");
        }
        fb.innerHTML = "";
        fb.appendChild(el("div", { "class": "feedback-box" + (correct ? " is-correct" : "") }, [
          el("p", { html: "<strong>" + (correct ? "That's right. " : "Not quite. ") + "</strong>" + btn.getAttribute("data-feedback") })
        ]));
      });
    });
  });

  /* ---------- 6. "Will this use case be approved?" decision flowchart (Best Practices) ----------
     Built from the San José risk matrix, the County's discouraged-uses list,
     and the rule to use County-issued tools with a work account. */
  var TREE = {
    account: {
      q: "Are you using a County-approved tool, signed in with your work account?",
      help: "Approved and pilot tools are listed on the Tools and Resources page.",
      yes: "discouraged", no: "out-account"
    },
    discouraged: {
      q: "Is this one of the County's discouraged uses?",
      help: "Automated decision-making, biometric identification, emotion analysis, social scoring, behavior manipulation, or autonomous weapons systems.",
      yes: "out-discouraged", no: "sensitive"
    },
    sensitive: {
      q: "Would you enter highly sensitive information?",
      help: "For example Social Security numbers, bank or credit card numbers, protected health information (HIPAA), criminal justice information (CJIS), or legal and judicial files.",
      yes: "out-high", no: "people"
    },
    people: {
      q: "Will AI be used to evaluate people or make a sensitive decision, or to copy someone's voice?",
      help: "For example reviewing applicants, proposals or employees, or decisions about health plans, bail, convictions or program admission. AI can help with wording, but a person must make the evaluation.",
      yes: "out-high", no: "mid"
    },
    mid: {
      q: "Does it include personal or confidential information, or will it become an official or public-facing document?",
      help: "Personal information includes a name, birth date or email. Public-facing work includes memos, social media posts, job postings, translations, slides, images and code.",
      yes: "out-mid", no: "out-low"
    },
    "out-account": {
      outcome: "high", title: "Stop: switch to an approved tool first",
      text: "Don't use a personal AI account for County work. Prompts and outputs can become public records, and personal accounts keep them outside County control.",
      link: { href: "tools.html#tools-table", text: "See approved and pilot tools" }
    },
    "out-discouraged": {
      outcome: "high", title: "Not likely to be approved",
      text: "The County discourages this use because it is risky or unethical. If you think your situation is an exception, talk to IT before doing anything.",
      link: { href: "contact.html", text: "Contact IT" }
    },
    "out-high": {
      outcome: "high", title: "High risk: prohibited unless IT approves",
      text: "Don't start until IT approves it. If IT says yes, several people must review the work thoroughly before it is final.",
      link: { href: "contact.html", text: "Ask IT for a review" }
    },
    "out-mid": {
      outcome: "mid", title: "Mid risk: likely OK with extra care",
      text: "Check the tone and wording against County style, cite a verifiable source for every fact, and keep prohibited information out of your prompts. Public-facing documents get a high-level review before release.",
      link: { href: "#disclose", text: "How to disclose and cite AI" }
    },
    "out-low": {
      outcome: "low", title: "Low risk: likely OK",
      text: "Go ahead and draft. Fact-check and edit the output before it is used anywhere public.",
      link: { href: "#check-verify", text: "Practice checking AI output" }
    }
  };

  var decider = $("#decider");
  if (decider) {
    var path = [];
    function render(focusLast) {
      decider.innerHTML = "";
      var ol = el("ol", { "class": "decider-path", "aria-label": "Your path through the flowchart" });
      var nodeId = "account";
      path.forEach(function (step, i) {
        var n = TREE[step.id];
        var li = el("li", { "class": "answered" });
        var node = el("div", { "class": "flow-node flow-node--decision" }, [
          el("p", { "class": "node-title" }, [icon("help"), document.createTextNode(n.q)]),
          el("span", { "class": "answer-chip" }, [icon(step.answer === "yes" ? "check" : "close"), document.createTextNode("You answered " + (step.answer === "yes" ? "Yes" : "No"))])
        ]);
        li.appendChild(node);
        li.appendChild(el("span", { "class": "connector", "aria-hidden": "true" }));
        ol.appendChild(li);
        nodeId = n[step.answer];
      });

      var cur = TREE[nodeId];
      var li = el("li");
      var title;
      if (cur.outcome) {
        title = el("p", { "class": "node-title", tabindex: "-1" }, [icon(cur.outcome === "low" ? "check_circle" : cur.outcome === "mid" ? "error" : "warning"), document.createTextNode(cur.title)]);
        var restart = el("button", { type: "button", "class": "btn btn-secondary", text: "Start over" });
        restart.addEventListener("click", function () { path = []; render(true); });
        var back = el("button", { type: "button", "class": "btn btn-secondary", text: "Go back one step" });
        back.addEventListener("click", function () { path.pop(); render(true); });
        li.appendChild(el("div", { "class": "flow-node flow-node--outcome-" + cur.outcome, role: "status" }, [
          title,
          el("p", { text: cur.text }),
          el("p", null, [el("a", { href: cur.link.href, text: cur.link.text })]),
          el("div", { "class": "btn-row" }, [back, restart])
        ]));
      } else {
        title = el("p", { "class": "node-title", tabindex: "-1", id: "decider-q" }, [icon("help"), document.createTextNode(cur.q)]);
        var yes = el("button", { type: "button", "class": "btn btn-primary", text: "Yes" });
        var no = el("button", { type: "button", "class": "btn btn-secondary", text: "No" });
        yes.addEventListener("click", function () { path.push({ id: nodeId, answer: "yes" }); render(true); });
        no.addEventListener("click", function () { path.push({ id: nodeId, answer: "no" }); render(true); });
        var row = el("div", { "class": "btn-row", role: "group", "aria-labelledby": "decider-q" }, [yes, no]);
        if (path.length) {
          var backBtn2 = el("button", { type: "button", "class": "btn btn-secondary", text: "Back" });
          backBtn2.addEventListener("click", function () { path.pop(); render(true); });
          row.appendChild(backBtn2);
        }
        li.appendChild(el("div", { "class": "flow-node flow-node--decision" }, [
          el("p", { "class": "muted", text: "Question " + (path.length + 1) }),
          title,
          el("p", { text: cur.help }),
          row
        ]));
      }
      ol.appendChild(li);
      decider.appendChild(ol);
      if (focusLast) title.focus();
    }
    render(false);
  }

  /* ---------- 7. Sticky header height (keeps anchor jumps from hiding under it) ---------- */
  var stickyTop = $(".sticky-top");
  function setStickyHeight() {
    if (!stickyTop) return;
    document.documentElement.style.setProperty("--sticky-h", (stickyTop.offsetHeight + 12) + "px");
  }
  setStickyHeight();
  window.addEventListener("resize", setStickyHeight);

  /* ---------- 8. Back-to-top button ---------- */
  var toTop = $(".back-to-top");
  if (toTop) {
    var onScroll = function () { toTop.classList.toggle("is-visible", window.scrollY > 500); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    toTop.addEventListener("click", function (e) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
      var brand = $(".brand");
      if (brand) brand.focus({ preventScroll: true });
    });
  }

  /* ---------- 9. "Jump to sections": sidebar (wide) and dropdown (narrow) ----------
     Marks the section you're reading in both lists. */
  var jumpToggle = $(".jump-toggle");
  var jumpMobileList = $("#jump-mobile-list");
  var jumpCurrent = $(".jump-current");
  function closeJumpMenu(focusToggle) {
    if (!jumpToggle) return;
    jumpMobileList.hidden = true;
    jumpToggle.setAttribute("aria-expanded", "false");
    if (focusToggle) jumpToggle.focus();
    setStickyHeight();
  }
  if (jumpToggle && jumpMobileList) {
    jumpToggle.addEventListener("click", function () {
      var open = jumpMobileList.hidden;
      jumpMobileList.hidden = !open;
      jumpToggle.setAttribute("aria-expanded", String(open));
      setStickyHeight();
    });
    $all("a", jumpMobileList).forEach(function (a) {
      a.addEventListener("click", function () { closeJumpMenu(false); });
    });
    jumpMobileList.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeJumpMenu(true);
    });
  }
  var jumpLinks = $all(".jump-side a, .jump-mobile-list a");
  if (jumpLinks.length && "IntersectionObserver" in window) {
    var ids = [];
    jumpLinks.forEach(function (a) {
      var id = a.getAttribute("href").slice(1);
      if (ids.indexOf(id) < 0) ids.push(id);
    });
    var targets = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    var visible = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { visible[en.target.id] = en.isIntersecting; });
      var current = null;
      targets.forEach(function (t) { if (!current && visible[t.id]) current = t.id; });
      jumpLinks.forEach(function (a) {
        if (current && a.getAttribute("href") === "#" + current) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
      if (jumpCurrent) {
        var label = current ? $(".jump-mobile-list a[href='#" + current + "']") : null;
        jumpCurrent.textContent = label ? label.textContent : "";
      }
    }, { rootMargin: "-30% 0px -60% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  }

  /* ---------- 10. Open a <details> when a link or search result points to it ---------- */
  function openTarget() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var t = document.getElementById(id);
    if (t && t.tagName === "DETAILS") t.open = true;
    if (t) {
      var parentDetails = t.closest("details");
      if (parentDetails) parentDetails.open = true;
    }
  }
  window.addEventListener("hashchange", openTarget);
  openTarget();

  /* ---------- 11. Site search (expanding bar in the header) ----------
     Uses js/search-index.js (a static list of every section on every page),
     so it works without a server. Update that file when page content changes. */
  var searchWrap = $("#header-search");
  var searchInput = $("#site-search");
  var searchDropdown = $("#search-dropdown");
  var searchResults = $("#search-results");
  var searchStatus = $("#search-status");
  var headerInner = $(".header-inner");
  var INDEX = window.FC_SEARCH_INDEX || [];

  function openSearch() {
    searchWrap.classList.add("is-active");
    headerInner.classList.add("search-active");
    if (nav && nav.classList.contains("is-open")) { nav.classList.remove("is-open"); navToggle.setAttribute("aria-expanded", "false"); }
    if (searchInput.value.trim().length) searchDropdown.hidden = false;
  }
  function closeSearch(returnFocus) {
    searchDropdown.hidden = true;
    searchWrap.classList.remove("is-active");
    headerInner.classList.remove("search-active");
    if (returnFocus) searchInput.focus();
  }
  function escapeHtml(t) {
    return t.replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; });
  }
  function escapeRe(t) { return t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
  function highlight(text, words) {
    var safe = escapeHtml(text);
    words.forEach(function (w) {
      safe = safe.replace(new RegExp("(" + escapeRe(escapeHtml(w)) + ")", "ig"), "<mark>$1</mark>");
    });
    return safe;
  }
  function snippet(text, words) {
    var lower = text.toLowerCase();
    var pos = -1;
    words.some(function (w) { pos = lower.indexOf(w); return pos >= 0; });
    var start = Math.max(0, pos - 60);
    var out = text.slice(start, start + 170);
    return (start > 0 ? "…" : "") + out + (start + 170 < text.length ? "…" : "");
  }
  function runSearch() {
    var q = searchInput.value.trim().toLowerCase();
    searchResults.innerHTML = "";
    searchDropdown.hidden = q.length === 0;
    if (q.length < 2) { searchStatus.textContent = q.length ? "Keep typing…" : ""; return; }
    var words = q.split(/\s+/).filter(Boolean);
    var hits = INDEX.map(function (item) {
      var title = item.title.toLowerCase();
      var text = item.text.toLowerCase();
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var inTitle = title.indexOf(words[i]) >= 0;
        var inText = text.indexOf(words[i]) >= 0;
        if (!inTitle && !inText) return null;
        score += (inTitle ? 5 : 0) + (inText ? 1 : 0);
      }
      if (item.kind === "section") score += 1;
      return { item: item, score: score };
    }).filter(Boolean).sort(function (a, b) { return b.score - a.score; }).slice(0, 10);

    searchStatus.textContent = hits.length
      ? hits.length + (hits.length === 1 ? " result" : " results") + (hits.length === 10 ? " (showing the top 10)" : "")
      : "No results. Try another word, or visit Contact and Help.";
    hits.forEach(function (h) {
      var a = el("a", { href: h.item.url });
      a.appendChild(el("span", { "class": "result-page", text: h.item.page }));
      a.appendChild(el("span", { "class": "result-title", html: highlight(h.item.title, words) }));
      a.appendChild(el("span", { "class": "result-snippet", html: highlight(snippet(h.item.text, words), words) }));
      a.addEventListener("click", function () { closeSearch(false); });
      searchResults.appendChild(el("li", null, [a]));
    });
    if (!hits.length) {
      searchResults.appendChild(el("li", null, [el("a", { href: "contact.html", html: '<span class="result-title">Contact and Help</span><span class="result-snippet">Can\'t find it? Ask a person.</span>' })]));
    }
  }
  if (searchWrap && searchInput) {
    searchInput.addEventListener("focus", openSearch);
    searchInput.addEventListener("click", openSearch);
    searchInput.addEventListener("input", runSearch);
    $(".search-form", searchWrap).addEventListener("submit", function (e) {
      e.preventDefault();
      var first = $("a", searchResults);
      if (first) first.focus();
    });
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { var first = $("a", searchResults); if (first) { e.preventDefault(); first.focus(); } }
    });
    searchWrap.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (searchInput.value) { searchInput.value = ""; runSearch(); searchInput.focus(); }
        else { closeSearch(false); searchInput.blur(); }
      }
    });
    searchWrap.addEventListener("focusout", function () {
      setTimeout(function () {
        if (!searchWrap.contains(document.activeElement)) {
          searchDropdown.hidden = true;
          if (!searchInput.value) { searchWrap.classList.remove("is-active"); headerInner.classList.remove("search-active"); }
        }
      }, 0);
    });
    document.addEventListener("click", function (e) {
      if (!searchWrap.contains(e.target)) {
        searchDropdown.hidden = true;
        if (!searchInput.value && document.activeElement !== searchInput) closeSearch(false);
      }
    });
  }

  /* ---------- 12. Tools table: search and status filter ---------- */
  var toolFilter = $("#tool-filter");
  var toolBody = $("#tools-tbody");
  if (toolFilter && toolBody) {
    var toolRows = $all("tr[data-status]", toolBody);
    var statusChips = $all("[data-status-filter]");
    var toolCount = $("#tool-count");
    var activeStatus = "all";
    var emptyRow = el("tr", { "class": "no-results-row", hidden: "" }, [
      el("td", { colspan: "6", text: "No tools match. Clear the search or pick another status." })
    ]);
    toolBody.appendChild(emptyRow);
    var applyTools = function () {
      var q = toolFilter.value.trim().toLowerCase();
      var shown = 0;
      toolRows.forEach(function (r) {
        var ok = (activeStatus === "all" || r.getAttribute("data-status") === activeStatus) &&
                 (!q || r.textContent.toLowerCase().indexOf(q) >= 0);
        r.hidden = !ok;
        if (ok) shown++;
      });
      emptyRow.hidden = shown !== 0;
      toolCount.textContent = "Showing " + shown + " of " + toolRows.length + " tools";
    };
    toolFilter.addEventListener("input", applyTools);
    statusChips.forEach(function (c) {
      c.addEventListener("click", function () {
        activeStatus = c.getAttribute("data-status-filter");
        statusChips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        applyTools();
      });
    });
    applyTools();
  }

  /* ---------- 13. Q&A filter (AI Overview) ---------- */
  var qaChips = $all("[data-qa-filter]");
  if (qaChips.length) {
    var qaItems = $all("#qa-list details");
    var qaCount = $("#qa-count");
    var applyQa = function (f) {
      var shown = 0;
      qaItems.forEach(function (d) {
        var ok = f === "all" || d.getAttribute("data-qa-type") === f;
        d.hidden = !ok;
        if (ok) shown++;
      });
      qaCount.textContent = "Showing " + shown + " of " + qaItems.length + " questions";
    };
    qaChips.forEach(function (c) {
      c.addEventListener("click", function () {
        qaChips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        applyQa(c.getAttribute("data-qa-filter"));
      });
    });
    applyQa("all");
  }


  /* ---------- 14. Key AI terms: expandable nested chart (AI Overview) ---------- */
  var nestBtns = $all(".nest-btn");
  if (nestBtns.length) {
    var setNest = function (btn, open) {
      btn.setAttribute("aria-expanded", String(open));
      document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    };
    var allBtn = $(".nest-all");
    var syncAll = function () {
      var allOpen = nestBtns.every(function (b) { return b.getAttribute("aria-expanded") === "true"; });
      if (allBtn) { allBtn.textContent = allOpen ? "Close all" : "Open all"; allBtn.setAttribute("aria-pressed", String(allOpen)); }
    };
    nestBtns.forEach(function (b) {
      setNest(b, false);
      b.addEventListener("click", function () { setNest(b, b.getAttribute("aria-expanded") !== "true"); syncAll(); });
    });
    if (allBtn) {
      allBtn.addEventListener("click", function () {
        var open = allBtn.getAttribute("aria-pressed") !== "true";
        nestBtns.forEach(function (b) { setNest(b, open); });
        syncAll();
      });
    }
    // Links and search results that point at a term (#term-ml) open that box.
    var openTerm = function () {
      var t = location.hash && document.getElementById(location.hash.slice(1));
      if (t && t.classList.contains("nest")) { setNest($(".nest-btn", t), true); syncAll(); }
    };
    window.addEventListener("hashchange", openTerm);
    openTerm();
  }
})();
