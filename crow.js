/* The crow delivers the file (the owner, 2026-12-15): the link to the endings board sends a crow across the screen with a
   manila folder in its talons; on the board it swoops in and drops the folder onto the cork, then flies off.
   The crow is the game's map crow (corvo/game/assets/map/crow_fly_0-43, Runway frames at 12 fps), packed in img/crow/fly.webp.
   Skipped for prefers-reduced-motion. index.html: links with data-crow. endings.html: CorvoCrow.arrive(target). */
(function () {
  const FRAMES = 44, FPS = 12, FW = 300, FH = 293;   // one frame of the sheet
  const FEET = [121, 206];                             // where the talons are in a frame (the folder hangs there)
  const KEY = "corvo-crow-delivery";
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const css = `
.crow-fly { position: fixed; left: 0; top: 0; z-index: 9999; pointer-events: none; will-change: transform; }
.crow-fly .bird { position: relative; background: url(img/crow/fly.webp) 0 0 / calc(var(--w) * ${FRAMES}) 100% no-repeat; width: var(--w); height: calc(var(--w) * ${FH / FW});
  animation: crow-flap ${FRAMES / FPS}s steps(${FRAMES}) infinite; filter: drop-shadow(0 14px 18px rgba(0,0,0,.55)); }
@keyframes crow-flap { to { background-position-x: calc(var(--w) * -${FRAMES}); } }
.crow-fly .parcel { position: absolute; left: calc(var(--w) * ${FEET[0] / FW}); top: calc(var(--w) * ${FEET[1] / FW});
  width: calc(var(--w) * .36); transform-origin: 50% 0; animation: crow-sway .9s ease-in-out infinite alternate; }
.crow-fly .parcel i { display: block; height: calc(var(--w) * .26); margin-top: calc(var(--w) * .03); background: linear-gradient(170deg, #dcbb7e, #bf9658);
  box-shadow: 0 6px 10px rgba(0,0,0,.5), inset 0 0 0 1px rgba(58,36,20,.35); position: relative; }
.crow-fly .parcel i::before { content: ""; position: absolute; left: 10%; top: calc(var(--w) * -.025); width: 40%; height: calc(var(--w) * .03); background: #d6b373; border-radius: 3px 3px 0 0; }
.crow-fly .parcel i::after { content: "RISERVATO"; position: absolute; right: 8%; top: 22%; transform: rotate(9deg); font: 900 calc(var(--w) * .028)/1 "Big Shoulders Display", sans-serif;
  letter-spacing: .12em; color: #8a1410; border: 2px double #8a1410; padding: 2px 4px; }
@keyframes crow-sway { from { transform: rotate(-7deg); } to { transform: rotate(6deg); } }
.crow-dark { position: fixed; inset: 0; z-index: 9998; background: #0a0a0c; pointer-events: none; }`;

  function style() {
    if (document.getElementById("crow-css")) return;
    const s = document.createElement("style"); s.id = "crow-css"; s.textContent = css; document.head.appendChild(s);
  }
  function bird(w, parcel) {
    style();
    const el = document.createElement("div");
    el.className = "crow-fly";
    el.style.setProperty("--w", w + "px");
    el.innerHTML = '<div class="bird"></div>' + (parcel ? '<div class="parcel"><i></i></div>' : "");
    const p = el.querySelector(".parcel");
    if (p) el.querySelector(".bird").appendChild(p);
    document.body.appendChild(el);
    return el;
  }
  function caw() {
    try { const a = new Audio("audio/crow_fly.mp3"); a.volume = .55; a.play().catch(() => {}); } catch (e) {}
  }
  const size = () => Math.round(Math.min(300, Math.max(150, innerWidth * .2)));

  // the main page: the crow takes the file across the screen, the page goes dark, then the board opens
  function depart(href) {
    const w = size(), h = w * FH / FW, W = innerWidth, H = innerHeight;
    caw();
    const el = bird(w, true);
    const fly = el.animate([
      { transform: `translate(${-w}px, ${H * .62}px) rotate(-6deg)` },
      { transform: `translate(${W * .45 - w / 2}px, ${H * .36 - h / 2}px) rotate(-12deg)`, offset: .55 },
      { transform: `translate(${W + w * .2}px, ${H * .08 - h}px) rotate(-18deg)` }], { duration: 1500, easing: "cubic-bezier(.4,.1,.6,.95)", fill: "forwards" });
    const dark = document.createElement("div"); dark.className = "crow-dark"; dark.style.opacity = 0; document.body.appendChild(dark);
    dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 550, delay: 1000, fill: "forwards" });
    try { sessionStorage.setItem(KEY, "1"); } catch (e) {}
    setTimeout(() => { location.href = href; }, 1600);
    addEventListener("pageshow", ev => { if (ev.persisted) { el.remove(); dark.remove(); } }, { once: true });   // (back from the board)
    fly.onfinish = () => el.remove();
  }

  // the board: in from the dark, the crow swoops over `target` and drops the folder onto it, then flies off
  function arrive(target) {
    let flag = null;
    try { flag = sessionStorage.getItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {}
    if (!flag || calm() || !target) return;
    style();
    const dark = document.createElement("div"); dark.className = "crow-dark"; document.body.appendChild(dark);
    dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, fill: "forwards" }).onfinish = () => dark.remove();
    target.style.opacity = 0;
    requestAnimationFrame(() => {
      const r = target.getBoundingClientRect();
      const w = size(), h = w * FH / FW, W = innerWidth;
      const cx = Math.min(r.left + r.width / 2, W - w), cy = Math.max(60, Math.min(r.top + r.height * .25, innerHeight * .45));
      const fx = w * FEET[0] / FW, fy = w * FEET[1] / FW;   // the talons, from the bird's top-left
      const over = [cx - fx - w * .12, cy - fy - h * .35];   // hovering just above the drop point
      const el = bird(w, true);
      const inn = el.animate([
        { transform: `translate(${-w * 1.2}px, ${-h}px) rotate(14deg)` },
        { transform: `translate(${over[0]}px, ${over[1]}px) rotate(-4deg)` }], { duration: 1150, delay: 250, easing: "cubic-bezier(.2,.6,.3,1)", fill: "forwards" });
      setTimeout(caw, 400);
      inn.onfinish = () => {
        const parcel = el.querySelector(".parcel"); if (parcel) parcel.remove();
        // the folder falls from the talons onto the cork and settles
        const from = [over[0] + fx + w * .18 - (r.left + r.width / 2), over[1] + fy + w * .16 - (r.top + r.height / 2)];
        target.style.opacity = "";
        target.animate([
          { transform: `translate(${from[0]}px, ${from[1]}px) scale(${Math.min(.5, w * .36 / r.width)}) rotate(-14deg)`, opacity: 1 },
          { transform: "translate(0, 6px) scale(1.02) rotate(1.5deg)", offset: .78 },
          { transform: "none" }], { duration: 750, easing: "cubic-bezier(.5,0,.75,1)" });
        el.animate([
          { transform: `translate(${over[0]}px, ${over[1]}px) rotate(-4deg)` },
          { transform: `translate(${W + w}px, ${-h * 1.5}px) rotate(-24deg)` }], { duration: 1100, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).onfinish = () => el.remove();
      };
    });
  }

  window.CorvoCrow = { arrive };
  document.addEventListener("click", ev => {
    const a = ev.target.closest && ev.target.closest("a[data-crow]");
    if (!a || ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || calm()) return;
    ev.preventDefault();
    depart(a.href);
  });
})();
