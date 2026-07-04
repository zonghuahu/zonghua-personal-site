const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const opggProfileUrl = "https://op.gg/zh-cn/lol/summoners/euw/kvepxm-0319";

const games = [
  {
    id: "league",
    title: "League of Legends",
    label: "League",
    rank: "Master",
    rankMeta: "EUW Server / kvepxm-0319",
    details: "EUW ranked profile. Static values are placeholders and can be replaced with real ranked data later.",
    stats: [
      { label: "LP", value: 0, suffix: "" },
      { label: "Win Rate", value: 0, suffix: "%" },
      { label: "Games", value: 0, suffix: "" },
    ],
  },
  {
    id: "apex",
    title: "Apex Legends",
    label: "Apex",
    rank: "Diamond",
    rankMeta: "Battle Royale ranked profile",
    details: "Apex is described with legend-specific combat metrics, not champion win rate.",
    stats: [
      { label: "Peak Score", value: 0, suffix: "" },
      { label: "K/D", value: 0, suffix: "", decimals: 1 },
      { label: "Kills", value: 8325, suffix: "" },
    ],
    heroes: [
      {
        name: "Bangalore",
        role: "Entry / Tempo",
        className: "Assault Class",
        classArt: "assets/games/apex-assault-class.svg",
        kills: 1135,
        wins: 39,
        damage: 480936,
        art: "assets/games/apex-bangalore.png",
      },
      {
        name: "Horizon",
        role: "Skirmish / Height",
        className: "Skirmisher Class",
        classArt: "assets/games/apex-skirmisher-class.svg",
        kills: 6137,
        wins: 330,
        damage: 2318852,
        art: "assets/games/apex-horizon.png",
      },
      {
        name: "Ash",
        role: "Rotation / Execute",
        className: "Skirmisher Class",
        classArt: "assets/games/apex-skirmisher-class.svg",
        kills: 1053,
        wins: 33,
        damage: 457783,
        art: "assets/games/apex-ash.png",
      },
    ],
  },
];

const safeStore = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch (error) {
    // Storage can be unavailable in local/private contexts; default behavior is fine.
  }
};

const formatValue = (value, decimals, suffix) => `${value.toFixed(decimals)}${suffix}`;

const renderLeagueFeature = () => {
  const target = document.querySelector("[data-lol-feature]");
  if (!target) return;

  const league = games.find((game) => game.id === "league");
  if (!league) return;

  target.innerHTML = `
    <article class="lol-feature-card">
      <div class="lol-feature-copy">
        <span>${league.label}</span>
        <h3>${league.rank}</h3>
        <p>${league.rankMeta}</p>
        <button class="rank-badge" type="button" aria-expanded="false">
          Details
        </button>
        <div class="rank-details" aria-hidden="true">
          <div class="rank-details-inner">
            <p>${league.details}</p>
          </div>
        </div>
      </div>
      <div class="lol-rank-panel" aria-label="League of Legends rank summary">
        <span><strong>Master</strong>Current rank</span>
        <span><strong>EUW</strong>Server</span>
        <span><strong>ADC</strong>Primary focus</span>
      </div>
    </article>
  `;
};

const renderApexGrid = () => {
  const target = document.querySelector("[data-apex-grid]");
  if (!target) return;

  const apex = games.find((game) => game.id === "apex");
  if (!apex) return;

  target.innerHTML = apex.heroes
    .map(
      (hero) => `
        <article class="apex-card" tabindex="0">
          <img src="${hero.art}" alt="${hero.name} Apex legend card" />
          <div class="apex-card-copy">
            <span>Apex Legend</span>
            <h3>${hero.name}</h3>
            <img class="legend-class-badge" src="${hero.classArt}" alt="${hero.className}" loading="lazy" />
            <div class="card-stats">
              <span>Kills <strong class="count-up" data-count-to="${hero.kills}">${hero.kills}</strong></span>
              <span>Wins <strong class="count-up" data-count-to="${hero.wins}">${hero.wins}</strong></span>
              <span>Damage <strong class="count-up" data-count-to="${hero.damage}">${hero.damage}</strong></span>
            </div>
          </div>
        </article>
      `
    )
    .join("");
};

const renderStatsOverview = () => {
  const target = document.querySelector("[data-stats-overview]");
  if (!target) return;

  target.innerHTML = games
    .flatMap((game) =>
      game.stats.map(
        (stat) => `
          <article class="overview-stat">
            <span>${game.title}</span>
            <strong>
              <span class="count-up" data-count-to="${stat.value}" data-decimals="${stat.decimals || 0}" data-suffix="${stat.suffix || ""}">
                ${stat.value}
              </span>
            </strong>
            <p>${stat.label}</p>
          </article>
        `
      )
    )
    .join("");
};

const setupReveal = () => {
  const reveals = document.querySelectorAll(".reveal");
  if (!reveals.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
  );

  reveals.forEach((element, index) => {
    const isHero = element.closest(".hero");
    element.style.transitionDelay = isHero ? `${index * 45}ms` : `${Math.min(index * 70, 280)}ms`;
    observer.observe(element);
  });

  window.setTimeout(() => {
    reveals.forEach((element) => element.classList.add("is-visible"));
  }, 700);
};

const setupSmoothAnchors = () => {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", (event) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      target.scrollIntoView({
        behavior: prefersReducedMotion.matches ? "auto" : "smooth",
        block: "start",
      });
    });
  });
};

const setupModeToggle = () => {
  const toggle = document.querySelector("[data-mode-toggle]");
  if (!toggle) return;

  const page = document.body.dataset.page;
  toggle.setAttribute("aria-checked", String(page === "game"));

  const navigateWithModeTransition = (url) => {
    if (prefersReducedMotion.matches) {
      window.location.href = url;
      return;
    }

    try {
      sessionStorage.setItem("zonghua-mode-transition", "true");
    } catch (error) {}

    document.body.classList.add("mode-transition");
    window.setTimeout(() => {
      window.location.href = url;
    }, 260);
  };

  toggle.addEventListener("click", () => {
    if (page === "game") {
      safeStore("zonghua-site-last-page", "pro");
      navigateWithModeTransition("index.html");
      return;
    }

    safeStore("zonghua-site-last-page", "game");
    navigateWithModeTransition("game.html");
  });
};

const setupModeEntryTransition = () => {
  let shouldAnimate = false;

  try {
    shouldAnimate = sessionStorage.getItem("zonghua-mode-transition") === "true";
    sessionStorage.removeItem("zonghua-mode-transition");
  } catch (error) {}

  if (!shouldAnimate || prefersReducedMotion.matches) return;

  document.body.classList.add("mode-enter");
  requestAnimationFrame(() => {
    document.body.classList.add("is-ready");
  });

  window.setTimeout(() => {
    document.body.classList.remove("mode-enter", "is-ready");
  }, 520);
};

const setupRankDetails = () => {
  document.querySelectorAll(".rank-badge").forEach((button) => {
    const details = button.nextElementSibling;
    if (!details?.classList.contains("rank-details")) return;

    const closeDetails = () => {
      details.style.height = `${details.scrollHeight}px`;
      requestAnimationFrame(() => {
        details.style.height = "0px";
        details.classList.remove("is-open");
        details.setAttribute("aria-hidden", "true");
        button.setAttribute("aria-expanded", "false");
      });
    };

    const openDetails = () => {
      details.classList.add("is-open");
      details.setAttribute("aria-hidden", "false");
      button.setAttribute("aria-expanded", "true");
      details.style.height = `${details.scrollHeight}px`;
    };

    details.addEventListener("transitionend", (event) => {
      if (event.propertyName === "height" && button.getAttribute("aria-expanded") === "true") {
        details.style.height = "auto";
      }
    });

    button.addEventListener("click", () => {
      if (button.getAttribute("aria-expanded") === "true") {
        closeDetails();
      } else {
        openDetails();
      }
    });
  });
};

const setupCounters = () => {
  const counters = document.querySelectorAll(".count-up");
  if (!counters.length) return;

  const setFinalValue = (counter) => {
    const target = Number(counter.dataset.countTo || "0");
    const decimals = Number(counter.dataset.decimals || "0");
    const suffix = counter.dataset.suffix || "";
    counter.textContent = formatValue(target, decimals, suffix);
    counter.dataset.counted = "true";
  };

  if (prefersReducedMotion.matches) {
    counters.forEach(setFinalValue);
    return;
  }

  const animateCounter = (counter) => {
    if (counter.dataset.counted === "true") return;

    const target = Number(counter.dataset.countTo || "0");
    const decimals = Number(counter.dataset.decimals || "0");
    const suffix = counter.dataset.suffix || "";
    const duration = 900;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = formatValue(target * eased, decimals, suffix);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        setFinalValue(counter);
      }
    };

    counter.dataset.counted = "true";
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.35 }
  );

  counters.forEach((counter) => observer.observe(counter));
};

renderLeagueFeature();
renderApexGrid();
renderStatsOverview();
setupModeEntryTransition();
setupReveal();
setupSmoothAnchors();
setupModeToggle();
setupRankDetails();
setupCounters();
