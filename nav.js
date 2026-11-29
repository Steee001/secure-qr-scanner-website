(function () {
  var header = document.querySelector(".site-header");
  var inner = document.querySelector(".nav-container");
  var menu = document.getElementById("site-menu");
  var menuButton = document.querySelector(".menu-button");
  var langButton = document.querySelector(".lang-button");
  var langMenu = document.getElementById("lang-menu");

  var hasPopover = Object.hasOwn(HTMLElement.prototype, "popover");
  var lastCollapsedWidth = 0;

  function syncNavLayout() {
    if (!header || !inner || !menu) return;
    var wasOpen = hasPopover && menu.matches(":popover-open");
    header.classList.add("is-measuring", "is-wide");
    menu.removeAttribute("popover");
    var fits = inner.scrollWidth <= inner.clientWidth + 1;
    if (!fits) {
      header.classList.remove("is-wide");
      menu.setAttribute("popover", "auto");
      lastCollapsedWidth = inner.clientWidth;
      if (wasOpen && hasPopover) {
        try {
          menu.showPopover();
        } catch (_) {
          /* already open or hidden */
        }
      }
    } else {
      menu.classList.remove(":popover-open");
    }
    requestAnimationFrame(function () {
      header.classList.remove("is-measuring");
    });
  }

  if (header && inner && menu && typeof ResizeObserver !== "undefined") {
    syncNavLayout();
    var observer = new ResizeObserver(function () {
      var isWide = header.classList.contains("is-wide");
      if (isWide || inner.clientWidth > lastCollapsedWidth) {
        syncNavLayout();
      }
    });
    observer.observe(header);
    observer.observe(menu);
  }

  if (langButton && langMenu && hasPopover && !CSS.supports("position-area", "block-end")) {
    langMenu.addEventListener("toggle", function (event) {
      if (event.newState !== "open") return;
      var triggerRect = langButton.getBoundingClientRect();
      var menuRect = langMenu.getBoundingClientRect();
      var top = triggerRect.bottom + 8;
      if (top + menuRect.height > window.innerHeight - 8) {
        top = Math.max(8, triggerRect.top - menuRect.height - 8);
      }
      var left = Math.min(
        Math.max(8, triggerRect.right - menuRect.width),
        window.innerWidth - menuRect.width - 8
      );
      langMenu.style.top = top + "px";
      langMenu.style.left = left + "px";
    });
  }

  if (!hasPopover) {
    function bindPopoverFallback(trigger, target) {
      if (!trigger || !target) return;
      trigger.addEventListener("click", function (event) {
        event.stopPropagation();
        var isOpen = target.classList.toggle(":popover-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
      });
      document.addEventListener("click", function (event) {
        if (!target.contains(event.target) && event.target !== trigger) {
          target.classList.remove(":popover-open");
          trigger.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          target.classList.remove(":popover-open");
          trigger.setAttribute("aria-expanded", "false");
        }
      });
    }
    bindPopoverFallback(menuButton, menu);
    bindPopoverFallback(langButton, langMenu);
  }

  /* Feedback page query context prefill */
  var bugLink = document.getElementById("link-bug");
  var featLink = document.getElementById("link-feat");
  var secLink = document.getElementById("link-sec");
  if (bugLink || featLink || secLink) {
    var params = new URLSearchParams(window.location.search);
    var version = params.get("v") || "";
    var lang = params.get("lang") || "";
    var repo = "https://github.com/Steee001/secure-qr-scanner-website/issues/new";
    var extra =
      (version ? "&version=" + encodeURIComponent(version) : "") +
      (lang ? "&locale=" + encodeURIComponent(lang) : "");
    if (bugLink) bugLink.href = repo + "?template=01-bug-or-scan-issue.yml" + extra;
    if (featLink) featLink.href = repo + "?template=02-feature-request.yml" + extra;
    if (secLink) secLink.href = repo + "?template=03-false-warning-or-translation.yml" + extra;

    var badge = document.getElementById("detected-context");
    if (badge && (version || lang)) {
      var versionLabel = badge.getAttribute("data-version-label") || "App version";
      var langLabel = badge.getAttribute("data-lang-label") || "Language";
      var unknownLabel = badge.getAttribute("data-unknown-label") || "unknown";
      badge.textContent =
        versionLabel + ": " + (version || unknownLabel) + " · " + langLabel + ": " + (lang || unknownLabel);
      badge.style.display = "inline-block";
    }
  }
})();
