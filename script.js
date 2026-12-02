(() => {
  'use strict';

  /* --- 1. Color Scheme / Appearance Manager --- */
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const themeButtons = document.querySelectorAll('.theme-option');
  const systemThemeNote = document.getElementById('system-theme-note');
  const osDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');

  function getSavedScheme() {
    try {
      const value = localStorage.getItem('color-scheme');
      return value === 'light' || value === 'dark' ? value : 'system';
    } catch {
      return 'system';
    }
  }

  function applyScheme(choice, persist = true) {
    const resolvedMeta = choice === 'system' ? 'light dark' : choice;
    if (metaScheme) {
      metaScheme.content = resolvedMeta;
    }

    if (persist) {
      try {
        if (choice === 'system') {
          localStorage.removeItem('color-scheme');
        } else {
          localStorage.setItem('color-scheme', choice);
        }
      } catch {
        // Ignore storage errors
      }
    }

    themeButtons.forEach((btn) => {
      const isSelected = btn.dataset.themeValue === choice;
      btn.setAttribute('aria-checked', String(isSelected));
    });
  }

  function updateSystemNote() {
    if (systemThemeNote) {
      systemThemeNote.textContent = osDarkQuery.matches ? 'Currently dark' : 'Currently light';
    }
  }

  updateSystemNote();
  applyScheme(getSavedScheme(), false);

  osDarkQuery.addEventListener('change', updateSystemNote);

  themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const choice = btn.dataset.themeValue || 'system';
      applyScheme(choice, true);
    });
  });

  window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
      applyScheme(getSavedScheme(), false);
    }
  });

  /* --- 2. Mobile Navigation Popover Auto-Close --- */
  const mobilePopover = document.getElementById('mobile-nav-popover');
  if (mobilePopover) {
    mobilePopover.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        if (typeof mobilePopover.hidePopover === 'function') {
          mobilePopover.hidePopover();
        }
      });
    });
  }

  /* --- 3. Skills Category Filter & Role-Fit Explorer --- */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const skillCards = document.querySelectorAll('.skill-card');
  const roleSelect = document.getElementById('role-fit-select');
  const roleSummary = document.getElementById('role-fit-summary');

  const ROLE_DESCRIPTIONS = {
    'ai-ops': 'Highlighting 6 core skills aligned with AI Tools & Digital Support — combining AI curiosity, computing basics, and problem solving.',
    content: 'Highlighting 6 core skills aligned with Social Media & Content Assistant roles — blending creativity, presentation, and digital content skills.',
    office: 'Highlighting 7 core skills aligned with Computer & Office Operations — pairing time management, teamwork, and reliable computer fluency.'
  };

  let activeCategory = 'all';
  let activeRole = 'none';

  function refreshSkillsView() {
    skillCards.forEach((card) => {
      const categoryMatch = activeCategory === 'all' || card.dataset.category === activeCategory;
      card.hidden = !categoryMatch;

      const roles = (card.dataset.roles || '').split(' ');
      const fitTag = card.querySelector('.skill-fit-tag');

      if (activeRole === 'none') {
        card.classList.remove('is-dimmed', 'is-role-match');
        if (fitTag) fitTag.hidden = true;
      } else {
        const isMatch = roles.includes(activeRole);
        card.classList.toggle('is-role-match', isMatch);
        card.classList.toggle('is-dimmed', !isMatch);
        if (fitTag) fitTag.hidden = !isMatch;
      }
    });

    if (roleSummary) {
      if (activeRole === 'none' || !ROLE_DESCRIPTIONS[activeRole]) {
        roleSummary.hidden = true;
        roleSummary.textContent = '';
      } else {
        roleSummary.hidden = false;
        roleSummary.textContent = ROLE_DESCRIPTIONS[activeRole];
      }
    }
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.filter || 'all';
      filterButtons.forEach((other) => {
        const selected = other === btn;
        other.classList.toggle('is-active', selected);
        other.setAttribute('aria-pressed', String(selected));
      });
      refreshSkillsView();
    });
  });

  if (roleSelect) {
    roleSelect.addEventListener('change', () => {
      activeRole = roleSelect.value;
      refreshSkillsView();
    });
  }

  /* --- 4. One-Click Copy Contact Info --- */
  const copyButtons = document.querySelectorAll('.copy-btn');
  const copyStatus = document.getElementById('copy-status');
  let copyTimer = null;

  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const value = btn.dataset.copy || '';
      if (!value) return;

      try {
        await navigator.clipboard.writeText(value);
        const originalText = btn.textContent;
        btn.textContent = 'Copied';
        if (copyStatus) {
          copyStatus.textContent = `Copied "${value}" to clipboard.`;
        }
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => {
          btn.textContent = originalText;
          if (copyStatus) copyStatus.textContent = '';
        }, 2400);
      } catch {
        if (copyStatus) {
          copyStatus.textContent = `Please copy manually: ${value}`;
        }
      }
    });
  });

  /* --- 5. Contact Form -> Mailto Composer --- */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameInput = document.getElementById('sender-name');
      const emailInput = document.getElementById('sender-email');
      const msgInput = document.getElementById('sender-message');

      const fields = [nameInput, emailInput, msgInput];
      let firstInvalid = null;

      fields.forEach((field) => {
        const valid = field.checkValidity() && field.value.trim().length > 0;
        field.setAttribute('aria-invalid', String(!valid));
        if (!valid && !firstInvalid) {
          firstInvalid = field;
        }
      });

      if (firstInvalid) {
        if (formFeedback) {
          formFeedback.textContent = 'Please complete all fields with a valid email address.';
        }
        firstInvalid.focus();
        return;
      }

      const senderName = nameInput.value.trim();
      const senderEmail = emailInput.value.trim();
      const senderMsg = msgInput.value.trim();

      const subject = encodeURIComponent(`Opportunity / Message from ${senderName}`);
      const body = encodeURIComponent(
        `Hi Sudha,\n\n${senderMsg}\n\nBest regards,\n${senderName}\n(${senderEmail})`
      );

      if (formFeedback) {
        formFeedback.textContent = 'Opening your email app with your drafted message...';
      }

      window.location.href = `mailto:s34272461@gmail.com?subject=${subject}&body=${body}`;
    });

    contactForm.querySelectorAll('input, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.getAttribute('aria-invalid') === 'true' && field.checkValidity()) {
          field.setAttribute('aria-invalid', 'false');
        }
      });
    });
  }

  /* --- 6. Resume Native <dialog> Modal & Print --- */
  const resumeDialog = document.getElementById('resume-dialog');
  const openResumeTriggers = [
    document.getElementById('open-resume-btn'),
    document.getElementById('hero-resume-btn'),
    document.getElementById('footer-resume-btn')
  ].filter(Boolean);
  const printResumeBtn = document.getElementById('print-resume-btn');

  openResumeTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      if (resumeDialog && typeof resumeDialog.showModal === 'function') {
        resumeDialog.showModal();
      }
    });
  });

  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  /* --- 7. Scroll Reveal Fallback (Only if native view() timeline is unsupported) --- */
  const supportsViewTimeline =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
  const prefersMotion = window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

  if (!supportsViewTimeline && prefersMotion && 'IntersectionObserver' in window) {
    const revealNodes = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-fallback-hidden');
            entry.target.classList.add('is-fallback-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealNodes.forEach((node) => {
      node.classList.add('is-fallback-hidden');
      observer.observe(node);
    });
  }

  /* --- 8. Quantum Orbit: Polarity Reactor --- */
  const orbitCanvas = document.getElementById('orbit-canvas');
  const orbitStartBtn = document.getElementById('orbit-start-btn');
  const orbitPauseBtn = document.getElementById('orbit-pause-btn');
  const orbitFlipBtn = document.getElementById('orbit-flip-btn');
  const orbitLeftBtn = document.getElementById('orbit-left-btn');
  const orbitRightBtn = document.getElementById('orbit-right-btn');
  const orbitScoreEl = document.getElementById('orbit-score');
  const orbitBestEl = document.getElementById('orbit-best');
  const orbitWaveEl = document.getElementById('orbit-wave');
  const orbitComboEl = document.getElementById('orbit-combo');
  const orbitLivesEl = document.getElementById('orbit-lives');
  const orbitFusionBar = document.getElementById('orbit-fusion-bar');
  const orbitFusionLabel = document.getElementById('orbit-fusion-label');
  const orbitStatusEl = document.getElementById('orbit-status');

  if (
    orbitCanvas &&
    orbitStartBtn &&
    orbitPauseBtn &&
    orbitFlipBtn &&
    orbitScoreEl &&
    orbitBestEl &&
    orbitWaveEl &&
    orbitComboEl &&
    orbitLivesEl &&
    orbitFusionBar &&
    orbitFusionLabel &&
    orbitStatusEl
  ) {
    const ctx = orbitCanvas.getContext('2d');
    const LOGICAL_SIZE = 440;
    const CENTER = LOGICAL_SIZE / 2;
    const CORE_RADIUS = 30;
    const SHIELD_RADIUS = 84;
    const SHIELD_HALF_SPAN = 0.56;
    const SPAWN_RADIUS = 232;
    const BEST_KEY = 'sudha-quantum-orbit-best';
    const reduceMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let score = 0;
    let bestScore = 0;
    let wave = 1;
    let clearedInWave = 0;
    let combo = 1;
    let lives = 3;
    let fusion = 0;
    let overdriveTime = 0;
    let shieldAngle = -Math.PI / 2;
    let polarity = 'catch'; // 'catch' | 'deflect'
    let isRunning = false;
    let isPaused = false;
    let rafId = null;
    let lastTimestamp = 0;
    let spawnTimer = 0;
    let corePulse = 0;
    let damageFlash = 0;
    let particles = [];
    let sparks = [];
    let shockwaves = [];
    let holdLeft = false;
    let holdRight = false;

    try {
      bestScore = Number.parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0;
    } catch {
      bestScore = 0;
    }

    function syncCanvasResolution() {
      if (!ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      orbitCanvas.width = LOGICAL_SIZE * dpr;
      orbitCanvas.height = LOGICAL_SIZE * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function isDarkActive() {
      const content = metaScheme ? metaScheme.content : 'light dark';
      if (content === 'dark') return true;
      if (content === 'light') return false;
      return osDarkQuery.matches;
    }

    function normalizeAngle(rad) {
      let a = rad % (Math.PI * 2);
      if (a > Math.PI) a -= Math.PI * 2;
      if (a <= -Math.PI) a += Math.PI * 2;
      return a;
    }

    function angleDiff(a, b) {
      return Math.abs(normalizeAngle(a - b));
    }

    function updateHud() {
      orbitScoreEl.textContent = String(score);
      orbitBestEl.textContent = String(bestScore);
      orbitWaveEl.textContent = String(wave);
      orbitComboEl.textContent = `×${combo}`;
      orbitLivesEl.textContent = `${lives} / 3`;

      const pct = overdriveTime > 0 ? Math.round((overdriveTime / 6) * 100) : Math.round(fusion);
      orbitFusionBar.value = pct;
      orbitFusionLabel.textContent = overdriveTime > 0 ? `OVERDRIVE ${Math.ceil(overdriveTime)}s` : `${pct}%`;

      orbitFlipBtn.classList.toggle('is-catch', polarity === 'catch');
      orbitFlipBtn.classList.toggle('is-deflect', polarity === 'deflect');
      orbitFlipBtn.setAttribute('aria-pressed', String(polarity === 'deflect'));
      orbitFlipBtn.textContent = polarity === 'catch' ? 'Mode: CATCH' : 'Mode: DEFLECT';
    }

    function saveBestScore() {
      if (score > bestScore) {
        bestScore = score;
        try {
          localStorage.setItem(BEST_KEY, String(bestScore));
        } catch {
          // Ignore storage errors
        }
      }
    }

    function addSparks(x, y, color, count = 10) {
      if (reduceMotionQuery.matches) return;
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const speed = 45 + Math.random() * 95;
        sparks.push({
          x,
          y,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          radius: 2 + Math.random() * 2
        });
      }
    }

    function addShockwave(radius, color) {
      if (reduceMotionQuery.matches) return;
      shockwaves.push({
        radius,
        maxRadius: radius + 46,
        alpha: 0.75,
        color
      });
    }

    function spawnParticle() {
      const glitchChance = Math.min(0.48, 0.24 + (wave - 1) * 0.045);
      const isGlitch = Math.random() < glitchChance;
      const baseSpeed = 58 + Math.min(95, (wave - 1) * 11) + Math.random() * 18;
      const spiralDrift = wave >= 2 ? (Math.random() - 0.5) * Math.min(0.85, (wave - 1) * 0.16) : 0;

      particles.push({
        kind: isGlitch ? 'glitch' : 'orb',
        angle: normalizeAngle(Math.random() * Math.PI * 2),
        radius: SPAWN_RADIUS,
        speed: baseSpeed,
        angularVel: spiralDrift,
        bounced: false
      });
    }

    function flipPolarity() {
      polarity = polarity === 'catch' ? 'deflect' : 'catch';
      updateHud();
    }

    function triggerOverdrive() {
      fusion = 0;
      overdriveTime = 6.0;
      addShockwave(SHIELD_RADIUS, '#f59e0b');
      orbitStatusEl.textContent = 'Fusion Overdrive active! 360° golden barrier engaged for 6 seconds!';
    }

    function advanceWave() {
      clearedInWave += 1;
      if (clearedInWave >= 8) {
        clearedInWave = 0;
        wave += 1;
        addShockwave(CORE_RADIUS + 6, '#3b82f6');
        orbitStatusEl.textContent = `Wave ${wave} reached — particle velocity increased!`;
      }
    }

    function endMission() {
      isRunning = false;
      isPaused = false;
      saveBestScore();
      updateHud();
      orbitPauseBtn.disabled = true;
      orbitPauseBtn.textContent = 'Pause';
      orbitStartBtn.textContent = 'Play Again';
      orbitStatusEl.textContent = `Core depleted! Final Score: ${score} (Best: ${bestScore}). Press Play Again for another run.`;
    }

    function startMission() {
      score = 0;
      wave = 1;
      clearedInWave = 0;
      combo = 1;
      lives = 3;
      fusion = 0;
      overdriveTime = 0;
      polarity = 'catch';
      shieldAngle = -Math.PI / 2;
      particles = [];
      sparks = [];
      shockwaves = [];
      spawnTimer = 0.35;
      corePulse = 0;
      damageFlash = 0;
      isRunning = true;
      isPaused = false;
      orbitStartBtn.textContent = 'Restart';
      orbitPauseBtn.disabled = false;
      orbitPauseBtn.textContent = 'Pause';
      orbitStatusEl.textContent = 'Mission live! Catch green circles (●) and deflect red diamonds (◆).';
      updateHud();
      spawnParticle();

      lastTimestamp = performance.now();
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(gameLoop);
    }

    function toggleMissionPause() {
      if (!isRunning) return;
      isPaused = !isPaused;
      orbitPauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
      orbitStatusEl.textContent = isPaused ? 'Mission paused.' : 'Mission resumed!';
      if (!isPaused) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function updateSimulation(dt) {
      const rotateSpeed = 4.3;
      if (holdLeft) shieldAngle = normalizeAngle(shieldAngle - rotateSpeed * dt);
      if (holdRight) shieldAngle = normalizeAngle(shieldAngle + rotateSpeed * dt);

      if (overdriveTime > 0) {
        overdriveTime = Math.max(0, overdriveTime - dt);
        if (overdriveTime === 0) {
          orbitStatusEl.textContent = `Overdrive ended — back on Wave ${wave}.`;
        }
      }

      corePulse = Math.max(0, corePulse - dt * 2.5);
      damageFlash = Math.max(0, damageFlash - dt * 2.4);

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnParticle();
        const minInterval = Math.max(0.55, 1.35 - (wave - 1) * 0.1);
        spawnTimer = minInterval + Math.random() * 0.35;
      }

      const nextParticles = [];
      for (const p of particles) {
        if (p.bounced) {
          p.radius += p.speed * 2.2 * dt;
          if (p.radius < SPAWN_RADIUS + 20) {
            nextParticles.push(p);
          }
          continue;
        }

        const prevRadius = p.radius;
        p.radius -= p.speed * dt;
        p.angle = normalizeAngle(p.angle + p.angularVel * dt);

        // Check orbital shield interception
        const crossedShield =
          prevRadius >= SHIELD_RADIUS - 10 &&
          p.radius <= SHIELD_RADIUS + 10;

        if (crossedShield) {
          const hitArc = overdriveTime > 0 || angleDiff(p.angle, shieldAngle) <= SHIELD_HALF_SPAN;
          if (hitArc) {
            const px = CENTER + Math.cos(p.angle) * SHIELD_RADIUS;
            const py = CENTER + Math.sin(p.angle) * SHIELD_RADIUS;

            if (overdriveTime > 0) {
              score += 25;
              saveBestScore();
              addSparks(px, py, '#f59e0b', 12);
              advanceWave();
              continue;
            }

            if (p.kind === 'orb') {
              if (polarity === 'catch') {
                score += 10 * combo;
                combo = Math.min(5, combo + 1);
                fusion = Math.min(100, fusion + 17);
                corePulse = 1;
                addSparks(px, py, '#22c55e', 12);
                saveBestScore();
                advanceWave();
                if (fusion >= 100) triggerOverdrive();
                continue;
              } else {
                // Bounced positive orb harmlessly in Deflect mode
                p.bounced = true;
                score += 2;
                addSparks(px, py, '#94a3b8', 6);
                nextParticles.push(p);
                continue;
              }
            } else {
              // Glitch Spike
              if (polarity === 'deflect') {
                p.bounced = true;
                score += 15 * combo;
                combo = Math.min(5, combo + 1);
                fusion = Math.min(100, fusion + 14);
                addSparks(px, py, '#f59e0b', 12);
                addShockwave(SHIELD_RADIUS, '#f59e0b');
                saveBestScore();
                advanceWave();
                if (fusion >= 100) triggerOverdrive();
                nextParticles.push(p);
                continue;
              } else {
                // Caught a glitch in Catch mode -> Core takes damage!
                lives = Math.max(0, lives - 1);
                combo = 1;
                damageFlash = 1;
                addSparks(px, py, '#ef4444', 14);
                orbitStatusEl.textContent = 'Glitch hit in CATCH mode! Flip to DEFLECT for red diamonds.';
                if (lives === 0) {
                  endMission();
                  return;
                }
                continue;
              }
            }
          }
        }

        // Check core collision
        if (p.radius <= CORE_RADIUS + 4) {
          const cx = CENTER + Math.cos(p.angle) * CORE_RADIUS;
          const cy = CENTER + Math.sin(p.angle) * CORE_RADIUS;
          if (p.kind === 'glitch') {
            lives = Math.max(0, lives - 1);
            combo = 1;
            damageFlash = 1;
            addSparks(cx, cy, '#ef4444', 14);
            orbitStatusEl.textContent = 'Core breached by a Glitch Spike!';
            if (lives === 0) {
              endMission();
              return;
            }
          } else {
            // Missed Energy Orb resets combo softly
            if (combo > 1) combo = 1;
            addSparks(cx, cy, '#64748b', 6);
          }
          continue;
        }

        nextParticles.push(p);
      }
      particles = nextParticles;

      sparks = sparks.filter((s) => {
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        return s.life > 0;
      });

      shockwaves = shockwaves.filter((w) => {
        w.radius += 110 * dt;
        w.alpha -= 1.4 * dt;
        return w.alpha > 0 && w.radius < w.maxRadius;
      });

      updateHud();
    }

    function drawArena() {
      if (!ctx) return;
      const dark = isDarkActive();
      const bg = dark ? '#0b1424' : '#f4f7fe';
      const ringColor = dark ? 'rgba(147, 197, 253, 0.16)' : 'rgba(23, 58, 96, 0.13)';
      const coreColor = damageFlash > 0.15
        ? '#ef4444'
        : overdriveTime > 0
          ? '#f59e0b'
          : dark
            ? '#60a5fa'
            : '#173a60';

      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, LOGICAL_SIZE, LOGICAL_SIZE);

      // Subtle concentric lab rings
      [SHIELD_RADIUS, 136, 188].forEach((r, idx) => {
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = idx === 0 ? 1.5 : 1;
        ctx.setLineDash(idx === 0 ? [] : [4, 6]);
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, r, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // Shockwaves
      shockwaves.forEach((w) => {
        ctx.strokeStyle = w.color;
        ctx.globalAlpha = Math.max(0, w.alpha);
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, w.radius, 0, Math.PI * 2);
        ctx.stroke();
      });
      ctx.globalAlpha = 1;

      // Central Nucleus
      const nucleusRadius = CORE_RADIUS + corePulse * 4;
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, nucleusRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = dark ? '#081221' : '#ffffff';
      ctx.font = '700 11px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const coreLabel = overdriveTime > 0 ? 'FUSION' : polarity === 'catch' ? 'CATCH' : 'DEFLECT';
      ctx.fillText(coreLabel, CENTER, CENTER);

      // Orbital Shield Arc
      const shieldColor = overdriveTime > 0
        ? '#f59e0b'
        : polarity === 'catch'
          ? (dark ? '#4ade80' : '#15803d')
          : (dark ? '#fbbf24' : '#b45309');

      ctx.strokeStyle = shieldColor;
      ctx.lineCap = 'round';
      ctx.lineWidth = overdriveTime > 0 ? 9 : 10;

      if (overdriveTime > 0) {
        ctx.beginPath();
        ctx.arc(CENTER, CENTER, SHIELD_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        if (polarity === 'deflect') {
          ctx.setLineDash([10, 6]);
        }
        ctx.beginPath();
        ctx.arc(
          CENTER,
          CENTER,
          SHIELD_RADIUS,
          shieldAngle - SHIELD_HALF_SPAN,
          shieldAngle + SHIELD_HALF_SPAN
        );
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Particles (Circles for Orbs, Diamonds for Glitches)
      for (const p of particles) {
        const px = CENTER + Math.cos(p.angle) * p.radius;
        const py = CENTER + Math.sin(p.angle) * p.radius;

        if (p.kind === 'orb') {
          ctx.fillStyle = dark ? '#4ade80' : '#15803d';
          ctx.beginPath();
          ctx.arc(px, py, 8, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(px - 2, py - 2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(p.angle + Math.PI / 4);
          ctx.fillStyle = dark ? '#f87171' : '#dc2626';
          ctx.strokeStyle = dark ? '#fee2e2' : '#7f1d1d';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.rect(-7, -7, 14, 14);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      // Sparks
      sparks.forEach((s) => {
        ctx.fillStyle = s.color;
        ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function gameLoop(now) {
      if (!isRunning || isPaused) {
        drawArena();
        return;
      }
      const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
      lastTimestamp = now;
      updateSimulation(dt);
      drawArena();
      if (isRunning && !isPaused) {
        rafId = requestAnimationFrame(gameLoop);
      }
    }

    function aimAtPointer(clientX, clientY) {
      const rect = orbitCanvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * LOGICAL_SIZE;
      const y = ((clientY - rect.top) / rect.height) * LOGICAL_SIZE;
      shieldAngle = Math.atan2(y - CENTER, x - CENTER);
      if (!isRunning || isPaused) {
        drawArena();
      }
    }

    orbitCanvas.addEventListener('pointermove', (event) => {
      aimAtPointer(event.clientX, event.clientY);
    });

    orbitCanvas.addEventListener('pointerdown', (event) => {
      aimAtPointer(event.clientX, event.clientY);
      if (!isRunning) {
        startMission();
      } else if (!isPaused) {
        flipPolarity();
      }
    });

    orbitStartBtn.addEventListener('click', startMission);
    orbitPauseBtn.addEventListener('click', toggleMissionPause);
    orbitFlipBtn.addEventListener('click', () => {
      flipPolarity();
      if (!isRunning || isPaused) drawArena();
    });

    function bindHoldButton(btn, setter) {
      if (!btn) return;
      btn.addEventListener('pointerdown', () => setter(true));
      btn.addEventListener('pointerup', () => setter(false));
      btn.addEventListener('pointerleave', () => setter(false));
      btn.addEventListener('pointercancel', () => setter(false));
      btn.addEventListener('click', () => {
        // Single click fallback for keyboard/screen-reader activation
        shieldAngle = normalizeAngle(shieldAngle + (btn === orbitLeftBtn ? -0.35 : 0.35));
        if (!isRunning || isPaused) drawArena();
      });
    }

    bindHoldButton(orbitLeftBtn, (val) => { holdLeft = val; });
    bindHoldButton(orbitRightBtn, (val) => { holdRight = val; });

    document.addEventListener('keydown', (event) => {
      if (resumeDialog && resumeDialog.open) return;
      const tag = event.target && event.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        if (isRunning && !isPaused && event.key === 'ArrowLeft') event.preventDefault();
        holdLeft = true;
        if (!isRunning) {
          shieldAngle = normalizeAngle(shieldAngle - 0.25);
          drawArena();
        }
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        if (isRunning && !isPaused && event.key === 'ArrowRight') event.preventDefault();
        holdRight = true;
        if (!isRunning) {
          shieldAngle = normalizeAngle(shieldAngle + 0.25);
          drawArena();
        }
      } else if (event.key === ' ' || event.key === 'f' || event.key === 'F') {
        if (isRunning && !isPaused) {
          event.preventDefault();
          flipPolarity();
        }
      } else if ((event.key === 'p' || event.key === 'P') && isRunning) {
        toggleMissionPause();
      }
    });

    document.addEventListener('keyup', (event) => {
      if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
        holdLeft = false;
      } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
        holdRight = false;
      }
    });

    themeButtons.forEach((btn) => btn.addEventListener('click', () => setTimeout(drawArena, 0)));
    osDarkQuery.addEventListener('change', drawArena);

    syncCanvasResolution();
    updateHud();
    drawArena();
  }
})();
