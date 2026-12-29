(() => {
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.getElementById("mobile-nav");

  function setMenuOpen(isOpen) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    mobileNav.classList.toggle("is-open", isOpen);
    mobileNav.inert = !isOpen;
  }

  if (menuToggle && mobileNav) {
    mobileNav.inert = true;

    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
  }

  // Progressive-enhancement scroll reveal
  const revealItems = document.querySelectorAll("[data-reveal]");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (revealItems.length > 0 && "IntersectionObserver" in window && !prefersReducedMotion) {
    document.documentElement.classList.add("js-reveal-ready");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  }

  const form = document.getElementById("quote-form");
  if (!form) return;

  const statusBox = document.getElementById("form-status");
  const fields = [
    { id: "quote-name", errorId: "err-name", message: "Please enter your name." },
    { id: "quote-phone", errorId: "err-phone", message: "Please enter a phone number." },
    { id: "quote-vehicle", errorId: "err-vehicle", message: "Please enter the year, make, and model." },
    { id: "quote-issue", errorId: "err-issue", message: "Please tell Jose briefly what’s going on." }
  ];

  fields.forEach(({ id, errorId }) => {
    const input = document.getElementById(id);
    const err = document.getElementById(errorId);
    if (!input || !err) return;
    input.addEventListener("input", () => {
      if (input.value.trim()) {
        input.removeAttribute("aria-invalid");
        err.hidden = true;
      }
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;

    fields.forEach(({ id, errorId, message }) => {
      const input = document.getElementById(id);
      const err = document.getElementById(errorId);
      if (!input || !err) return;

      if (!input.value.trim()) {
        input.setAttribute("aria-invalid", "true");
        err.textContent = message;
        err.hidden = false;
        if (!firstInvalid) firstInvalid = input;
      } else {
        input.removeAttribute("aria-invalid");
        err.hidden = true;
      }
    });

    if (firstInvalid) {
      if (statusBox) statusBox.hidden = true;
      firstInvalid.focus();
      return;
    }

    const name = document.getElementById("quote-name").value.trim();
    const phone = document.getElementById("quote-phone").value.trim();
    const vehicle = document.getElementById("quote-vehicle").value.trim();
    const issue = document.getElementById("quote-issue").value.trim();

    const smsBody = encodeURIComponent(
      `Hi Jose, I need a quote.\nName: ${name}\nPhone: ${phone}\nVehicle: ${vehicle}\nIssue: ${issue}`
    );

    if (statusBox) {
      statusBox.textContent = "";

      const p = document.createElement("p");
      p.style.margin = "0";
      p.textContent =
        "Got your details. Tap below to open a pre-filled text straight to Jose at 726-437-5004, or call him directly.";

      const actionLink = document.createElement("a");
      actionLink.href = `sms:7264375004?body=${smsBody}`;
      actionLink.className = "btn btn-primary btn-compact";
      actionLink.style.alignSelf = "flex-start";
      actionLink.textContent = "Open Text to Jose";

      statusBox.append(p, actionLink);
      statusBox.hidden = false;
      statusBox.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest"
      });
    }
  });
})();
