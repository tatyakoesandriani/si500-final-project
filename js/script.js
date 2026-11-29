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

  /* ---------- 3. Risk matrix (Home) ----------
     Source: San José Generative AI Guidelines, risk matrix.
     When the two factors differ, the higher one sets the level
     (same "choose the higher risk" rule as the AI Review Framework). */
  var RISK = {
    low: {
      name: "Low risk",
      icon: "check_circle",
      todo: "Draft freely. Fact-check and edit before anything is used publicly.",
      tab: "tab-low"
    },
    mid: {
      name: "Mid risk",
      icon: "error",
      todo: "Match the County's tone and style, cite a verifiable source for every fact, and never enter prohibited information.",
      tab: "tab-mid"
    },
    high: {
      name: "High risk",
      icon: "warning",
      todo: "Generally prohibited unless IT approves. If approved, several people must review the work thoroughly before it is final.",
      tab: "tab-high"
    }
  };

  var matrixResult = $("#matrix-result");
  if (matrixResult) {
    var cells = $all(".matrix-cell");
    cells.forEach(function (cell) {
      cell.addEventListener("click", function () {
        cells.forEach(function (c) { c.setAttribute("aria-pressed", "false"); });
        cell.setAttribute("aria-pressed", "true");
        var level = cell.getAttribute("data-level");
        var info = RISK[level];
        var exp = cell.getAttribute("data-exposure");
        var imp = cell.getAttribute("data-impact");
        matrixResult.innerHTML = "";
        var heading = el("h3", { "class": "level-name" + (level === "high" ? " level-high" : "") }, [icon(info.icon), document.createTextNode(info.name)]);
        matrixResult.appendChild(heading);
        matrixResult.appendChild(el("p", { "class": "muted", text: "Information exposure: " + exp + ". Adverse impact: " + imp + "." }));
        matrixResult.appendChild(el("p", { html: "<strong>What to do:</strong> " + info.todo }));
        var link = el("a", { href: "#risk-examples", text: "See example use cases for this level" });
        link.addEventListener("click", function () {
          var tab = document.getElementById(info.tab);
          if (tab) tab.click();
        });
        matrixResult.appendChild(el("p", null, [link]));
      });
    });
  }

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
    "data-public":   { href: "index.html#risk-matrix", label: "Confirm your use is low risk with the risk matrix", page: "Home" },
    "data-personal": { href: "best-practices.html#security", label: "Read the security and privacy guidance", page: "Best Practices" },
    "data-sensitive":{ href: "contact.html", label: "Highly sensitive data needs IT approval first. Contact IT before you start.", page: "Contact and Help", outOfScope: true },
    "data-unsure":   { href: "index.html#risk-matrix", label: "Use the risk matrix to sort out what kind of information you have", page: "Home" },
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
})();
