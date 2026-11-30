/**
 * AKHIL YEDDU PORTFOLIO - SCRIPT ENGINE ("CREAMY" THEME)
 * Refined motion system, 3D tactile tilt, magnetic pull, custom cursor,
 * FLIP skill filtering, typewriter terminal reveal, and reactive controls.
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isFinePointer = window.matchMedia('(pointer: fine)').matches;

  // ==========================================================================
  // 1. THEME SWITCHER (CREAMY DEFAULT & OPTIONAL ESPRESSO DARK)
  // ==========================================================================
  const THEME_KEY = 'portfolio-theme';

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.body.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.body.classList.remove('dark-theme');
    }

    const toggleBtn = document.getElementById('theme-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        const isDark = document.body.classList.toggle('dark-theme');
        // Also toggle on <html> so anti-FOUC and CSS selectors both fire
        if (isDark) {
          document.documentElement.classList.add('dark-theme');
        } else {
          document.documentElement.classList.remove('dark-theme');
        }
        try {
          localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'creamy');
        } catch (e) {}
      });
    }
  }

  // ==========================================================================
  // 2. SCROLL PROGRESS BAR & NAV SHRINK
  // ==========================================================================
  function initScrollProgress() {
    const progressBar = document.getElementById('scroll-progress');
    const navbar = document.getElementById('navbar');
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    const scrollBottomBtn = document.getElementById('scroll-bottom-btn');

    let ticking = false;

    function onScroll() {
      if (!ticking) {
        window.requestAnimationFrame(function () {
          const scrollY = window.scrollY;
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

          if (progressBar) {
            progressBar.style.width = progress + '%';
          }

          if (navbar) {
            if (scrollY > 40) {
              navbar.classList.add('scrolled');
            } else {
              navbar.classList.remove('scrolled');
            }
          }

          // Show scroll-top only after scrolling down 350px
          if (scrollTopBtn) {
            if (scrollY > 350) {
              scrollTopBtn.classList.remove('hidden');
            } else {
              scrollTopBtn.classList.add('hidden');
            }
          }

          // Hide scroll-bottom when near the bottom of the page
          if (scrollBottomBtn) {
            const nearBottom = docHeight > 0 && (scrollY + window.innerHeight > document.documentElement.scrollHeight - 200);
            if (nearBottom || scrollY < 50) {
              scrollBottomBtn.classList.add('hidden');
            } else {
              scrollBottomBtn.classList.remove('hidden');
            }
          }

          ticking = false;
        });
        ticking = true;
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // ==========================================================================
  // 3. FLOATING SCROLL NAVIGATION BUTTONS
  // ==========================================================================
  function initScrollNav() {
    const scrollTopBtn = document.getElementById('scroll-top-btn');
    const scrollBottomBtn = document.getElementById('scroll-bottom-btn');

    if (scrollTopBtn) {
      scrollTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    if (scrollBottomBtn) {
      scrollBottomBtn.addEventListener('click', function () {
        const contactSection = document.getElementById('contact');
        if (contactSection) {
          contactSection.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
        }
      });
    }
  }

  // Custom cursor disabled — using default browser cursor
  function initCursor() {}

  // ==========================================================================
  // 4b. FULLSCREEN INTRO SCREEN (SPLASH REVEAL & SCROLL DISMISS)
  // ==========================================================================
  function initIntroScreen() {
    const introScreen = document.getElementById('intro-screen');
    if (!introScreen) {
      initStaggeredHero();
      return;
    }

    // If anchor is present other than hero, dismiss immediately
    if (window.location.hash && window.location.hash !== '#hero' && window.location.hash !== '#') {
      introScreen.classList.add('gone');
      initStaggeredHero();
      return;
    }

    document.body.classList.add('intro-active');

    let isDismissed = false;
    let touchStartY = 0;

    function dismissIntro() {
      if (isDismissed) return;
      isDismissed = true;

      introScreen.classList.add('exit');
      document.body.classList.remove('intro-active');

      // Stagger hero elements in as curtains fly open
      setTimeout(function () {
        initStaggeredHero();
      }, 200);

      // Clean up DOM after curtain exit transition completes (1100ms)
      setTimeout(function () {
        introScreen.classList.add('gone');
      }, 1200);

      window.removeEventListener('wheel', onWheel, { passive: true });
      window.removeEventListener('touchstart', onTouchStart, { passive: true });
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
      introScreen.removeEventListener('click', dismissIntro);
    }

    function onWheel(e) {
      if (Math.abs(e.deltaY) > 4 || Math.abs(e.deltaX) > 4) {
        dismissIntro();
      }
    }

    function onTouchStart(e) {
      if (e.touches && e.touches.length > 0) {
        touchStartY = e.touches[0].clientY;
      }
    }

    function onTouchMove(e) {
      if (e.touches && e.touches.length > 0) {
        const touchCurrentY = e.touches[0].clientY;
        if (Math.abs(touchStartY - touchCurrentY) > 8) {
          dismissIntro();
        }
      }
    }

    function onKeyDown(e) {
      const keys = ['Space', 'ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Enter'];
      if (keys.includes(e.code) || [32, 38, 40, 33, 34, 13].includes(e.keyCode)) {
        dismissIntro();
      }
    }

    function onScroll() {
      if (window.scrollY > 10) {
        dismissIntro();
      }
    }

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });
    introScreen.addEventListener('click', dismissIntro);
  }

  // ==========================================================================
  // 5. STAGGERED HERO LOAD ANIMATION
  // ==========================================================================
  function initStaggeredHero() {
    if (prefersReducedMotion) return;

    const heroElements = [
      document.querySelector('.badge-pill'),
      document.querySelector('.hero-title'),
      document.querySelector('.hero-description'),
      document.querySelector('.hero-actions'),
      document.querySelector('.social-links-bar'),
      document.querySelector('.hero-visual')
    ].filter(Boolean);

    heroElements.forEach((el, index) => {
      el.classList.add('reveal-init');
      setTimeout(() => {
        el.classList.add('revealed');
      }, 100 + index * 80);
    });
  }

  // ==========================================================================
  // 6. SCROLL REVEALS (INTERSECTION OBSERVER)
  // ==========================================================================
  function initScrollReveals() {
    if (prefersReducedMotion) return;

    const revealSelectors = [
      '.section-header',
      '.about-text',
      '.highlight-card',
      '.stat-box-large',
      '.quick-contact-card',
      '.skills-filter-tabs',
      '.skill-card',
      '.project-featured-card',
      '.mini-project-card',
      '.timeline-card',
      '.resume-callout-box',
      '.contact-card-info',
      '.contact-form-glass'
    ];

    const elements = document.querySelectorAll(revealSelectors.join(','));

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -60px 0px',
      threshold: 0.12
    });

    elements.forEach(function (el) {
      // Don't re-init elements already handled by hero
      if (!el.closest('.hero-section')) {
        el.classList.add('reveal-init');
        observer.observe(el);
      }
    });
  }

  // ==========================================================================
  // 7. 3D TACTILE CARD TILT (DESKTOP POINTER: FINE ONLY)
  // ==========================================================================
  function initTilt() {
    if (!isFinePointer || prefersReducedMotion) return;

    const cards = document.querySelectorAll('.profile-card-glass, .project-featured-card, .highlight-card, .mini-project-card');

    cards.forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -2.5; // max 2.5 deg
        const rotateY = ((x - centerX) / centerX) * 2.5;

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', function () {
        card.style.transform = '';
      });
    });
  }

  // ==========================================================================
  // 8. MAGNETIC HOVER PULL ON PRIMARY BUTTONS
  // ==========================================================================
  function initMagnetic() {
    if (!isFinePointer || prefersReducedMotion) return;

    const magneticButtons = document.querySelectorAll('.btn-primary');

    magneticButtons.forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const pullX = (x / (rect.width / 2)) * 5; // max 5px pull
        const pullY = (y / (rect.height / 2)) * 5;

        btn.style.transform = `translate3d(${pullX.toFixed(1)}px, ${pullY.toFixed(1)}px, 0)`;
      });

      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  // ==========================================================================
  // 9. SKILLS GRID FLIP FILTERING TRANSITION
  // ==========================================================================
  function initSkillFilter() {
    const tabs = document.querySelectorAll('.skill-tab');
    const cards = document.querySelectorAll('.skill-card');
    if (!tabs.length || !cards.length) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('active'); });
        tab.classList.add('active');

        const filter = tab.getAttribute('data-filter');

        cards.forEach(function (card) {
          const category = card.getAttribute('data-category');
          const isMatch = (filter === 'all' || category === filter);

          if (isMatch) {
            card.classList.remove('hidden');
            if (!prefersReducedMotion) {
              card.style.opacity = '0';
              card.style.transform = 'scale(0.95) translateY(8px)';
              setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = '';
              }, 40);
            }
          } else {
            card.classList.add('hidden');
          }
        });
      });
    });
  }

  // ==========================================================================
  // 10. TYPEWRITER LINE REVEAL FOR WORKFLOW TERMINAL
  // ==========================================================================
  function initTerminalTypewriter() {
    if (prefersReducedMotion) return;

    const mockTerminal = document.querySelector('.mock-terminal');
    if (!mockTerminal) return;

    const terminalLines = mockTerminal.querySelectorAll('.terminal-chat-bubble, .terminal-agent-step');
    terminalLines.forEach(function (line) {
      line.style.opacity = '0';
      line.style.transform = 'translateY(8px)';
      line.style.transition = 'opacity 350ms ease-out, transform 350ms ease-out';
    });

    const observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          terminalLines.forEach(function (line, index) {
            setTimeout(function () {
              line.style.opacity = '1';
              line.style.transform = 'translateY(0)';
            }, index * 180);
          });
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.25 });

    observer.observe(mockTerminal);
  }

  // ==========================================================================
  // 10b. PROJECT INTERACTIVE SHOWCASE SLIDESHOWS
  // ==========================================================================
  function initProjectSlideshows() {
    const slideshows = document.querySelectorAll('.project-slideshow');
    if (!slideshows.length) return;

    slideshows.forEach(function (container) {
      const slides = container.querySelectorAll('.slide-item');
      const dots = container.querySelectorAll('.dot-btn');
      const prevBtn = container.querySelector('.prev-btn');
      const nextBtn = container.querySelector('.next-btn');
      const counter = container.querySelector('.current-slide');
      if (!slides.length) return;

      let currentIndex = 0;
      let timer = null;
      const total = slides.length;

      function goToSlide(index) {
        currentIndex = (index + total) % total;

        slides.forEach(function (slide, i) {
          if (i === currentIndex) {
            slide.classList.add('active');
          } else {
            slide.classList.remove('active');
          }
        });

        dots.forEach(function (dot, i) {
          if (i === currentIndex) {
            dot.classList.add('active');
          } else {
            dot.classList.remove('active');
          }
        });

        if (counter) {
          counter.textContent = currentIndex + 1;
        }
      }

      function nextSlide() {
        goToSlide(currentIndex + 1);
      }

      function prevSlide() {
        goToSlide(currentIndex - 1);
      }

      function startTimer() {
        stopTimer();
        timer = setInterval(nextSlide, 4500);
      }

      function stopTimer() {
        if (timer) {
          clearInterval(timer);
          timer = null;
        }
      }

      if (nextBtn) {
        nextBtn.addEventListener('click', function (e) {
          e.preventDefault();
          nextSlide();
          startTimer();
        });
      }

      if (prevBtn) {
        prevBtn.addEventListener('click', function (e) {
          e.preventDefault();
          prevSlide();
          startTimer();
        });
      }

      dots.forEach(function (dot) {
        dot.addEventListener('click', function (e) {
          e.preventDefault();
          const idx = parseInt(dot.getAttribute('data-index'), 10);
          if (!isNaN(idx)) {
            goToSlide(idx);
            startTimer();
          }
        });
      });

      // Pause on hover
      container.addEventListener('mouseenter', stopTimer);
      container.addEventListener('mouseleave', startTimer);

      // Touch swipe support
      let touchStartX = 0;
      container.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches.length > 0) {
          touchStartX = e.touches[0].clientX;
        }
        stopTimer();
      }, { passive: true });

      container.addEventListener('touchend', function (e) {
        if (e.changedTouches && e.changedTouches.length > 0) {
          const touchEndX = e.changedTouches[0].clientX;
          const diff = touchStartX - touchEndX;
          if (Math.abs(diff) > 40) {
            if (diff > 0) {
              nextSlide();
            } else {
              prevSlide();
            }
          }
        }
        startTimer();
      }, { passive: true });

      // Keyboard navigation
      container.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          prevSlide();
          startTimer();
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          nextSlide();
          startTimer();
        }
      });

      // Start automatic playback
      startTimer();
    });
  }

  // ==========================================================================
  // 11. ACTIVE NAVIGATION LINK ON SCROLL
  // ==========================================================================
  function initActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');

    function updateActive() {
      const scrollPos = window.scrollY + 120;
      sections.forEach(function (section) {
        const top = section.offsetTop;
        const height = section.offsetHeight;
        const id = section.getAttribute('id');

        if (scrollPos >= top && scrollPos < top + height) {
          navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('active');
            }
          });
        }
      });
    }

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
  }

  // ==========================================================================
  // 12. MOBILE NAVIGATION MENU
  // ==========================================================================
  function initMobileNav() {
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        navMenu.classList.toggle('open');
      });

      navMenu.querySelectorAll('.nav-link, .btn').forEach(function (link) {
        link.addEventListener('click', function () {
          navMenu.classList.remove('open');
        });
      });

      document.addEventListener('click', function (e) {
        if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
          navMenu.classList.remove('open');
        }
      });
    }
  }

  // ==========================================================================
  // 13. TOAST & COPY EMAIL
  // ==========================================================================
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    if (message) {
      toast.textContent = message;
    }

    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('show');
    }, 2800);
  }

  window.copyEmail = function () {
    const email = 'akhilkiu10@gmail.com';

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(function () {
        showToast('Email copied to clipboard!');
      }).catch(function () {
        fallbackCopyText(email);
      });
    } else {
      fallbackCopyText(email);
    }
  };

  function fallbackCopyText(text) {
    const tempInput = document.createElement('textarea');
    tempInput.value = text;
    tempInput.style.position = 'fixed';
    tempInput.style.left = '-9999px';
    document.body.appendChild(tempInput);
    tempInput.focus();
    tempInput.select();

    try {
      document.execCommand('copy');
      showToast('Email copied to clipboard!');
    } catch (err) {
      showToast('Failed to copy. Email: ' + text);
    }
    document.body.removeChild(tempInput);
  }

  // ==========================================================================
  // 14. CONTACT FORM SUBMISSION FEEDBACK
  // ==========================================================================
  window.handleFormSubmit = function (e) {
    e.preventDefault();
    const form = document.getElementById('contact-form');
    if (!form) return;

    const name = document.getElementById('name') ? document.getElementById('name').value.trim() : '';
    const email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
    const message = document.getElementById('message') ? document.getElementById('message').value.trim() : '';

    if (!name || !email || !message) {
      showToast('Please fill out all required fields.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerHTML : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending message...</span>';
    }

    setTimeout(function () {
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Message Sent! ✓</span>';
      }
      showToast(`Thank you ${name}! Your message was received.`);
      form.reset();

      setTimeout(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }, 3200);
    }, 600);
  };

  // ==========================================================================
  // 15. ARCHITECTURE MODAL
  // ==========================================================================
  const modalData = {
    'shopping-agent': {
      title: 'Shopping Agent — Autonomous Multi-Modal Architecture',
      badge: 'Agentic AI • Vision LLM • LangChain',
      content: `
        <div class="modal-project-content">
          <p style="font-size: 1.05rem; color: var(--mocha); line-height: 1.7; margin-bottom: 22px;">
            An intelligent e-commerce agent combining <strong>Groq-accelerated Vision LLMs</strong>, <strong>LangChain tool-calling loops</strong>, and <strong>transactional guardrails</strong> for visual product search and verified order placement.
          </p>

          <h4 style="margin: 20px 0 10px; color: var(--caramel); font-size: 1.1rem; font-family: var(--font-display);">Pipeline Flow &amp; Decision Loop</h4>
          <ol style="padding-left: 20px; line-height: 1.75; color: var(--mocha); margin-bottom: 24px;">
            <li><strong>Multi-Modal Input:</strong> Customer submits a text query or uploads a product photo (e.g. honey jar, organic oats).</li>
            <li><strong>Vision Attribute Extraction:</strong> Groq/Qwen vision model extracts structured parameters (item type, brand, organic tag, volume) into JSON format.</li>
            <li><strong>ReAct Reasoning Loop:</strong> LangChain autonomous agent evaluates available tools and invokes appropriate methods sequentially without rigid scripts.</li>
            <li><strong>Safe SQL Tool Execution:</strong> Parameterized SQLite search queries against 100+ inventory items with pattern matching.</li>
            <li><strong>Rating &amp; Sentiment Check:</strong> Automated review verification querying customer feedback metrics.</li>
            <li><strong>Transactional Guardrail:</strong> Checkout flow verifies product ID existence and prevents LLM purchase hallucination.</li>
          </ol>

          <h4 style="margin: 20px 0 12px; color: var(--caramel); font-size: 1.1rem; font-family: var(--font-display);">Key Architecture Components</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; margin-bottom: 24px;">
            <div style="background: var(--cream-100); border: 1px solid var(--cream-300); padding: 16px; border-radius: var(--radius-sm);">
              <div style="font-weight: 700; color: var(--espresso); margin-bottom: 4px;">Vision Parser</div>
              <div style="font-size: 0.85rem; color: var(--mocha);">Extracts structured JSON specs from raw user images</div>
            </div>
            <div style="background: var(--cream-100); border: 1px solid var(--cream-300); padding: 16px; border-radius: var(--radius-sm);">
              <div style="font-weight: 700; color: var(--espresso); margin-bottom: 4px;">LangChain Agent</div>
              <div style="font-size: 0.85rem; color: var(--mocha);">Multi-turn memory with dynamic tool calling</div>
            </div>
            <div style="background: var(--cream-100); border: 1px solid var(--cream-300); padding: 16px; border-radius: var(--radius-sm);">
              <div style="font-weight: 700; color: var(--espresso); margin-bottom: 4px;">SQLite Engine</div>
              <div style="font-size: 0.85rem; color: var(--mocha);">Parametric queries preventing SQL injection</div>
            </div>
          </div>

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <a href="https://github.com/AkhilYeddu/Project_Shopping_Agent" target="_blank" class="btn btn-primary btn-sm">
              <span>View Source on GitHub</span>
            </a>
            <button class="btn btn-outline btn-sm" onclick="closeProjectModal()">
              <span>Close Deep-Dive</span>
            </button>
          </div>
        </div>
      `
    }
  };

  window.openProjectModal = function (projectId) {
    const modalBackdrop = document.getElementById('project-modal');
    const modalContent = document.getElementById('modal-content');
    if (!modalBackdrop || !modalContent) return;

    const data = modalData[projectId] || {
      title: 'Project Architecture',
      badge: 'Architecture Overview',
      content: '<p>Project architectural details coming soon.</p>'
    };

    modalContent.innerHTML = `
      <div style="margin-bottom: 18px;">
        <span class="badge-pill" style="margin-bottom: 8px;">${data.badge}</span>
        <h3 style="font-size: 1.5rem; font-weight: 700; color: var(--espresso); margin-top: 6px; font-family: var(--font-display);">${data.title}</h3>
      </div>
      ${data.content}
    `;

    modalBackdrop.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  window.closeProjectModal = function () {
    const modalBackdrop = document.getElementById('project-modal');
    if (!modalBackdrop) return;
    modalBackdrop.classList.remove('open');
    document.body.style.overflow = '';
  };

  // ==========================================================================
  // INITIALIZATION ON DOM READY
  // ==========================================================================
  document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initScrollProgress();
    initScrollNav();
    initCursor();
    initIntroScreen();
    initScrollReveals();
    initTilt();
    initMagnetic();
    initSkillFilter();
    initTerminalTypewriter();
    initProjectSlideshows();
    initActiveNav();
    initMobileNav();

    // Modal click outside & escape key
    const modalBackdrop = document.getElementById('project-modal');
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) {
          window.closeProjectModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        window.closeProjectModal();
      }
    });
  });
})();
