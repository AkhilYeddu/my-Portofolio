/**
 * Akhil Yeddu Portfolio - Main JavaScript
 * Handles Theme Toggling (Light / Dark), Mobile Menu, Skills Filter,
 * Modals, Email Copying, and Contact Form.
 */

(function () {
  'use strict';

  // ==========================================
  // 1. THEME TOGGLING (DARK / LIGHT MODE)
  // ==========================================
  const THEME_STORAGE_KEY = 'portfolio-theme';

  function getPreferredTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    // Check system preference
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
      return 'light';
    }
    return 'dark';
  }

  function applyTheme(theme) {
    if (theme === 'light') {
      if (document.body) {
        document.body.classList.remove('dark-theme');
        document.body.classList.add('light-theme');
      }
      document.documentElement.classList.remove('dark-theme');
      document.documentElement.classList.add('light-theme');
    } else {
      if (document.body) {
        document.body.classList.remove('light-theme');
        document.body.classList.add('dark-theme');
      }
      document.documentElement.classList.remove('light-theme');
      document.documentElement.classList.add('dark-theme');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {}
  }

  // Initialize theme immediately
  const initialTheme = getPreferredTheme();
  applyTheme(initialTheme);

  // Wire up theme toggle button
  document.addEventListener('DOMContentLoaded', function () {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', function () {
        const currentTheme = document.body.classList.contains('light-theme') ? 'light' : 'dark';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        applyTheme(newTheme);
      });
    }

    // Listen to OS theme changes if user has not set preference manually
    if (window.matchMedia) {
      window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
        if (!localStorage.getItem(THEME_STORAGE_KEY)) {
          applyTheme(e.matches ? 'dark' : 'light');
        }
      });
    }

    // ==========================================
    // 2. MOBILE NAVIGATION MENU
    // ==========================================
    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');

    if (mobileToggle && navMenu) {
      mobileToggle.addEventListener('click', function (e) {
        e.stopPropagation();
        navMenu.classList.toggle('open');
      });

      // Close mobile menu when clicking a link
      navMenu.querySelectorAll('.nav-link, .btn').forEach(function (link) {
        link.addEventListener('click', function () {
          navMenu.classList.remove('open');
        });
      });

      // Close when clicking outside
      document.addEventListener('click', function (e) {
        if (!navMenu.contains(e.target) && !mobileToggle.contains(e.target)) {
          navMenu.classList.remove('open');
        }
      });
    }

    // ==========================================
    // 3. SKILLS CATEGORY FILTERING
    // ==========================================
    const skillTabs = document.querySelectorAll('.skill-tab');
    const skillCards = document.querySelectorAll('.skill-card');

    if (skillTabs.length > 0 && skillCards.length > 0) {
      skillTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          skillTabs.forEach(function (t) { t.classList.remove('active'); });
          tab.classList.add('active');

          const filter = tab.getAttribute('data-filter');

          skillCards.forEach(function (card) {
            const category = card.getAttribute('data-category');
            if (filter === 'all' || category === filter) {
              card.classList.remove('hidden');
            } else {
              card.classList.add('hidden');
            }
          });
        });
      });
    }

    // ==========================================
    // 4. ACTIVE NAVIGATION LINK ON SCROLL
    // ==========================================
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-menu .nav-link');

    function highlightNavOnScroll() {
      const scrollPos = window.scrollY + 100;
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

    window.addEventListener('scroll', highlightNavOnScroll, { passive: true });
    highlightNavOnScroll();
  });

  // ==========================================
  // 5. TOAST NOTIFICATION & COPY EMAIL
  // ==========================================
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

  // ==========================================
  // 6. CONTACT FORM SUBMISSION
  // ==========================================
  window.handleFormSubmit = function (e) {
    e.preventDefault();
    const form = document.getElementById('contact-form');
    if (!form) return;

    const name = document.getElementById('name') ? document.getElementById('name').value.trim() : '';
    const email = document.getElementById('email') ? document.getElementById('email').value.trim() : '';
    const subject = document.getElementById('subject') ? document.getElementById('subject').value.trim() : '';
    const message = document.getElementById('message') ? document.getElementById('message').value.trim() : '';

    if (!name || !email || !message) {
      showToast('Please fill out all required fields.');
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerHTML : '';

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Sending...</span>';
    }

    // Simulate sending with user feedback
    setTimeout(function () {
      if (submitBtn) {
        submitBtn.innerHTML = '<span>Message Sent! ✓</span>';
      }
      showToast(`Thank you ${name}! Your message has been received.`);
      form.reset();

      setTimeout(function () {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }
      }, 3000);
    }, 700);
  };

  // ==========================================
  // 7. ARCHITECTURE MODAL
  // ==========================================
  const modalData = {
    'shopping-agent': {
      title: 'Shopping Agent — Autonomous Multi-Modal Architecture',
      badge: 'Agentic AI • Vision LLM • LangChain',
      content: `
        <div class="modal-project-content">
          <p class="modal-lead">
            An intelligent e-commerce agent combining <strong>Groq-accelerated Vision LLMs</strong>, <strong>LangChain tool-calling loops</strong>, and <strong>transactional guardrails</strong> for multi-modal visual search and safe order placement.
          </p>

          <h4 style="margin: 20px 0 10px; color: var(--accent-cyan); font-size: 1.05rem;">Pipeline Flow &amp; Decision Loop</h4>
          <ol style="padding-left: 20px; line-height: 1.7; color: var(--text-secondary); margin-bottom: 20px;">
            <li><strong>Multi-Modal Input:</strong> Customer submits a text query or uploads a product photo (e.g. food ingredients, honey jars, oats).</li>
            <li><strong>Vision Attribute Extraction:</strong> Groq/Qwen vision model extracts structured parameters (item type, brand, organic tag, volume) into JSON format.</li>
            <li><strong>ReAct Reasoning Loop:</strong> LangChain autonomous agent evaluates available tools and invokes appropriate methods sequentially without rigid scripts.</li>
            <li><strong>Safe SQL Tool Execution:</strong> Parameterized SQLite search queries against 100+ inventory items with fuzzy pattern matching.</li>
            <li><strong>Rating &amp; Sentiment Check:</strong> Automated review verification querying customer feedback metrics.</li>
            <li><strong>Transactional Guardrail:</strong> Checkout flow verifies product ID existence and prevents LLM purchase hallucination.</li>
          </ol>

          <h4 style="margin: 20px 0 10px; color: var(--accent-indigo); font-size: 1.05rem;">Key Architecture Components</h4>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 22px;">
            <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--card-border); padding: 14px; border-radius: var(--radius-md);">
              <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">Vision Parser</div>
              <div style="font-size: 0.84rem; color: var(--text-secondary);">Extracts structured JSON specs from raw user images</div>
            </div>
            <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--card-border); padding: 14px; border-radius: var(--radius-md);">
              <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">LangChain Agent</div>
              <div style="font-size: 0.84rem; color: var(--text-secondary);">Multi-turn memory with dynamic tool calling</div>
            </div>
            <div style="background: rgba(255,255,255,0.03); border: 1px solid var(--card-border); padding: 14px; border-radius: var(--radius-md);">
              <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 4px;">SQLite Engine</div>
              <div style="font-size: 0.84rem; color: var(--text-secondary);">Parametric queries preventing SQL injection</div>
            </div>
          </div>

          <div style="display: flex; gap: 12px; flex-wrap: wrap;">
            <a href="https://github.com/AkhilYeddu/Project_Shopping_Agent" target="_blank" class="btn btn-primary btn-sm">
              <span>View Source on GitHub</span>
            </a>
            <button class="btn btn-outline btn-sm" onclick="closeProjectModal()">
              <span>Close</span>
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
      <div style="margin-bottom: 16px;">
        <span class="badge-pill" style="margin-bottom: 8px;">${data.badge}</span>
        <h3 style="font-size: 1.4rem; font-weight: 800; color: var(--text-primary); margin-top: 6px;">${data.title}</h3>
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

  // Close modal when clicking backdrop outside window
  document.addEventListener('DOMContentLoaded', function () {
    const modalBackdrop = document.getElementById('project-modal');
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (e) {
        if (e.target === modalBackdrop) {
          window.closeProjectModal();
        }
      });
    }

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        window.closeProjectModal();
      }
    });
  });
})();
