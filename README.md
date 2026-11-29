# [FILLER] County AI 101 website

Static site. Open `index.html` in a browser. No build step, no frameworks, no backend, no tracking.

## 1. Folder and file structure

```
ai101-site/
├── index.html            Page 1: Home (purpose, why it matters, who it's for, risk matrix, "Where do I get started?" quiz)
├── overview.html         Page 2: AI Overview (8 terms, rules for County work, tool comparison, merged principles directory, Q&A)
├── tools.html            Page 3: Tools and Resources (tool table, Acceptable Use Policy quotes, training plan, AI Review Framework flowchart)
├── best-practices.html   Page 4: Best Practices (personal-account disclaimer, responsible-use cards, approval flowchart, check-and-verify scenarios, disclosure, environment)
├── contact.html          Page 5: Contact and Help (all placeholders)
├── css/
│   └── style.css         Shared stylesheet. All colors and fonts are CSS variables in :root. No inline styles.
├── js/
│   └── script.js         Shared JavaScript: mobile menu, tabs, risk matrix, quiz, practice scenarios, approval flowchart
└── README.md             This file
```

Every section has an HTML comment naming its source.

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
- Recommended LinkedIn Learning courses (titles and links)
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

- Risk matrix: when exposure and impact differ, the site uses the higher level (same "choose the higher risk" rule as the AI Review Framework).
- The "Will this use case be approved?" flowchart adds two questions before the risk matrix: approved tool with a work account, and the County's discouraged-uses list.
- Focus outlines are 3px green as specified, except on dark-green sections, header and footer, where they are white so they stay visible.
- Neural networks, LLMs, chatbots, agentic AI and responsible AI weren't defined in the sources, so they use general plain-language definitions.
- The Copilot / ChatGPT / Claude comparison is general, not County-specific.
- The prompt names the stylesheet both "style.css" and "styles.css". This uses css/style.css.
