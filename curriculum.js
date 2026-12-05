(function () {
  'use strict';

  var chapters = [
    'HTML foundations',
    'Semantic HTML',
    'CSS & interaction',
    'JavaScript & DOM',
    'JavaScript practice',
    'Fetch API',
    'Book search',
    'Forms & validation',
    'Web accessibility',
    'Git & deployment',
    'React components',
    'React state & effects',
    'React forms & routing',
    'GitHub API'
  ];
  var motifs = ['</>', 'ALT', '#', 'JS', 'ƒ', 'API', '⌕', '✓', 'AA', 'git', '<R>', '↻', '⇢', '{ }'];

  function node(tag, className, content) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }

  function makeTrack(week) {
    var track = node('div', 'chapter-track');
    track.setAttribute('role', 'group');
    track.setAttribute('aria-label', 'Fourteen week learning path');
    track.style.setProperty('--chapter-progress', ((week - 1) / (chapters.length - 1) * 100) + '%');

    var inner = node('div', 'chapter-track-inner');
    var label = node('div', 'chapter-track-label');
    label.appendChild(node('strong', '', 'LEARNING ARC'));
    label.appendChild(document.createTextNode(' / GACHON UNIVERSITY'));

    var steps = node('nav', 'chapter-steps');
    steps.setAttribute('aria-label', 'Jump to a week');
    chapters.forEach(function (title, index) {
      var number = index + 1;
      var step = node('a', 'chapter-step', String(number).padStart(2, '0'));
      step.href = '../Week%20' + number + '/index.html';
      step.title = 'Week ' + String(number).padStart(2, '0') + ' · ' + title;
      step.setAttribute('aria-label', step.title);
      if (number === week) {
        step.setAttribute('aria-current', 'page');
        step.setAttribute('aria-label', 'Current page: ' + step.title);
      }
      steps.appendChild(step);
    });

    var status = node('div', 'chapter-track-status');
    status.appendChild(node('strong', '', String(week).padStart(2, '0')));
    status.appendChild(document.createTextNode(' / 14'));

    inner.append(label, steps, status);
    track.appendChild(inner);
    return track;
  }

  function addChapterSignature(week) {
    var pageHero = document.querySelector('.archive-intro, .rc-hero, body[data-week="14"] .hero');
    if (!pageHero || pageHero.querySelector('.chapter-watermark')) return;
    var title = pageHero.querySelector('h1');
    if (!title) return;

    var label = node('div', 'chapter-heading-line', 'CHAPTER ' + String(week).padStart(2, '0') + ' / 14');
    title.parentNode.insertBefore(label, title);

    var watermark = node('span', 'chapter-watermark', String(week).padStart(2, '0'));
    watermark.setAttribute('aria-hidden', 'true');
    pageHero.appendChild(watermark);

    if (week < 14) {
      var orbit = node('div', 'chapter-orbit');
      orbit.setAttribute('aria-hidden', 'true');
      orbit.appendChild(node('span', 'chapter-orbit-ring'));
      orbit.appendChild(node('span', 'chapter-orbit-ring chapter-orbit-ring-outer'));
      orbit.appendChild(node('strong', 'chapter-orbit-mark', motifs[week - 1]));
      orbit.appendChild(node('span', 'chapter-orbit-caption', 'WEEK ' + String(week).padStart(2, '0') + ' / ' + chapters[week - 1].toUpperCase()));
      pageHero.appendChild(orbit);
    }
  }

  function addFooterNavigation(week) {
    if (document.querySelector('.chapter-footer-nav')) return;
    var footer = document.querySelector('body[data-week] footer');
    if (!footer) return false;

    var nav = node('nav', 'chapter-footer-nav');
    nav.setAttribute('aria-label', 'Previous and next course week');
    var previous = week > 1 ? week - 1 : 0;
    var next = week < chapters.length ? week + 1 : 0;

    function chapterLink(number, side) {
      var link = node('a', 'chapter-footer-link');
      var label = number ? 'WEEK ' + String(number).padStart(2, '0') : 'PORTFOLIO HOME';
      link.href = number ? '../Week%20' + number + '/index.html' : '../index.html';
      link.appendChild(node('small', '', side + ' · ' + label));
      link.appendChild(node('strong', '', number ? chapters[number - 1] : 'Muhammadali Manopov'));
      return link;
    }

    nav.appendChild(chapterLink(previous, 'PREVIOUS'));
    nav.appendChild(node('span', 'chapter-footer-center', String(week).padStart(2, '0') + ' / 14'));
    nav.appendChild(chapterLink(next, 'NEXT'));
    footer.parentNode.insertBefore(nav, footer);
    return true;
  }

  function enhancePage() {
    var body = document.body;
    if (!body) return;
    var match = decodeURIComponent(window.location.pathname).match(/Week\s*(\d+)/i);
    var week = Number(body.dataset.week || (match && match[1]));
    if (!week || week < 1 || week > chapters.length) return;
    body.dataset.week = String(week).padStart(2, '0');

    if (!document.querySelector('.chapter-track')) {
      var header = document.querySelector('body[data-week] .site-nav, body[data-week] .topbar');
      if (header) header.insertAdjacentElement('afterend', makeTrack(week));
    }
    addChapterSignature(week);
    addFooterNavigation(week);
  }

  function start() {
    enhancePage();
    var root = document.getElementById('root');
    if (!root || document.querySelector('.chapter-track')) return;
    var observer = new MutationObserver(function () {
      enhancePage();
      if (document.querySelector('.chapter-track') && document.querySelector('.chapter-footer-nav')) observer.disconnect();
    });
    observer.observe(root, { childList: true, subtree: true });
    window.setTimeout(function () { observer.disconnect(); }, 15000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}());
