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
  var projectSearch = document.getElementById('project-search');
  var projectResultCount = document.getElementById('project-result-count');
  var projectEmptyState = document.getElementById('project-empty-state');
  var projectSearchReset = document.getElementById('project-search-reset');
  var projectFilter = 'all';
  var projectQuery = '';
  var activeProjectId = projectCards.length ? projectCards[0].dataset.projectId : '';

  function filteredProjects() {
    return projectCards.filter(function (card) {
      var categories = (card.getAttribute('data-category') || '').split(/\s+/);
      var matchesCategory = projectFilter === 'all' || categories.indexOf(projectFilter) !== -1;
      var searchable = (card.textContent + ' ' + (card.getAttribute('data-category') || '')).toLowerCase();
      var matchesQuery = !projectQuery || searchable.indexOf(projectQuery) !== -1;
      return matchesCategory && matchesQuery;
    });
  }

  function setProject(projectId) {
    var choices = filteredProjects();
    if (!choices.length) {
      projectCards.forEach(function (card) {
        card.hidden = true;
        card.classList.remove('is-current');
        card.setAttribute('aria-hidden', 'true');
      });
      if (projectGrid) {
        projectGrid.classList.add('is-ready');
        delete projectGrid.dataset.activeProject;
      }
      if (projectSteps) projectSteps.replaceChildren();
      if (projectCurrent) projectCurrent.textContent = '00 — 00';
      if (projectAnnouncement) projectAnnouncement.textContent = 'No matching projects';
      if (projectResultCount) projectResultCount.textContent = 'No matches / ' + projectCards.length + ' projects';
      if (projectEmptyState) projectEmptyState.hidden = false;
      var noResultsPrevious = document.querySelector('[data-carousel-prev]');
      var noResultsNext = document.querySelector('[data-carousel-next]');
      if (noResultsPrevious) noResultsPrevious.disabled = true;
      if (noResultsNext) noResultsNext.disabled = true;
      return;
    }
    if (projectEmptyState) projectEmptyState.hidden = true;
    if (projectResultCount) projectResultCount.textContent = choices.length + ' of ' + projectCards.length + ' projects match';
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
    var fromCompass = target.classList.contains('orbit-node');
    if (fromCompass) {
      if (projectSearch) projectSearch.value = '';
      projectQuery = '';
      if (projectFilter !== 'all') chooseFilter('all');
    }
    setProject(requested);
  });
  if (projectGrid) {
    projectGrid.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowRight') { event.preventDefault(); moveProject(1); }
      if (event.key === 'ArrowLeft') { event.preventDefault(); moveProject(-1); }
      if (event.key === 'Home') { event.preventDefault(); var first = filteredProjects()[0]; if (first) setProject(first.dataset.projectId); }
      if (event.key === 'End') { event.preventDefault(); var lastItems = filteredProjects(); if (lastItems.length) setProject(lastItems[lastItems.length - 1].dataset.projectId); }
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
  if (projectSearch) {
    projectSearch.addEventListener('input', function () {
      projectQuery = projectSearch.value.trim().toLowerCase();
      setProject(null);
    });
  }
  if (projectSearchReset) {
    projectSearchReset.addEventListener('click', function () {
      if (projectSearch) projectSearch.value = '';
      projectQuery = '';
      chooseFilter('all');
      if (projectSearch) projectSearch.focus();
    });
  }
  if (projectCards.length) setProject(activeProjectId);


  /* Searchable command deck: sections, projects, demos and learning archive. */
  var navActions = document.querySelector('.nav-actions');
  var supportsQuickFind = Boolean(document.querySelector('.mythic-console, .case-hero'));
  if (navActions && supportsQuickFind) {
    var commandTrigger = document.createElement('button');
    commandTrigger.type = 'button';
    commandTrigger.className = 'site-command-trigger';
    commandTrigger.setAttribute('aria-label', 'Open quick find');
    commandTrigger.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    commandTrigger.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><span>Quick find</span><kbd>⌘ K</kbd>';
    navActions.insertBefore(commandTrigger, themeButton || navActions.firstChild);

    var commandDialog = document.createElement('dialog');
    commandDialog.className = 'site-command-dialog';
    commandDialog.setAttribute('aria-label', 'Portfolio quick find');
    commandDialog.innerHTML = [
      '<div class="site-command-panel">',
        '<div class="site-command-topline"><span>MM / QUICK FIND</span><button class="site-command-close" type="button" aria-label="Close quick find">ESC <span aria-hidden="true">×</span></button></div>',
        '<label class="site-command-label" for="site-command-input">Where do you want to go?</label>',
        '<div class="site-command-input-wrap"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"></circle><path d="m16 16 5 5"></path></svg><input id="site-command-input" type="search" autocomplete="off" placeholder="Search projects, coursework, pages…" aria-controls="site-command-results"><kbd>ESC</kbd></div>',
        '<p class="site-command-hint" id="site-command-status" aria-live="polite">Search the portfolio, project demos and learning archive.</p>',
        '<div class="site-command-results" id="site-command-results"></div>',
        '<div class="site-command-footer"><span>ENTER TO OPEN</span><span><kbd>↑</kbd> <kbd>↓</kbd> TO MOVE</span><span>ESC TO CLOSE</span></div>',
      '</div>'
    ].join('');
    document.body.appendChild(commandDialog);

    var commandInput = commandDialog.querySelector('#site-command-input');
    var commandResults = commandDialog.querySelector('#site-command-results');
    var commandStatus = commandDialog.querySelector('#site-command-status');
    var commandClose = commandDialog.querySelector('.site-command-close');
    var commandItems = [];

    function addCommandItem(item) {
      if (!item || !item.label) return;
      item.searchText = [item.label, item.detail || '', item.keywords || '', item.group || ''].join(' ').toLowerCase();
      commandItems.push(item);
    }

    function simpleLabel(element) {
      return element ? element.textContent.replace(/\s+/g, ' ').trim() : '';
    }

    if (navigation) {
      Array.prototype.forEach.call(navigation.querySelectorAll('a[href]'), function (link) {
        addCommandItem({
          label: simpleLabel(link),
          group: 'Navigate',
          detail: 'Jump to this section',
          href: link.getAttribute('href'),
          keywords: 'navigation section page'
        });
      });
    }

    var isCaseStudyPage = /case-studies\.html$/.test(window.location.pathname);
    if (isCaseStudyPage) {
      [
        ['Portfolio home', './index.html#top', 'Return to the portfolio introduction'],
        ['Featured projects', './index.html#work', 'Browse the featured project collection'],
        ['Skills and tools', './index.html#skills', 'See the tools and capabilities section'],
        ['Coursework archive', './index.html#coursework', 'Open the weekly learning archive'],
        ['Contact Muhammadali', './index.html#contact', 'Find email and contact links']
      ].forEach(function (entry) {
        addCommandItem({ label: entry[0], href: entry[1], detail: entry[2], group: 'Navigate' });
      });
    } else {
      addCommandItem({ label: 'Project case studies', href: './case-studies.html', detail: 'Read the build notes and implementation decisions', group: 'Navigate', keywords: 'documentation process details' });
    }

    projectCards.forEach(function (card) {
      var projectId = card.dataset.projectId;
      var heading = card.querySelector('h3');
      var titleText = simpleLabel(heading);
      var context = simpleLabel(card.querySelector('.project-meta'));
      var tags = simpleLabel(card.querySelector('.tag-list'));
      addCommandItem({
        label: 'View ' + titleText,
        detail: context || 'Featured project',
        keywords: tags + ' ' + (card.getAttribute('data-category') || ''),
        group: 'Projects',
        action: function () {
          if (projectSearch) projectSearch.value = '';
          projectQuery = '';
          projectFilter = 'all';
          filterButtons.forEach(function (button) {
            var selected = button.dataset.filter === 'all';
            button.classList.toggle('is-active', selected);
            button.setAttribute('aria-pressed', String(selected));
          });
          setProject(projectId);
          if (projectGrid) {
            projectGrid.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
            projectGrid.focus({ preventScroll: true });
          }
        }
      });
      Array.prototype.forEach.call(card.querySelectorAll('.project-links a'), function (link) {
        addCommandItem({
          label: simpleLabel(link) + ' — ' + titleText,
          detail: context || 'Project resource',
          keywords: tags + ' ' + (card.getAttribute('data-category') || ''),
          group: 'Projects',
          href: link.getAttribute('href'),
          target: link.getAttribute('target') || ''
        });
      });
    });

    Array.prototype.forEach.call(document.querySelectorAll('.coursework-grid .course-card, .extra-course'), function (link) {
      addCommandItem({
        label: simpleLabel(link),
        detail: 'Open learning archive',
        group: 'Coursework',
        href: link.getAttribute('href'),
        keywords: link.getAttribute('href') || ''
      });
    });

    addCommandItem({ label: 'GitHub profile', href: 'https://github.com/ManopovMuhammadali', target: '_blank', detail: 'Open the public GitHub profile', group: 'Connect', keywords: 'source repositories code' });
    addCommandItem({ label: 'Email Muhammadali', href: 'mailto:muhammadalimajidov228@gmail.com?subject=Portfolio%20inquiry', detail: 'Start an email conversation', group: 'Connect', keywords: 'contact message' });

    function renderCommandResults() {
      var query = commandInput.value.trim().toLowerCase();
      var matches = query ? commandItems.filter(function (item) { return item.searchText.indexOf(query) !== -1; }) : commandItems.slice(0, 9);
      matches = matches.slice(0, 14);
      commandResults.replaceChildren();

      if (!matches.length) {
        var empty = document.createElement('p');
        empty.className = 'site-command-empty';
        empty.textContent = 'No match yet. Try a project name, a week number or a skill.';
        commandResults.appendChild(empty);
      } else {
        var lastGroup = '';
        matches.forEach(function (item) {
          if (item.group !== lastGroup) {
            var heading = document.createElement('p');
            heading.className = 'site-command-group';
            heading.textContent = item.group || 'Results';
            commandResults.appendChild(heading);
            lastGroup = item.group;
          }

          var entry = item.href ? document.createElement('a') : document.createElement('button');
          entry.className = 'site-command-item';
          if (item.href) {
            entry.href = item.href;
            if (item.target) {
              entry.target = item.target;
              entry.rel = 'noopener noreferrer';
            }
          } else {
            entry.type = 'button';
          }

          var main = document.createElement('span');
          main.className = 'site-command-item-main';
          var label = document.createElement('strong');
          label.textContent = item.label;
          var detail = document.createElement('small');
          detail.textContent = item.detail || '';
          main.appendChild(label);
          main.appendChild(detail);
          var arrow = document.createElement('span');
          arrow.className = 'site-command-item-arrow';
          arrow.setAttribute('aria-hidden', 'true');
          arrow.textContent = item.target === '_blank' ? '↗' : '↵';
          entry.appendChild(main);
          entry.appendChild(arrow);
          if (item.action) {
            entry.addEventListener('click', function (event) {
              event.preventDefault();
              commandDialog.close();
              item.action();
            });
          } else {
            entry.addEventListener('click', function () { commandDialog.close(); });
          }
          commandResults.appendChild(entry);
        });
      }
      commandStatus.textContent = query
        ? matches.length + (matches.length === 1 ? ' result' : ' results') + ' for “' + commandInput.value.trim() + '”'
        : 'Popular destinations · begin typing to search everything.';
    }

    function openCommandDialog() {
      if (typeof commandDialog.showModal === 'function') commandDialog.showModal();
      else commandDialog.setAttribute('open', '');
      commandInput.value = '';
      renderCommandResults();
      window.setTimeout(function () { commandInput.focus(); }, 0);
    }

    function closeCommandDialog() {
      if (typeof commandDialog.close === 'function' && commandDialog.open) commandDialog.close();
      else commandDialog.removeAttribute('open');
    }

    commandTrigger.addEventListener('click', openCommandDialog);
    commandClose.addEventListener('click', closeCommandDialog);
    commandDialog.addEventListener('click', function (event) {
      if (event.target === commandDialog) closeCommandDialog();
    });
    commandDialog.addEventListener('close', function () {
      commandTrigger.focus({ preventScroll: true });
    });
    commandInput.addEventListener('input', renderCommandResults);
    commandInput.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        var first = commandResults.querySelector('.site-command-item');
        if (first) { event.preventDefault(); first.focus(); }
      } else if (event.key === 'Enter') {
        var firstMatch = commandResults.querySelector('.site-command-item');
        if (firstMatch) { event.preventDefault(); firstMatch.click(); }
      }
    });
    commandResults.addEventListener('keydown', function (event) {
      var entries = Array.prototype.slice.call(commandResults.querySelectorAll('.site-command-item'));
      var index = entries.indexOf(document.activeElement);
      if (event.key === 'ArrowDown' && entries.length) {
        event.preventDefault();
        entries[(index + 1) % entries.length].focus();
      } else if (event.key === 'ArrowUp' && entries.length) {
        event.preventDefault();
        if (index <= 0) commandInput.focus();
        else entries[index - 1].focus();
      } else if (event.key === 'Home' && entries.length) {
        event.preventDefault();
        entries[0].focus();
      } else if (event.key === 'End' && entries.length) {
        event.preventDefault();
        entries[entries.length - 1].focus();
      }
    });

    document.addEventListener('keydown', function (event) {
      var target = event.target;
      var typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (!commandDialog.open) openCommandDialog();
        return;
      }
      if (event.key === '/' && !typing && !event.metaKey && !event.ctrlKey && !event.altKey && projectSearch) {
        event.preventDefault();
        projectSearch.focus();
      }
    });
  }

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
      '.project-card:not(.reveal), .skill-group:not(.reveal), .assignment-link:not(.reveal), .rc-card:not(.reveal), ' +
      '.case-overview:not(.reveal), .case-detail:not(.reveal), .evidence-card:not(.reveal), .exercise:not(.reveal), ' +
      '.search-box:not(.reveal), .form-card:not(.reveal), .book:not(.reveal), .result-card:not(.reveal)'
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
   * Pointer feel: restrained card depth and a small magnetic pull.
   * Character effects are handled by companion.js when the visitor summons them.
   */
  if (finePointer && !reducedMotion) {
    /* A small, non-interactive signal ring keeps the desktop pointer detail. */
    var pointerSignal = document.createElement('div');
    pointerSignal.className = 'pointer-follower';
    pointerSignal.setAttribute('aria-hidden', 'true');
    document.body.appendChild(pointerSignal);

    var pointerX = -100;
    var pointerY = -100;
    var signalX = -100;
    var signalY = -100;
    var signalFrame = 0;

    function animatePointerSignal() {
      signalX += (pointerX - signalX) * 0.2;
      signalY += (pointerY - signalY) * 0.2;
      pointerSignal.style.transform = 'translate3d(' + signalX + 'px,' + signalY + 'px,0) translate(-50%,-50%)';
      if (Math.abs(pointerX - signalX) + Math.abs(pointerY - signalY) > 0.3) {
        signalFrame = window.requestAnimationFrame(animatePointerSignal);
      } else {
        signalFrame = 0;
      }
    }

    window.addEventListener('pointermove', function (event) {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      pointerSignal.classList.add('is-visible');
      if (!signalFrame) signalFrame = window.requestAnimationFrame(animatePointerSignal);
    }, { passive: true });

    document.addEventListener('pointerover', function (event) {
      if (event.target.closest && event.target.closest('a, button, [role="button"]')) root.classList.add('pointer-over-control');
    });
    document.addEventListener('pointerout', function (event) {
      var wasControl = event.target.closest && event.target.closest('a, button, [role="button"]');
      var nextControl = event.relatedTarget && event.relatedTarget.closest && event.relatedTarget.closest('a, button, [role="button"]');
      if (wasControl && !nextControl) root.classList.remove('pointer-over-control');
      if (!event.relatedTarget) pointerSignal.classList.remove('is-visible');
    });
    document.addEventListener('pointerdown', function () { root.classList.add('pointer-pressed'); });
    window.addEventListener('pointerup', function () { root.classList.remove('pointer-pressed'); });
    window.addEventListener('pointercancel', function () { root.classList.remove('pointer-pressed'); });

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
