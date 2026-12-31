/* Builds the hero and the games list from js/games.js. To change content or
   positions, edit js/games.js or css/settings.css; this is only the mechanics. */
(() => {
  "use strict";

  const games = window.GAMES;
  const hero = document.getElementById("featured");
  const stage = hero.querySelector(".stage");
  const tabs = hero.querySelector(".tabs");
  const status = hero.querySelector(".status");
  const toggle = hero.querySelector(".toggle");
  const list = document.querySelector(".game-list");

  // Start with the still picture for people who ask for less motion or data.
  let wantVideo =
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !(navigator.connection && navigator.connection.saveData);
  let current = -1;
  let video = null;
  let onScreen = true;

  const make = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text) el.textContent = text;
    return el;
  };
  const picture = (className, src, alt = "") => {
    const img = make("img", className);
    img.alt = alt;
    if (src) img.src = src;
    return img;
  };
  const newTab = (link, href, label) => {
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener";
    link.setAttribute("aria-label", `${label} (opens in a new tab)`);
    return link;
  };

  const POSITIONS = {
    logoX: "logo-x", logoY: "logo-y", logoWidth: "logo-width",
    logoMaxHeight: "logo-max-height", buttonX: "button-x", buttonY: "button-y",
  };

  const slides = games.map((game, i) => {
    const slide = make("div", "slide");
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-label", `${game.name}, ${i + 1} of ${games.length}`);
    slide.inert = true;
    slide.style.setProperty("--focus", game.focus);
    for (const screen of ["desktop", "phone"]) {
      for (const [key, value] of Object.entries(game[screen] || {})) {
        if (POSITIONS[key]) slide.style.setProperty(`--${screen}-${POSITIONS[key]}`, value);
      }
    }

    const media = make("div", "media");
    const poster = picture("poster");
    media.append(poster);

    const title = make("h2", "game-logo");
    const logo = picture("", "", game.name);
    title.append(logo);

    const actions = make("div", "actions");
    const link = newTab(make("a", "game-button", game.button), game.steam, `${game.button} ${game.name} on Steam`);
    link.append(make("span", "steam"));
    const trailer = newTab(make("a", "trailer-button", "Watch trailer"), game.trailer, `Watch trailer: ${game.name} on YouTube`);
    actions.append(link, trailer);

    slide.append(media, title, actions);
    stage.append(slide);

    const tab = make("button", "tab");
    tab.type = "button";
    tab.style.setProperty("--focus", game.focus);
    tab.append(picture("", game.artSmall), make("span", "", game.name));
    tab.addEventListener("click", () => show(i));
    tabs.append(tab);

    const card = newTab(make("a", "card"), game.steam, `${game.name}: ${game.button} on Steam`);
    card.style.setProperty("--focus", game.focus);
    const cardArt = picture("card-art");
    const cardLogo = picture("card-logo");
    cardArt.loading = cardLogo.loading = "lazy";
    cardArt.src = game.artSmall;
    cardLogo.src = game.logo;
    const label = make("span", "card-label", game.button);
    label.append(make("span", "steam"));
    card.append(cardArt, cardLogo, label);
    const item = make("li");
    item.append(card);
    list.append(item);

    return { slide, media, poster, logo, link, tab };
  });

  /* ---- Video: only the active slide ever has one ---- */

  function removeVideo() {
    if (!video) return;
    video.pause();
    video.removeAttribute("src"); // stops the download
    video.load();
    video.remove();
    video = null;
  }

  function play() {
    if (!wantVideo || !onScreen) return;
    if (!video) {
      const el = (video = make("video", "video"));
      el.muted = el.loop = el.playsInline = true;
      el.tabIndex = -1;
      el.setAttribute("aria-hidden", "true");
      el.addEventListener("playing", () => el.classList.add("playing"));
      el.addEventListener("error", () => el === video && setVideo(false));
      el.src = games[current].video;
      slides[current].media.append(el);
    }
    const el = video;
    el.play().catch((error) => {
      // Refused by the browser: keep the still picture and offer the button.
      if (el === video && error.name === "NotAllowedError") setVideo(false);
    });
  }

  function setVideo(on) {
    wantVideo = on;
    toggle.textContent = on ? "Pause video" : "Play video";
    if (on) play();
    else if (video && video.error) removeVideo();
    else if (video) video.pause();
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else if (video) video.pause();
  }).observe(stage);

  /* ---- Moving between games ---- */

  function show(index) {
    const next = (index + games.length) % games.length;
    if (next === current) return;
    const old = slides[current];
    const keepFocus = old && old.slide.contains(document.activeElement);
    if (old) {
      old.slide.classList.remove("active");
      old.slide.inert = true;
      old.tab.removeAttribute("aria-current");
      status.textContent = `${games[next].name}, ${next + 1} of ${games.length}`;
    }
    removeVideo();
    current = next;
    const { slide, poster, logo, link, tab } = slides[current];
    if (!poster.src) poster.src = games[current].art;
    if (!logo.src) logo.src = games[current].logo;
    slide.classList.add("active");
    slide.inert = false;
    tab.setAttribute("aria-current", "true");
    if (keepFocus) link.focus({ preventScroll: true });
    play();
  }

  hero.querySelector(".prev").addEventListener("click", () => show(current - 1));
  hero.querySelector(".next").addEventListener("click", () => show(current + 1));
  toggle.addEventListener("click", () => setVideo(!wantVideo));

  hero.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") show(current - 1);
    else if (event.key === "ArrowRight") show(current + 1);
    else return;
    event.preventDefault();
  });

  let touch = null;
  stage.addEventListener("touchstart", (event) => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchend", (event) => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
    touch = null;
  }, { passive: true });

  toggle.textContent = wantVideo ? "Pause video" : "Play video";
  hero.classList.add("ready");
  show(0);
})();
