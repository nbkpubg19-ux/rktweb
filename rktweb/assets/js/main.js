(() => {
  "use strict";

  const header = document.getElementById("site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("primary-nav");
  const mobile = window.matchMedia("(max-width: 1000px)");

  /* ---------- Sticky header state ---------- */
  const setScrolled = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  setScrolled();
  window.addEventListener("scroll", setScrolled, { passive: true });

  /* ---------- Mobile navigation ---------- */
  const setNav = (open) => {
    header.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
  };

  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      setNav(!header.classList.contains("nav-open"));
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a") && mobile.matches) {
        setNav(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });

    mobile.addEventListener("change", () => setNav(false));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  }

  /* ---------- Scrollspy ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav__link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (sections.length) {
    let ticking = false;

    const updateCurrent = () => {
      ticking = false;
      const probe = window.scrollY + header.offsetHeight + window.innerHeight * 0.28;
      let current = null;

      sections.forEach((section) => {
        if (section.offsetTop <= probe) current = section;
      });

      if (window.scrollY < 80) current = null;

      navLinks.forEach((link) => {
        if (current && link.getAttribute("href") === `#${current.id}`) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    };

    const requestUpdate = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateCurrent);
    };

    updateCurrent();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
  }

  /* ---------- FAQ: one panel at a time ---------- */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ---------- Contact inquiry: compose an email or WhatsApp message ---------- */
  const inquiryForm = document.getElementById("inquiry-form");

  if (inquiryForm) {
    const sizeSelect = inquiryForm.elements.namedItem("size");
    const customSizeField = document.getElementById("inquiry-custom-size-field");
    const customSizeInput = inquiryForm.elements.namedItem("custom-size");
    const updateCustomSize = () => {
      const isCustom = sizeSelect.value === "Custom size";
      customSizeField.hidden = !isCustom;
      customSizeInput.required = isCustom;
    };

    sizeSelect.addEventListener("change", updateCustomSize);
    updateCustomSize();

    inquiryForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const valueOf = (name) => {
        const field = inquiryForm.elements.namedItem(name);
        return field ? field.value.trim() : "";
      };
      const lines = [
        `Name: ${valueOf("name")}`,
        `Company: ${valueOf("company") || "Not provided"}`,
        `Phone / WhatsApp: ${valueOf("phone")}`,
        `Email: ${valueOf("email") || "Not provided"}`,
        `Size interested: ${valueOf("size")}`,
        `Thickness: ${valueOf("thickness")}`,
        `Message: ${valueOf("message") || "Not provided"}`,
      ];
      if (valueOf("custom-size")) lines.splice(5, 0, `Custom dimensions: ${valueOf("custom-size")}`);
      const subject = `Setter Plate Inquiry - ${valueOf("company") || valueOf("name")}`;
      const body = lines.join("\n");
      const channel = event.submitter ? event.submitter.value : "email";

      if (channel === "whatsapp") {
        const number = inquiryForm.dataset.whatsappNumber;
        window.location.assign(`https://wa.me/${number}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`);
        return;
      }

      window.location.assign(
        `mailto:contact@rktechceramiclab.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      );
    });
  }

  /* ---------- Keep the company mobile number off the page ---------- */
  /* Visible phone numbers become a plain "Call us" label. Tap-to-call
     links keep working; no number is printed as text anywhere. */
  document.querySelectorAll('a[href^="tel:"]').forEach((link) => {
    if (link.textContent.replace(/\D/g, "").length < 7) return;
    link.setAttribute("aria-label", "Call R.K. Tech Ceramic Lab, Morbi");

    link.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && /\d/.test(node.textContent)) {
        node.textContent = node.textContent.replace(/[\d\s+\-.()]/g, "").trim();
      }
    });

    if (link.textContent.replace(/\D/g, "").length >= 7) {
      const icon = link.querySelector("svg");
      link.textContent = "";
      if (icon) link.appendChild(icon);
      link.appendChild(document.createTextNode("Call us"));
    } else if (!link.textContent.trim()) {
      link.appendChild(document.createTextNode("Call us"));
    }
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
