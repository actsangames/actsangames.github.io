/* Builds the hero and the games list from js/games.js. To change content or
   positions, edit js/games.js or css/settings.css; this is only the mechanics. */
(() => {
  "use strict";

  const portuguese = document.documentElement.lang.startsWith("pt");
  const TEXT = portuguese
    ? { newTab: "abre em nova aba", of: "de", steam: "na Steam", youtube: "no YouTube", trailer: "Ver trailer", pause: "Pausar vídeo", play: "Reproduzir vídeo" }
    : { newTab: "opens in a new tab", of: "of", steam: "on Steam", youtube: "on YouTube", trailer: "Watch trailer", pause: "Pause video", play: "Play video" };

  const games = window.GAMES.map((game) => ({ ...game, button: (portuguese && game.buttonPt) || game.button }));
  const hero = document.getElementById("featured");
  const stage = hero.querySelector(".stage");
  const tabs = hero.querySelector(".tabs");
  const status = hero.querySelector(".status");
  const list = document.querySelector(".game-list");

  // Start with the still picture for people who ask for less motion or data.
  let wantVideo =
    !matchMedia("(prefers-reduced-motion: reduce)").matches &&
    !(navigator.connection && navigator.connection.saveData);
  let current = -1;
  let video = null;
  let onScreen = true;
  let finishSwipe = null; // set while a swipe glides into place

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
    link.setAttribute("aria-label", `${label} (${TEXT.newTab})`);
    return link;
  };

  const POSITIONS = {
    logoX: "logo-x", logoY: "logo-y", logoWidth: "logo-width",
    logoMaxHeight: "logo-max-height", buttonX: "button-x", buttonY: "button-y",
  };

  const PAUSE_ICONS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="icon-pause" d="M6 4h4v16H6zM14 4h4v16h-4z"/><path class="icon-play" d="M7 3.5v17L21 12z"/></svg>';

  const slides = games.map((game, i) => {
    const slide = make("div", "slide");
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-label", `${game.name}, ${i + 1} ${TEXT.of} ${games.length}`);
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
    const link = newTab(make("a", "game-button", game.button), game.steam, `${game.button} ${game.name} ${TEXT.steam}`);
    link.append(make("span", "steam"));
    const trailer = newTab(make("a", "trailer-button", TEXT.trailer), game.trailer, `${TEXT.trailer}: ${game.name} ${TEXT.youtube}`);
    const toggle = make("button", "toggle");
    toggle.type = "button";
    toggle.innerHTML = PAUSE_ICONS;
    toggle.addEventListener("click", () => setVideo(!wantVideo));
    const extras = make("div", "extras");
    extras.append(trailer, toggle);
    actions.append(link, extras);

    slide.append(media, title, actions);
    stage.append(slide);

    const tab = make("button", "tab");
    tab.type = "button";
    tab.style.setProperty("--focus", game.focus);
    tab.append(picture("", game.artSmall), make("span", "", game.name));
    tab.addEventListener("click", () => show(i));
    tabs.append(tab);

    const card = newTab(make("a", "card"), game.steam, `${game.name}: ${game.button} ${TEXT.steam}`);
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

    return { slide, media, poster, logo, link, toggle, tab };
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

  function updateToggle() {
    for (const { toggle } of slides) toggle.setAttribute("aria-label", wantVideo ? TEXT.pause : TEXT.play);
    hero.classList.toggle("paused", !wantVideo);
  }

  function setVideo(on) {
    wantVideo = on;
    updateToggle();
    if (on) play();
    else if (video && video.error) removeVideo();
    else if (video) {
      video.pause();
      video.classList.remove("playing"); // fades to the key art
    }
  }

  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) play();
    else if (video) video.pause();
  }).observe(stage);

  /* ---- Moving between games ---- */

  const wrap = (index) => (index + games.length) % games.length;

  function loadPictures(index) {
    const { poster, logo } = slides[index];
    if (!poster.src) poster.src = games[index].art;
    if (!logo.src) logo.src = games[index].logo;
  }

  function show(index) {
    if (finishSwipe) finishSwipe();
    const next = wrap(index);
    if (next === current) return;
    const old = slides[current];
    const onToggle = old && old.toggle === document.activeElement;
    const keepFocus = old && old.slide.contains(document.activeElement);
    if (old) {
      old.slide.classList.remove("active");
      old.slide.inert = true;
      old.tab.removeAttribute("aria-current");
      status.textContent = `${games[next].name}, ${next + 1} ${TEXT.of} ${games.length}`;
    }
    removeVideo();
    current = next;
    const { slide, link, toggle, tab } = slides[current];
    loadPictures(current);
    slide.classList.add("active");
    slide.inert = false;
    tab.setAttribute("aria-current", "true");
    if (keepFocus) (onToggle ? toggle : link).focus({ preventScroll: true });
    play();
  }

  hero.querySelector(".prev").addEventListener("click", () => show(current - 1));
  hero.querySelector(".next").addEventListener("click", () => show(current + 1));

  hero.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowLeft") show(current - 1);
    else if (event.key === "ArrowRight") show(current + 1);
    else return;
    event.preventDefault();
  });

  /* ---- Swiping: the slides follow the finger ---- */

  let swipe = null;
  let swiped = false;

  const move = (index, x) => (slides[index].slide.style.transform = `translateX(${x}px)`);
  function putAway(index) {
    slides[index].slide.classList.remove("beside");
    slides[index].slide.style.transform = "";
  }

  stage.addEventListener("pointerdown", (event) => {
    swiped = false;
    if (event.pointerType === "mouse" || !event.isPrimary || event.target.closest(".arrow")) return;
    if (finishSwipe) finishSwipe();
    loadPictures(wrap(current - 1));
    loadPictures(wrap(current + 1));
    swipe = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, dx: 0, side: -1, width: stage.clientWidth };
  });

  stage.addEventListener("pointermove", (event) => {
    if (!swipe || event.pointerId !== swipe.id) return;
    const dx = event.clientX - swipe.x;
    if (!swiped) {
      const dy = Math.abs(event.clientY - swipe.y);
      if (Math.max(Math.abs(dx), dy) < 8) return;
      if (dy > Math.abs(dx)) return void (swipe = null); // scrolling the page
      swiped = true;
      stage.classList.add("dragging");
    }
    const side = wrap(current + (dx < 0 ? 1 : -1));
    if (side !== swipe.side && swipe.side >= 0) putAway(swipe.side);
    swipe.side = side;
    swipe.dx = dx;
    slides[side].slide.classList.add("beside");
    move(current, dx);
    move(side, dx + (dx < 0 ? swipe.width : -swipe.width));
  });

  function endSwipe(event) {
    if (!swipe || event.pointerId !== swipe.id) return;
    const { dx, side, width, time } = swipe;
    swipe = null;
    if (side < 0) return;
    const from = current;
    const quick = event.timeStamp - time < 300 && Math.abs(dx) > 30;
    const change = event.type === "pointerup" && (quick || Math.abs(dx) > width * 0.22);
    const direction = dx < 0 ? -1 : 1;

    stage.classList.replace("dragging", "settling");
    move(from, change ? direction * width : 0);
    move(side, change ? 0 : -direction * width);

    const timer = setTimeout(() => finishSwipe(), 290);
    finishSwipe = () => {
      clearTimeout(timer);
      finishSwipe = null;
      stage.classList.replace("settling", "instant");
      putAway(from);
      putAway(side);
      if (change) show(side);
      void stage.offsetWidth; // apply without animating
      stage.classList.remove("instant");
    };
  }
  stage.addEventListener("pointerup", endSwipe);
  stage.addEventListener("pointercancel", endSwipe);

  // A swipe that starts on a button must not open its link.
  stage.addEventListener("click", (event) => {
    if (!swiped) return;
    swiped = false;
    event.preventDefault();
    event.stopPropagation();
  }, true);

  updateToggle();
  hero.classList.add("ready");
  show(0);
})();
