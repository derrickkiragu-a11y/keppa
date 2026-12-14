/* KEPPA — shared site behaviour */
(function () {
  "use strict";

  /* Year ---------------------------------------------------------------- */
  var year = new Date().getFullYear();
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(year);
  });

  /* Header shadow on scroll --------------------------------------------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile navigation ---------------------------------------------------- */
  var toggle = document.querySelector(".nav-toggle");
  var panel = document.getElementById("mobile-panel");
  if (toggle && panel) {
    var setMenu = function (open) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      panel.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });

    panel.addEventListener("click", function (event) {
      if (event.target.closest("a")) setMenu(false);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") setMenu(false);
    });

    var desktop = window.matchMedia("(min-width: 901px)");
    var onChange = function (event) {
      if (event.matches) setMenu(false);
    };
    if (desktop.addEventListener) desktop.addEventListener("change", onChange);
  }

  /* Reveal on scroll ----------------------------------------------------- */
  var revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    var revealAll = function () {
      revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    };

    if (!("IntersectionObserver" in window)) {
      revealAll();
    } else {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );
      revealItems.forEach(function (el) { observer.observe(el); });

      // Safety net: never leave content hidden if the observer is throttled.
      window.setTimeout(function () {
        if (!document.querySelector(".reveal.is-visible")) revealAll();
      }, 2000);
    }
  }

  /* Forms ---------------------------------------------------------------- */
  var validateInput = function (input) {
    var wrap = input.closest(".field") || input.closest(".check") || input.parentElement;
    var value = (input.value || "").trim();
    var valid = true;

    if (input.type === "email") {
      valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
    } else if (input.type === "checkbox") {
      valid = input.checked;
    } else {
      valid = value.length > 0;
    }

    wrap.classList.toggle("has-error", !valid);
    input.setAttribute("aria-invalid", valid ? "false" : "true");
    return valid;
  };

  var statusCopy = {
    registration: function (name) {
      return "Thank you" + (name ? ", " + name : "") + ". Online applications are not yet connected. Please email your details to membership@keppa.or.ke or deliver them to the Secretariat, and the Treasurer will confirm your dues.";
    },
    login: function () {
      return "The member portal is not yet live. Registered members will receive login details by SMS and email once the portal opens.";
    },
    enquiry: function (name) {
      return "Thank you" + (name ? ", " + name : "") + ". The online mailbox is not yet connected — please email info@keppa.or.ke and we will respond within three working days.";
    }
  };

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    var status = form.querySelector("[data-status]");

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var inputs = Array.prototype.slice.call(form.querySelectorAll("[required]"));
      var valid = true;
      var firstInvalid = null;

      inputs.forEach(function (input) {
        if (!validateInput(input)) {
          valid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!valid) {
        if (status) status.classList.remove("is-visible");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var nameInput = form.querySelector('input[name="name"]');
      var name = nameInput ? nameInput.value.trim().split(" ")[0] : "";
      var type = form.getAttribute("data-form");
      var build = statusCopy[type];

      if (status && build) {
        status.textContent = build(name);
        status.classList.add("is-visible");
      }
    });

    form.querySelectorAll("input, select, textarea").forEach(function (input) {
      var revalidate = function () {
        if (input.hasAttribute("required") && (input.closest(".field.has-error") || input.closest(".check.has-error"))) {
          validateInput(input);
        }
      };
      input.addEventListener("input", revalidate);
      input.addEventListener("change", revalidate);
    });
  });
})();
