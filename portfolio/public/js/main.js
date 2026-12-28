/**
 * Portfolio: year in footer + dynamic writing section + dynamic projects section + demos modal.
 */
(function () {
  // Page loader — skip on fast loads (localhost)
  var loader = document.querySelector('.page-loader');
  if (loader) {
    if (document.readyState === 'complete') {
      loader.classList.add('page-loader--done');
    } else {
      window.addEventListener('load', function () {
        setTimeout(function () { loader.classList.add('page-loader--done'); }, 1800);
      });
    }
  }

  var yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // SVG icons
  var githubIcon = '<svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/></svg>';
  var externalIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/></svg>';

  // Load and render projects section
  function loadProjects() {
    var projectsGrid = document.getElementById('projects-grid');
    if (!projectsGrid) return;

    fetch('/assets/portfolio/data/projects.json')
      .then(function (response) {
        if (!response.ok) throw new Error('Failed to load projects');
        return response.json();
      })
      .then(function (projects) {
        var featuredProjects = projects
          .filter(function (project) { return project.featured; })
          .sort(function (a, b) { return a.order - b.order; });

        projectsGrid.innerHTML = featuredProjects.map(function (project) {
          var links = '';
          if (project.links.github) {
            links += `<a href="${project.links.github}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub" class="project-link" data-tooltip="GitHub">${githubIcon}</a>`;
          }
          if (project.links.live) {
            links += `<a href="${project.links.live}" target="_blank" rel="noopener noreferrer" aria-label="View live site" class="project-link" data-tooltip="Live Demo">${externalIcon}</a>`;
          }

          return `
            <article class="project-card">
              <div class="project-card__header">
                <h3 class="project-card__name">${project.name}</h3>
                <div class="project-card__links">
                  ${links}
                </div>
              </div>
              <p class="project-card__description">${project.description}</p>
              <div class="project-card__footer">
                ${project.tech ? `<span class="project-card__tech">${project.tech}</span>` : ''}
                ${project.language ? `<span class="project-card__language">${project.language}</span>` : ''}
              </div>
            </article>
          `;
        }).join('');
      })
      .catch(function (error) {
        console.error('Error loading projects:', error);
        projectsGrid.innerHTML = '<p style="color: var(--color-text-muted); text-align: center;">Unable to load projects at this time.</p>';
      });
  }

  // ============================================================================
  // Demos & Popover Modal Lifecycle
  // ============================================================================
  var loadedFeaturedDemos = [];
  var demoModalLastTrigger = null;

  function ensureDemoModal() {
    var existing = document.getElementById('demo-popover');
    if (existing) return existing;

    var backdrop = document.createElement('div');
    backdrop.id = 'demo-popover';
    backdrop.className = 'demo-popover';
    backdrop.setAttribute('aria-hidden', 'true');
    backdrop.style.display = 'none';
    backdrop.innerHTML = `
      <div class="demo-popover__dialog" role="dialog" aria-modal="true" aria-labelledby="demo-popover-title">
        <button type="button" class="demo-popover__close" aria-label="Close demo info">&times;</button>
        <h3 id="demo-popover-title" class="demo-popover__title"></h3>
        <p id="demo-popover-summary" class="demo-popover__summary"></p>

        <div id="demo-popover-creds" class="demo-popover__creds">
          <div class="demo-popover__cred-row">
            <span class="demo-popover__cred-label">Username</span>
            <code id="demo-popover-user" class="demo-popover__cred-value"></code>
            <button type="button" class="demo-popover__copy" data-copy-target="demo-popover-user">Copy</button>
          </div>
          <div class="demo-popover__cred-row">
            <span class="demo-popover__cred-label">Password</span>
            <code id="demo-popover-pass" class="demo-popover__cred-value"></code>
            <button type="button" class="demo-popover__copy" data-copy-target="demo-popover-pass">Copy</button>
          </div>
        </div>

        <p class="demo-popover__note">Copy the credentials above, then open the demo login page and paste them in.</p>
        <a id="demo-popover-cta" href="#" target="_blank" rel="noopener noreferrer" class="hero__cta hero__cta--primary demo-popover__cta">
          Go to Demo Login →
        </a>
      </div>
    `;

    document.body.appendChild(backdrop);

    backdrop.querySelector('.demo-popover__close').addEventListener('click', closeDemoModal);
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeDemoModal();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeDemoModal();
      }
    });

    backdrop.querySelectorAll('.demo-popover__copy').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var target = document.getElementById(btn.getAttribute('data-copy-target'));
        if (!target) return;
        var text = target.textContent;

        function showCopied() {
          var orig = btn.textContent;
          btn.textContent = 'Copied!';
          btn.disabled = true;
          setTimeout(function () {
            btn.textContent = orig;
            btn.disabled = false;
          }, 1200);
        }

        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(showCopied);
        } else {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showCopied();
        }
      });
    });

    return backdrop;
  }

  function openDemoModal(demo, triggerEl) {
    var modal = ensureDemoModal();
    demoModalLastTrigger = triggerEl || document.activeElement;

    modal.querySelector('#demo-popover-title').textContent = demo.name || 'Live Demo';
    modal.querySelector('#demo-popover-summary').textContent =
      (demo.demo && demo.demo.summary) ? demo.demo.summary : (demo.description || '');

    var credsEl = modal.querySelector('#demo-popover-creds');
    if (demo.demo && demo.demo.username && demo.demo.password) {
      modal.querySelector('#demo-popover-user').textContent = demo.demo.username;
      modal.querySelector('#demo-popover-pass').textContent = demo.demo.password;
      credsEl.style.display = 'flex';
    } else {
      credsEl.style.display = 'none';
    }

    var ctaEl = modal.querySelector('#demo-popover-cta');
    if (demo.links && demo.links.live) {
      ctaEl.href = demo.links.live;
      ctaEl.style.display = 'inline-block';
    } else {
      ctaEl.style.display = 'none';
    }

    modal.classList.add('is-open');
    modal.style.display = 'flex';
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    var closeBtn = modal.querySelector('.demo-popover__close');
    if (closeBtn) closeBtn.focus();
  }

  function closeDemoModal() {
    var modal = document.getElementById('demo-popover');
    if (!modal) return;

    modal.classList.remove('is-open');
    modal.style.display = 'none';
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (demoModalLastTrigger && typeof demoModalLastTrigger.focus === 'function') {
      demoModalLastTrigger.focus();
      demoModalLastTrigger = null;
    }
  }

  function loadDemos() {
    var demosGrid = document.getElementById('demos-grid');
    if (!demosGrid) return;

    fetch('/assets/portfolio/data/demos.json?v=' + Date.now())
      .then(function (response) {
        if (!response.ok) throw new Error('Failed to load demos');
        return response.json();
      })
      .then(function (demos) {
        loadedFeaturedDemos = demos
          .filter(function (demo) { return demo.featured; })
          .sort(function (a, b) { return a.order - b.order; });

        demosGrid.innerHTML = loadedFeaturedDemos.map(function (demo, idx) {
          var links = '';
          if (demo.links && demo.links.github) {
            links += `<a href="${demo.links.github}" target="_blank" rel="noopener noreferrer" aria-label="View on GitHub" class="demo-link" data-tooltip="GitHub">${githubIcon}</a>`;
          }
          if (demo.links && demo.links.live) {
            links += `<button type="button" class="demo-link demo-launch-btn" data-demo-index="${idx}" aria-label="Open demo details and login info" data-tooltip="Live Demo">${externalIcon}</button>`;
          }

          var credNote = (demo.demo && demo.demo.username && demo.demo.password)
            ? `<div class="demo-card__note">
                 <span class="demo-card__note-text">Demo login available</span>
                 <button type="button" class="demo-card__note-btn demo-launch-btn" data-demo-index="${idx}">
                   View Credentials &amp; Launch →
                 </button>
               </div>`
            : '';

          return `
            <article class="demo-card">
              <div class="demo-card__header">
                <h3 class="demo-card__name">${demo.name}</h3>
                <div class="demo-card__links">
                  ${links}
                </div>
              </div>
              <p class="demo-card__description">${demo.description}</p>
              ${credNote}
              <div class="demo-card__footer">
                ${demo.tech ? `<span class="demo-card__tech">${demo.tech}</span>` : ''}
                ${demo.language ? `<span class="demo-card__language">${demo.language}</span>` : ''}
              </div>
            </article>
          `;
        }).join('');

        demosGrid.onclick = function (e) {
          var btn = e.target.closest('.demo-launch-btn');
          if (!btn) return;
          var idx = Number(btn.getAttribute('data-demo-index'));
          var demo = loadedFeaturedDemos[idx];
          if (demo) openDemoModal(demo, btn);
        };
      })
      .catch(function (error) {
        console.error('Error loading demos:', error);
        demosGrid.innerHTML = '<p style="color: var(--color-text-muted); text-align: center;">Unable to load demos at this time.</p>';
      });
  }

  // Load and render writing section — merges all files in data/writings/
  function loadWritings() {
    var writingList = document.getElementById('writing-list');
    if (!writingList) return;

    var sources = [
      '/assets/portfolio/data/writings/medium_writings.json',
      '/assets/portfolio/data/writings/scaler_writings.json',
      '/assets/portfolio/data/writings/sweetcodey_writings.json'
    ];

    Promise.all(sources.map(function (src) {
      return fetch(src)
        .then(function (r) { return r.ok ? r.json() : []; })
        .catch(function () { return []; });
    }))
    .then(function (results) {
      var all = [].concat.apply([], results);

      var sorted = all
        .sort(function (a, b) { return new Date(b.date) - new Date(a.date); })
        .slice(0, 5);

      if (!sorted.length) {
        writingList.innerHTML = '<p style="color: var(--color-text-muted); text-align: center;">Unable to load articles at this time.</p>';
        return;
      }

      writingList.innerHTML = sorted.map(function (writing) {
        return `
          <article class="writing-item" itemscope itemtype="https://schema.org/BlogPosting">
            <time class="writing-item__date" datetime="${writing.date}" itemprop="datePublished">${writing.displayDate}</time>
            <div class="writing-item__content">
              <h3 class="writing-item__title" itemprop="headline">
                <a href="${writing.url}" target="_blank" rel="noopener noreferrer" itemprop="url">
                  <span itemprop="name">${writing.title}</span>
                  <svg class="writing-item__arrow" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M1 8h14M9 2l6 6-6 6"/>
                  </svg>
                </a>
              </h3>
              <p class="writing-item__excerpt" itemprop="description">${writing.excerpt}</p>
              <meta itemprop="author" content="Moses Kiprono Bett">
            </div>
          </article>
        `;
      }).join('');
    });
  }

  // Theme toggle
  var themeToggle = document.querySelector('.theme-toggle');
  function getPreferredTheme() {
    var stored = localStorage.getItem('theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }
  applyTheme(getPreferredTheme());
  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
      themeToggle.classList.add('theme-toggle--spin');
      setTimeout(function () { themeToggle.classList.remove('theme-toggle--spin'); }, 400);
    });
  }

  // Copy email to clipboard
  document.querySelectorAll('.copy-email').forEach(function (btn) {
    btn.addEventListener('click', function () {
      navigator.clipboard.writeText(btn.dataset.email).then(function () {
        btn.classList.add('copied');
        btn.dataset.tip = 'Copied!';
        btn.setAttribute('aria-label', 'Copied!');
        setTimeout(function () {
          btn.classList.remove('copied');
          btn.dataset.tip = 'Copy email';
          btn.setAttribute('aria-label', 'Copy email address');
        }, 2000);
      });
    });
  });

  // Initialize
  loadProjects();
  loadWritings();
  loadDemos();

  // Active nav highlighting via IntersectionObserver
  var sections = document.querySelectorAll('section[id]');
  var navLinksAll = document.querySelectorAll('.nav__list a[href^="#"]');

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        navLinksAll.forEach(function (link) { link.classList.remove('nav--active'); });
        var active = document.querySelector('.nav__list a[href="#' + entry.target.id + '"]');
        if (active) active.classList.add('nav--active');
      }
    });
  }, { rootMargin: '-40% 0px -55% 0px' });

  sections.forEach(function (s) { observer.observe(s); });

  // Mobile menu toggle
  var navToggle = document.querySelector('.nav__toggle');
  var navList = document.querySelector('.nav__list');
  var navBackdrop = document.querySelector('.nav__backdrop');

  function closeMenu() {
    navToggle.setAttribute('aria-expanded', 'false');
    navList.classList.remove('active');
    if (navBackdrop) navBackdrop.classList.remove('active');
  }

  function openMenu() {
    navToggle.setAttribute('aria-expanded', 'true');
    navList.classList.add('active');
    if (navBackdrop) navBackdrop.classList.remove('active');
    if (navBackdrop) navBackdrop.classList.add('active');
  }

  if (navToggle && navList) {
    navToggle.addEventListener('click', function () {
      var isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
      isExpanded ? closeMenu() : openMenu();
    });

    navList.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    if (navBackdrop) navBackdrop.addEventListener('click', closeMenu);
    document.addEventListener('click', function (event) {
      if (!navToggle.contains(event.target) && !navList.contains(event.target)) {
        closeMenu();
      }
    });
  }
})();