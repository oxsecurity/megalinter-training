// The reading format of the course pages: what the markdown of a lab says, and what the site makes of it.
//
// The labs stay plain markdown, readable on GitHub and checked by scripts/verify/check-lab-template.mjs.
// On the way into the site, each element of a lab becomes a block the stylesheet
// (site-theme/assets/stylesheets/extra.css) gives its own look:
//
//   # Lab 1.3 - ...               the title, then a strip: level, time, lab N of M
//   ## The situation              a story card
//   ## Before you start           a checklist, ticked by the learner (saved in the browser)
//   ## Steps
//   ### 1. Ask for the setup      a step of the timeline, its number in a circle
//   Goal: ...                     the target of the step
//   #### Do                       the actions, numbered
//   ```text title="Ask your agent"   the prompt card: the key action of the course
//   #### Why                      the reasons, muted
//   <details> Under the hood      folded, secondary: what the agent ran
//   #### You should now see       the expected result, with a Done tick
//   ## If it goes wrong           folded until needed
//   ## Check your work            the course check, on a dark card
//   ## Go deeper                  links as cards
//   ## You finished ...           the end of a level (capstones)
//
// The other code blocks are told apart by their title: a terminal ("Run in a terminal", Lab 1.1), what
// the agent ran (inside Under the hood), a configuration file. A bold **(2)** is painted as the pill
// numbered 2 of the screenshot it points at (scripts/lib/pills.mjs).
//
// The words are per locale. A lab whose headings do not match them fails the build, so a renamed heading
// is noticed here instead of silently losing its format.

export const LAB_WORDS = {
  en: {
    situation: "The situation",
    before: "Before you start",
    steps: "Steps",
    troubleshoot: "If it goes wrong",
    check: "Check your work",
    deeper: "Go deeper",
    finished: "You finished",
    do: "Do",
    why: "Why",
    see: "You should now see",
    goal: "Goal",
    hood: "Under the hood",
    prompt: ["Ask your agent", "Type in Claude Code"],
    terminal: ["Run in a terminal"],
    ran: ["What the agent ran"],
    file: ["Config"],
  },
  fr: {
    situation: "La situation",
    before: "Avant de commencer",
    steps: "Étapes",
    troubleshoot: "En cas de problème",
    check: "Vérifiez votre travail",
    deeper: "Pour aller plus loin",
    finished: "Vous avez terminé",
    do: "À faire",
    why: "Pourquoi",
    see: "Vous devriez maintenant voir",
    goal: "Objectif",
    hood: "Sous le capot",
    prompt: ["Demandez à votre agent", "Tapez dans Claude Code"],
    terminal: ["Lancez dans un terminal"],
    ran: ["Ce que l'agent a lancé"],
    file: ["Config"],
  },
  es: {
    situation: "La situación",
    before: "Antes de empezar",
    steps: "Pasos",
    troubleshoot: "Si algo sale mal",
    check: "Verifique su trabajo",
    deeper: "Para profundizar",
    finished: "Ha terminado",
    do: "Qué hacer",
    why: "Por qué",
    see: "Lo que debería ver ahora",
    goal: "Objetivo",
    hood: "Bajo el capó",
    prompt: ["Pídale a su agente", "Escriba en Claude Code"],
    terminal: ["Ejecute en una terminal"],
    ran: ["Lo que ejecutó el agente"],
    file: ["Config"],
  },
};

// A bold run longer than this, or ending with a question mark, is a sentence on a screen: plain bold, not a chip
export const CHIP_MAX_WORDS = 6;

const REQUIRED_SECTIONS = ["situation", "before", "steps", "troubleshoot", "check", "deeper"];
const SECTION_BLOCKS = ["situation", "before", "check", "deeper", "finished"];

export function labWords(locale) {
  const words = LAB_WORDS[locale];
  if (!words) {
    throw new Error(`labs/${locale}/ has no entry in LAB_WORDS (scripts/build/lab-blocks.mjs): add the translated headings there`);
  }
  return words;
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const escapeHtml = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Splits the lines into prose and code, so no transform rewrites the inside of a code block
export function markFences(lines) {
  let fence = null;
  return lines.map((line) => {
    const open = /^\s*(```+|~~~+)/.exec(line);
    if (fence) {
      if (open && open[1][0] === fence[0] && open[1].length >= fence.length && line.trim() === open[1]) fence = null;
      return { line, code: true, fenceLine: true };
    }
    if (open) {
      fence = open[1];
      return { line, code: true, fenceLine: true, opening: true };
    }
    return { line, code: false };
  });
}

// The kind of a code block, from its title
export function fenceKind(title, words) {
  for (const kind of ["prompt", "terminal", "ran", "file"]) {
    if (words[kind].includes(title)) return kind;
  }
  return null;
}

// ```text title="Ask your agent" -> ``` { .text .ml-code-prompt title="Ask your agent" }: the class lands on the block
export function classifyFence(line, words) {
  const match = /^(\s*)(```+)([\w-]*)\s+title="([^"]+)"\s*$/.exec(line);
  if (!match) return line;
  const [, indent, ticks, lang, title] = match;
  const kind = fenceKind(title, words);
  if (!kind) return line;
  return `${indent}${ticks} { .${lang || "text"} .ml-code .ml-code-${kind} title="${title}" }`;
}

// **(2)** and **Save (3)**: the number becomes the pill of the screenshot, the words stay bold
export function paintPills(line) {
  const pill = (n) => `<span class="pill-ref pill-ref-${((Number(n) - 1) % 10) + 1}">${Number(n)}</span>`;
  return line
    .replace(/\*\*\((\d{1,2})\)\*\*/g, (whole, n) => pill(n))
    .replace(/\*\*([^*<\n]*?)\((\d{1,2})\)([^*<\n]*?)\*\*/g, (whole, before, n, after) => {
      const left = before.trim() ? `**${before.trim()}** ` : "";
      const right = after.trim() ? ` **${after.trim()}**` : "";
      return `${left}${pill(n)}${right}`;
    });
}

// A long bold run is a question or a sentence the learner reads on a screen: plain bold, not a chip
export function markLongBold(line) {
  return line.replace(/\*\*([^*<`\n]+?)\*\*/g, (whole, text) => {
    const long = text.trim().split(/\s+/).length > CHIP_MAX_WORDS || /\?\s*$/.test(text);
    return long ? `<strong class="ui-text">${text}</strong>` : whole;
  });
}

function sectionKind(text, words) {
  for (const kind of ["situation", "before", "steps", "troubleshoot", "check", "deeper"]) {
    if (text === words[kind]) return kind;
  }
  if (text.startsWith(`${words.finished} `)) return "finished";
  return null;
}

function blockKind(text, words) {
  for (const kind of ["do", "why", "see"]) {
    if (text === words[kind]) return kind;
  }
  return null;
}

function slug(text) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

// A prompt is prose, hard-wrapped in the markdown at 100 columns: in the card it wraps as a paragraph, and
// the copy button gives the agent whole sentences. A command line (the course command, a slash command)
// keeps its own line.
const KEEP_LINE = /^(npx |\/)/;

export function reflowPrompts(text) {
  const lines = text.split("\n");
  const out = [];
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];
    out.push(line);
    const open = /^(\s*)(```+) \{[^}]*\.ml-code-prompt[^}]*\}\s*$/.exec(line);
    if (!open) continue;
    const [, indent, ticks] = open;
    const joined = [];
    while (index + 1 < lines.length && lines[index + 1].trim() !== ticks) {
      const content = lines[++index].slice(indent.length);
      const previous = joined.at(-1);
      const join = previous !== undefined && previous.trim() !== "" && content.trim() !== "" && !KEEP_LINE.test(previous) && !KEEP_LINE.test(content);
      if (join) joined[joined.length - 1] = `${previous.trimEnd()} ${content.trim()}`;
      else joined.push(content);
    }
    out.push(...joined.map((content) => (content === "" ? "" : indent + content)));
  }
  return out.join("\n");
}

// The code blocks of any page of the course (home, help and badges pages quote prompts too)
export function formatPage(body, locale) {
  const words = labWords(locale);
  return reflowPrompts(
    markFences(body.split("\n"))
      .map(({ line, code, opening }) => (opening ? classifyFence(line, words) : code ? line : paintPills(line)))
      .join("\n"),
  );
}

// One lab page (its body, front matter removed). meta: the HTML of the strip under the title.
export function formatLab(body, locale, { meta = "", file = "a lab" } = {}) {
  const words = labWords(locale);
  const lines = markFences(body.split("\n"));
  const found = new Set();
  const out = [];
  let section = null; // the open section wrapper: "div" or "details"
  let sectionKindOpen = null;
  let step = false;
  let block = false;
  let goal = null; // the Goal line being collected
  let goalPending = false;

  const push = (...items) => out.push(...items);
  const closeBlock = () => {
    if (block) push("", "</div>", "");
    block = false;
  };
  const flushGoal = () => {
    if (goal !== null) {
      push(`<p class="step-goal" markdown="span"><span class="step-goal-key">${words.goal}</span> <span class="step-goal-text">${goal}</span></p>`, "");
    }
    goal = null;
    goalPending = false;
  };
  const closeStep = () => {
    flushGoal();
    closeBlock();
    if (step) push("", "</div>", "");
    step = false;
  };
  const closeSection = () => {
    closeStep();
    if (section) push("", `</${section}>`, "");
    section = null;
    sectionKindOpen = null;
  };

  for (let index = 0; index < lines.length; index++) {
    const { line, code, opening } = lines[index];
    if (code) {
      if (goalPending) flushGoal();
      push(opening ? classifyFence(line, words) : line);
      continue;
    }
    const heading = /^(#{1,4}) (.+?)\s*$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const text = heading[2];
      if (level === 1) {
        push(line, "", meta, "");
        continue;
      }
      if (level === 2) {
        closeSection();
        const kind = sectionKind(text, words);
        if (kind) found.add(kind);
        sectionKindOpen = kind;
        if (kind === "troubleshoot") {
          section = "details";
          push(`<details class="lab-section lab-troubleshoot" id="${slug(text)}" markdown="1">`, `<summary>${escapeHtml(text)}</summary>`, "");
          continue;
        }
        if (SECTION_BLOCKS.includes(kind)) {
          section = "div";
          push(`<div class="lab-section lab-${kind}" markdown>`, "");
        }
        push(line);
        continue;
      }
      if (level === 3 && sectionKindOpen === "steps" && /^\d+\.\s/.test(text)) {
        closeStep();
        step = true;
        goalPending = true;
        push(`<div class="lab-step" markdown>`, "", line);
        continue;
      }
      if (level === 4 && step) {
        const kind = blockKind(text, words);
        if (kind) {
          flushGoal();
          closeBlock();
          block = true;
          push(`<div class="blk blk-${kind}" markdown>`, "", `<p class="blk-label">${escapeHtml(text)}</p>`, "");
          continue;
        }
      }
      push(line);
      continue;
    }
    if (goalPending) {
      const goalLine = new RegExp(`^${escapeRegExp(words.goal)}\\s?:\\s+(.*)$`).exec(line);
      if (goal === null && goalLine) {
        goal = paintPills(goalLine[1]);
        continue;
      }
      if (goal !== null && line.trim() !== "") {
        goal += ` ${paintPills(line.trim())}`;
        continue;
      }
      if (line.trim() === "") {
        if (goal !== null) flushGoal();
        push(line);
        continue;
      }
      flushGoal();
    }
    // Under the hood, or a box, ends the block above it and stands on its own
    if (/^<details/.test(line) || /^(!!!|\?\?\?)/.test(line)) closeBlock();
    let text = line.replace(
      new RegExp(`^<details markdown="1"><summary>(?=${escapeRegExp(words.hood)})`),
      `<details class="under-the-hood" markdown="1"><summary>`,
    );
    if (sectionKindOpen === "before") text = text.replace(/^- (?!\[[ xX]\] )/, "- [ ] ");
    push(markLongBold(paintPills(text)));
  }
  closeSection();

  const missing = REQUIRED_SECTIONS.filter((kind) => !found.has(kind));
  if (missing.length > 0) {
    throw new Error(
      `${file}: no "## ${missing.map((kind) => words[kind]).join('", "## ')}" heading. ` +
        "The site formats a lab from its headings: fix the lab, or the words of its locale in scripts/build/lab-blocks.mjs",
    );
  }
  return reflowPrompts(out.join("\n"));
}
