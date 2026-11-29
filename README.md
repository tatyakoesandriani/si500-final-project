# [FILLER] County AI 101 website

Static site. Open `index.html` in a browser. No build step, no frameworks, no backend, no tracking.

## 1. Folder and file structure

```
ai101-site/
├── index.html            Page 1: Home (purpose, why it matters, who it's for, risk level definitions and use cases, "Where do I get started?" quiz)
├── overview.html         Page 2: AI Overview (8 terms, rules for County work, tool comparison, merged principles directory, Q&A)
├── tools.html            Page 3: Tools and Resources (tool table, Acceptable Use Policy quotes, training plan, AI Review Framework flowchart)
├── best-practices.html   Page 4: Best Practices (personal-account disclaimer, responsible-use cards, approval flowchart, check-and-verify scenarios, disclosure, environment)
├── contact.html          Page 5: Contact and Help (all placeholders)
├── css/
│   └── style.css         Shared stylesheet. All colors and fonts are CSS variables in :root. No inline styles.
├── js/
│   ├── script.js         Shared JavaScript: menu, search, jump bar, back-to-top, tabs, risk matrix, quiz, filters, flowcharts
│   └── search-index.js   Search data: every section of every page (used by the search bar)
├── scripts/
│   └── update-search-index.py   Optional helper that rebuilds js/search-index.js after you edit page text
└── README.md             This file
```

Every section has an HTML comment naming its source.

## Search

The search bar works offline and without a server: it searches `js/search-index.js`, a static list of every section, term, question and tool on the site. If you change page text, rebuild it with `python3 scripts/update-search-index.py` (needs `pip install beautifulsoup4`), or edit the file by hand. The site itself has no build step.

## Search bar, sidebar and zoom

The search bar sits in the header as a small pill and expands into a full field when clicked. "Jump to sections" is a left sidebar on screens 1024px and wider, and a collapsible dropdown under the header on phones and narrow windows.

### Sticky header and zoom

The header (and the phone "Jump to sections" dropdown, or the sidebar on wide screens) stay pinned to the top only when the browser window is at least 600px tall (CSS: `@media (min-height: 600px)` in css/style.css). At 200% or 400% zoom, or on a phone turned sideways, they scroll away normally so they don't cover the content, and a "Back to top" button appears once you scroll down.

## 2. Placeholders that need real County information

All placeholders are styled in the warning color (`.placeholder` or `.placeholder-block`) and start with "TO FILL IN", so you can find them with a search.

**Every page**
- Organization logo (placeholder box in the header)
- "Last reviewed" date (footer)
- County name: replace `[FILLER] County` site-wide

**AI Overview (overview.html)**
- Link to the County AI usage form (Rules section and Q&A)
- How staff request access to the Court Transcription and Prosecutor's Office applications (Q&A)

**Tools and Resources (tools.html)**
- Tool table, for each of the 9 tools (Copilot Chat, Copilot 365, ChatGPT with Codex, Claude, RAG capability, Court Transcription, HHS Call Center, Sheriff's Office app, Prosecutor's Office app): who can use it (departments and roles), how to check access, cost / token limits / access level, who pays
- Three Acceptable Use Policy quotes about AI, and the link to the full policy
- Recommended LinkedIn Learning courses: 4 video cards, each needing a title, link, level, length and thumbnail image
- Future County guides (for example, Workday)
- County office that conducts AI reviews (shown twice in the AI Review Framework)

**Best Practices (best-practices.html)**
- Office or role that gives final approval for AI use cases

**Contact and Help (contact.html)**
- BRM contact: topics, name, email, phone
- HR contact: topics, name, email, phone
- IT contact: topics, name or help desk, email, phone or ticket link
- Other contacts (privacy office, cybersecurity office, AI review office, working group): topics, name, email, phone

## Design decisions to review

- Risk levels: when exposure and impact differ, the site uses the higher level (same "choose the higher risk" rule as the AI Review Framework).
- The "Will this use case be approved?" flowchart adds two questions before the risk matrix: approved tool with a work account, and the County's discouraged-uses list.
- Focus outlines are 3px green as specified, except on dark-green sections, header and footer, where they are white so they stay visible.
- Navbar color is #006842 (team revision), stored as `--nav` in css/style.css. The menu shows in one row from 1200px wide; below that it's a hamburger menu.
- The search bar only expands into the free space to the right of the menu (never over it), and on phones the hamburger menu stays visible while searching.
- The "Where do I get started?" button uses the orange accent (`--warning`) at the team's request (`.btn-accent`). White text on it passes 4.5:1.
- The AI Review Framework follows the team's reference layout (icon circles, grouped assessment box, one path per risk level). Its "Revisions" exit and "vendor update restarts at step 1" note are read from the source ("ask for revisions"; "a vendor updates an existing tool" is a Step 1 trigger).
- The Key AI terms chart uses five extra layer colors (`--nest-1` to `--nest-5` in css/style.css) at the team's request; every label passes 4.5:1 contrast. Responsible AI is defined on Best Practices, under Responsible use.
- Neural networks, LLMs, chatbots, agentic AI and responsible AI weren't defined in the sources, so they use general plain-language definitions.
- The Copilot / ChatGPT / Claude comparison is general, not County-specific.
- The prompt names the stylesheet both "style.css" and "styles.css". This uses css/style.css.
