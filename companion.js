/*
 * Asgardian field summons
 * Three optional field controls: Thor's storm, Loki's one-time timeline weave,
 * and a page-wide convergence. Character footage and audio stay in Marvel's
 * official YouTube clips; nothing is downloaded or imitated here.
 */
(function () {
  "use strict";

  if (window.__asgardSummonsReady) return;
  window.__asgardSummonsReady = true;

  const SUMMONS = {
    storm: {
      name: "Thor",
      epithet: "THE GOD OF THUNDER",
      quote: "“He’s a friend from work!”",
      clip: "GlKbCEJrJwY",
      source: "https://www.youtube.com/watch?v=GlKbCEJrJwY",
      duration: 6200,
      theme: "storm"
    },
    illusion: {
      name: "Loki",
      epithet: "THE GOD OF STORIES",
      quote: "“For you, for all of us.”",
      clip: "T-MUZP_rtzE",
      source: "https://www.youtube.com/watch?v=T-MUZP_rtzE",
      duration: 11200,
      theme: "illusion"
    },
    magic: {
      name: "Magic",
      duration: 8400,
      theme: "magic"
    }
  };

  const MODE_KEY = "mm-asgard-active-character-v2";
  let selectedCharacter = null;
  try {
    const storedMode = sessionStorage.getItem(MODE_KEY);
    if (storedMode === "storm" || storedMode === "illusion") selectedCharacter = storedMode;
  } catch (error) {
    /* The buttons still work when session storage is unavailable. */
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const css = `
    .mythic-console{width:min(100%,520px);margin-top:22px;padding:13px 14px 10px;border:1px solid var(--line);border-radius:16px;background:color-mix(in srgb,var(--surface) 82%,transparent);box-shadow:0 18px 46px rgba(0,0,0,.14);backdrop-filter:blur(16px)}
    .mythic-console[hidden]{display:none!important}
    .mythic-console-heading{display:flex;justify-content:space-between;gap:10px;margin:0 2px 9px;color:var(--muted);font:600 8px/1.4 var(--mono);letter-spacing:.15em}
    .mythic-mode-group{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
    .mythic-mode,.mythic-dock-button{display:flex;min-height:49px;align-items:center;gap:10px;padding:8px 12px;border:1px solid color-mix(in srgb,var(--mode-color) 32%,var(--line));border-radius:12px;color:var(--ink);background:linear-gradient(145deg,color-mix(in srgb,var(--surface-strong) 92%,transparent),color-mix(in srgb,var(--bg-soft) 86%,transparent));text-align:left;cursor:pointer;transition:transform .2s ease,border-color .2s ease,box-shadow .2s ease,background .2s ease}
    .mythic-mode:hover,.mythic-dock-button:hover{transform:translateY(-2px);border-color:var(--mode-color);box-shadow:0 9px 25px color-mix(in srgb,var(--mode-color) 16%,transparent)}
    .mythic-mode:focus-visible,.mythic-dock-button:focus-visible,.mythic-close:focus-visible{outline:2px solid var(--mode-color,var(--accent));outline-offset:3px}
    .mythic-mode svg,.mythic-dock-button svg{width:19px;height:19px;flex:0 0 auto;fill:none;stroke:var(--mode-color);stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}
    .mythic-mode span,.mythic-dock-button span{display:grid;gap:3px;min-width:0}
    .mythic-mode strong,.mythic-dock-button strong{font:700 9px/1.2 var(--mono);letter-spacing:.13em}
    .mythic-mode small,.mythic-dock-button small{color:var(--muted);font:500 7px/1.2 var(--mono);letter-spacing:.08em}
    .mythic-mode i{width:6px;height:6px;margin-left:auto;border-radius:50%;background:var(--mode-color);box-shadow:0 0 12px var(--mode-color)}
    .mythic-mode[data-power-choice=storm],.mythic-dock-button[data-power-choice=storm]{--mode-color:#a6eaff}
    .mythic-mode[data-power-choice=illusion],.mythic-dock-button[data-power-choice=illusion]{--mode-color:#8ef0c5}
    .mythic-mode[data-power-choice=magic],.mythic-dock-button[data-power-choice=magic]{--mode-color:#d8b4ff}
    .mythic-mode[aria-pressed=true],.mythic-dock-button[aria-pressed=true]{border-color:var(--mode-color);background:color-mix(in srgb,var(--mode-color) 13%,var(--surface));box-shadow:inset 0 0 24px color-mix(in srgb,var(--mode-color) 8%,transparent),0 0 20px color-mix(in srgb,var(--mode-color) 12%,transparent)}
    .mythic-mode[aria-pressed=true] i{opacity:1;box-shadow:0 0 0 4px color-mix(in srgb,var(--mode-color) 16%,transparent),0 0 12px var(--mode-color)}
    .mythic-status{min-height:12px;margin:8px 2px 0;color:var(--muted);font:500 8px/1.5 var(--mono);letter-spacing:.025em}
    .mythic-dock{pointer-events:none;--surface:#101c22;--surface-strong:#193039;--bg-soft:#0c171d;--ink:#f0f4ef;--muted:#aab8b6;--line:rgba(215,232,226,.19);--accent:#a8d9ca;--mono:ui-monospace,SFMono-Regular,Menlo,monospace;position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2050;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;width:min(246px,calc(100vw - 24px));padding:5px;border:1px solid color-mix(in srgb,var(--line) 90%,transparent);border-radius:14px;background:color-mix(in srgb,var(--surface) 88%,transparent);box-shadow:0 14px 34px rgba(0,0,0,.2);backdrop-filter:blur(16px)}
    .mythic-dock.is-temporary{display:none!important}
    body.mythic-portal-open .mythic-dock.is-temporary{display:grid!important}
    .mythic-dock-button{pointer-events:auto;min-width:0;min-height:38px;justify-content:center;gap:5px;padding:5px 6px;border-radius:10px}
    .mythic-dock-button svg{width:15px;height:15px}
    .mythic-dock-button strong{font-size:7px;letter-spacing:.08em}.mythic-dock-button small{display:none}
    .mythic-canvas{position:fixed;z-index:1600;inset:0;width:100vw;height:100vh;pointer-events:none;contain:strict}
    .mythic-portal{--mono:ui-monospace,SFMono-Regular,Menlo,monospace;--display:"Cormorant Garamond",Georgia,serif;--sans:"DM Sans",system-ui,sans-serif;position:fixed;z-index:1900;right:max(12px,env(safe-area-inset-right));bottom:calc(max(12px,env(safe-area-inset-bottom)) + 48px);width:min(340px,calc(100vw - 24px));max-height:calc(100svh - 84px);overflow:visible;pointer-events:none;animation:mythic-portal-in .32s ease-out both}
    .mythic-portal[hidden]{display:none!important}
    .mythic-portal-card{position:relative;width:100%;max-height:calc(100svh - 84px);padding:12px;overflow:auto;border:1px solid rgba(207,226,226,.22);border-radius:17px;color:#f2f6f3;background:linear-gradient(140deg,rgba(15,27,32,.97),rgba(12,20,25,.94));box-shadow:0 20px 60px rgba(0,0,0,.42),inset 0 1px rgba(255,255,255,.08);isolation:isolate;pointer-events:auto;overscroll-behavior:contain}
    .mythic-portal-card::before{position:absolute;z-index:-1;inset:0;content:"";opacity:.8;background:radial-gradient(ellipse at 90% 4%,color-mix(in srgb,var(--portal-color) 24%,transparent),transparent 36%),linear-gradient(120deg,transparent 28%,color-mix(in srgb,var(--portal-color) 6%,transparent),transparent 72%)}
    .mythic-portal[data-mode=storm]{--portal-color:#82ddff}.mythic-portal[data-mode=illusion]{--portal-color:#75e3a7}
    .mythic-portal-top{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:9px;color:#a9b8b7;font:600 7px/1.4 var(--mono);letter-spacing:.13em}
    .mythic-portal-signal{display:inline-flex;align-items:center;gap:9px}.mythic-portal-signal::before{width:7px;height:7px;border-radius:50%;content:"";background:var(--portal-color);box-shadow:0 0 14px var(--portal-color)}
    .mythic-close{display:grid;place-items:center;width:30px;height:30px;flex:0 0 auto;border:1px solid rgba(255,255,255,.18);border-radius:50%;color:#eef5f3;background:rgba(255,255,255,.055);font:400 18px/1 var(--sans);cursor:pointer;transition:background .2s ease,transform .2s ease}
    .mythic-close:hover{transform:rotate(90deg);background:rgba(255,255,255,.14)}
    .mythic-portal-layout{display:grid;grid-template-columns:1fr;align-items:start;gap:9px}
    .mythic-player-frame{position:relative;aspect-ratio:16/9;overflow:hidden;border:1px solid color-mix(in srgb,var(--portal-color) 38%,rgba(255,255,255,.15));border-radius:10px;background:#020507;box-shadow:0 10px 28px rgba(0,0,0,.3),0 0 22px color-mix(in srgb,var(--portal-color) 12%,transparent)}
    .mythic-player-frame iframe{display:block;width:100%;height:100%;border:0}
    .mythic-portal-copy{display:grid;grid-template-columns:1fr auto;align-items:center;gap:4px 8px}.mythic-portal-kicker{grid-column:1/-1;margin:0;color:var(--portal-color);font:600 6px/1.3 var(--mono);letter-spacing:.12em}
    .mythic-portal-copy h2{margin:0;color:#f4f5ee;font:600 29px/.92 var(--display,Georgia,serif);letter-spacing:-.055em}
    .mythic-portal-copy h2 span{display:block;margin-top:4px;color:var(--portal-color);font:500 6px/1.3 var(--mono);letter-spacing:.11em}
    .mythic-quote{grid-column:1;margin:3px 0 0;padding-left:7px;border-left:1px solid var(--portal-color);color:#f1f1e9;font:italic 500 12px/1.2 var(--display,Georgia,serif)}
    .mythic-portal-note{display:block;grid-column:1/-1;margin:5px 0 0;color:#a9b8b7;font:500 8px/1.5 var(--sans);}
    .mythic-source{grid-column:2;grid-row:2/4;display:inline-flex;align-items:center;gap:5px;margin:0;color:var(--portal-color);font:600 6px/1.4 var(--mono);letter-spacing:.04em;text-decoration:none}
    .mythic-source:hover{text-decoration:underline;text-underline-offset:4px}
    .mythic-sr-only{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
    .mythic-portal-foot{display:none}
    .mythic-portal-foot span:last-child{color:var(--portal-color)}
    html[data-power=storm] .mythic-console,html[data-power=storm] .mythic-dock{border-color:color-mix(in srgb,#82ddff 48%,var(--line))}
    html[data-power=illusion] .mythic-console,html[data-power=illusion] .mythic-dock{border-color:color-mix(in srgb,#75e3a7 48%,var(--line))}
    html[data-power=magic] .mythic-console,html[data-power=magic] .mythic-dock{border-color:color-mix(in srgb,#d8b4ff 52%,var(--line))}
    html[data-power=storm] .site-header,html[data-power=storm] .site-nav{box-shadow:0 1px 0 color-mix(in srgb,#a6eaff 25%,transparent)}
    html[data-power=illusion] body{background-color:color-mix(in srgb,var(--bg,#10151a) 82%,#17432f);transition:background-color 1.2s ease}
    html[data-power=illusion] .project-card,html[data-power=illusion] .course-card,html[data-power=illusion] .skill-group{border-color:color-mix(in srgb,var(--line,rgba(255,255,255,.14)) 78%,#62dda0);transition:border-color .7s ease,box-shadow .7s ease}
    html[data-power=storm] .project-card,html[data-power=storm] .course-card,html[data-power=storm] .skill-group{border-color:color-mix(in srgb,var(--line,rgba(255,255,255,.14)) 74%,#7bddfa);transition:border-color .25s ease,box-shadow .25s ease}
    html[data-power=magic] body{background-color:color-mix(in srgb,var(--bg,#10151a) 83%,#34224f);transition:background-color 1s ease}
    .mythic-thunder-shake{animation:mythic-thunder-shake .38s cubic-bezier(.36,.07,.19,.97) both}
    @keyframes mythic-portal-in{from{opacity:0;transform:translateY(12px) scale(.985);filter:blur(5px)}to{opacity:1;transform:translateY(0) scale(1);filter:blur(0)}}
    @keyframes mythic-thunder-shake{0%,100%{transform:translate3d(0,0,0)}18%{transform:translate3d(-2px,1px,0)}38%{transform:translate3d(2px,-1px,0)}59%{transform:translate3d(-1px,1px,0)}78%{transform:translate3d(1px,0,0)}}
    @media(max-width:780px){body.mythic-dock-page{padding-bottom:calc(58px + env(safe-area-inset-bottom))}}
    @media(max-width:430px){.mythic-console{margin-top:18px;padding:10px}.mythic-console-heading{font-size:6px}.mythic-mode{min-height:43px;gap:5px;padding:6px}.mythic-mode svg{width:15px;height:15px}.mythic-mode strong{font-size:7px}.mythic-mode small{font-size:5px;letter-spacing:.025em}.mythic-dock{right:9px;bottom:max(9px,env(safe-area-inset-bottom));width:min(192px,calc(100vw - 18px));padding:4px}.mythic-dock-button{min-height:34px;gap:3px;padding-inline:3px}.mythic-dock-button svg{width:13px;height:13px}.mythic-dock-button strong{font-size:6px}.mythic-portal{right:10px;bottom:calc(max(9px,env(safe-area-inset-bottom)) + 45px);width:min(300px,calc(100vw - 20px));max-height:calc(100svh - 70px)}.mythic-portal-card{max-height:calc(100svh - 70px);padding:9px;border-radius:13px}.mythic-portal-copy h2{font-size:25px}}
    @media(prefers-reduced-motion:reduce){.mythic-mode,.mythic-dock-button,.mythic-close,.mythic-portal{transition:none;animation:none}.mythic-thunder-shake{animation:none}html[data-power=illusion] body,html[data-power=magic] body{transition:none!important}}
  `;

  const style = document.createElement("style");
  style.id = "asgard-summons-styles";
  style.textContent = css;
  document.head.append(style);

  const icon = {
    storm: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13.2 2.5 5.8 13h5.1l-.7 8.5L18.2 11h-5.1l.1-8.5Z"/></svg>',
    illusion: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.1 14 8l5.2 1-3.8 3.7.9 5.3-4.3-2.5-4.5 2.4.9-5.1-3.7-3.8 5.2-.8L12 3.1Z"/><path d="m18.8 2.6 1.2 2.5 2.4.5-1.8 1.8.4 2.4-2.2-1.2-2.2 1.2.4-2.4-1.8-1.8 2.5-.4 1.1-2.6Z"/></svg>',
    magic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 1.65 6.35L20 5l-3.35 6.35L23 13l-6.35 1.65L20 21l-6.35-3.35L12 24l-1.65-6.35L4 21l3.35-6.35L1 13l6.35-1.65L4 5l6.35 3.35L12 2Z" transform="translate(0 -1)"/></svg>'
  };

  let dock = null;
  const consolePanel = document.getElementById("mythic-console");
  if (consolePanel) consolePanel.hidden = false;
  else document.body.classList.add("mythic-dock-page");
  dock = document.createElement("aside");
  dock.className = "mythic-dock" + (consolePanel ? " is-temporary" : "");
  dock.setAttribute("aria-label", "Thor, Loki and page magic controls");
  dock.innerHTML = `
    <button class="mythic-dock-button" type="button" data-power-choice="storm" aria-label="Summon or dismiss Thor's storm" aria-pressed="false">${icon.storm}<span><strong>THOR</strong></span></button>
    <button class="mythic-dock-button" type="button" data-power-choice="illusion" aria-label="Summon or dismiss Loki's timelines" aria-pressed="false">${icon.illusion}<span><strong>LOKI</strong></span></button>
    <button class="mythic-dock-button" type="button" data-power-choice="magic" aria-label="Trigger full-page magic" aria-pressed="false">${icon.magic}<span><strong>MAGIC</strong></span></button>
    <span id="mythic-global-status" class="mythic-sr-only" role="status" aria-live="polite"></span>`;
  document.body.append(dock);

  const canvas = document.createElement("canvas");
  canvas.className = "mythic-canvas";
  canvas.setAttribute("aria-hidden", "true");
  canvas.hidden = true;
  document.body.append(canvas);
  const ctx = canvas.getContext("2d", { alpha: true });

  const portal = document.createElement("section");
  portal.className = "mythic-portal";
  portal.hidden = true;
  portal.setAttribute("role", "region");
  portal.setAttribute("aria-labelledby", "mythic-title");
  portal.innerHTML = `
    <div class="mythic-portal-card">
      <div class="mythic-portal-top"><span class="mythic-portal-signal">FIELD OPEN / ASGARDIAN ARCHIVE</span><button class="mythic-close" type="button" aria-label="Close summon">×</button></div>
      <div class="mythic-portal-layout">
        <div class="mythic-player-frame"><iframe title="Official Marvel movie scene" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="origin" allowfullscreen></iframe></div>
        <div class="mythic-portal-copy"><p class="mythic-portal-kicker">SUMMONED INTO THE FIELD</p><h2 id="mythic-title">Thor<span>THE GOD OF THUNDER</span></h2><blockquote class="mythic-quote">“He’s a friend from work!”</blockquote><p class="mythic-portal-note">The original scene and actor’s voice play from Marvel’s official YouTube channel. If playback does not start, press play in the video.</p><a class="mythic-source" href="#" target="_blank" rel="noopener noreferrer">OPEN OFFICIAL CLIP <span aria-hidden="true">↗</span></a></div>
      </div>
      <div class="mythic-portal-foot"><span>VISUAL EFFECT ACTIVE ACROSS THE PAGE</span><span>ESC OR CLOSE TO RETURN</span></div>
    </div>`;
  document.body.append(portal);

  const iframe = portal.querySelector("iframe");
  const title = portal.querySelector("#mythic-title");
  const quote = portal.querySelector(".mythic-quote");
  const epithet = portal.querySelector(".mythic-portal-copy h2 span");
  const source = portal.querySelector(".mythic-source");
  const status = document.getElementById("mythic-status");
  const closeButton = portal.querySelector(".mythic-close");
  let restoreFocus = null;
  let activePower = null;
  let frameId = 0;
  let effectTimer = 0;
  let strikeTimer = 0;
  let effectStarted = 0;
  let effectEnds = 0;
  let dpr = 1;
  let width = 0;
  let height = 0;
  let bolts = [];
  let timelines = [];
  let particles = [];

  function resizeCanvas() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resizeCanvas, { passive: true });
  resizeCanvas();

  function random(min, max) { return min + Math.random() * (max - min); }
  function setStatus(message) {
    if (status) status.textContent = message;
    const announcement = document.getElementById("mythic-global-status");
    if (announcement) announcement.textContent = message;
  }

  function createBolt(startX, startY, endX, endY, segments, widthScale) {
    const points = [{ x: startX, y: startY }];
    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const baseX = startX + (endX - startX) * t;
      const baseY = startY + (endY - startY) * t;
      const envelope = Math.sin(Math.PI * t) * width * .105;
      points.push({ x: baseX + random(-envelope, envelope), y: baseY + random(-13, 13) });
    }
    points.push({ x: endX, y: endY });
    bolts.push({ points, born: performance.now(), life: random(420, 620), weight: widthScale || 1, branch: false });

    for (let i = 2; i < points.length - 2; i += Math.floor(random(2, 4))) {
      const origin = points[i];
      const direction = Math.random() < .5 ? -1 : 1;
      const length = random(width * .055, width * .18);
      const branchEnd = { x: origin.x + direction * length, y: origin.y + length * random(.22, .72) };
      const branch = [origin];
      for (let j = 1; j <= 3; j++) {
        const t = j / 3;
        branch.push({ x: origin.x + (branchEnd.x - origin.x) * t + random(-10, 10), y: origin.y + (branchEnd.y - origin.y) * t });
      }
      bolts.push({ points: branch, born: performance.now(), life: random(260, 410), weight: widthScale * .37, branch: true });
    }
  }

  function stormStrike(target) {
    const x = target ? Math.max(0, Math.min(width, target.x + random(-width * .1, width * .1))) : random(width * .08, width * .92);
    const endX = target ? target.x : Math.max(width * .025, Math.min(width * .975, x + random(-width * .22, width * .22)));
    const endY = target ? target.y : random(height * .48, height * .97);
    createBolt(x, -10, endX, endY, 15, random(1.7, 3.2));
    if (!target && Math.random() > .4) {
      const x2 = random(width * .02, width * .98);
      createBolt(x2, -8, x2 + random(-width * .09, width * .09), random(height * .26, height * .7), 11, .85);
    }
    if (!reduceMotion.matches) {
      document.documentElement.classList.remove("mythic-thunder-shake");
      void document.documentElement.offsetWidth;
      document.documentElement.classList.add("mythic-thunder-shake");
      window.setTimeout(() => document.documentElement.classList.remove("mythic-thunder-shake"), 420);
    }
  }

  function edgeAnchors() {
    const pts = [];
    const count = Math.max(34, Math.min(72, Math.round((width + height) / 20)));
    const perimeter = 2 * (width + height);
    for (let i = 0; i < count; i++) {
      let n = ((i + random(-.22, .22)) / count) * perimeter;
      let x, y;
      if (n < width) { x = n; y = random(-8, 12); }
      else if ((n -= width) < height) { x = width + random(-12, 8); y = n; }
      else if ((n -= height) < width) { x = width - n; y = height + random(-8, 12); }
      else { n -= width; x = random(-12, 8); y = height - n; }
      pts.push({ x, y });
    }
    document.querySelectorAll("a,button,[role=button],input,select,textarea").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && r.bottom > 0 && r.top < height && r.right > 0 && r.left < width) {
        pts.push({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }
    });
    return pts;
  }

  function setupTimelines(origin) {
    const cx = width / 2;
    const cy = height * .49;
    const anchors = edgeAnchors();
    if (origin) anchors.push({ x: origin.x, y: origin.y });
    timelines = anchors.map((point, i) => {
      const bend = random(-.27, .27);
      const dx = cx - point.x;
      const dy = cy - point.y;
      const control1 = { x: point.x + dx * random(.25, .48) + bend * height, y: point.y + dy * .28 - bend * width * .22 };
      const control2 = { x: cx - dx * random(.1, .3) - bend * height * .5, y: cy - dy * random(.1, .25) + bend * width * .13 };
      return { from: point, c1: control1, c2: control2, to: { x: cx, y: cy }, delay: random(0, 950), width: random(.6, 1.75), phase: random(0, Math.PI * 2), hue: Math.random() };
    });
    particles = Array.from({ length: 62 }, () => ({ angle: random(0, Math.PI * 2), radius: random(12, Math.max(width, height) * .48), speed: random(.00018, .00065), size: random(.5, 2.1), alpha: random(.2, .72) }));
  }

  function cubic(a, b, c, d, t) {
    const mt = 1 - t;
    return { x: mt * mt * mt * a.x + 3 * mt * mt * t * b.x + 3 * mt * t * t * c.x + t * t * t * d.x,
      y: mt * mt * mt * a.y + 3 * mt * mt * t * b.y + 3 * mt * t * t * c.y + t * t * t * d.y };
  }

  function drawThunder(now, progress) {
    const wash = ctx.createRadialGradient(width * .53, height * .4, 0, width * .53, height * .4, Math.max(width, height) * .82);
    wash.addColorStop(0, `rgba(100, 192, 222, ${.035 + progress * .035})`);
    wash.addColorStop(.68, "rgba(24, 86, 120, .025)");
    wash.addColorStop(1, "rgba(2, 9, 18, .11)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

    bolts = bolts.filter((bolt) => now - bolt.born < bolt.life);
    bolts.forEach((bolt) => {
      const age = (now - bolt.born) / bolt.life;
      const alpha = Math.sin(Math.PI * age) * (bolt.branch ? .6 : .95);
      if (alpha <= 0) return;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
      bolt.points.slice(1).forEach((point) => ctx.lineTo(point.x, point.y));
      ctx.strokeStyle = "#85dfff";
      ctx.lineWidth = bolt.weight * (bolt.branch ? 3.2 : 5.3);
      ctx.shadowBlur = bolt.branch ? 12 : 25;
      ctx.shadowColor = "#57c9ff";
      ctx.stroke();
      ctx.strokeStyle = "#eefcff";
      ctx.lineWidth = bolt.weight * (bolt.branch ? 1.15 : 1.65);
      ctx.shadowBlur = 11;
      ctx.shadowColor = "#fff";
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawTimeline(now, progress) {
    ctx.fillStyle = `rgba(13, 68, 37, ${.10 + progress * .14})`;
    ctx.fillRect(0, 0, width, height);
    const washOpacity = .12 + Math.min(progress, .8) * .22;
    const wash = ctx.createRadialGradient(width * .5, height * .49, 0, width * .5, height * .49, Math.max(width, height) * .76);
    wash.addColorStop(0, `rgba(33, 168, 96, ${washOpacity})`);
    wash.addColorStop(.48, `rgba(11, 86, 49, ${washOpacity * .42})`);
    wash.addColorStop(1, "rgba(5, 28, 20, .12)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, width, height);

    const convergence = Math.min(1, progress * 1.4);
    timelines.forEach((line) => {
      const duration = Math.max(1, effectEnds - effectStarted);
      const travelTime = Math.max(800, Math.min(4300, duration * .72));
      const local = Math.max(0, Math.min(1, (progress * duration - line.delay) / travelTime));
      if (local < .015) return;
      const eased = local < 1 ? 1 - Math.pow(1 - local, 2.35) : 1;
      ctx.beginPath();
      const start = cubic(line.from, line.c1, line.c2, line.to, 0);
      ctx.moveTo(start.x, start.y);
      const steps = Math.max(2, Math.ceil(36 * eased));
      for (let i = 1; i <= steps; i++) {
        const t = eased * i / steps;
        const p = cubic(line.from, line.c1, line.c2, line.to, t);
        ctx.lineTo(p.x, p.y);
      }
      const gradient = ctx.createLinearGradient(line.from.x, line.from.y, line.to.x, line.to.y);
      gradient.addColorStop(0, "rgba(69, 229, 133, .14)");
      gradient.addColorStop(.62, line.hue > .83 ? "rgba(188, 255, 171, .75)" : "rgba(68, 222, 135, .8)");
      gradient.addColorStop(1, "rgba(210, 255, 179, .92)");
      ctx.save();
      ctx.globalAlpha = .34 + .55 * Math.min(1, progress * 2);
      ctx.strokeStyle = gradient;
      ctx.lineWidth = line.width;
      ctx.lineCap = "round";
      ctx.shadowColor = "#3ffb98";
      ctx.shadowBlur = line.width > 1.3 ? 12 : 6;
      ctx.stroke();

      // A fine parallel branch gives each strand a living, braided edge.
      if (line.width > 1.08 && local > .34) {
        ctx.beginPath();
        const branchStart = cubic(line.from, line.c1, line.c2, line.to, .38);
        const branchEnd = cubic(line.from, line.c1, line.c2, line.to, Math.min(eased, .83));
        ctx.moveTo(branchStart.x, branchStart.y);
        ctx.quadraticCurveTo((branchStart.x + branchEnd.x) / 2 + Math.sin(line.phase) * 24,
          (branchStart.y + branchEnd.y) / 2 + Math.cos(line.phase) * 24, branchEnd.x, branchEnd.y);
        ctx.globalAlpha *= .45;
        ctx.lineWidth = .65;
        ctx.strokeStyle = "#c7ffb0";
        ctx.stroke();
      }
      ctx.restore();
    });

    const cx = width / 2;
    const cy = height * .49;
    const settle = Math.max(0, Math.min(1, (progress - .68) / .2));
    const ringBase = Math.max(width, height) * (.16 + .14 * Math.sin(now / 720));
    ctx.save();
    ctx.translate(cx, cy);
    [1, .78, .55].forEach((ratio, index) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, ringBase * ratio, ringBase * ratio * .43, -.24 + index * .12, 0, Math.PI * 2);
      ctx.strokeStyle = index === 0 ? "rgba(124, 248, 166, .35)" : "rgba(173, 247, 168, .22)";
      ctx.lineWidth = index === 0 ? 1.1 : .7;
      ctx.shadowColor = "#54fb9d";
      ctx.shadowBlur = 15;
      ctx.stroke();
    });
    const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 33 + settle * 14);
    core.addColorStop(0, `rgba(239,255,213,${.34 + settle * .5})`);
    core.addColorStop(.34, `rgba(90,255,151,${.21 + settle * .25})`);
    core.addColorStop(1, "rgba(39,191,111,0)");
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, 48 + settle * 15, 0, Math.PI * 2);
    ctx.fill();
    particles.forEach((particle) => {
      const r = particle.radius * (1 - convergence * .89) + 6;
      const angle = particle.angle + now * particle.speed;
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r * .48;
      ctx.globalAlpha = particle.alpha * (.45 + settle * .4);
      ctx.fillStyle = particle.alpha > .55 ? "#edffcc" : "#66ffad";
      ctx.shadowBlur = 8;
      ctx.shadowColor = "#72ffad";
      ctx.beginPath();
      ctx.arc(x, y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function animate(now) {
    if (!activePower || !ctx || document.hidden || reduceMotion.matches) return;
    ctx.clearRect(0, 0, width, height);
    const elapsed = now - effectStarted;
    const progress = Math.min(1, elapsed / Math.max(1, effectEnds - effectStarted));
    if (activePower === "storm") drawThunder(now, progress);
    else if (activePower === "magic") {
      drawThunder(now, progress);
      drawTimeline(now, progress);
    } else drawTimeline(now, progress);
    if (now < effectEnds) frameId = requestAnimationFrame(animate);
    else finishEffect();
  }

  function finishEffect() {
    cancelAnimationFrame(frameId);
    window.clearInterval(strikeTimer);
    window.clearTimeout(effectTimer);
    if (ctx) ctx.clearRect(0, 0, width, height);
    canvas.hidden = true;
    document.documentElement.removeAttribute("data-power");
    if (selectedCharacter) document.documentElement.dataset.power = selectedCharacter;
    else document.documentElement.removeAttribute("data-power");
    document.documentElement.classList.remove("mythic-mode-active", "mythic-thunder-shake");
    activePower = null;
    bolts = [];
    timelines = [];
    particles = [];
  }

  function startEffect(mode, durationOverride, origin) {
    finishEffect();
    activePower = mode;
    const spec = SUMMONS[mode];
    effectStarted = performance.now();
    const duration = durationOverride || spec.duration;
    effectEnds = effectStarted + duration;
    canvas.hidden = false;
    document.documentElement.dataset.power = spec.theme;
    document.documentElement.classList.add("mythic-mode-active");
    if (mode === "storm" || mode === "magic") {
      bolts = [];
      stormStrike(origin);
      // Thor's field keeps calling storms; Magic gets one deliberate flash only.
      if (mode === "storm" && !origin) {
        strikeTimer = window.setInterval(() => {
          if (activePower === "storm" && performance.now() < effectEnds) stormStrike();
        }, 620);
      }
    }
    if (mode === "illusion" || mode === "magic") setupTimelines(origin);
    if (ctx && !reduceMotion.matches) frameId = requestAnimationFrame(animate);
    else canvas.hidden = true;
    effectTimer = window.setTimeout(finishEffect, duration + 150);
  }

  function showPortal(mode) {
    const spec = SUMMONS[mode];
    restoreFocus = document.activeElement;
    portal.dataset.mode = mode;
    title.firstChild.textContent = spec.name;
    epithet.textContent = spec.epithet;
    quote.textContent = spec.quote;
    source.href = spec.source;
    source.setAttribute("aria-label", `Open the official Marvel ${spec.name} clip on YouTube`);
    iframe.title = `Official Marvel ${spec.name} scene with original actor audio`;
    const embedOrigin = /^https?:$/.test(location.protocol) ? `&origin=${encodeURIComponent(location.origin)}` : "";
    iframe.src = `https://www.youtube-nocookie.com/embed/${spec.clip}?autoplay=1&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&enablejsapi=1${embedOrigin}`;
    portal.hidden = false;
    document.body.classList.add("mythic-portal-open");
    window.requestAnimationFrame(() => {
      if (!portal.hidden) {
        try { closeButton.focus({ preventScroll: true }); }
        catch (error) { closeButton.focus(); }
      }
    });
  }

  function closePortal() {
    if (portal.hidden) return;
    portal.hidden = true;
    iframe.src = "about:blank";
    document.body.classList.remove("mythic-portal-open");
    if (restoreFocus && typeof restoreFocus.focus === "function") restoreFocus.focus({ preventScroll: true });
  }

  function updateButtons() {
    document.querySelectorAll("[data-power-choice]").forEach((button) => {
      const equipped = button.dataset.powerChoice === selectedCharacter;
      button.setAttribute("aria-pressed", String(equipped));
      if (equipped) button.dataset.equipped = "true";
      else delete button.dataset.equipped;
    });
  }

  function storeCharacter(mode) {
    selectedCharacter = mode;
    try {
      if (mode) sessionStorage.setItem(MODE_KEY, mode);
      else sessionStorage.removeItem(MODE_KEY);
    } catch (error) {
      /* Keep the current page interactive when storage is unavailable. */
    }
    updateButtons();
    if (mode) document.documentElement.dataset.power = mode;
    else document.documentElement.removeAttribute("data-power");
  }

  function toggleCharacter(mode) {
    if (selectedCharacter === mode) {
      restoreFocus = document.activeElement;
      storeCharacter(null);
      closePortal();
      finishEffect();
      setStatus(mode === "storm" ? "Thor dismissed · the storm has passed." : "Loki dismissed · the timelines are quiet.");
      return;
    }
    storeCharacter(mode);
    startEffect(mode);
    showPortal(mode);
    setStatus(mode === "storm"
      ? "Thor summoned · tap open page space to call lightning. Controls stay untouched. Tap Thor again to dismiss."
      : "Loki summoned · timelines converge once, then settle into a green field. Tap Loki again to dismiss.");
  }

  function triggerMagic() {
    restoreFocus = document.activeElement;
    closePortal();
    startEffect("magic");
    setStatus("Magic convergence · storm and timelines are crossing the whole field.");
  }

  function effectAtPointer(event) {
    if (selectedCharacter !== "storm" || event.isPrimary === false || (event.button !== undefined && event.button !== 0)) return;
    const target = event.target && event.target.closest ? event.target : null;
    if (!target || target.closest(
      "a,button,input,select,textarea,label,summary,form,iframe,video,audio," +
      "[role=button],[role=link],[role=menuitem],[contenteditable]:not([contenteditable=false])," +
      "[data-no-thunder],[data-power-choice],.mythic-console,.mythic-dock,.mythic-portal"
    )) return;
    const origin = { x: event.clientX, y: event.clientY };
    startEffect("storm", 1450, origin);
  }

  updateButtons();
  if (selectedCharacter) document.documentElement.dataset.power = selectedCharacter;
  if (selectedCharacter) setStatus(selectedCharacter === "storm"
    ? "Thor remains summoned · tap open page space to call lightning. Controls stay untouched. Tap Thor again to dismiss."
    : "Loki remains summoned · the timeline convergence was a one-time summon. Tap Loki again to dismiss.");
  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-power-choice]");
    if (!button) return;
    if (button.dataset.powerChoice === "magic") triggerMagic();
    else toggleCharacter(button.dataset.powerChoice);
  });
  document.addEventListener("pointerdown", effectAtPointer, true);
  document.addEventListener("visibilitychange", () => {
    // Stop drawing immediately when the visitor leaves this tab.
    if (document.hidden && activePower) finishEffect();
  });
  const motionPreferenceChanged = (event) => {
    if (event.matches && activePower) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      canvas.hidden = true;
      if (ctx) ctx.clearRect(0, 0, width, height);
    }
  };
  if (typeof reduceMotion.addEventListener === "function") reduceMotion.addEventListener("change", motionPreferenceChanged);
  else if (typeof reduceMotion.addListener === "function") reduceMotion.addListener(motionPreferenceChanged);
  closeButton.addEventListener("click", closePortal);
  portal.addEventListener("click", (event) => { if (event.target === portal) closePortal(); });
  document.addEventListener("keydown", (event) => {
    if (portal.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closePortal();
    }
  });

  if (reduceMotion.matches) {
    canvas.style.opacity = ".86";
  }
  document.documentElement.classList.add("asgard-summons-ready");
})();
