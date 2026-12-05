/*
 * Full screen viewer for the screenshots of the labs.
 *
 * The pictures carry small text (a prompt, a check name, a line of a report) and the numbered pills the
 * lab text points at with **(1)**. Shrunk to the page column they are often too small to read. The
 * glightbox option of the theme wraps each picture in <a class="glightbox" href="the file">, but ships
 * no viewer with it, so a click would leave the lab for a bare PNG. This is the viewer: a click opens
 * the picture over the page at full size, and Escape, the close button or a click outside puts it back.
 *
 * One delegated listener on the document, no library. A picture with the off-glb class (a logo, a
 * badge) is left alone.
 */
(function () {
  "use strict";

  var overlay = null;
  var image = null;
  var caption = null;
  var lastFocused = null;

  function build() {
    overlay = document.createElement("div");
    overlay.className = "ml-lightbox";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.hidden = true;

    var close = document.createElement("button");
    close.type = "button";
    close.className = "ml-lightbox__close";
    close.setAttribute("aria-label", "Close");
    close.innerHTML =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>';

    var figure = document.createElement("figure");
    figure.className = "ml-lightbox__figure";
    image = document.createElement("img");
    image.className = "ml-lightbox__image";
    caption = document.createElement("figcaption");
    caption.className = "ml-lightbox__caption";
    figure.appendChild(image);
    figure.appendChild(caption);

    overlay.appendChild(close);
    overlay.appendChild(figure);
    document.body.appendChild(overlay);

    close.addEventListener("click", hide);
    overlay.addEventListener("click", function (event) {
      // a click on the picture itself keeps it open, anywhere else closes
      if (event.target !== image) {
        hide();
      }
    });
  }

  function show(src, alt) {
    if (!overlay) {
      build();
    }
    lastFocused = document.activeElement;
    image.src = src;
    image.alt = alt || "";
    caption.textContent = alt || "";
    caption.hidden = !alt;
    overlay.hidden = false;
    document.body.classList.add("ml-lightbox-open");
    overlay.querySelector(".ml-lightbox__close").focus();
  }

  function hide() {
    if (!overlay || overlay.hidden) {
      return;
    }
    overlay.hidden = true;
    image.removeAttribute("src");
    document.body.classList.remove("ml-lightbox-open");
    if (lastFocused && lastFocused.focus) {
      lastFocused.focus();
    }
  }

  // Capture phase: the theme may claim link clicks first to swap the page without reloading it
  document.addEventListener(
    "click",
    function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) {
        return;
      }
      var picture = event.target.closest && event.target.closest(".md-typeset img");
      if (!picture || picture.classList.contains("off-glb")) {
        return;
      }
      // a picture the author made into a link of its own goes where it points
      var link = picture.closest("a");
      if (link && !link.classList.contains("glightbox")) {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      show(link ? link.getAttribute("href") : picture.currentSrc || picture.src, picture.getAttribute("alt"));
    },
    true,
  );

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      hide();
    }
  });

  if (typeof document$ !== "undefined" && document$.subscribe) {
    document$.subscribe(hide);
  }
})();
