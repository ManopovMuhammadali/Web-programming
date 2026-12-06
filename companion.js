(function () {
  'use strict';
  if (document.getElementById('mm-companion')) return;

  var root = document.documentElement;
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var MODE_KEY = 'mm-asgard-companion-mode-v1';
  var RELIC_KEY = 'mm-asgard-relics-v2';
  var COUNT_KEY = 'mm-asgard-spark-count-v2';
  var mode = read(MODE_KEY) || '';
  var unlocked = readJSON(RELIC_KEY, []);
  var sparks = Number(read(COUNT_KEY)) || 0;
  var sayTimer = 0;
  var wanderTimer = 0;
  var finale = false;
  var petBusy = false;
  var collection = [
    { id: 'arc', icon: '◉', name: 'Arc reactor', note: 'Stark technology', at: 1 },
    { id: 'shield', icon: '✶', name: 'Star shield', note: 'A hero’s promise', at: 3 },
    { id: 'armor', icon: '⬡', name: 'Mark armor', note: 'Built, not born', at: 5 },
    { id: 'hammer', icon: '⚒', name: 'Storm-forged', note: 'Worthy of the storm', at: 8 },
    { id: 'crown', icon: '♛', name: 'Timekeeper', note: 'A throne of branches', at: 13 }
  ];

  function read(key) { try { return localStorage.getItem(key); } catch (error) { return null; } }
  function write(key, value) { try { localStorage.setItem(key, value); } catch (error) {} }
  function readJSON(key, fallback) {
    try { var value = JSON.parse(read(key) || 'null'); return Array.isArray(value) ? value : fallback; }
    catch (error) { return fallback; }
  }
  function addStyle(text) {
    var style = document.createElement('style');
    style.textContent = text;
    document.head.appendChild(style);
  }
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function svgNode(tag, attrs) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.keys(attrs || {}).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }

  var art = '<svg class="mm-companion-art" viewBox="0 0 100 132" aria-hidden="true">' +
    '<defs><linearGradient id="mm-bot-metal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#edf8ef"/><stop offset=".48" stop-color="#9db8b1"/><stop offset="1" stop-color="#526d71"/></linearGradient><linearGradient id="mm-bot-coat" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#41606a"/><stop offset="1" stop-color="#1c303c"/></linearGradient></defs>' +
    '<ellipse class="pet-shadow" cx="50" cy="124" rx="24" ry="4"/>' +
    '<g class="pet-cape"><path d="M32 54Q18 60 23 87L13 118Q29 111 45 126L51 75Z"/><path d="M67 54Q82 60 77 87L87 118Q71 111 55 126L49 75Z"/></g>' +
    '<g class="pet-legs"><path d="M37 82h11v29H36zM53 82h11v29H52z"/><path d="M31 108h19v7H31zM51 108h19v7H51z"/></g>' +
    '<g class="pet-body"><path d="M31 50Q50 43 69 50L72 84Q50 91 28 84Z"/><path d="M33 56 20 78l8 6 13-20M67 56l13 22-8 6-13-20"/><circle cx="20" cy="82" r="5"/><circle cx="80" cy="82" r="5"/></g>' +
    '<g class="pet-face"><path class="bot-faceplate" d="M34 27Q34 18 43 17h14q9 1 9 10v19q-4 10-16 10T34 46Z"/><path class="bot-visor" d="M38 31q12-6 24 0v12q-12 6-24 0z"/><circle class="bot-eye eye-left" cx="44" cy="37" r="2.8"/><circle class="bot-eye eye-right" cx="56" cy="37" r="2.8"/><path class="bot-mouth" d="M45 48h10"/><path class="bot-seam" d="M34 31h-4m38 0h-4"/></g>' +
    '<g class="pet-helm"><path class="helm-cap" d="M31 31Q29 9 50 7q21 2 19 24l-7-5H38z"/><path class="pet-wing left" d="M34 21Q19 7 11 13q8 10 5 21 9-4 20 2z"/><path class="pet-wing right" d="M66 21Q81 7 89 13q-8 10-5 21-9-4-20 2z"/><path class="pet-horns" d="M38 16Q29 5 35 2l9 12m18 2Q71 5 65 2l-9 12"/></g>' +
    '<g class="pet-hammer"><path d="M75 69 87 43"/><path d="m79 38 13 5-5 14-13-5z"/></g>' +
    '<path class="pet-badge" d="m50 59 5 8-5 7-5-7z"/><path class="bot-chest-plate" d="M43 75h14v8H43z"/><circle class="bot-chest-light" cx="50" cy="79" r="2"/><path class="bot-antenna" d="M67 39h6v-8"/><circle class="bot-antenna-light" cx="73" cy="28" r="2.4"/>' +
    '<g class="pet-arms"><path d="M35 58 20 73"/><path d="M65 58 80 73"/></g></svg>';

  addStyle(`
    #mm-companion{--cape:#243744;--coat:#294c50;--metal:#c7d5d1;--gold:#dbb873;--glow:#78e0d1;position:fixed;z-index:10010;left:0;top:0;width:84px;height:112px;opacity:0;pointer-events:none;will-change:transform,left,top;transform:translate3d(-140px,-140px,0);transition:opacity .35s ease,transform 2.4s cubic-bezier(.2,.8,.25,1),filter .35s ease}
    #mm-companion.is-visible{opacity:1}#mm-companion.is-docked{left:auto!important;top:auto!important;right:18px;bottom:22px;transform:none!important}
    #mm-companion button{position:absolute;inset:0;width:100%;height:100%;padding:0;border:0;background:transparent;cursor:pointer;pointer-events:auto}#mm-companion button:focus-visible{outline:2px solid var(--glow);outline-offset:4px;border-radius:24px}
    .mm-companion-art{display:block;width:100%;height:100%;overflow:visible;animation:mm-pet-bob 2.5s ease-in-out infinite;transform-origin:50% 82%}.pet-shadow{fill:rgba(0,0,0,.2)}.pet-cape path{fill:var(--cape);stroke:color-mix(in srgb,var(--cape) 55%,#101a20);stroke-width:1.3}.pet-legs path{fill:var(--coat);stroke:rgba(255,255,255,.2);stroke-width:1}.pet-body path{fill:var(--coat);stroke:rgba(255,255,255,.3);stroke-width:1.2}.pet-body circle{fill:url(#mm-bot-metal);stroke:#526c70;stroke-width:1}.pet-face .bot-faceplate{fill:#253c43;stroke:#9adbd5;stroke-width:1.5}.pet-face .bot-visor{fill:#112630;stroke:#6dded5;stroke-width:.8}.pet-face .bot-eye{fill:#adfff4;filter:drop-shadow(0 0 4px #78f4e4);animation:mm-eye-pulse 1.8s ease-in-out infinite}.pet-face .eye-right{animation-delay:.2s}.pet-face .bot-mouth{fill:none;stroke:#8ce9df;stroke-width:1.5;stroke-linecap:round}.pet-face .bot-seam{fill:none;stroke:#527880;stroke-width:1}.pet-helm .helm-cap{fill:url(#mm-bot-metal);stroke:#53666b;stroke-width:1.3}.pet-wing{fill:#e7e9dc;stroke:#67767a;stroke-width:1}.pet-horns{fill:var(--gold);stroke:#735a36;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.pet-hammer path:first-child{fill:none;stroke:#d2d7cf;stroke-width:3;stroke-linecap:round}.pet-hammer path:last-child{fill:#a9c5c6;stroke:#465b61;stroke-width:1.3}.pet-badge{fill:var(--gold);stroke:#684e37;stroke-width:1}.bot-chest-plate{fill:#142a32;stroke:#85c7c5;stroke-width:.9}.bot-chest-light,.bot-antenna-light{fill:var(--glow);filter:drop-shadow(0 0 5px var(--glow));animation:mm-eye-pulse 1.5s ease-in-out infinite}.bot-antenna{fill:none;stroke:var(--metal);stroke-width:1.7;stroke-linecap:round}.pet-arms path{fill:none;stroke:url(#mm-bot-metal);stroke-width:5;stroke-linecap:round;transform-box:fill-box;transform-origin:center;transition:transform .7s ease}.pet-arms path:first-child{transform:rotate(-12deg)}.pet-arms path:last-child{transform:rotate(12deg)}
    #mm-companion[data-costume="idle"] .pet-cape,#mm-companion[data-costume="idle"] .pet-helm,#mm-companion[data-costume="idle"] .pet-hammer{display:none}#mm-companion[data-costume="idle"] .pet-badge{fill:#78e0d1}#mm-companion[data-costume="storm"]{--cape:#a93c45;--coat:#354b56;--metal:#d6e3e5;--gold:#e4c175;--glow:#9beaff}#mm-companion[data-costume="storm"] .pet-horns{display:none}#mm-companion[data-costume="storm"] .pet-badge{fill:#8bd9ea}#mm-companion[data-costume="illusion"]{--cape:#37684b;--coat:#193c32;--metal:#bd9750;--gold:#e8c45e;--glow:#89e6a9}#mm-companion[data-costume="illusion"] .pet-hammer{display:none}#mm-companion[data-costume="illusion"] .pet-wing{display:none}#mm-companion[data-costume="illusion"] .pet-helm .helm-cap{fill:#c2a24e}#mm-companion[data-costume="illusion"] .pet-badge{fill:#70c98f}
    #mm-companion.is-transforming{filter:drop-shadow(0 0 18px var(--glow))}#mm-companion.is-transforming::before{content:"";position:absolute;left:50%;top:46%;width:96px;height:96px;border:1px solid var(--glow);border-radius:50%;opacity:0;transform:translate(-50%,-50%) scale(.35);animation:mm-magic-ring 1.1s ease-out both;pointer-events:none}#mm-companion.is-excited .mm-companion-art{animation:mm-pet-hop .62s ease-in-out 2}
    #mm-companion.is-ascendant{left:calc(50% - 50px)!important;top:calc(50% - 70px)!important;right:auto!important;bottom:auto!important;z-index:10031;width:100px;height:140px;transform:none!important;filter:drop-shadow(0 0 24px rgba(148,255,177,.8))}#mm-companion.is-ascendant .mm-companion-art{animation:mm-ascend 1.25s cubic-bezier(.2,.7,.1,1) both}#mm-companion.is-ascendant .pet-arms path:first-child{transform:rotate(-72deg) translateY(-5px)}#mm-companion.is-ascendant .pet-arms path:last-child{transform:rotate(72deg) translateY(-5px)}
    .mm-companion-speech{position:absolute;left:50%;bottom:calc(100% + 5px);min-width:max-content;max-width:min(260px,70vw);padding:9px 13px;border:1px solid rgba(255,255,255,.25);border-radius:14px 14px 3px 14px;color:#f3f7f4;background:rgba(10,25,31,.93);font:600 12px/1.4 system-ui,sans-serif;box-shadow:0 10px 32px rgba(0,0,0,.25);opacity:0;transform:translate(-50%,5px) scale(.98);transition:opacity .2s ease,transform .2s ease;pointer-events:none}.mm-companion-speech.is-speaking{opacity:1;transform:translate(-50%,0) scale(1)}
    #mm-relic-dock{position:fixed;z-index:10025;right:16px;top:50%;width:186px;padding:13px;border:1px solid rgba(195,224,219,.22);border-radius:20px;background:linear-gradient(145deg,rgba(14,31,40,.94),rgba(11,21,30,.88));color:#eff6f1;box-shadow:0 18px 55px rgba(0,0,0,.22),inset 0 1px rgba(255,255,255,.07);backdrop-filter:blur(16px);transform:translateY(-50%);font-family:system-ui,sans-serif}#mm-relic-dock *{box-sizing:border-box}.mm-dock-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.mm-dock-kicker{font:700 8px/1.4 ui-monospace,monospace;letter-spacing:.15em;color:#a5c9bf}.mm-dock-count{font:600 9px/1 ui-monospace,monospace;color:#c9d5ce}.mm-dock-modes{display:flex;gap:5px;margin-bottom:8px}.mm-dock-mode{flex:1;min-height:27px;border:1px solid rgba(255,255,255,.12);border-radius:9px;background:rgba(255,255,255,.04);color:#d9e2dd;font:700 8px ui-monospace,monospace;letter-spacing:.1em;cursor:pointer}.mm-dock-mode[aria-pressed="true"]{border-color:var(--mode-color);background:color-mix(in srgb,var(--mode-color) 15%,transparent);color:#fff;box-shadow:0 0 14px color-mix(in srgb,var(--mode-color) 20%,transparent)}.mm-dock-mode[data-companion-mode="storm"]{--mode-color:#8ad7ed}.mm-dock-mode[data-companion-mode="illusion"]{--mode-color:#91d5a2}.mm-magic-button{width:100%;min-height:40px;border:1px solid rgba(185,251,237,.35);border-radius:12px;background:linear-gradient(110deg,#315b61,#467e75);color:#f7fffa;font:800 10px ui-monospace,monospace;letter-spacing:.18em;text-shadow:0 1px 5px #17343a;box-shadow:inset 0 1px rgba(255,255,255,.18),0 5px 22px rgba(55,147,138,.2);cursor:pointer;transition:transform .2s ease,filter .2s ease}.mm-magic-button:hover{transform:translateY(-2px);filter:brightness(1.14)}.mm-magic-button:focus-visible,.mm-dock-mode:focus-visible,.mm-relic:focus-visible{outline:2px solid #b4fff1;outline-offset:3px}.mm-dock-caption{margin:7px 1px 9px;color:#a9b8b4;font:500 8px/1.4 ui-monospace,monospace}.mm-relic-list{display:grid;gap:5px}.mm-relic{display:grid;grid-template-columns:26px 1fr auto;align-items:center;gap:7px;width:100%;min-height:38px;padding:5px 7px;border:1px solid rgba(255,255,255,.075);border-radius:11px;background:rgba(255,255,255,.025);color:#f1f6f2;text-align:left;cursor:default}.mm-relic.is-locked{opacity:.48;filter:saturate(.35)}.mm-relic.is-unlocked{border-color:rgba(133,229,198,.27);background:rgba(96,177,142,.09)}.mm-relic-icon{display:grid;place-items:center;width:26px;height:26px;border:1px solid rgba(255,255,255,.13);border-radius:8px;color:#a7e2d1;background:rgba(255,255,255,.045);font-size:14px}.mm-relic.is-unlocked .mm-relic-icon{color:#dcffe8;box-shadow:0 0 12px rgba(130,244,183,.16)}.mm-relic-copy{min-width:0}.mm-relic-name{display:block;font-size:9px;font-weight:700;line-height:1.2}.mm-relic-note{display:block;margin-top:3px;color:#a3b1ac;font:500 7px/1.2 ui-monospace,monospace}.mm-relic-mark{color:#cbd9d1;font:700 8px ui-monospace,monospace}.mm-spark-total{margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.09);color:#b9c7c1;font:600 8px ui-monospace,monospace;letter-spacing:.04em}
    .mm-spark{position:fixed;z-index:10008;width:19px;height:19px;display:grid;place-items:center;color:#d6fff0;font-size:16px;text-shadow:0 0 10px #70ffce;pointer-events:none;animation:mm-spark-pulse 1.1s ease-in-out infinite alternate}.mm-pickup{position:fixed;z-index:10030;left:50%;top:20%;padding:9px 14px;border:1px solid rgba(178,255,210,.4);border-radius:999px;background:rgba(7,30,19,.85);color:#e4ffed;font:700 10px ui-monospace,monospace;letter-spacing:.09em;opacity:0;transform:translate(-50%,-8px);transition:opacity .3s ease,transform .3s ease;pointer-events:none}.mm-pickup.is-visible{opacity:1;transform:translate(-50%,0)}
    .mm-magic-wash,.mm-storm-flash{position:fixed;z-index:10000;inset:0;pointer-events:none;opacity:0}.mm-magic-wash{background:radial-gradient(ellipse at 50% 50%,rgba(93,255,157,.22),rgba(33,126,72,.16) 45%,rgba(17,43,28,.4));mix-blend-mode:screen;backdrop-filter:saturate(1.4) hue-rotate(30deg);transition:opacity .7s ease}.mm-magic-wash.is-active{opacity:1}.mm-magic-wash::after{content:"";position:absolute;inset:-30%;background:conic-gradient(from 0deg at 50% 50%,transparent 0 18%,rgba(139,255,184,.1) 20%,transparent 23% 42%,rgba(139,255,184,.12) 44%,transparent 47% 100%);animation:mm-clock-turn 24s linear infinite}.mm-storm-flash{background:radial-gradient(ellipse at 50% 8%,rgba(184,245,255,.45),transparent 55%);transition:opacity .18s ease}.mm-storm-flash.is-flashing{opacity:1}.mm-page-storm{animation:mm-page-storm .26s ease-out}.mm-storm-bolt{position:fixed;inset:0;width:100vw;height:100vh;z-index:10015;pointer-events:none;overflow:visible}.mm-storm-bolt path{fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 8px #8eeaff);animation:mm-bolt-run .7s ease-out forwards}.mm-storm-bolt path.core{stroke:#f2ffff;stroke-width:.25}.mm-storm-bolt path.glow{stroke:#6edaff;stroke-width:.8;opacity:.8}.mm-struck{filter:drop-shadow(0 0 14px #9beaff)!important;animation:mm-charge .7s ease-out!important}
    .mm-time-loom{position:fixed;z-index:10020;inset:0;width:100vw;height:100vh;pointer-events:none;opacity:0;overflow:visible;transition:opacity .5s ease}.mm-time-loom.is-opening{opacity:1}.mm-time-loom.is-held{opacity:.72}.mm-time-loom .loom-vortex{fill:rgba(92,255,154,.055);stroke:rgba(161,255,193,.22);stroke-width:.22}.mm-time-loom .loom-ring{fill:none;stroke:rgba(169,255,202,.32);stroke-width:.16;transform-origin:50px 50px}.mm-time-loom.is-opening .loom-ring{animation:mm-ring-spin 11s linear infinite}.mm-time-loom .loom-thread{fill:none;stroke:#a6ffc3;stroke-width:.16;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 0 2px rgba(120,255,174,.8))}.mm-time-loom.is-opening .loom-thread{animation:mm-thread 2.8s cubic-bezier(.2,.7,.16,1) forwards}.mm-time-loom.is-held .loom-thread{stroke-dashoffset:0;animation:none;stroke-width:.19}.mm-time-loom .loom-node{fill:#d9ffe3;opacity:0;filter:drop-shadow(0 0 3px #8affb3)}.mm-time-loom.is-opening .loom-node{animation:mm-node 1.2s ease-out forwards}.mm-finale-quote{position:fixed;z-index:10040;left:50%;top:calc(50% + 95px);width:max-content;max-width:90vw;padding:15px 23px;border:1px solid rgba(176,255,192,.52);border-radius:999px;color:#effff0;background:rgba(7,28,17,.86);font:600 15px/1.4 Georgia,serif;letter-spacing:.045em;opacity:0;transform:translate(-50%,9px);transition:opacity .5s ease,transform .5s ease;box-shadow:0 0 32px rgba(104,255,158,.2);pointer-events:none}.mm-finale-quote.is-visible{opacity:1;transform:translate(-50%,0)}.mm-finale-kicker{display:block;margin-bottom:5px;color:#a5e8b8;text-align:center;font:700 7px/1 ui-monospace,monospace;letter-spacing:.24em}
    @keyframes mm-eye-pulse{0%,100%{opacity:.65}50%{opacity:1}}@keyframes mm-pet-bob{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-5px) rotate(1.5deg)}}@keyframes mm-pet-hop{0%,100%{transform:translateY(0) rotate(0)}35%{transform:translateY(-16px) rotate(-5deg)}70%{transform:translateY(-3px) rotate(5deg)}}@keyframes mm-magic-ring{0%{opacity:0;transform:translate(-50%,-50%) scale(.35)}24%{opacity:.9}100%{opacity:0;transform:translate(-50%,-50%) scale(1.6);box-shadow:0 0 32px 12px color-mix(in srgb,var(--glow) 20%,transparent)}}@keyframes mm-ascend{0%{transform:translateY(50px) scale(.7)}70%{transform:translateY(-10px) scale(1.08)}100%{transform:translateY(0) scale(1)}}@keyframes mm-spark-pulse{from{transform:scale(.72) rotate(-14deg);opacity:.55}to{transform:scale(1.2) rotate(14deg);opacity:1}}@keyframes mm-page-storm{0%{filter:brightness(1)}30%{filter:brightness(1.22) saturate(1.2)}100%{filter:brightness(1)}}@keyframes mm-bolt-run{0%{stroke-dashoffset:1;opacity:.25}45%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:-.25;opacity:0}}@keyframes mm-charge{0%,100%{filter:none}35%{filter:drop-shadow(0 0 16px #9beaff)}}@keyframes mm-clock-turn{to{transform:rotate(360deg)}}@keyframes mm-ring-spin{to{transform:rotate(360deg)}}@keyframes mm-thread{0%{stroke-dashoffset:1;opacity:.18}65%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:.88}}@keyframes mm-node{0%{opacity:0;transform:scale(.3)}65%{opacity:1;transform:scale(1.5)}100%{opacity:.82;transform:scale(1)}}
    @media(max-width:700px){#mm-companion{width:62px;height:88px}#mm-companion.is-docked{right:10px;bottom:100px}#mm-relic-dock{right:8px;top:auto;bottom:8px;left:8px;width:auto;padding:9px;border-radius:15px;transform:none}.mm-dock-head{margin-bottom:6px}.mm-dock-modes{display:inline-flex;width:43%;vertical-align:middle;margin:0 4% 0 0}.mm-magic-button{display:inline-block;width:52%;min-height:31px;vertical-align:middle}.mm-dock-caption{display:none}.mm-relic-list{grid-template-columns:repeat(5,minmax(0,1fr));gap:3px;margin-top:7px}.mm-relic{display:flex;flex-direction:column;justify-content:center;gap:2px;min-height:45px;padding:4px 1px;text-align:center}.mm-relic-icon{width:20px;height:20px;border:0;background:transparent;font-size:12px}.mm-relic-name{font-size:6px;line-height:1.1}.mm-relic-note,.mm-relic-mark{display:none}.mm-spark-total{display:none}.mm-finale-quote{top:calc(50% + 75px);font-size:13px;padding:12px 17px}}
    @media(prefers-reduced-motion:reduce){#mm-companion,.mm-companion-art,.mm-magic-wash,.mm-time-loom,.mm-time-loom .loom-ring,.mm-time-loom .loom-thread,.mm-storm-bolt path,.mm-pickup,.mm-finale-quote{animation:none!important;transition:none!important}.mm-magic-wash.is-active{opacity:.2}.mm-time-loom.is-opening,.mm-time-loom.is-held{opacity:.6}.mm-time-loom .loom-thread{stroke-dashoffset:0}}
  `);

  var pet = el('div'); pet.id = 'mm-companion'; pet.dataset.costume = mode || 'idle';
  var petButton = el('button'); petButton.type = 'button'; petButton.setAttribute('aria-label', 'Say hello to your robot companion'); petButton.title = 'Your companion wanders on its own. Click to say hello.'; petButton.innerHTML = art;
  var speech = el('div', 'mm-companion-speech'); speech.setAttribute('aria-live', 'polite'); pet.append(petButton, speech); document.body.appendChild(pet);

  var dock = el('aside'); dock.id = 'mm-relic-dock'; dock.setAttribute('aria-label', 'Companion powers and artifact collection');
  var head = el('div', 'mm-dock-head'); head.append(el('span', 'mm-dock-kicker', 'COMPANION / FIELD KIT'));
  var countLabel = el('span', 'mm-dock-count'); countLabel.id = 'mm-relic-count'; head.append(countLabel); dock.appendChild(head);
  var modeRow = el('div', 'mm-dock-modes'); modeRow.setAttribute('role', 'group'); modeRow.setAttribute('aria-label', 'Choose a companion power');
  var thorMode = el('button', 'mm-dock-mode', 'THOR'); thorMode.type = 'button'; thorMode.dataset.companionMode = 'storm'; thorMode.setAttribute('aria-label', 'Choose Thor storm mode');
  var lokiMode = el('button', 'mm-dock-mode', 'LOKI'); lokiMode.type = 'button'; lokiMode.dataset.companionMode = 'illusion'; lokiMode.setAttribute('aria-label', 'Choose Loki time mode'); modeRow.append(thorMode, lokiMode); dock.appendChild(modeRow);
  var magic = el('button', 'mm-magic-button', '✦  MAGIC'); magic.type = 'button'; magic.id = 'mm-magic'; magic.setAttribute('aria-label', 'Release the selected magic'); dock.appendChild(magic);
  var caption = el('p', 'mm-dock-caption', 'Choose a power. Let the little one find the rest.'); dock.appendChild(caption);
  var relicList = el('div', 'mm-relic-list'); relicList.setAttribute('aria-label', 'Collected artifacts'); dock.appendChild(relicList);
  var sparkTotal = el('div', 'mm-spark-total'); sparkTotal.id = 'mm-spark-total'; dock.appendChild(sparkTotal); document.body.appendChild(dock);

  function renderCollection() {
    relicList.replaceChildren();
    var total = 0;
    collection.forEach(function (item) {
      var has = unlocked.indexOf(item.id) !== -1;
      if (has) total++;
      var card = el('div', 'mm-relic ' + (has ? 'is-unlocked' : 'is-locked'));
      card.setAttribute('aria-label', item.name + (has ? ', collected' : ', locked'));
      card.append(el('span', 'mm-relic-icon', has ? item.icon : '·'));
      var copy = el('span', 'mm-relic-copy'); copy.append(el('span', 'mm-relic-name', item.name), el('span', 'mm-relic-note', has ? item.note : 'Collect ' + item.at + ' sparks'));
      card.append(copy, el('span', 'mm-relic-mark', has ? 'FOUND' : 'LOCK'));
      relicList.appendChild(card);
    });
    countLabel.textContent = total + ' / ' + collection.length;
    sparkTotal.textContent = '✧  ' + sparks + ' SPARK' + (sparks === 1 ? '' : 'S');
  }
  renderCollection();

  var wash = el('div', 'mm-magic-wash'); wash.setAttribute('aria-hidden', 'true'); document.body.appendChild(wash);
  var flash = el('div', 'mm-storm-flash'); flash.setAttribute('aria-hidden', 'true'); document.body.appendChild(flash);
  var pickup = el('div', 'mm-pickup'); pickup.setAttribute('aria-live', 'polite'); document.body.appendChild(pickup);
  var loom = svgNode('svg', { 'class': 'mm-time-loom', 'viewBox': '0 0 100 100', 'preserveAspectRatio': 'none', 'aria-hidden': 'true' });
  loom.appendChild(svgNode('circle', { 'class': 'loom-vortex', cx: '50', cy: '50', r: '13' }));
  [17, 25, 36, 49].forEach(function (r, i) { loom.appendChild(svgNode('circle', { 'class': 'loom-ring', cx: '50', cy: '50', r: String(r), 'stroke-dasharray': i % 2 ? '.6 .9' : '.2 .8', 'style': 'animation-delay:' + (i * -.75) + 's' })); });
  var threadGroup = svgNode('g', { 'class': 'loom-threads' });
  for (var i = 0; i < 30; i++) {
    var angle = (Math.PI * 2 * i) / 30;
    var x = 50 + Math.cos(angle) * (45 + (i % 4) * 1.2);
    var y = 50 + Math.sin(angle) * (46 + (i % 3) * 1.6);
    var bend = (i % 2 ? 1 : -1) * (4 + (i % 5));
    var d = 'M50 50 C' + (50 + Math.cos(angle + .32) * (12 + i % 5)) + ' ' + (50 + Math.sin(angle + .32) * (12 + i % 5)) + ' ' + (50 + Math.cos(angle) * (27 + bend)) + ' ' + (50 + Math.sin(angle) * (27 - bend)) + ' ' + x + ' ' + y;
    var path = svgNode('path', { 'class': 'loom-thread', d: d, 'pathLength': '1', 'style': 'animation-delay:' + (i * 35) + 'ms' }); threadGroup.appendChild(path);
    threadGroup.appendChild(svgNode('circle', { 'class': 'loom-node', cx: String(x), cy: String(y), r: '.42', 'style': 'animation-delay:' + (650 + i * 30) + 'ms' }));
    if (i % 2 === 0) {
      var midX = 50 + Math.cos(angle) * 18, midY = 50 + Math.sin(angle) * 18;
      threadGroup.appendChild(svgNode('circle', { 'class': 'loom-node', cx: String(midX), cy: String(midY), r: '.27', 'style': 'animation-delay:' + (850 + i * 22) + 'ms' }));
    }
  }
  loom.appendChild(threadGroup); document.body.appendChild(loom);
  var quote = el('div', 'mm-finale-quote'); quote.setAttribute('aria-live', 'polite'); quote.append(el('span', 'mm-finale-kicker', 'THE LAST ACT / TIMELINE HELD'), document.createTextNode('For you, for all of us.')); document.body.appendChild(quote);

  var x = Math.max(100, innerWidth * .22), y = Math.max(145, innerHeight * .38), targetX = x, targetY = y;
  pet.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function randomPoint() {
    var width = innerWidth, height = innerHeight;
    var px = 55 + Math.random() * Math.max(60, width - 155);
    var py = 75 + Math.random() * Math.max(80, height - 210);
    if (width > 760 && px > width - 245 && py > height * .28 && py < height * .76) px = width - 285 - Math.random() * 60;
    if (width <= 700) py = Math.min(py, height - 190);
    return { x: clamp(px, 10, Math.max(10, width - 100)), y: clamp(py, 12, Math.max(12, height - (width <= 700 ? 215 : 135))) };
  }
  function wander() {
    if (finale || petBusy || document.hidden || !fine || reduced) return;
    var next = randomPoint(); targetX = next.x; targetY = next.y;
    pet.classList.toggle('is-turning', next.x < x);
    x = next.x; y = next.y;
    pet.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    pet.classList.add('is-excited'); setTimeout(function () { pet.classList.remove('is-excited'); }, 1050);
  }
  if (fine && !reduced) { pet.classList.add('is-visible'); wanderTimer = setInterval(wander, 3200); }
  else pet.classList.add('is-visible', 'is-docked');
  document.addEventListener('visibilitychange', function () { if (!document.hidden && fine && !reduced) wander(); });
  window.addEventListener('resize', function () { x = clamp(x, 12, innerWidth - 100); y = clamp(y, 12, innerHeight - 130); if (!finale) pet.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; });

  function say(message, duration) {
    speech.textContent = message; speech.classList.add('is-speaking');
    if (sayTimer) clearTimeout(sayTimer);
    if (duration) sayTimer = setTimeout(function () { if (!finale) speech.classList.remove('is-speaking'); }, duration);
  }
  function announcePickup(message) {
    pickup.textContent = message; pickup.classList.add('is-visible');
    setTimeout(function () { pickup.classList.remove('is-visible'); }, 2100);
  }
  function addSpark() {
    sparks++; write(COUNT_KEY, String(sparks));
    collection.forEach(function (item) { if (sparks >= item.at && unlocked.indexOf(item.id) === -1) { unlocked.push(item.id); announcePickup(item.name + ' joined the collection'); } });
    write(RELIC_KEY, JSON.stringify(unlocked)); renderCollection();
  }
  function setMode(next, speak) {
    mode = next || '';
    pet.dataset.costume = mode || 'idle';
    root.dataset.companion = mode || 'idle';
    root.dataset.power = mode || 'idle';
    write(MODE_KEY, mode);
    [thorMode, lokiMode].forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.companionMode === mode)); });
    document.querySelectorAll('[data-power-choice]').forEach(function (button) {
      var active = button.getAttribute('data-power-choice') === mode;
      button.setAttribute('aria-pressed', String(active));
      if (active) button.setAttribute('data-companion-active', 'true'); else button.removeAttribute('data-companion-active');
    });
    if (speak && mode === 'storm') say('I am Thor, son of Odin!', 3500);
    if (speak && mode === 'illusion') say('The timelines are mine to shape.', 3500);
    if (speak) {
      pet.classList.remove('is-transforming'); void pet.offsetWidth; pet.classList.add('is-transforming');
      setTimeout(function () { pet.classList.remove('is-transforming'); }, 1200);
    }
  }
  function clearMagicLayers() {
    wash.classList.remove('is-active'); loom.classList.remove('is-opening', 'is-held'); flash.classList.remove('is-flashing');
    document.body.classList.remove('mm-page-storm');
    document.querySelectorAll('.mm-storm-bolt').forEach(function (bolt) { bolt.remove(); });
  }
  thorMode.addEventListener('click', function () { clearMagicLayers(); setMode(mode === 'storm' ? '' : 'storm', true); });
  lokiMode.addEventListener('click', function () { clearMagicLayers(); setMode(mode === 'illusion' ? '' : 'illusion', true); });
  document.querySelectorAll('[data-power-choice]').forEach(function (button) {
    button.addEventListener('click', function () { setTimeout(function () { setMode(root.dataset.power === 'storm' || root.dataset.power === 'illusion' ? root.dataset.power : '', true); }, 0); });
  });
  petButton.addEventListener('click', function () {
    pet.classList.add('is-excited'); setTimeout(function () { pet.classList.remove('is-excited'); }, 1300);
    if (mode === 'storm') say('Mjölnir is charged. Try the MAGIC button!', 2600);
    else if (mode === 'illusion') say('I have seen every ending. This one is interesting.', 3200);
    else say('Beep. I found a tiny star. It is yours.', 2600);
    addSpark();
  });

  function makePath(ax, ay, bx, by, seed) {
    var dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy), count = Math.max(7, Math.min(20, Math.round(len / 45))), d = 'M' + ax.toFixed(1) + ' ' + ay.toFixed(1);
    for (var i = 1; i < count; i++) {
      var t = i / count, offset = Math.sin(i * 13.1 + seed) * Math.min(34, len * .075);
      d += ' L' + (ax + dx * t + (dy / Math.max(len, 1)) * offset).toFixed(1) + ' ' + (ay + dy * t - (dx / Math.max(len, 1)) * offset).toFixed(1);
    }
    return d + ' L' + bx.toFixed(1) + ' ' + by.toFixed(1);
  }
  function bolt(fromX, fromY, toX, toY, delay) {
    var layer = svgNode('svg', { 'class': 'mm-storm-bolt', 'viewBox': '0 0 ' + innerWidth + ' ' + innerHeight, 'preserveAspectRatio': 'none', 'aria-hidden': 'true' });
    var d = makePath(fromX, fromY, toX, toY, performance.now() + delay);
    var glow = svgNode('path', { 'class': 'glow', d: d, 'pathLength': '1', 'style': 'animation-delay:' + delay + 'ms' });
    var core = svgNode('path', { 'class': 'core', d: d, 'pathLength': '1', 'style': 'animation-delay:' + delay + 'ms' });
    layer.append(glow, core); document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 1500 + delay);
  }
  function stormMagic() {
    clearMagicLayers(); document.body.classList.add('mm-page-storm'); flash.classList.add('is-flashing');
    setTimeout(function () { flash.classList.remove('is-flashing'); }, 460);
    var points = [];
    document.querySelectorAll('a[href],button:not(:disabled),input,select,textarea,[role="button"],.project-card,.rc-card').forEach(function (item) {
      if (item.closest('#mm-relic-dock') || item === petButton || !item.getClientRects().length) return;
      var rect = item.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight || rect.right < 0 || rect.left > innerWidth) return;
      points.push({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, item: item });
    });
    points = points.sort(function () { return Math.random() - .5; }).slice(0, 24);
    if (!points.length) points.push({ x: innerWidth * .55, y: innerHeight * .5, item: document.body });
    points.forEach(function (point, index) {
      var sx = innerWidth * (.16 + Math.random() * .68), sy = -10 - Math.random() * 170;
      bolt(sx, sy, point.x, point.y, index * 95);
      setTimeout(function () { point.item.classList.add('mm-struck'); setTimeout(function () { point.item.classList.remove('mm-struck'); }, 760); }, index * 95 + 200);
    });
    setTimeout(function () { document.body.classList.remove('mm-page-storm'); }, 1650);
    addSpark(); say('By the power of Asgard!', 3200); pet.classList.add('is-excited');
    setTimeout(function () { pet.classList.remove('is-excited'); }, 1300);
  }
  function timelineMagic() {
    clearMagicLayers(); finale = true; pet.classList.add('is-ascendant');
    wash.classList.add('is-active'); loom.classList.add('is-opening');
    quote.classList.add('is-visible'); say('For you, for all of us.', 0);
    addSpark();
    setTimeout(function () { loom.classList.add('is-held'); loom.classList.remove('is-opening'); }, 4300);
    setTimeout(function () {
      finale = false; pet.classList.remove('is-ascendant'); quote.classList.remove('is-visible');
      setTimeout(function () { loom.classList.remove('is-held'); wash.classList.remove('is-active'); }, 1500);
      wander();
    }, 11500);
  }
  magic.addEventListener('click', function () {
    if (mode === 'illusion') timelineMagic();
    else { if (!mode) setMode('storm', true); stormMagic(); }
  });
  document.addEventListener('pointerdown', function (event) {
    if (mode !== 'storm' || event.button !== 0 || event.target.closest('#mm-relic-dock') || event.target.closest('#mm-companion')) return;
    if (event.target.closest('a[href],button:not(:disabled),input,select,textarea,[role="button"]')) bolt(Math.random() * innerWidth, -8, event.clientX, event.clientY, 0);
  }, true);

  var shardTimer = 0;
  function spawnShard() {
    if (document.hidden || finale || !fine || reduced || document.querySelector('.mm-spark.is-hunting')) return;
    petBusy = true;
    var shard = el('span', 'mm-spark', '✧'); shard.setAttribute('aria-hidden', 'true');
    var point = randomPoint(); shard.style.left = point.x + 'px'; shard.style.top = point.y + 'px'; document.body.appendChild(shard);
    shard.classList.add('is-hunting');
    var startX = x, startY = y;
    pet.style.transform = 'translate3d(' + point.x + 'px,' + point.y + 'px,0)'; pet.classList.add('is-excited');
    setTimeout(function () { if (!document.body.contains(shard)) { petBusy = false; return; } shard.remove(); x = point.x; y = point.y; pet.classList.remove('is-excited'); addSpark(); say('A star for the collection.', 2100); petBusy = false; }, 2200);
    setTimeout(function () { if (document.body.contains(shard)) { shard.remove(); petBusy = false; } }, 6000);
  }
  if (fine && !reduced) shardTimer = setInterval(spawnShard, 14500);

  if (mode === 'storm') setMode('storm', false);
  if (mode === 'illusion') setMode('illusion', false);
  addStyle('@media(prefers-reduced-motion:reduce){.mm-storm-bolt path,.mm-page-storm,.mm-companion.is-excited .mm-companion-art{animation:none!important}}');
}());