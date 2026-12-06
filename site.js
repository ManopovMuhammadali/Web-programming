(function () {
  'use strict';

  var root = document.documentElement;
  root.classList.add('js');
  var themeButton = document.getElementById('theme-toggle');
  var themeColor = document.querySelector('meta[name="theme-color"]');
  var menuButton = document.getElementById('menu-toggle');
  var navigation = document.getElementById('primary-navigation');
  var progress = document.getElementById('scroll-progress');
  var year = document.getElementById('current-year');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Theme: keeps the visitor's choice, but never depends on storage. */
  function setTheme(theme, save) {
    root.setAttribute('data-theme', theme);
    if (themeButton) {
      var dark = theme === 'dark';
      themeButton.setAttribute('aria-pressed', String(dark));
      themeButton.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      themeButton.setAttribute('title', dark ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (themeColor) {
      themeColor.setAttribute('content', theme === 'dark' ? '#07141d' : '#e8f0ed');
    }
    if (save) {
      try { localStorage.setItem('mm-portfolio-theme-v2', theme); } catch (error) { /* Storage is optional. */ }
    }
  }

  setTheme(root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);

  if (themeButton) {
    themeButton.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next, true);
    });
  }

  /* Mobile navigation: Escape, outside click and link selection all close it. */
  function closeMenu(returnFocus) {
    if (!menuButton || !navigation) return;
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    navigation.classList.remove('is-open');
    if (returnFocus) menuButton.focus();
  }

  if (menuButton && navigation) {
    menuButton.addEventListener('click', function () {
      var open = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!open));
      menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
      navigation.classList.toggle('is-open', !open);
    });

    navigation.addEventListener('click', function (event) {
  var link = event.target.closest('a');

  if (!link) return;

  var href = link.getAttribute('href') || '';

  // Let normal page links work, but close the mobile menu.
  if (!href.startsWith('#')) {
    closeMenu(false);
    return;
  }

  var target = document.getElementById(href.slice(1));

  if (!target) {
    closeMenu(false);
    return;
  }

  event.preventDefault();
  closeMenu(false);

  // Keep the URL hash in sync with the section.
  try {
    window.history.pushState(null, '', href);
  } catch (error) {
    // Scrolling still works if history updates are unavailable.
  }

  target.scrollIntoView({
    behavior: reducedMotion ? 'auto' : 'smooth',
    block: 'start'
  });
});

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navigation.classList.contains('is-open')) closeMenu(true);
    });

    document.addEventListener('click', function (event) {
      if (navigation.classList.contains('is-open') &&
          !navigation.contains(event.target) && !menuButton.contains(event.target)) {
        closeMenu(false);
      }
    });
  }

  /* Scroll position and reading progress. */
  function updateScrollProgress() {
    if (!progress) return;
    var page = document.documentElement;
    var available = page.scrollHeight - page.clientHeight;
    var amount = available > 0 ? page.scrollTop / available : 0;
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0, amount)) + ')';
  }

  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress);
  updateScrollProgress();

  /* Project carousel: filter, step, swipe or use the arrow keys. */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var projectCards = Array.prototype.slice.call(document.querySelectorAll('.project-card[data-category]'));
  var projectGrid = document.getElementById('project-grid');
  var projectSteps = document.getElementById('project-steps');
  var projectCurrent = document.getElementById('project-current');
  var projectAnnouncement = document.getElementById('project-announcement');
  var projectFilter = 'all';
  var activeProjectId = projectCards.length ? projectCards[0].dataset.projectId : '';

  function filteredProjects() {
    return projectCards.filter(function (card) {
      var categories = (card.getAttribute('data-category') || '').split(/\s+/);
      return projectFilter === 'all' || categories.indexOf(projectFilter) !== -1;
    });
  }

  function setProject(projectId) {
    var choices = filteredProjects();
    if (!choices.length) return;
    var active = choices.find(function (card) { return card.dataset.projectId === projectId; }) || choices[0];
    activeProjectId = active.dataset.projectId;
    var position = choices.indexOf(active);

    projectCards.forEach(function (card) {
      var selected = card === active;
      card.hidden = !selected;
      card.classList.toggle('is-current', selected);
      card.setAttribute('aria-hidden', String(!selected));
      if (selected) {
        var title = card.querySelector('h3').textContent.trim();
        card.setAttribute('aria-label', (position + 1) + ' of ' + choices.length + ': ' + title);
      }
    });

    if (projectGrid) {
      projectGrid.dataset.activeProject = activeProjectId;
      projectGrid.classList.add('is-ready');
    }
    if (projectCurrent) projectCurrent.textContent = String(position + 1).padStart(2, '0') + ' — ' + String(choices.length).padStart(2, '0');
    if (projectAnnouncement) {
      var name = active.querySelector('h3').textContent.trim();
      var context = active.querySelector('.project-meta span:last-child');
      projectAnnouncement.textContent = name + ' / ' + (context ? context.textContent.trim() : 'PROJECT');
    }

    if (projectSteps) {
      projectSteps.replaceChildren();
      choices.forEach(function (card, index) {
        var step = document.createElement('button');
        step.type = 'button';
        step.className = 'project-step';
        step.dataset.projectTarget = card.dataset.projectId;
        step.textContent = String(index + 1).padStart(2, '0');
        step.setAttribute('aria-pressed', String(card === active));
        step.setAttribute('aria-label', 'Show ' + card.querySelector('h3').textContent.trim());
        projectSteps.appendChild(step);
      });
    }

    var previous = document.querySelector('[data-carousel-prev]');
    var next = document.querySelector('[data-carousel-next]');
    if (previous) previous.disabled = choices.length < 2;
    if (next) next.disabled = choices.length < 2;
  }

  function chooseFilter(filter) {
    projectFilter = filter;
    filterButtons.forEach(function (button) {
      var selected = button.dataset.filter === filter;
      button.classList.toggle('is-active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    setProject(null);
  }

  function moveProject(direction) {
    var choices = filteredProjects();
    if (choices.length < 2) return;
    var position = choices.findIndex(function (card) { return card.dataset.projectId === activeProjectId; });
    var nextPosition = (position + direction + choices.length) % choices.length;
    setProject(choices[nextPosition].dataset.projectId);
  }

  filterButtons.forEach(function (button) {
    button.addEventListener('click', function () { chooseFilter(button.dataset.filter); });
  });
  var previousProject = document.querySelector('[data-carousel-prev]');
  var nextProject = document.querySelector('[data-carousel-next]');
  if (previousProject) previousProject.addEventListener('click', function () { moveProject(-1); });
  if (nextProject) nextProject.addEventListener('click', function () { moveProject(1); });
  document.addEventListener('click', function (event) {
    var target = event.target.closest('[data-project-target]');
    if (!target) return;
    var requested = target.dataset.projectTarget;
    if (!projectCards.some(function (card) { return card.dataset.projectId === requested; })) return;
    if (projectFilter !== 'all') chooseFilter('all');
    setProject(requested);
  });
  if (projectGrid) {
    projectGrid.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); moveProject(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveProject(-1); }
    });
    var swipeStart = null;
    projectGrid.addEventListener('pointerdown', function (event) {
      if (event.target.closest('a, button')) { swipeStart = null; return; }
      swipeStart = { x: event.clientX, y: event.clientY };
    });
    projectGrid.addEventListener('pointerup', function (event) {
      if (!swipeStart) return;
      var dx = event.clientX - swipeStart.x;
      var dy = event.clientY - swipeStart.y;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) moveProject(dx < 0 ? 1 : -1);
      swipeStart = null;
    });
    projectGrid.addEventListener('pointercancel', function () { swipeStart = null; });
  }
  if (projectCards.length) setProject(activeProjectId);

  var motionToggle = document.getElementById('motion-toggle');
  if (motionToggle) {
    if (reducedMotion) {
      motionToggle.hidden = true;
    } else {
      motionToggle.addEventListener('click', function () {
        var paused = root.classList.toggle('motion-paused');
        motionToggle.setAttribute('aria-pressed', String(paused));
        motionToggle.innerHTML = paused ? 'Resume compass <span aria-hidden="true">▶</span>' : 'Pause compass <span aria-hidden="true">Ⅱ</span>';
      });
    }
  }

  /* Reveal content only when it approaches the viewport. */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

/* Scroll reveal for coursework and project cards. */

if ('IntersectionObserver' in window && !reducedMotion) {

  var motionCards = Array.prototype.slice.call(
    document.querySelectorAll(
      '.project-card, .skill-group, .assignment-link, .rc-card, ' +
      '.case-overview, .case-detail, .evidence-card, .exercise, ' +
      '.search-box, .form-card, .book, .result-card'
    )
  );

  var motionObserver = new IntersectionObserver(
    function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -30px 0px'
    }
  );

  motionCards.forEach(function (item, index) {
    item.classList.add('motion-reveal');
    item.style.setProperty(
      '--motion-delay',
      ((index % 4) * 65) + 'ms'
    );

    motionObserver.observe(item);
  });
}
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.primary-nav a[href^="#"]'));
  var observedSections = navLinks.map(function (link) {
    return document.querySelector(link.getAttribute('href'));
  }).filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          if (link.getAttribute('href') === '#' + entry.target.id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-20% 0px -65% 0px' });
    observedSections.forEach(function (section) { navObserver.observe(section); });
  }

  if (year) year.textContent = String(new Date().getFullYear());

  /*
   * Pointer feel: deliberately subtle and desktop-only.
   * A soft follower, warm page glow, project-card spotlight/tilt and magnetic
   * buttons give movement a little weight without hiding the native cursor.
   */
  if (finePointer && !reducedMotion) {
    var follower = document.createElement('div');
    follower.className = 'pointer-follower';
    follower.setAttribute('aria-hidden', 'true');
    follower.innerHTML = '<span></span>';
    document.body.appendChild(follower);

    var pointerX = -100;
    var pointerY = -100;
    var followerX = -100;
    var followerY = -100;
    var followerFrame = 0;

    function animateFollower() {
      followerX += (pointerX - followerX) * 0.19;
      followerY += (pointerY - followerY) * 0.19;
      follower.style.transform = 'translate3d(' + followerX + 'px,' + followerY + 'px,0) translate(-50%,-50%)';
      if (Math.abs(pointerX - followerX) + Math.abs(pointerY - followerY) > 0.35) {
        followerFrame = window.requestAnimationFrame(animateFollower);
      } else {
        followerFrame = 0;
      }
    }

    window.addEventListener('pointermove', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      root.style.setProperty('--pointer-x', pointerX + 'px');
      root.style.setProperty('--pointer-y', pointerY + 'px');
      follower.classList.add('is-visible');
      if (!followerFrame) followerFrame = window.requestAnimationFrame(animateFollower);
    }, { passive: true });

    document.addEventListener('pointerover', function (event) {
      if (event.target.closest('a, button, [role="button"]')) root.classList.add('pointer-over-control');
    });
    document.addEventListener('pointerout', function (event) {
      if (event.target.closest('a, button, [role="button"]') &&
          (!event.relatedTarget || !event.relatedTarget.closest ||
           !event.relatedTarget.closest('a, button, [role="button"]'))) {
        root.classList.remove('pointer-over-control');
      }
      if (!event.relatedTarget) follower.classList.remove('is-visible');
    });
    document.addEventListener('pointerdown', function () { root.classList.add('pointer-pressed'); });
    document.addEventListener('pointerup', function () { root.classList.remove('pointer-pressed'); });
    document.addEventListener('pointercancel', function () { root.classList.remove('pointer-pressed'); });

    /* Magnetic pull is capped at a few pixels so controls never wander. */
    var magneticItems = Array.prototype.slice.call(document.querySelectorAll('.button, .nav-cta, .theme-toggle'));
    magneticItems.forEach(function (item) {
      item.setAttribute('data-magnetic', '');
      item.addEventListener('pointermove', function (event) {
        var rect = item.getBoundingClientRect();
        var dx = (event.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width, 1);
        var dy = (event.clientY - (rect.top + rect.height / 2)) / Math.max(rect.height, 1);
        item.style.setProperty('--mag-x', (dx * 3).toFixed(2) + 'px');
        item.style.setProperty('--mag-y', (dy * 2.5).toFixed(2) + 'px');
      });
      item.addEventListener('pointerleave', function () {
        item.style.setProperty('--mag-x', '0px');
        item.style.setProperty('--mag-y', '0px');
      });
    });

    /* Tilt and light tracking: only on the largest visual surfaces. */
  var tiltItems = Array.prototype.slice.call(
  document.querySelectorAll(
    '.project-card, .snapshot-card, .assignment-link, .rc-card, ' +
    '.skill-group, .case-detail, .evidence-card, .book, .result-card'
  )
);
    tiltItems.forEach(function (item) {
      item.addEventListener('pointermove', function (event) {
        var rect = item.getBoundingClientRect();
        var x = (event.clientX - rect.left) / Math.max(rect.width, 1);
        var y = (event.clientY - rect.top) / Math.max(rect.height, 1);
        var rotateY = (x - 0.5) * (item.classList.contains('project-card') ? 2.5 : 1.8);
        var rotateX = (0.5 - y) * (item.classList.contains('project-card') ? 2.5 : 1.8);

        if (item.classList.contains('project-card')) {
          item.style.setProperty('--spot-x', (x * 100).toFixed(1) + '%');
          item.style.setProperty('--spot-y', (y * 100).toFixed(1) + '%');
         item.style.transform = 'perspective(1100px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) translateY(-3px)';
        } else {
         item.style.transform = 'perspective(1000px) rotateX(' + rotateX.toFixed(2) + 'deg) rotateY(' + rotateY.toFixed(2) + 'deg) rotateZ(0.6deg)';
        }
      });
      item.addEventListener('pointerleave', function () {
        item.style.transform = '';
      });
    });

    /* A very small parallax drift in the hero, not a full-screen camera move. */
    var heroVisual = document.querySelector('.hero-visual');
    var hero = document.querySelector('.hero');
    if (heroVisual && hero) {
      hero.addEventListener('pointermove', function (event) {
        var rect = hero.getBoundingClientRect();
        var x = (event.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        var y = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
       heroVisual.style.setProperty('--drift-x', (x * 4).toFixed(2) + 'px');
       heroVisual.style.setProperty('--drift-y', (y * 3).toFixed(2) + 'px');
      });
      hero.addEventListener('pointerleave', function () {
        heroVisual.style.setProperty('--drift-x', '0px');
        heroVisual.style.setProperty('--drift-y', '0px');
      });
    }
  }
}());


/* Thor's storm and Loki's glamour are playful, optional field modes. */
(function () {
  var root = document.documentElement;
  var consolePanel = document.querySelector('.mythic-console');
  var choices = Array.prototype.slice.call(document.querySelectorAll('[data-power-choice]'));
  var status = document.querySelector('.mythic-status');
  var follower = document.querySelector('.pointer-follower');
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var mode = '';
  var lastEcho = 0;
  var wisp = '<svg class="cursor-wisp" viewBox="0 0 48 48" aria-hidden="true"><circle class="wisp-halo" cx="24" cy="24" r="16"/><path class="wisp-star" d="M24 3 29 18 45 24 29 29 24 45 19 29 3 24 19 18 24 3Z"/><circle class="wisp-heart" cx="24" cy="24" r="3"/><path class="wisp-trail" d="M10 37c5-1 8-4 10-8m18-18c-1 4-3 6-6 8"/></svg>';
  if (consolePanel) consolePanel.hidden = false;
  if (follower && fine && !reduced) {
    follower.classList.add('rune-companion');
    follower.innerHTML = wisp;
  }
  choices.forEach(function (button) {
    button.setAttribute('aria-pressed', 'false');
    button.addEventListener('click', function () {
      var requested = button.getAttribute('data-power-choice');
      mode = mode === requested ? '' : requested;
      root.setAttribute('data-power', mode || 'idle');
      choices.forEach(function (choice) { choice.setAttribute('aria-pressed', String(choice.getAttribute('data-power-choice') === mode)); });
      if (status) status.textContent = mode === 'storm'
        ? 'Storm awakened. Click a control to send lightning to it.'
        : mode === 'illusion' ? 'Glamour active. Follow the wisp; echoes reveal the hidden path.' : 'Quiet magic. Choose a power.';
    });
  });
  function makeBoltPath(x1,y1,x2,y2,seed) {
    var dx=x2-x1, dy=y2-y1, length=Math.hypot(dx,dy), segments=Math.max(5,Math.min(14,Math.round(length/45))), points=[[x1,y1]];
    for(var i=1;i<segments;i++){var t=i/segments, offset=Math.sin(i*12.9898+seed)*Math.min(22,length*.06);points.push([x1+dx*t+(dy/Math.max(length,1))*offset,y1+dy*t-(dx/Math.max(length,1))*offset]);}
    points.push([x2,y2]);
    return points.map(function(p,i){return(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' ');
  }
  document.addEventListener('pointerdown', function (event) {
    if (mode !== 'storm' || !fine || reduced || event.button !== 0) return;
    var hit=event.target.closest('a,button,input[type="submit"],input[type="button"],[role="button"]');
    var controls=Array.prototype.slice.call(document.querySelectorAll('a[href],button:not(:disabled),input[type="submit"],input[type="button"],[role="button"]')).filter(function(el){return el!==document.querySelector('.motion-toggle')&&el.getClientRects().length;});
    var target=hit || controls.sort(function(a,b){function d(el){var r=el.getBoundingClientRect();return Math.hypot(r.left+r.width/2-event.clientX,r.top+r.height/2-event.clientY)}return d(a)-d(b)})[0];
    if(!target)return;
    var r=target.getBoundingClientRect(), x1=event.clientX,y1=event.clientY,x2=r.left+r.width/2,y2=r.top+r.height/2;
    var d=makeBoltPath(x1,y1,x2,y2,performance.now());
    var svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 '+window.innerWidth+' '+window.innerHeight);svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');svg.classList.add('storm-impact');
    var glow=document.createElementNS('http://www.w3.org/2000/svg','path');glow.setAttribute('d',d);glow.classList.add('bolt-glow');svg.appendChild(glow);
    var core=document.createElementNS('http://www.w3.org/2000/svg','path');core.setAttribute('d',d);core.classList.add('bolt-core');svg.appendChild(core);
    var branch=document.createElementNS('http://www.w3.org/2000/svg','path');branch.setAttribute('d',makeBoltPath(x1+(.52*(x2-x1)),y1+(.52*(y2-y1)),x1+(.43*(x2-x1))+18,y1+(.55*(y2-y1))+25,9));branch.classList.add('bolt-branch');svg.appendChild(branch);
    document.body.appendChild(svg);target.classList.add('storm-charged');
    window.setTimeout(function(){svg.remove();target.classList.remove('storm-charged')},760);
  }, true);
  document.addEventListener('pointermove', function (event) {
    if(!fine||reduced||(event.pointerType&&event.pointerType!=='mouse'))return;
    if(follower){var dx=event.movementX||0,dy=event.movementY||0;if(dx||dy)follower.style.setProperty('--wisp-bearing',(Math.atan2(dy,dx)*180/Math.PI+90)+'deg');}
    if(mode!=='illusion'||!follower||!follower.classList.contains('is-visible'))return;
    var now=performance.now();if(now-lastEcho<105)return;lastEcho=now;
    var echo=document.createElement('span');echo.className='glamour-shard';echo.setAttribute('aria-hidden','true');echo.style.left=(event.clientX+(Math.random()*14-7))+'px';echo.style.top=(event.clientY+(Math.random()*14-7))+'px';echo.innerHTML=wisp;document.body.appendChild(echo);window.setTimeout(function(){echo.remove()},720);
  }, {passive:true});
}());
