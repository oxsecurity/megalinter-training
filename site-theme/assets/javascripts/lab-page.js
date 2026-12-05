/*
 * What a lab page adds on top of its markdown, once scripts/build/lab-blocks.mjs has turned its
 * elements into blocks:
 *
 * - the number of each step in a circle, on the timeline of the steps
 * - ticks the learner sets as they go, saved in this browser only (localStorage), per page: the
 *   "Before you start" checklist, and a "Done" box in each "You should now see" block, which also
 *   ticks the step in the table of contents
 * - a numbered caption under each screenshot, from its alt text, so a sentence and a picture can
 *   point at each other
 * - a visible "Copy" label on the copy button of the prompts to send to the agent
 *
 * Storage can be missing (a private window, blocked site data): every read and write is guarded,
 * and the page works the same without it.
 */
(function () {
  "use strict";

  var WORDS = {
    en: { figure: "Figure", done: "Done", enlarge: "click to enlarge", copy: "Copy" },
    fr: { figure: "Figure", done: "Terminé", enlarge: "cliquer pour agrandir", copy: "Copier" },
    es: { figure: "Figura", done: "Hecho", enlarge: "clic para ampliar", copy: "Copiar" },
  };

  function words() {
    var lang = (document.documentElement.getAttribute("lang") || "en").slice(0, 2);
    return WORDS[lang] || WORDS.en;
  }

  function storageKey() {
    return "ml-lab:" + location.pathname;
  }

  function load() {
    try {
      var raw = window.localStorage.getItem(storageKey());
      return raw ? JSON.parse(raw) || {} : {};
    } catch (error) {
      return {};
    }
  }

  function save(state) {
    try {
      window.localStorage.setItem(storageKey(), JSON.stringify(state));
    } catch (error) {
      // no storage: the tick holds until the page is left, which is all it can do
    }
  }

  function bind(input, key, state, onChange) {
    input.checked = state[key] === true;
    input.addEventListener("change", function () {
      state[key] = input.checked;
      save(state);
      if (onChange) {
        onChange(input.checked);
      }
    });
  }

  function numberSteps(article) {
    article.querySelectorAll(".lab-step > h3").forEach(function (heading) {
      var first = heading.firstChild;
      if (!first || first.nodeType !== Node.TEXT_NODE) {
        return;
      }
      var match = /^(\d+)\.\s+/.exec(first.textContent);
      if (!match) {
        return;
      }
      var number = document.createElement("span");
      number.className = "step-num";
      number.textContent = match[1];
      var hidden = document.createElement("span");
      hidden.className = "md-visually-hidden";
      hidden.textContent = ". ";
      first.textContent = first.textContent.slice(match[0].length);
      heading.insertBefore(hidden, first);
      heading.insertBefore(number, hidden);
    });
  }

  function markToc(stepId, done) {
    document.querySelectorAll('.md-nav__link[href$="#' + stepId + '"]').forEach(function (link) {
      link.classList.toggle("lab-step-is-done", done);
    });
  }

  function addTicks(article) {
    var state = load();
    article.querySelectorAll(".lab-before .task-list-item input[type='checkbox']").forEach(function (input, index) {
      input.disabled = false;
      input.removeAttribute("disabled");
      bind(input, "before-" + index, state);
    });

    article.querySelectorAll(".lab-step").forEach(function (step) {
      var heading = step.querySelector(":scope > h3");
      var blocks = step.querySelectorAll(":scope > .blk-see");
      if (!heading || !heading.id || blocks.length === 0) {
        return;
      }
      var block = blocks[blocks.length - 1];
      var label = document.createElement("label");
      label.className = "lab-step-done";
      var input = document.createElement("input");
      input.type = "checkbox";
      input.className = "lab-tick";
      label.appendChild(input);
      label.appendChild(document.createTextNode(words().done));
      block.appendChild(label);
      bind(input, "step-" + heading.id, state, function (done) {
        step.classList.toggle("lab-step--done", done);
        markToc(heading.id, done);
      });
      step.classList.toggle("lab-step--done", input.checked);
      markToc(heading.id, input.checked);
    });
  }

  function captionFigures(article) {
    var count = 0;
    var text = words();
    article.querySelectorAll("p > a.glightbox > img, p > img").forEach(function (image) {
      var holder = image.parentElement.tagName === "A" ? image.parentElement : image;
      var paragraph = holder.parentElement;
      // only a picture alone in its paragraph: an inline icon is not a figure
      if (!paragraph || paragraph.tagName !== "P" || paragraph.children.length !== 1 || paragraph.textContent.trim() !== "") {
        return;
      }
      if (image.classList.contains("off-glb") || paragraph.closest(".lab-meta, .lab-figure")) {
        return;
      }
      var alt = (image.getAttribute("alt") || "").trim();
      if (!alt) {
        return;
      }
      count += 1;
      var figure = document.createElement("figure");
      figure.className = "lab-figure";
      var caption = document.createElement("figcaption");
      var number = document.createElement("b");
      number.textContent = text.figure + " " + count;
      caption.appendChild(number);
      caption.appendChild(document.createTextNode(" · " + alt + " "));
      if (holder.tagName === "A") {
        var zoom = document.createElement("span");
        zoom.className = "lab-figure-zoom";
        zoom.textContent = "(" + text.enlarge + ")";
        zoom.addEventListener("click", function () {
          image.click();
        });
        caption.appendChild(zoom);
      }
      paragraph.parentNode.replaceChild(figure, paragraph);
      figure.appendChild(holder);
      figure.appendChild(caption);
    });
  }

  // The theme adds the copy button after the page loads: label the ones of the prompts when they appear
  function labelCopyButtons(article) {
    var label = words().copy;
    function apply() {
      article.querySelectorAll(".ml-code-prompt .md-code__button").forEach(function (button) {
        if (!button.querySelector(".ml-copy-label")) {
          var span = document.createElement("span");
          span.className = "ml-copy-label";
          span.textContent = label;
          button.appendChild(span);
        }
      });
    }
    apply();
    new MutationObserver(apply).observe(article, { childList: true, subtree: true });
  }

  function setUp() {
    var article = document.querySelector("article.md-content__inner");
    if (!article) {
      return;
    }
    labelCopyButtons(article);
    // the rest is for lab pages only: the strip under the title is what tells one apart
    if (!article.querySelector(".lab-step")) {
      return;
    }
    numberSteps(article);
    addTicks(article);
    captionFigures(article);
  }

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(setUp);
  } else if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", setUp);
  } else {
    setUp();
  }
})();
