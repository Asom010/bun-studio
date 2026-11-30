/* =========================================================
   main.js — interactions for استوديو بُن
   1. Mobile menu        4. Project dialog
   2. Active nav link    5. Contact form validation
   3. Portfolio filters  6. Reveal on scroll + footer year
   ========================================================= */

(function () {
  "use strict";

  var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var scrollBehavior = reducedMotion ? "auto" : "smooth";

  /* -------------------- 1. Mobile menu -------------------- */
  var header = document.querySelector(".site-header");
  var menuToggle = document.getElementById("menuToggle");
  var siteNav = document.getElementById("siteNav");

  function setMenu(open) {
    header.classList.toggle("is-menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
  }

  menuToggle.addEventListener("click", function () {
    setMenu(!header.classList.contains("is-menu-open"));
  });

  siteNav.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("click", function (event) {
    if (
      header.classList.contains("is-menu-open") &&
      !header.contains(event.target)
    ) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("is-menu-open")) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 900 && header.classList.contains("is-menu-open")) {
      setMenu(false);
    }
  });

  /* -------------------- 2. Active nav link -------------------- */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".site-nav__link"));
  var navSections = [
    { element: document.querySelector(".hero"), href: "#top" },
    { element: document.getElementById("work"), href: "#work" },
    { element: document.getElementById("process"), href: "#process" },
    { element: document.getElementById("contact"), href: "#contact" }
  ];

  function setActiveLink(href) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === href);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      setActiveLink(link.getAttribute("href"));
    });
  });

  if ("IntersectionObserver" in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var match = navSections.find(function (item) {
              return item.element === entry.target;
            });
            if (match) setActiveLink(match.href);
          }
        });
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
    );

    navSections.forEach(function (item) {
      if (item.element) navObserver.observe(item.element);
    });
  }

  /* -------------------- 3. Portfolio filters -------------------- */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll(".filter"));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll(".project-card"));
  var workEmpty = document.getElementById("workEmpty");

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var filter = button.getAttribute("data-filter");

      filterButtons.forEach(function (item) {
        var active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      var visibleCount = 0;

      projectCards.forEach(function (card) {
        var categories = card.getAttribute("data-categories").split(/\s+/);
        var isMatch = filter === "all" || categories.indexOf(filter) !== -1;
        card.hidden = !isMatch;

        if (isMatch) {
          visibleCount += 1;
          card.classList.remove("is-entering");
          void card.offsetWidth;
          card.classList.add("is-entering");
        }
      });

      workEmpty.hidden = visibleCount !== 0;
    });
  });

  /* -------------------- 4. Project dialog -------------------- */
  var projects = window.BUN_PROJECTS || {};
  var dialog = document.getElementById("projectDialog");
  var dialogContent = document.getElementById("dialogContent");
  var dialogClose = document.getElementById("dialogClose");
  var lastTrigger = null;

  function makeArrowIcon() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "icon-arrow");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M19 12H5m6-6-6 6 6 6");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.8");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    return svg;
  }

  function buildDialogArticle(project) {
    var article = document.createElement("article");
    article.className = "dialog-article";

    var media = document.createElement("div");
    media.className = "dialog-article__media";
    var image = document.createElement("img");
    image.src = project.image;
    image.alt = project.imageAlt;
    image.width = 800;
    image.height = 600;
    media.appendChild(image);

    var body = document.createElement("div");
    body.className = "dialog-article__body";

    var kicker = document.createElement("span");
    kicker.className = "section-kicker";
    kicker.textContent = project.category;

    var title = document.createElement("h2");
    title.textContent = project.title;

    var lead = document.createElement("p");
    lead.className = "dialog-article__lead";
    lead.textContent = project.lead;

    var meta = document.createElement("dl");
    meta.className = "dialog-meta";
    Object.keys(project.meta).forEach(function (label) {
      var group = document.createElement("div");
      var term = document.createElement("dt");
      term.textContent = label;
      var description = document.createElement("dd");
      description.textContent = project.meta[label];
      group.appendChild(term);
      group.appendChild(description);
      meta.appendChild(group);
    });

    body.appendChild(kicker);
    body.appendChild(title);
    body.appendChild(lead);
    body.appendChild(meta);

    project.blocks.forEach(function (block) {
      var section = document.createElement("section");
      section.className = "dialog-block";
      var heading = document.createElement("h3");
      heading.textContent = block.title;
      var paragraph = document.createElement("p");
      paragraph.textContent = block.text;
      section.appendChild(heading);
      section.appendChild(paragraph);
      body.appendChild(section);
    });

    var cta = document.createElement("button");
    cta.type = "button";
    cta.className = "button";
    cta.appendChild(document.createTextNode("ابدأ مشروعاً مشابهاً "));
    cta.appendChild(makeArrowIcon());
    cta.addEventListener("click", function () {
      dialog.close();
      var contact = document.getElementById("contact");
      window.setTimeout(function () {
        contact.scrollIntoView({ behavior: scrollBehavior, block: "start" });
        document.getElementById("name").focus({ preventScroll: true });
      }, reducedMotion ? 0 : 260);
    });
    body.appendChild(cta);

    article.appendChild(media);
    article.appendChild(body);
    return article;
  }

  function openProject(id, trigger) {
    var project = projects[id];
    if (!project) return;

    lastTrigger = trigger || null;
    dialogContent.replaceChildren(buildDialogArticle(project));
    dialog.showModal();
    document.body.style.overflow = "hidden";
    dialogContent.scrollTop = 0;
    dialogClose.focus();
  }

  Array.prototype.slice.call(document.querySelectorAll("[data-project-id]")).forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openProject(trigger.getAttribute("data-project-id"), trigger);
    });
  });

  dialogClose.addEventListener("click", function () {
    dialog.close();
  });

  dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
  });

  dialog.addEventListener("close", function () {
    document.body.style.overflow = "";
    if (lastTrigger && document.contains(lastTrigger)) {
      lastTrigger.focus({ preventScroll: true });
    }
  });

  /* -------------------- 5. Contact form validation -------------------- */
  var form = document.getElementById("contactForm");
  var submitButton = document.getElementById("submitBtn");
  var submitLabel = submitButton.querySelector("span");
  var successMessage = document.getElementById("formSuccess");
  var formFields = Array.prototype.slice.call(form.querySelectorAll("input, select, textarea"));

  var rules = {
    name: function (value) {
      return value.trim().length >= 2 ? "" : "يرجى كتابة الاسم الكامل (حرفان على الأقل).";
    },
    email: function (value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        ? ""
        : "يرجى إدخال بريد إلكتروني صحيح.";
    },
    phone: function (value) {
      return !value.trim() || /^[0-9+\s()-]{9,20}$/.test(value.trim())
        ? ""
        : "يرجى إدخال رقم جوال صحيح أو ترك الحقل فارغاً.";
    },
    service: function (value) {
      return value ? "" : "يرجى اختيار نوع الخدمة.";
    },
    message: function (value) {
      return value.trim().length >= 20 ? "" : "يرجى كتابة تفاصيل المشروع بـ 20 حرفاً على الأقل.";
    }
  };

  function validateField(field) {
    var rule = rules[field.name];
    var error = document.getElementById(field.id + "Error");
    var message = rule ? rule(field.value) : "";
    field.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    return !message;
  }

  formFields.forEach(function (field) {
    var eventName = field.tagName === "SELECT" ? "change" : "input";
    field.addEventListener(eventName, function () {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
      successMessage.hidden = true;
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    successMessage.hidden = true;

    var invalidFields = formFields.filter(function (field) {
      return !validateField(field);
    });

    if (invalidFields.length) {
      invalidFields[0].focus();
      return;
    }

    submitButton.disabled = true;
    submitLabel.textContent = "جارٍ الإرسال…";

    window.setTimeout(function () {
      submitButton.disabled = false;
      submitLabel.textContent = "إرسال الطلب";
      form.reset();
      formFields.forEach(function (field) {
        field.removeAttribute("aria-invalid");
      });
      Array.prototype.slice.call(form.querySelectorAll(".field__error")).forEach(function (error) {
        error.textContent = "";
      });
      successMessage.hidden = false;
      successMessage.scrollIntoView({ behavior: scrollBehavior, block: "nearest" });
    }, 700);
  });

  /* -------------------- 6. Reveal on scroll + footer year -------------------- */
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealItems = Array.prototype.slice.call(
      document.querySelectorAll(".section-head, .contact__intro, .contact-form")
    );

    revealItems.forEach(function (item) {
      item.classList.add("js-reveal");
    });

    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach(function (item) {
      revealObserver.observe(item);
    });
  }

  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
