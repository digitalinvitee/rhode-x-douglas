// ==============================
// rhode │ Douglas
// Pocket Blush Official Launch
// Clean JS
// ==============================

"use strict";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// SCROLL RESTORATION
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

window.addEventListener("load", () => {
  document.body.classList.add("locked");
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
});

// CUSTOM CURSOR
(function initCursor() {
  const dot = $(".cursor-dot");
  const ring = $(".cursor-ring");

  if (!dot || !ring) return;

  let mouseX = -100;
  let mouseY = -100;
  let ringX = -100;
  let ringY = -100;

  function animateCursor() {
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;

    dot.style.left = `${mouseX}px`;
    dot.style.top = `${mouseY}px`;

    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;

    requestAnimationFrame(animateCursor);
  }

  animateCursor();

  window.addEventListener(
    "mousemove",
    (event) => {
      mouseX = event.clientX;
      mouseY = event.clientY;
    },
    { passive: true }
  );

  document.addEventListener("mouseover", (event) => {
    const target = event.target;

    if (
      target.matches(
        "a, button, .tone, .image-frame, .intro-btn, .submit-btn, .lang-btn"
      )
    ) {
      document.body.classList.add("cursor-hover");
    }

    if (target.matches("input, textarea, select")) {
      document.body.classList.add("cursor-text");
    }
  });

  document.addEventListener("mouseout", (event) => {
    const target = event.target;

    if (
      target.matches(
        "a, button, .tone, .image-frame, .intro-btn, .submit-btn, .lang-btn"
      )
    ) {
      document.body.classList.remove("cursor-hover");
    }

    if (target.matches("input, textarea, select")) {
      document.body.classList.remove("cursor-text");
    }
  });
})();

// INTRO PETALS
(function initPetals() {
  const canvas = $("#petalCanvas");
  const introScreen = $("#introScreen");

  if (!canvas || !introScreen) return;

  const ctx = canvas.getContext("2d");
  let running = true;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas, { passive: true });

  const colors = [
    "rgba(220,193,179,0.55)",
    "rgba(191,160,146,0.45)",
    "rgba(234,220,205,0.5)",
    "rgba(255,230,215,0.45)",
    "rgba(215,200,186,0.4)",
  ];

  class Petal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * canvas.width;
      this.y = initial ? Math.random() * canvas.height : -18;
      this.size = 4 + Math.random() * 7;
      this.speed = 0.4 + Math.random() * 0.8;
      this.drift = (Math.random() - 0.5) * 0.5;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.025;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.opacity = 0;
      this.fadeTarget = 0.6 + Math.random() * 0.4;
    }

    update() {
      this.y += this.speed;
      this.x += this.drift;
      this.rotation += this.rotationSpeed;
      this.opacity = Math.min(this.opacity + 0.012, this.fadeTarget);

      if (this.y > canvas.height + 20) {
        this.reset();
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, this.size * 0.55, this.size, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  const petals = Array.from({ length: 38 }, () => new Petal());

  function animatePetals() {
    if (!running) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    petals.forEach((petal) => {
      petal.update();
      petal.draw();
    });

    requestAnimationFrame(animatePetals);
  }

  animatePetals();

  introScreen.addEventListener(
    "transitionend",
    () => {
      running = false;
    },
    { once: true }
  );
})();

// INTRO OPEN
const introScreen = $("#introScreen");
const enterBtn = $("#enterBtn");

enterBtn?.addEventListener("click", () => {
  introScreen?.classList.add("hide");
  document.body.classList.remove("locked");

  setTimeout(() => {
    introScreen?.remove();
  }, 1000);
});

// LANGUAGE SWITCH
const langButtons = $$(".lang-btn");
let currentLang = "ka";

function switchLanguage(lang) {
  currentLang = lang;

  langButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.lang === lang);
  });

  $$("[data-ka][data-en]").forEach((element) => {
    element.textContent = element.dataset[lang];
  });

  $$("option[data-ka][data-en]").forEach((option) => {
    option.textContent = option.dataset[lang];
  });

  document.documentElement.lang = lang;

  const typewriter = $(".typewriter");
  if (typewriter?.classList.contains("done")) {
    const text =
      lang === "ka" && typewriter.dataset.kaText
        ? typewriter.dataset.kaText
        : typewriter.dataset.text;

    typewriter.textContent = text;
  }
}

langButtons.forEach((button) => {
  button.addEventListener("click", () => {
    switchLanguage(button.dataset.lang);
  });
});

// TOPBAR SCROLL
const topbar = $(".topbar");

window.addEventListener(
  "scroll",
  () => {
    topbar?.classList.toggle("scrolled", window.scrollY > 40);
  },
  { passive: true }
);

// SECTION REVEAL
const sections = $$(".section");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
      }
    });
  },
  { threshold: 0.14 }
);

sections.forEach((section) => revealObserver.observe(section));

// TYPEWRITER
const typewriterElement = $(".typewriter");
const closingSection = $(".closing-section");
let typewriterStarted = false;

function runTypewriter(element) {
  if (!element) return;

  const text =
    currentLang === "ka" && element.dataset.kaText
      ? element.dataset.kaText
      : element.dataset.text;

  if (!text) return;

  element.textContent = "";
  element.classList.remove("done");

  let index = 0;

  const interval = setInterval(() => {
    element.textContent = text.slice(0, index + 1);
    index++;

    if (index >= text.length) {
      clearInterval(interval);

      setTimeout(() => {
        element.classList.add("done");
      }, 600);
    }
  }, 55);
}

if (closingSection && typewriterElement) {
  const typewriterObserver = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !typewriterStarted) {
        typewriterStarted = true;

        setTimeout(() => {
          runTypewriter(typewriterElement);
        }, 400);
      }
    },
    { threshold: 0.3 }
  );

  typewriterObserver.observe(closingSection);
}

// PARALLAX
const heroImage = $(".hero-bg img");
const closingImage = $(".closing-bg img");

window.addEventListener(
  "scroll",
  () => {
    if (window.innerWidth <= 768) return;

    const scrollY = window.scrollY;

    if (heroImage) {
      heroImage.style.transform = `scale(1.04) translateY(${scrollY * 0.038}px)`;
    }

    if (closingImage) {
      const closingTop = closingSection?.offsetTop || 0;
      const distance = scrollY - closingTop;

      if (distance > -window.innerHeight) {
        closingImage.style.transform = `translateY(${distance * 0.032}px)`;
      }
    }
  },
  { passive: true }
);

// MAGNETIC BUTTONS
$$(".intro-btn, .submit-btn, .lang-btn").forEach((button) => {
  button.addEventListener("mousemove", (event) => {
    if (window.innerWidth <= 768) return;

    const rect = button.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const moveX = (event.clientX - centerX) * 0.18;
    const moveY = (event.clientY - centerY) * 0.18;

    button.style.transform = `translate(${moveX}px, ${moveY}px)`;
  });

  button.addEventListener("mouseleave", () => {
    button.style.transform = "";
  });
});

// RSVP FORM
const rsvpForm = $(".rsvp-form");
const submitButton = rsvpForm?.querySelector(".submit-btn");

rsvpForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!submitButton) return;

  submitButton.classList.add("confirmed");
  submitButton.style.background = "var(--rose)";
  submitButton.style.borderColor = "var(--rose)";
  submitButton.style.color = "var(--white)";

  const buttonBg = submitButton.querySelector(".btn-bg");

  if (buttonBg) {
    buttonBg.style.background = "var(--rose)";
  }

  const ripple = document.createElement("span");
  ripple.style.cssText = `
    position: absolute;
    inset: 0;
    border-radius: inherit;
    background: rgba(255,255,255,0.28);
    transform: scale(0);
    animation: ripple 500ms var(--ease) forwards;
  `;

  submitButton.appendChild(ripple);

  if (!document.querySelector("#ripple-style")) {
    const style = document.createElement("style");
    style.id = "ripple-style";
    style.textContent = `
      @keyframes ripple {
        to {
          transform: scale(2.5);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  rsvpForm.reset();

  setTimeout(() => {
    submitButton.classList.remove("confirmed");
    submitButton.style.background = "";
    submitButton.style.borderColor = "";
    submitButton.style.color = "";

    if (buttonBg) {
      buttonBg.style.background = "";
    }

    ripple.remove();
  }, 2800);
});

// SELECT STATE
const attendanceSelect = $("select[name='attendance']");

attendanceSelect?.addEventListener("change", () => {
  attendanceSelect.classList.toggle("has-value", Boolean(attendanceSelect.value));
});

// EXPERIENCE LIST STAGGER
(function initExperienceStagger() {
  const list = $(".experience-list");
  if (!list) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;

      $$(".experience-list li").forEach((item, index) => {
        item.style.opacity = "0";
        item.style.transform = "translateX(-12px)";
        item.style.transition = `
          opacity 700ms var(--ease) ${index * 110}ms,
          transform 700ms var(--ease) ${index * 110}ms
        `;

        requestAnimationFrame(() => {
          item.style.opacity = "1";
          item.style.transform = "translateX(0)";
        });
      });

      observer.disconnect();
    },
    { threshold: 0.2 }
  );

  observer.observe(list);
})();

// DETAILS LIST STAGGER
(function initDetailsStagger() {
  const detailsList = $(".details-list");
  if (!detailsList) return;

  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries[0].isIntersecting) return;

      $$(".details-list div").forEach((row, index) => {
        row.style.opacity = "0";
        row.style.transform = "translateY(10px)";
        row.style.transition = `
          opacity 650ms var(--ease) ${index * 100}ms,
          transform 650ms var(--ease) ${index * 100}ms
        `;

        requestAnimationFrame(() => {
          row.style.opacity = "1";
          row.style.transform = "translateY(0)";
        });
      });

      observer.disconnect();
    },
    { threshold: 0.2 }
  );

  observer.observe(detailsList);
})();