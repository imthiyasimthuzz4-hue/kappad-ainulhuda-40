/**
 * Kappad Ainul Huda 40th Anniversary & Hasani Sanad Convocation 2026
 * Sibaq-Style Parallax Engine, Autoplay Theme Track & Automated Cinematic Tour
 */

document.addEventListener('DOMContentLoaded', () => {

  /* ==========================================================================
     1. Preloader & Mobile-Optimized Instant Audio Launch
     ========================================================================== */
  const preloader = document.getElementById('preloader');
  const progressBar = document.getElementById('progressBar');
  const loaderPercent = document.getElementById('loaderPercent');
  const enterExperienceBtn = document.getElementById('enterExperienceBtn');

  let loadProgress = 0;
  let experienceStarted = false;

  const loadInterval = setInterval(() => {
    loadProgress += Math.floor(Math.random() * 8) + 5;
    if (loadProgress >= 100) {
      loadProgress = 100;
      clearInterval(loadInterval);

      if (progressBar) progressBar.style.width = '100%';
      if (loaderPercent) loaderPercent.textContent = '100%';

      if (enterExperienceBtn) {
        enterExperienceBtn.style.display = 'inline-flex';
      }
    } else {
      if (progressBar) progressBar.style.width = `${loadProgress}%`;
      if (loaderPercent) loaderPercent.textContent = `${loadProgress}%`;
    }
  }, 20);

  function launchExperience() {
    if (experienceStarted) return;
    experienceStarted = true;

    if (preloader) {
      preloader.classList.add('fade-out');
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 600);
    }

    // Direct invocation on user gesture unblocks audio smoothly.
    // Note: Theme song plays mandatorily at start; an announcement audio hook can precede it if added later.
    startThemeSong();

    // Start Smooth Automated Tour after brief intro
    setTimeout(() => {
      startAutoScroll();
    }, 1200);
  }

  // Preloader button direct gesture handler
  if (enterExperienceBtn) {
    enterExperienceBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      launchExperience();
    });
    enterExperienceBtn.addEventListener('touchend', (e) => {
      e.stopPropagation();
      launchExperience();
    });
  }

  if (preloader) {
    preloader.addEventListener('click', () => {
      if (loadProgress >= 100) {
        launchExperience();
      }
    });
  }

  /* ==========================================================================
     2. Official Theme Song Audio Player (Strict Foreground-Only Playback)
     ========================================================================== */
  const bgThemeAudio = document.getElementById('bgThemeAudio');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioPill = document.getElementById('audioPill');
  const audioLabel = document.getElementById('audioLabel');
  const playSvg = document.querySelector('.play-svg');
  const pauseSvg = document.querySelector('.pause-svg');

  let isSongPlaying = false;

  function startThemeSong() {
    if (!bgThemeAudio || document.hidden) return;
    bgThemeAudio.play().then(() => {
      if (document.hidden) {
        bgThemeAudio.pause();
        return;
      }
      isSongPlaying = true;
      updateAudioUI(true);
    }).catch(err => {
      console.log('Audio playback waiting for gesture:', err);
    });
  }

  function pauseThemeSong() {
    if (!bgThemeAudio) return;
    bgThemeAudio.pause();
    isSongPlaying = false;
    updateAudioUI(false);
    if ('mediaSession' in navigator) {
      try { navigator.mediaSession.playbackState = 'none'; } catch (e) {}
    }
  }

  function forceStopAudioOnBackground() {
    if (bgThemeAudio && !bgThemeAudio.paused) {
      bgThemeAudio.pause();
    }
    isSongPlaying = false;
    updateAudioUI(false);
    if (typeof stopAutoScroll === 'function') {
      stopAutoScroll();
    }
    if ('mediaSession' in navigator) {
      try {
        navigator.mediaSession.playbackState = 'none';
        navigator.mediaSession.metadata = null;
      } catch (e) {}
    }
  }

  // Stop audio immediately when mobile browser is minimized, tab switched, backed out, or closed
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      forceStopAudioOnBackground();
    }
  });
  window.addEventListener('pagehide', forceStopAudioOnBackground);
  window.addEventListener('beforeunload', forceStopAudioOnBackground);
  window.addEventListener('blur', forceStopAudioOnBackground);
  window.addEventListener('freeze', forceStopAudioOnBackground);

  function toggleAudioPlayback() {
    if (isSongPlaying) {
      pauseThemeSong();
    } else {
      startThemeSong();
    }
  }

  function updateAudioUI(playing) {
    if (playing) {
      if (audioPill) audioPill.classList.add('playing');
      if (playSvg) playSvg.style.display = 'none';
      if (pauseSvg) pauseSvg.style.display = 'block';
      if (audioLabel) audioLabel.textContent = 'Conference Song';
    } else {
      if (audioPill) audioPill.classList.remove('playing');
      if (playSvg) playSvg.style.display = 'block';
      if (pauseSvg) pauseSvg.style.display = 'none';
      if (audioLabel) audioLabel.textContent = '▶ TAP TO PLAY';
    }
  }

  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', toggleAudioPlayback);
  }

  /* ==========================================================================
     3. Stutter-Free 2X Auto-Tour & Physical Bass Rumble (Pure Smooth Scroll)
     ========================================================================== */
  const cinematicToggleBtn = document.getElementById('cinematicToggleBtn');
  const autoScrollStatusText = document.getElementById('autoScrollStatusText');
  const heroAutoTourBtn = document.getElementById('heroAutoTourBtn');

  let isAutoScrolling = false;
  let autoScrollRaf = null;
  let virtualScrollY = 0;
  let lastFrameTime = 0;
  let touchStartY = null;

  // Calculate constant smooth velocity mapping total page height to song duration (px per second)
  function computeConstantScrollSpeedPerSec() {
    const scrollDistance = Math.max(1000, document.documentElement.scrollHeight - window.innerHeight);
    const duration = (bgThemeAudio && bgThemeAudio.duration && !isNaN(bgThemeAudio.duration) && bgThemeAudio.duration > 20)
      ? bgThemeAudio.duration
      : 72; // default duration ~72s
    const pxPerSec = scrollDistance / duration;
    return Math.max(95, Math.min(185, pxPerSec));
  }

  // Sync audio playhead with scroll progress
  function syncAudioWithScroll() {
    if (!bgThemeAudio || !bgThemeAudio.duration || isNaN(bgThemeAudio.duration)) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const currentY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || 0;
    const fraction = Math.min(1, Math.max(0, currentY / maxScroll));
    const targetTime = fraction * bgThemeAudio.duration;
    if (Math.abs(bgThemeAudio.currentTime - targetTime) > 3.0) {
      bgThemeAudio.currentTime = targetTime;
    }
  }

  function startAutoScroll() {
    if (isAutoScrolling) return;
    isAutoScrolling = true;

    // Disable CSS smooth-scroll during rAF loop (essential for iOS Safari / WebKit!)
    document.documentElement.style.scrollBehavior = 'auto';
    virtualScrollY = window.scrollY || window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
    lastFrameTime = performance.now();

    if (cinematicToggleBtn) cinematicToggleBtn.classList.add('active');
    if (autoScrollStatusText) autoScrollStatusText.textContent = '2X AUTO TOUR ACTIVE';
    if (heroAutoTourBtn) heroAutoTourBtn.classList.add('active');

    function step(now) {
      if (!isAutoScrolling) return;

      const dt = Math.min(0.05, Math.max(0.004, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      const pxPerSec = computeConstantScrollSpeedPerSec();
      virtualScrollY += pxPerSec * dt;

      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      if (virtualScrollY >= maxScroll - 4) {
        window.scrollTo({ top: maxScroll, left: 0, behavior: 'instant' });
        updateVoyagerProgress();
        stopAutoScroll();
        return;
      }

      const nextTop = Math.round(virtualScrollY);
      try {
        window.scrollTo({ top: nextTop, left: 0, behavior: 'instant' });
      } catch (err) {
        window.scrollTo(0, nextTop);
      }
      updateVoyagerProgress();

      autoScrollRaf = requestAnimationFrame(step);
    }

    autoScrollRaf = requestAnimationFrame(step);
  }

  function stopAutoScroll() {
    isAutoScrolling = false;
    if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
    document.documentElement.style.scrollBehavior = '';
    if (cinematicToggleBtn) cinematicToggleBtn.classList.remove('active');
    if (autoScrollStatusText) autoScrollStatusText.textContent = '2X AUTO TOUR ▶';
    if (heroAutoTourBtn) heroAutoTourBtn.classList.remove('active');
  }

  function toggleAutoScroll() {
    if (isAutoScrolling) {
      stopAutoScroll();
    } else {
      startThemeSong();
      startAutoScroll();
    }
  }

  if (cinematicToggleBtn) {
    cinematicToggleBtn.addEventListener('click', toggleAutoScroll);
  }

  if (heroAutoTourBtn) {
    heroAutoTourBtn.addEventListener('click', () => {
      startThemeSong();
      startAutoScroll();
    });
  }

  // Gracefully pause auto-scroll if user intentionally scrolls with wheel or vertical swipe
  window.addEventListener('wheel', (e) => {
    if (isAutoScrolling && Math.abs(e.deltaY) > 25) {
      stopAutoScroll();
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches.length) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (isAutoScrolling && touchStartY !== null && e.touches && e.touches.length) {
      if (Math.abs(e.touches[0].clientY - touchStartY) > 18) {
        stopAutoScroll();
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', () => {
    touchStartY = null;
  }, { passive: true });

  /* ==========================================================================
     4. Navigation & Header Scroll State
     ========================================================================== */
  const siteHeader = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerClose = document.getElementById('drawerClose');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  window.addEventListener('scroll', () => {
    if (!siteHeader) return;
    if (window.scrollY > 50) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  }, { passive: true });

  const openDrawer = () => {
    mobileDrawer.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeDrawer = () => {
    mobileDrawer.classList.remove('open');
    document.body.style.overflow = '';
  };

  // Preserve smooth touch scrolling inside mobile drawer links on iOS Safari
  const drawerPanelEl = mobileDrawer ? mobileDrawer.querySelector('.drawer-panel') : null;
  if (drawerPanelEl) {
    drawerPanelEl.addEventListener('touchmove', (e) => {
      e.stopPropagation();
    }, { passive: true });
  }

  if (menuToggle) menuToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  drawerLinks.forEach(link => {
    link.addEventListener('click', closeDrawer);
  });

  /* ==========================================================================
     5. Parallax Scrolling Engine & 3D Tilt Card
     ========================================================================== */
  const parallaxLayers = document.querySelectorAll('.layer');
  const mainPosterCard = document.getElementById('mainPosterCard');

  let ticking = false;

  const updateParallax = () => {
    const scrollY = window.pageYOffset;

    parallaxLayers.forEach(layer => {
      const speed = parseFloat(layer.getAttribute('data-speed')) || 0.2;
      const yOffset = -(scrollY * speed);
      layer.style.transform = `translate3d(0, ${yOffset}px, 0)`;
    });

    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  // 3D Tilt on Mousemove for Main Typography Poster Card
  if (mainPosterCard && window.innerWidth > 768) {
    mainPosterCard.addEventListener('mousemove', (e) => {
      const rect = mainPosterCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5;
      const rotateY = ((x - centerX) / centerX) * 5;

      mainPosterCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.01, 1.01, 1.01)`;
    });

    mainPosterCard.addEventListener('mouseleave', () => {
      mainPosterCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  }

  // Toggle Vector Typography vs Original Poster in Hero Card (Removed - Official Poster exclusive display)

  /* ==========================================================================
     6. Live Countdown Timer (Target: Dec 24, 2026 09:00:00 IST)
     ========================================================================== */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');

  const targetDate = new Date('2026-12-24T09:00:00+05:30').getTime();

  const updateCountdown = () => {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      if (cdDays) cdDays.textContent = '00';
      if (cdHours) cdHours.textContent = '00';
      if (cdMinutes) cdMinutes.textContent = '00';
      if (cdSeconds) cdSeconds.textContent = '00';
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    if (cdDays) cdDays.textContent = String(days).padStart(2, '0');
    if (cdHours) cdHours.textContent = String(hours).padStart(2, '0');
    if (cdMinutes) cdMinutes.textContent = String(minutes).padStart(2, '0');
    if (cdSeconds) cdSeconds.textContent = String(seconds).padStart(2, '0');
  };

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ==========================================================================
     7. Al Huda Institutions Category Filter Tabs
     ========================================================================== */
  const instTabs = document.querySelectorAll('.inst-tab');
  const instCards = document.querySelectorAll('.inst-card');

  instTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      instTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.getAttribute('data-filter');

      instCards.forEach(card => {
        const category = card.getAttribute('data-category');
        if (filter === 'all' || category === filter) {
          card.style.display = 'flex';
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  /* ==========================================================================
     8. Conference Schedule Tabs
     ========================================================================== */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const schedulePanels = document.querySelectorAll('.schedule-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      schedulePanels.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetDay = btn.getAttribute('data-day');
      const activePanel = document.getElementById(targetDay);
      if (activePanel) {
        activePanel.classList.add('active');
      }
    });
  });

  /* ==========================================================================
     9. Community Wishes Board
     ========================================================================== */
  const wishForm = document.getElementById('wishForm');
  const wishesFeed = document.getElementById('wishesFeed');
  const senderName = document.getElementById('senderName');
  const senderPlace = document.getElementById('senderPlace');
  const senderMessage = document.getElementById('senderMessage');

  // Load stored wishes if available
  const storedWishes = JSON.parse(localStorage.getItem('ainulhuda_wishes') || localStorage.getItem('aynulhuda_wishes') || '[]');
  storedWishes.forEach(item => {
    addWishToFeed(item.name, item.place, item.msg, false);
  });

  function addWishToFeed(name, place, msg, prepend = true) {
    if (!wishesFeed) return;
    const bubble = document.createElement('div');
    bubble.className = 'wish-bubble';
    bubble.innerHTML = `
      <div class="wish-bubble-head">
        <strong>${escapeHTML(name)}</strong>
        <span>${escapeHTML(place)}</span>
      </div>
      <p>${escapeHTML(msg)}</p>
    `;

    if (prepend && wishesFeed.firstChild) {
      wishesFeed.insertBefore(bubble, wishesFeed.firstChild);
    } else {
      wishesFeed.appendChild(bubble);
    }
  }

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }

  if (wishForm) {
    wishForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = senderName.value.trim();
      const place = senderPlace.value.trim();
      const msg = senderMessage.value.trim();

      if (!name || !place || !msg) return;

      addWishToFeed(name, place, msg, true);

      // Save to localStorage
      storedWishes.unshift({ name, place, msg });
      localStorage.setItem('ainulhuda_wishes', JSON.stringify(storedWishes.slice(0, 30)));

      // Clear input
      senderName.value = '';
      senderPlace.value = '';
      senderMessage.value = '';

      alert('Thank you! Your wish has been recorded.');
    });
  }

  /* ==========================================================================
     10. Kappad Shoreline Voyager (Sibaq-Style Travelling Sailing Ship Tracker)
     ========================================================================== */
  const voyagerShipAnchor = document.getElementById('voyagerShipAnchor');
  const voyagerStageText = document.getElementById('voyagerStageText');
  const voyagerMilestones = document.querySelectorAll('.v-milestone');
  const voyagerOceanTrack = document.querySelector('.voyager-ocean-track');
  const voyagerMilestonesRow = document.querySelector('.voyager-milestones');

  const stageLabels = [
    '1498 • കാപ്പാട് തീരം',
    'സാമൂതിരി & നാവിക പ്രതിരോധം',
    '1986 • ഐനുൽ ഹുദയുടെ ജനനം',
    '12 അൽ ഹുദാ സ്ഥാപനങ്ങൾ',
    'കാപ്പാട് മഹാ കാമ്പസ്',
    '2026 • 40-ാം വാർഷിക സമ്മേളനം'
  ];

  function updateVoyagerProgress() {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const scrollY = Math.max(0, window.pageYOffset);
    const linearPercent = Math.min(100, Math.max(0, (scrollY / maxScroll) * 100));

    let shipPos = Math.max(4, Math.min(96, linearPercent));
    let activeIdx = 0;

    // Synchronize boat position directly above each exact timeline milestone text
    const milestonesVisible = voyagerMilestonesRow && voyagerMilestonesRow.offsetParent !== null && voyagerOceanTrack;

    if (milestonesVisible && voyagerMilestones.length > 1) {
      const trackRect = voyagerOceanTrack.getBoundingClientRect();
      const trackW = Math.max(1, trackRect.width);
      const stops = [];

      voyagerMilestones.forEach((m, idx) => {
        const href = m.getAttribute('href');
        const el = href ? document.querySelector(href) : null;
        let secY = idx === 0 ? 0 : (maxScroll * idx) / (voyagerMilestones.length - 1);
        if (el && idx > 0) {
          // Account for fixed header (~85px) so clicking or landing on section centers ship on milestone
          secY = Math.max(0, Math.min(maxScroll, el.getBoundingClientRect().top + scrollY - 85));
        }
        const mRect = m.getBoundingClientRect();
        const centerX = ((mRect.left - trackRect.left) + mRect.width / 2) / trackW * 100;
        stops.push({
          y: secY,
          x: Math.max(2.5, Math.min(97.5, centerX))
        });
      });

      // Ensure monotonically increasing y thresholds
      for (let i = 1; i < stops.length; i++) {
        if (stops[i].y <= stops[i - 1].y) {
          stops[i].y = stops[i - 1].y + 50;
        }
      }

      if (scrollY <= stops[0].y) {
        shipPos = stops[0].x;
        activeIdx = 0;
      } else if (scrollY >= stops[stops.length - 1].y) {
        shipPos = stops[stops.length - 1].x;
        activeIdx = stops.length - 1;
      } else {
        for (let i = 0; i < stops.length - 1; i++) {
          const cur = stops[i];
          const nxt = stops[i + 1];
          if (scrollY >= cur.y && scrollY <= nxt.y) {
            const segT = (scrollY - cur.y) / Math.max(1, nxt.y - cur.y);
            shipPos = cur.x + segT * (nxt.x - cur.x);
            activeIdx = segT >= 0.65 ? i + 1 : i;
            break;
          }
        }
      }
    } else {
      activeIdx = Math.min(stageLabels.length - 1, Math.floor((linearPercent / 100) * stageLabels.length));
    }

    voyagerMilestones.forEach((m, idx) => {
      m.classList.toggle('active', idx === activeIdx);
    });

    if (voyagerShipAnchor) {
      voyagerShipAnchor.style.left = shipPos.toFixed(2) + '%';

      const voyagerTooltip = document.getElementById('voyagerTooltip');
      if (voyagerTooltip) {
        if (shipPos < 18) {
          voyagerTooltip.style.left = '0';
          voyagerTooltip.style.right = 'auto';
          voyagerTooltip.style.transform = 'translateX(0)';
        } else if (shipPos > 82) {
          voyagerTooltip.style.left = 'auto';
          voyagerTooltip.style.right = '0';
          voyagerTooltip.style.transform = 'translateX(0)';
        } else {
          voyagerTooltip.style.left = '50%';
          voyagerTooltip.style.right = 'auto';
          voyagerTooltip.style.transform = 'translateX(-50%)';
        }
      }
    }

    if (voyagerStageText) {
      voyagerStageText.textContent = stageLabels[activeIdx] || stageLabels[0];
    }
  }

  window.addEventListener('scroll', updateVoyagerProgress, { passive: true });
  window.addEventListener('resize', updateVoyagerProgress, { passive: true });
  // Initial position check
  setTimeout(updateVoyagerProgress, 120);

  // Smooth scroll for voyager milestones with exact header offset
  voyagerMilestones.forEach((m, idx) => {
    m.addEventListener('click', (e) => {
      const targetId = m.getAttribute('href');
      const targetEl = targetId ? document.querySelector(targetId) : null;
      if (targetEl) {
        e.preventDefault();
        const targetY = idx === 0
          ? 0
          : Math.max(0, targetEl.getBoundingClientRect().top + window.pageYOffset - 85);
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  /* ==========================================================================
     11. Hasani Sanad Graduates Gallery (Dynamic Folder-Driven Batches)
     ========================================================================== */
  const graduatesGrid = document.getElementById('graduatesGrid');
  const batchFilterTabsContainer = document.getElementById('batchFilterTabs');
  const batchCountText = document.getElementById('batchCountText');

  // Read batches dynamically from graduates-data.js (auto-synced from assets/graduates/ folders)
  const rawBatches = Array.isArray(window.HASANI_BATCHES) && window.HASANI_BATCHES.length > 0
    ? window.HASANI_BATCHES
    : [
        { id: 'batch_1', label: 'BATCH 01', scholars: [] },
        { id: 'batch_2', label: 'BATCH 02', scholars: [] },
        { id: 'batch_3', label: 'BATCH 03', scholars: [] },
        { id: 'batch_4', label: 'BATCH 04', scholars: [] },
        { id: 'batch_5', label: 'BATCH 05', scholars: [] },
        { id: 'batch_6', label: 'BATCH 06', scholars: [] }
      ];

  const batchConfig = [];
  const hasaniScholars = [];
  let serialCounter = 1;

  rawBatches.forEach(b => {
    const uploaded = Array.isArray(b.scholars) ? b.scholars : [];
    const displayCount = uploaded.length > 0 ? uploaded.length : 17; // Show uploaded photos, or 17 ready slots if folder is empty
    const startSerial = serialCounter;

    if (uploaded.length > 0) {
      uploaded.forEach((item, idx) => {
        hasaniScholars.push({
          serial: String(serialCounter).padStart(3, '0'),
          batchId: b.id,
          batchLabel: b.label,
          slotInBatch: idx + 1,
          name: item.name || `Hasani Scholar #${String(serialCounter).padStart(3, '0')}`,
          photo: item.photo || ''
        });
        serialCounter++;
      });
    } else {
      for (let i = 1; i <= displayCount; i++) {
        hasaniScholars.push({
          serial: String(serialCounter).padStart(3, '0'),
          batchId: b.id,
          batchLabel: b.label,
          slotInBatch: i,
          name: `Hasani Scholar #${String(serialCounter).padStart(3, '0')}`,
          photo: ''
        });
        serialCounter++;
      }
    }

    batchConfig.push({
      id: b.id,
      label: b.label,
      count: displayCount,
      uploadedCount: uploaded.length,
      range: `Scholars #${String(startSerial).padStart(3, '0')} – #${String(serialCounter - 1).padStart(3, '0')}`
    });
  });

  // Dynamically generate Batch Tabs matching folders in assets/graduates/
  if (batchFilterTabsContainer) {
    batchFilterTabsContainer.innerHTML = '';
    const totalCount = hasaniScholars.length;
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'batch-tab active';
    allBtn.setAttribute('data-batch', 'all');
    allBtn.textContent = `ALL BATCHES (${totalCount})`;
    batchFilterTabsContainer.appendChild(allBtn);

    batchConfig.forEach(b => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'batch-tab';
      btn.setAttribute('data-batch', b.id);
      btn.textContent = b.uploadedCount > 0 ? `${b.label} (${b.uploadedCount})` : b.label;
      batchFilterTabsContainer.appendChild(btn);
    });
  }

  function renderGraduates(selectedBatch) {
    if (!graduatesGrid) return;
    graduatesGrid.innerHTML = '';

    let visibleList;
    if (selectedBatch === 'all') {
      // Show all uploaded photos across batches + 1 preview slot per empty batch
      visibleList = [];
      batchConfig.forEach(b => {
        const items = hasaniScholars.filter(s => s.batchId === b.id);
        if (b.uploadedCount > 0) {
          visibleList.push(...items);
        } else {
          visibleList.push(...items.slice(0, 1));
        }
      });
      if (batchCountText) {
        batchCountText.textContent = `Showing Uploaded Scholars across ${batchConfig.length} Batches (${hasaniScholars.length} Total Slots) — Select any batch above to explore`;
      }
    } else {
      visibleList = hasaniScholars.filter(s => s.batchId === selectedBatch);
      const activeCfg = batchConfig.find(b => b.id === selectedBatch);
      if (batchCountText && activeCfg) {
        const statusNote = activeCfg.uploadedCount > 0 ? `${activeCfg.uploadedCount} Photos Loaded` : 'Photos Updating';
        batchCountText.textContent = `${activeCfg.label}: ${activeCfg.count} Hasani Sanad Scholars (${activeCfg.range} • ${statusNote})`;
      }
    }

    const fragment = document.createDocumentFragment();
    visibleList.forEach(scholar => {
      const card = document.createElement('div');
      card.className = `graduate-card ${scholar.photo ? 'has-photo' : 'is-placeholder'}`;
      card.innerHTML = `
        <div class="grad-photo-frame">
          <span class="grad-batch-pill">${escapeHTML(scholar.batchLabel)}</span>
          ${scholar.photo
            ? `<img src="${scholar.photo}" alt="${escapeHTML(scholar.name)}" loading="lazy">`
            : `<svg viewBox="0 0 64 64" class="grad-avatar-svg" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                 <circle cx="32" cy="24" r="11"/>
                 <path d="M 14 54 C 14 40, 50 40, 50 54"/>
                 <path d="M 20 15 L 32 9 L 44 15 L 32 21 Z" stroke="#EED074" fill="rgba(238,208,116,0.12)"/>
               </svg>
               <span class="grad-photo-tag">Photo Updating</span>`
          }
        </div>
        <div class="grad-card-body">
          <div class="grad-name">${escapeHTML(scholar.name)}</div>
          <div class="grad-meta">Hasani Scholar • Jamia Ainul Huda</div>
        </div>
      `;
      fragment.appendChild(card);
    });
    graduatesGrid.appendChild(fragment);
  }

  renderGraduates('all');

  if (batchFilterTabsContainer) {
    batchFilterTabsContainer.addEventListener('click', (e) => {
      const tab = e.target.closest('.batch-tab');
      if (!tab) return;
      batchFilterTabsContainer.querySelectorAll('.batch-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderGraduates(tab.getAttribute('data-batch'));
    });
  }

  /* ==========================================================================
     12. 40th Anniversary Souvenir Pre-Booking (~₹400)
     ========================================================================== */
  const souvenirForm = document.getElementById('souvenirForm');
  const souvQty = document.getElementById('souvQty');
  const souvTotalPrice = document.getElementById('souvTotalPrice');
  const souvenirReceipt = document.getElementById('souvenirReceipt');

  const SOUVENIR_UNIT_PRICE = 400;
  const COMMITTEE_WHATSAPP = '918086206650';
  const COMMITTEE_EMAIL = 'kappadaynulhuda2026@gmail.com';

  if (souvQty && souvTotalPrice) {
    souvQty.addEventListener('change', () => {
      const qty = parseInt(souvQty.value, 10) || 1;
      souvTotalPrice.textContent = `₹${(qty * SOUVENIR_UNIT_PRICE).toLocaleString('en-IN')}`;
    });
  }

  if (souvenirForm) {
    souvenirForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('souvName').value.trim();
      const phone = document.getElementById('souvPhone').value.trim();
      const qty = parseInt(souvQty.value, 10) || 1;
      const mode = document.getElementById('souvDelivery').value;
      const address = document.getElementById('souvAddress').value.trim();
      const total = qty * SOUVENIR_UNIT_PRICE;

      if (!name || !phone || !address) return;

      const bookingId = 'AH40-' + Math.floor(1000 + Math.random() * 9000);
      const bookings = JSON.parse(localStorage.getItem('ainulhuda_souvenir_bookings') || '[]');
      bookings.unshift({ bookingId, name, phone, qty, total, mode, address, date: new Date().toISOString() });
      localStorage.setItem('ainulhuda_souvenir_bookings', JSON.stringify(bookings.slice(0, 20)));

      // Background delivery to Committee Email via FormSubmit
      const syncStatusEl = () => document.getElementById('souvEmailStatus');
      fetch(`https://formsubmit.co/ajax/${COMMITTEE_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          _subject: `Souvenir Pre-Booking ${bookingId} - ${name}`,
          Booking_ID: bookingId,
          Customer_Name: name,
          Phone_WhatsApp: phone,
          Copies: qty,
          Estimated_Total: `Rs. ${total}`,
          Collection_Mode: mode,
          Full_Address: address
        })
      })
      .then((res) => res.ok ? res.json() : Promise.reject())
      .then(() => {
        const el = syncStatusEl();
        if (el) el.textContent = `📧 ബുക്കിംഗ് വിവരങ്ങൾ കമ്മിറ്റി ഇമെയിലിലേക്ക് (${COMMITTEE_EMAIL}) അയച്ചു.`;
      })
      .catch(() => {
        const el = syncStatusEl();
        if (el) el.textContent = '📲 താഴെയുള്ള WhatsApp ബട്ടൺ വഴി കമ്മിറ്റിയെ അറിയിക്കാം.';
      });

      if (souvenirReceipt) {
        const waText = encodeURIComponent(
          `Assalamu Alaikum! 40th Anniversary Souvenir Pre-Booking\nBooking ID: ${bookingId}\nName: ${name}\nMobile: ${phone}\nCopies: ${qty}\nApprox Total: Rs.${total}\nMode: ${mode}\nAddress: ${address}`
        );
        const waUrl = `https://wa.me/${COMMITTEE_WHATSAPP}?text=${waText}`;
        souvenirReceipt.style.display = 'block';
        souvenirReceipt.innerHTML = `
          <strong>✅ പ്രീ-ബുക്കിംഗ് രേഖപ്പെടുത്തി! (Pre-Booking Recorded)</strong><br>
          <span>Booking ID: <strong>${escapeHTML(bookingId)}</strong></span><br>
          <span>Name: <strong>${escapeHTML(name)}</strong> • Mobile: <strong>${escapeHTML(phone)}</strong></span><br>
          <span>Copies: <strong>${qty}</strong> (Approx. ₹${total.toLocaleString('en-IN')}) • Mode: <strong>${escapeHTML(mode)}</strong></span><br>
          <span>Address: <strong>${escapeHTML(address)}</strong></span><br>
          <span id="souvEmailStatus" style="display:block;margin-top:0.35rem;font-size:0.82rem;color:#1E3A6E;">⏳ കമ്മിറ്റിയുടെ ഇമെയിലിലേക്ക് വിവരങ്ങൾ അയക്കുന്നു...</span><br>
          <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-gold" style="padding:0.6rem 1.05rem;font-size:0.84rem;display:inline-flex;">📲 SEND TO COMMITTEE WHATSAPP (8086206650)</a>
        `;
      }

      souvenirForm.reset();
      if (souvTotalPrice) souvTotalPrice.textContent = '₹400';
    });
  }

  /* ==========================================================================
     13. Interactive Event Helpdesk Q&A Chat Board ("ചാറ്റ് ബോർഡ്")
     ========================================================================== */
  const chatbotMessages = document.getElementById('chatbotMessages');
  const chatbotForm = document.getElementById('chatbotForm');
  const chatbotInput = document.getElementById('chatbotInput');
  const chatChips = document.querySelectorAll('.chat-chip');

  function appendChatMessage(htmlContent, isUser = false) {
    if (!chatbotMessages) return;
    const msgWrap = document.createElement('div');
    msgWrap.className = `chat-msg ${isUser ? 'user-msg' : 'bot-msg'}`;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    msgWrap.innerHTML = `
      <div class="chat-bubble">${htmlContent}</div>
      <span class="chat-time">${isUser ? 'You' : 'Ainul Huda Guide'} • ${timeStr}</span>
    `;
    chatbotMessages.appendChild(msgWrap);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  }

  function generateBotReply(queryRaw) {
    const q = queryRaw.toLowerCase();

    // Match Today's program / schedule / paripadi / date
    if (
      q.includes('ഇന്ന്') || q.includes('ഇന്നത്തെ') || q.includes('പരിപാടി') || q.includes('ഷെഡ്യൂൾ') ||
      q.includes('today') || q.includes('program') || q.includes('schedule') || q.includes('timetable') ||
      q.includes('innathe') || q.includes('paripadi') || q.includes('24') || q.includes('25') || q.includes('26')
    ) {
      const now = new Date();
      const m = now.getMonth(); // Dec = 11
      const d = now.getDate();
      const y = now.getFullYear();

      if (y === 2026 && m === 11 && d === 24) {
        return `<p><strong>📅 ഇന്ന് ഡിസംബർ 24 (Day 1) പരിപാടികൾ:</strong></p>
                <p>• <strong>09:00 AM:</strong> പതാക ഉയർത്തൽ & ഖാസി കുഞ്ഞിഹസ്സൻ മുസ്ലിയാർ മഖാം സിയാറത്ത്<br>
                   • <strong>04:30 PM:</strong> ഉദ്ഘാടന സമ്മേളനം & പൂർവ്വ വിദ്യാർത്ഥി സംഗമം<br>
                   • <strong>07:30 PM:</strong> ആത്മീയ മജ്ലിസ് & അനുസ്മരണ പ്രഭാഷണം</p>`;
      }
      if (y === 2026 && m === 11 && d === 25) {
        return `<p><strong>📅 ഇന്ന് ഡിസംബർ 25 (Day 2) പരിപാടികൾ:</strong></p>
                <p>• <strong>10:00 AM:</strong> അക്കാദമിക് സെമിനാർ & യൂത്ത് കോൺക്ലേവ്<br>
                   • <strong>02:30 PM:</strong> 12 അൽ ഹുദാ സ്ഥാപനങ്ങളുടെ മഹാ സംഗമം<br>
                   • <strong>07:00 PM:</strong> കൾച്ചറൽ ഈവനിംഗ് & മദ്ഹ് മജ്ലിസ്</p>`;
      }
      if (y === 2026 && m === 11 && d === 26) {
        return `<p><strong>📅 ഇന്ന് ഡിസംബർ 26 (Day 3 - ഗ്രാൻഡ് ഫിനാലെ):</strong></p>
                <p>• <strong>10:00 AM:</strong> ഉലമാ-ഉമറാ സമ്മേളനം<br>
                   • <strong>04:30 PM:</strong> <strong>ഹസനി സനദ് ദാന മഹാ സമ്മേളനം</strong> (100+ പണ്ഡിതർക്ക് സനദ് സമർപ്പണം & പ്രാർത്ഥന)</p>`;
      }

      return `<p><strong>🗓️ സമ്മേളന തീയതി: 2026 ഡിസംബർ 24, 25, 26 (കാപ്പാട്)</strong></p>
              <p>• <strong>ഡിസംബർ 24 (Day 1):</strong> പതാക ഉയർത്തൽ, മഖാം സിയാറത്ത് (9 AM), ഉദ്ഘാടനം (4:30 PM), ആത്മീയ മജ്ലിസ്.<br>
                 • <strong>ഡിസംബർ 25 (Day 2):</strong> അക്കാദമിക് സെമിനാർ (10 AM), 12 സ്ഥാപനങ്ങളുടെ സംഗമം (2:30 PM), മദ്ഹ് മജ്ലിസ്.<br>
                 • <strong>ഡിസംബർ 26 (Day 3):</strong> ഉലമാ സംഗമം (10 AM), <strong>ഹസനി സനദ് ദാന സമ്മേളനം (4:30 PM)</strong>.</p>
              <p class="chat-sub-hint">സമ്പൂർണ്ണ പ്രോഗ്രാം ലിസ്റ്റ് ലഭിച്ചാലുടൻ ഇവിടെ അപ്ഡേറ്റ് ചെയ്യുന്നതാണ്!</p>`;
    }

    // Match Souvenir
    if (q.includes('സുവനീർ') || q.includes('ബുക്ക') || q.includes('വില') || q.includes('souvenir') || q.includes('book') || q.includes('price') || q.includes('400')) {
      return `<p><strong>📖 40-ാം വാർഷിക സുവനീർ (പ്രീ-ബുക്കിംഗ്):</strong></p>
              <p>ഐനുൽ ഹുദയുടെ 40 വർഷത്തെ ചരിത്രവും, PKK ബാവയുടെയും ഖാസി കുഞ്ഞിഹസ്സൻ മുസ്ലിയാരുടെയും ഓർമ്മകളും, 100+ ഹസനി പണ്ഡിതരുടെ ഫോട്ടോകളും അടങ്ങുന്ന സുവനീറിന്റെ ഏകദേശ വില <strong>₹400</strong> ആണ്.</p>
              <p>മുകളിലുള്ള <a href="#souvenir" style="color:#fde68a;text-decoration:underline;">Souvenir Pre-Booking</a> ഭാഗത്ത് ഇപ്പോൾ തന്നെ കോപ്പികൾ ബുക്ക് ചെയ്യാം!</p>`;
    }

    // Match Sanad / Graduates / 100 scholars / Batches
    if (q.includes('സനദ്') || q.includes('പണ്ഡിത') || q.includes('കുട്ടികൾ') || q.includes('ബാച്ച്') || q.includes('sanad') || q.includes('grad') || q.includes('batch') || q.includes('100')) {
      return `<p><strong>🎓 ഹസനി സനദ് ദാനം & 100+ പണ്ഡിതർ:</strong></p>
              <p>ജാമിഅ: ഐനുൽ ഹുദയിൽ നിന്നും <strong>6 ബാച്ചുകളിലായി 100-ലധികം</strong> ഹസനി പണ്ഡിതരാണ് ഇത്തവണ സനദ് സ്വീകരിച്ച് പുറത്തിറങ്ങുന്നത്. ഡിസംബർ 26 വൈകുന്നേരം 4:30-ന് സനദ് ദാന സമ്മേളനം നടക്കും.</p>
              <p>ബാച്ച് തിരിച്ചുള്ള വിവരങ്ങൾ <a href="#graduates" style="color:#fde68a;text-decoration:underline;">Graduates Gallery</a> ഭാഗത്ത് കാണാം.</p>`;
    }

    // Match Location / How to reach / Kappad / Bus / Auto
    if (q.includes('വഴി') || q.includes('എത്ത') || q.includes('സ്ഥലം') || q.includes('കാപ്പാട്') || q.includes('ബസ്') || q.includes('ഓട്ടോ') || q.includes('route') || q.includes('reach') || q.includes('location') || q.includes('map') || q.includes('where')) {
      return `<p><strong>📍 കാപ്പാട് വേദിയിലേക്ക് എത്തിച്ചേരാൻ:</strong></p>
              <p>• <strong>ബസ് മാർഗ്ഗം:</strong> NH 66-ൽ <strong>തിരുവങ്ങൂർ (Thiruvangoor)</strong> ഇറങ്ങുക (കോഴിക്കോട് നിന്ന് ~₹25).<br>
                 • <strong>ഓട്ടോ:</strong> തിരുവങ്ങൂർ നിന്ന് കാപ്പാട് ഐനുൽ ഹുദാ കാമ്പസിലേക്ക് ~₹30–₹45.<br>
                 • <strong>ട്രെയിൻ:</strong> കൊയിലാണ്ടി (9 km) / കോഴിക്കോട് (18 km).<br>
                 • <strong>വിലാസം:</strong> Kappad Ainul Huda Orphanage & Jamia Ainul Huda, Kappad P.O., Kozhikode - 673304.</p>`;
    }

    // Match History / PKK Bava / Khazi / 1986
    if (q.includes('ബാവ') || q.includes('ഖാസി') || q.includes('ചരിത്ര') || q.includes('bava') || q.includes('khazi') || q.includes('1498') || q.includes('1986') || q.includes('history')) {
      return `<p><strong>⛵ ചരിത്രമുറങ്ങുന്ന കാപ്പാടും ഐനുൽ ഹുദയും:</strong></p>
              <p>1498-ൽ വാസ്കോഡഗാമയുടെ കപ്പലുകൾ അടുത്ത കാപ്പാട് തീരത്ത്, 1986-ൽ മഹാനായ <strong>പി.കെ.കെ. ബാവയുടെ (PKK Bava)</strong> വിശുദ്ധ ചിന്തയിലും സമുന്നത പണ്ഡിതൻ <strong>ഖാസി കുഞ്ഞിഹസ്സൻ മുസ്ലിയാരുടെ</strong> നേതൃത്വത്തിലുമാണ് അനാഥ മക്കൾക്ക് തണലായി ഐനുൽ ഹുദാ ഉദയം ചെയ്തത്. ഇന്ന് 12 സ്ഥാപനങ്ങളുടെ മഹാ വിജ്ഞാന സാമ്രാജ്യമായി വളർന്നിരിക്കുന്നു!</p>`;
    }

    // Default helpful response
    return `<p>നന്ദി! <strong>കാപ്പാട് ഐനുൽ ഹുദാ 40-ാം വാർഷികത്തെക്കുറിച്ച്</strong> അറിയാൻ താഴെ കൊടുത്ത ബട്ടണുകളിൽ ക്ലിക്ക് ചെയ്യുകയോ ചോദ്യം ചോദിക്കുകയോ ചെയ്യാം:</p>
            <p class="chat-sub-hint">• <em>"ഇന്നത്തെ പരിപാടി എന്താണ്?"</em><br>• <em>"സുവനീർ വില എത്രയാണ്?"</em><br>• <em>"കാപ്പാട് എങ്ങനെ എത്താം?"</em><br>• <em>"സനദ് ദാനം എപ്പോൾ?"</em></p>`;
  }

  function handleChatQuery(text) {
    const clean = text.trim();
    if (!clean) return;
    appendChatMessage(`<p>${escapeHTML(clean)}</p>`, true);
    setTimeout(() => {
      const replyHtml = generateBotReply(clean);
      appendChatMessage(replyHtml, false);
    }, 220);
  }

  if (chatbotForm && chatbotInput) {
    chatbotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleChatQuery(chatbotInput.value);
      chatbotInput.value = '';
    });
  }

  chatChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const q = chip.getAttribute('data-query');
      if (q) handleChatQuery(q);
    });
  });

  /* ==========================================================================
     14. Personalized Photo Campaign ("ഞാനും കാപ്പാടേക്ക് !" Frame Generator)
     ========================================================================== */
  const campShareLinkBtn = document.getElementById('campShareLinkBtn');
  const campJoinedStats = document.getElementById('campJoinedStats');
  const campaignForm = document.getElementById('campaignForm');
  const campNameInput = document.getElementById('campName');
  const campPlaceInput = document.getElementById('campPlace');
  const campPhotoInput = document.getElementById('campPhotoInput');
  const campUploadBox = document.getElementById('campUploadBox');
  const campUploadThumb = document.getElementById('campUploadThumb');
  const campUploadTitle = document.getElementById('campUploadTitle');
  const campUploadHint = document.getElementById('campUploadHint');
  const campThemeOptions = document.getElementById('campThemeOptions');
  const campResultArea = document.getElementById('campResultArea');
  const campResultCanvas = document.getElementById('campResultCanvas');
  const campPreviewImg = document.getElementById('campPreviewImg');
  const campDownloadBtn = document.getElementById('campDownloadBtn');
  const campShareWaBtn = document.getElementById('campShareWaBtn');
  const campResetBtn = document.getElementById('campResetBtn');

  // Cropper Modal Elements
  const cropModal = document.getElementById('cropModal');
  const cropStageWrap = document.getElementById('cropStageWrap');
  const cropCanvas = document.getElementById('cropCanvas');
  const cropZoomRange = document.getElementById('cropZoomRange');
  const cropRotateBtn = document.getElementById('cropRotateBtn');
  const cropCancelBtn = document.getElementById('cropCancelBtn');
  const cropCancelFooterBtn = document.getElementById('cropCancelFooterBtn');
  const cropConfirmBtn = document.getElementById('cropConfirmBtn');

  let selectedTheme = 'ivory';
  let croppedPhotoDataUrl = '';
  let generatedPosterDataUrl = '';

  // Participant count persistence
  const BASE_JOINED_COUNT = 412;
  let extraJoined = parseInt(localStorage.getItem('ainulhuda_campaign_joined') || '0', 10) || 0;
  function updateJoinedBadge() {
    if (campJoinedStats) {
      campJoinedStats.textContent = `JOINED ${BASE_JOINED_COUNT + extraJoined} | DEC 24–26, 2026`;
    }
  }
  updateJoinedBadge();

  const ASSET_PREFIX = window.ASSET_PREFIX || '';

  function getDirectCampaignShareUrl() {
    const cleanUrl = window.location.href.split('#')[0].split('?')[0];
    if (/\/campaign(\/index\.html)?\/?$/i.test(window.location.pathname)) {
      return cleanUrl;
    }
    const dirBase = cleanUrl.replace(/index\.html$/i, '').replace(/\/$/, '');
    return `${dirBase}/campaign/`;
  }

  // Share campaign link button
  if (campShareLinkBtn) {
    campShareLinkBtn.addEventListener('click', () => {
      const shareUrl = getDirectCampaignShareUrl();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareUrl).catch(() => {});
      }
      campShareLinkBtn.innerHTML = '<span>✓ Copied!</span>';
      setTimeout(() => {
        campShareLinkBtn.innerHTML = '<span>🔗 Share</span>';
      }, 2200);
    });
  }

  // Theme pills
  if (campThemeOptions) {
    campThemeOptions.addEventListener('click', (e) => {
      const pill = e.target.closest('.camp-theme-pill');
      if (!pill) return;
      campThemeOptions.querySelectorAll('.camp-theme-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      selectedTheme = pill.getAttribute('data-theme') || 'navy';
      if (croppedPhotoDataUrl && campNameInput && campNameInput.value.trim() && campResultArea && campResultArea.style.display !== 'none') {
        renderCampaignPoster();
      }
    });
  }

  // Interactive Canvas Square Cropper State
  const cropState = {
    img: null,
    scale: 1,
    baseScale: 1,
    offsetX: 0,
    offsetY: 0,
    rotationDeg: 0,
    dragging: false,
    lastX: 0,
    lastY: 0
  };

  function openCropModalWithFile(file) {
    if (!file || !cropModal || !cropCanvas) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const img = new Image();
      img.onload = () => {
        cropState.img = img;
        cropState.rotationDeg = 0;
        cropState.offsetX = 0;
        cropState.offsetY = 0;
        const size = cropCanvas.width;
        const minSide = Math.min(img.width, img.height);
        // Fit crop box (82% of stage) cleanly
        cropState.baseScale = (size * 0.82) / Math.max(1, minSide);
        cropState.scale = 1;
        if (cropZoomRange) cropZoomRange.value = '1';
        cropModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        drawCropStage();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  function closeCropModal() {
    if (cropModal) cropModal.classList.remove('active');
    document.body.style.overflow = '';
  }

  function drawCropStage() {
    if (!cropCanvas || !cropState.img) return;
    const ctx = cropCanvas.getContext('2d');
    const w = cropCanvas.width;
    const h = cropCanvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2 + cropState.offsetX, h / 2 + cropState.offsetY);
    ctx.rotate((cropState.rotationDeg * Math.PI) / 180);
    const totalScale = cropState.baseScale * cropState.scale;
    ctx.scale(totalScale, totalScale);
    ctx.drawImage(cropState.img, -cropState.img.width / 2, -cropState.img.height / 2);
    ctx.restore();
  }

  function exportCroppedSquare(outSize = 600) {
    if (!cropState.img || !cropCanvas) return '';
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outSize;
    outCanvas.height = outSize;
    const ctx = outCanvas.getContext('2d');

    const stageSize = cropCanvas.width;
    const frameSize = stageSize * 0.82;
    const ratio = outSize / frameSize;

    ctx.fillStyle = '#0A1120';
    ctx.fillRect(0, 0, outSize, outSize);
    ctx.save();
    ctx.translate(outSize / 2 + cropState.offsetX * ratio, outSize / 2 + cropState.offsetY * ratio);
    ctx.rotate((cropState.rotationDeg * Math.PI) / 180);
    const totalScale = cropState.baseScale * cropState.scale * ratio;
    ctx.scale(totalScale, totalScale);
    ctx.drawImage(cropState.img, -cropState.img.width / 2, -cropState.img.height / 2);
    ctx.restore();

    return outCanvas.toDataURL('image/png');
  }

  if (campUploadBox && campPhotoInput) {
    campUploadBox.addEventListener('click', () => {
      if (typeof preloadCampaignVideoDeps === 'function') preloadCampaignVideoDeps();
      campPhotoInput.click();
    });
    campUploadBox.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        campPhotoInput.click();
      }
    });
    campPhotoInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) {
        openCropModalWithFile(file);
      }
      campPhotoInput.value = '';
    });
  }

  // Cropper Pointer & Wheel Interactions
  if (cropStageWrap) {
    cropStageWrap.addEventListener('pointerdown', (e) => {
      cropState.dragging = true;
      cropState.lastX = e.clientX;
      cropState.lastY = e.clientY;
      try { cropStageWrap.setPointerCapture(e.pointerId); } catch (err) {}
    });
    cropStageWrap.addEventListener('pointermove', (e) => {
      if (!cropState.dragging) return;
      const rect = cropStageWrap.getBoundingClientRect();
      const scaleFactor = cropCanvas ? cropCanvas.width / Math.max(1, rect.width) : 1;
      cropState.offsetX += (e.clientX - cropState.lastX) * scaleFactor;
      cropState.offsetY += (e.clientY - cropState.lastY) * scaleFactor;
      cropState.lastX = e.clientX;
      cropState.lastY = e.clientY;
      drawCropStage();
    });
    const endDrag = () => { cropState.dragging = false; };
    cropStageWrap.addEventListener('pointerup', endDrag);
    cropStageWrap.addEventListener('pointercancel', endDrag);
    cropStageWrap.addEventListener('wheel', (e) => {
      e.preventDefault();
      const nextZoom = Math.min(3, Math.max(1, cropState.scale + (e.deltaY < 0 ? 0.1 : -0.1)));
      cropState.scale = nextZoom;
      if (cropZoomRange) cropZoomRange.value = String(nextZoom.toFixed(2));
      drawCropStage();
    }, { passive: false });
  }

  if (cropZoomRange) {
    cropZoomRange.addEventListener('input', () => {
      cropState.scale = parseFloat(cropZoomRange.value) || 1;
      drawCropStage();
    });
  }

  if (cropRotateBtn) {
    cropRotateBtn.addEventListener('click', () => {
      cropState.rotationDeg = (cropState.rotationDeg + 90) % 360;
      drawCropStage();
    });
  }

  if (cropCancelBtn) cropCancelBtn.addEventListener('click', closeCropModal);
  if (cropCancelFooterBtn) cropCancelFooterBtn.addEventListener('click', closeCropModal);

  if (cropConfirmBtn) {
    cropConfirmBtn.addEventListener('click', () => {
      croppedPhotoDataUrl = exportCroppedSquare(600);
      if (croppedPhotoDataUrl && campUploadBox && campUploadThumb) {
        campUploadBox.classList.add('has-image');
        campUploadThumb.innerHTML = `<img src="${croppedPhotoDataUrl}" alt="Selected Portrait">`;
        if (campUploadTitle) campUploadTitle.textContent = 'Photo Selected';
        if (campUploadHint) campUploadHint.textContent = 'Tap to change or re-crop photo';
      }
      closeCropModal();
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawCurvedTextOnArc(ctx, text, fontStr, fillStyle, cx, cy, radius, startAngleOffset = 0, spanScale = 1.0) {
    // Render intact Malayalam ligatures offscreen first, then sample vertical strips along circular arc
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    tctx.font = fontStr;
    const metrics = tctx.measureText(text);
    const padX = 24;
    const textW = Math.max(40, Math.ceil(metrics.width));
    const canvasW = textW + padX * 2;
    const canvasH = 120;
    tmp.width = canvasW;
    tmp.height = canvasH;
    tctx.font = fontStr;
    tctx.fillStyle = fillStyle;
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.fillText(text, canvasW / 2, canvasH / 2);

    const totalArc = (textW / radius) * spanScale;
    const startAngle = -Math.PI / 2 - totalArc / 2 + startAngleOffset;
    const stepPx = 2;

    for (let sx = padX; sx < canvasW - padX; sx += stepPx) {
      const frac = (sx + stepPx * 0.5 - padX) / textW;
      const angle = startAngle + frac * totalArc;
      const px = cx + Math.cos(angle) * radius;
      const py = cy + Math.sin(angle) * radius;

      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle + Math.PI / 2);
      ctx.drawImage(tmp, sx, 0, stepPx + 0.6, canvasH, -stepPx * 0.5, -canvasH * 0.5, stepPx + 0.6, canvasH);
      ctx.restore();
    }
  }

  function drawArchPath(ctx, cx, arcY, halfW, bottomY) {
    ctx.beginPath();
    ctx.moveTo(cx - halfW, bottomY);
    ctx.lineTo(cx - halfW, arcY);
    ctx.arc(cx, arcY, halfW, Math.PI, 0, false);
    ctx.lineTo(cx + halfW, bottomY);
    ctx.closePath();
  }

  function drawSineRibbon(ctx, x1, x2, yBase, amp, cycles, strokeStyle, lineWidth) {
    ctx.beginPath();
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = x1 + (x2 - x1) * t;
      const y = yBase + Math.sin(t * Math.PI * 2 * cycles) * amp;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  function renderCampaignPoster(incrementCounter = false) {
    if (!campResultCanvas || !croppedPhotoDataUrl) return;
    const nameVal = (campNameInput ? campNameInput.value.trim() : '') || 'Well-Wisher';
    const placeVal = campPlaceInput ? campPlaceInput.value.trim() : '';

    const portraitImg = new Image();
    portraitImg.onload = () => {
      const W = 1080;
      const H = 1350;
      campResultCanvas.width = W;
      campResultCanvas.height = H;
      const ctx = campResultCanvas.getContext('2d');
      const isNavyMode = selectedTheme === 'navy';

      // Theme Colors matched to uploaded Reference Model (default Cream Arch) + Navy option
      const bgColor = isNavyMode ? '#0A1120' : '#F4EFE4';
      const darkInk = isNavyMode ? '#F8FAFC' : '#111827';
      const mutedInk = isNavyMode ? '#CBD5E1' : '#334155';
      const archGold = isNavyMode ? '#EED074' : '#E7BC46';
      const crimsonBar = isNavyMode ? '#1E3A6E' : '#BA1D2C';
      const crimsonTitle = isNavyMode ? '#EED074' : '#BA1D2C';
      const oliveTitle = isNavyMode ? '#FFFFFF' : '#587437';
      const waveOpacity = isNavyMode ? 0.14 : 0.08;

      // 1. Background Canvas + Subtle Paper Fiber Texture
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);

      // Subtle paper noise & horizontal watermark waves (like reference top/bottom texture)
      ctx.save();
      ctx.strokeStyle = isNavyMode ? `rgba(238, 208, 116, ${waveOpacity})` : `rgba(120, 113, 108, ${waveOpacity})`;
      ctx.lineWidth = 1.6;
      for (let wy = 115; wy <= 220; wy += 18) {
        drawSineRibbon(ctx, 0, W, wy, 4, 8, ctx.strokeStyle, 1.3);
      }
      for (let wy = 1190; wy <= 1285; wy += 18) {
        drawSineRibbon(ctx, 0, W, wy, 5, 9, ctx.strokeStyle, 1.5);
      }
      ctx.restore();

      // 2. Top Header Bar (Left 40th Heritage Box + Right Organizers Lockup)
      // Left 40 Years Official Box
      ctx.save();
      ctx.strokeStyle = isNavyMode ? 'rgba(238, 208, 116, 0.7)' : '#334155';
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 46, 336, 62);
      ctx.fillStyle = isNavyMode ? '#EED074' : '#0F172A';
      ctx.font = '800 36px Montserrat, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('40', 112, 89);

      ctx.beginPath();
      ctx.moveTo(150, 46);
      ctx.lineTo(150, 108);
      ctx.stroke();

      ctx.font = '800 17px Montserrat, sans-serif';
      ctx.fillText('1986 – 2026', 238, 72);
      ctx.font = '700 11px Montserrat, sans-serif';
      ctx.fillStyle = mutedInk;
      ctx.fillText('KAPPAD RUBY JUBILEE', 238, 93);

      ctx.beginPath();
      ctx.moveTo(324, 46);
      ctx.lineTo(324, 108);
      ctx.stroke();

      ctx.fillStyle = isNavyMode ? '#EED074' : '#0F172A';
      ctx.font = '800 13px Montserrat, sans-serif';
      ctx.fillText('ESTD', 366, 72);
      ctx.fillText('1986', 366, 94);
      ctx.restore();

      // Top-Right Official Malayalam Organizers Title (Dynamic measureText -> ZERO overlap)
      ctx.save();
      ctx.textAlign = 'right';
      ctx.font = '800 18px "Noto Sans Malayalam", sans-serif';
      const rightLabel = 'ജാമിഅ: ഐനുൽ ഹുദാ';
      const leftLabel = 'ഐനുൽ ഹുദാ യതീംഖാന';
      const rightW = ctx.measureText(rightLabel).width;
      const rightEnd = W - 70;
      const dotX = rightEnd - rightW - 18;
      const leftEnd = dotX - 18;

      ctx.fillStyle = darkInk;
      ctx.fillText(leftLabel, leftEnd, 84);

      ctx.fillStyle = isNavyMode ? '#EED074' : '#B48B28';
      ctx.beginPath();
      ctx.arc(dotX, 78, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = darkInk;
      ctx.fillText(rightLabel, rightEnd, 84);
      ctx.restore();

      // 3. Flowing Triple Side Ribbons behind Center Arch
      const ribbonY = 448;
      drawSineRibbon(ctx, 0, 260, ribbonY - 22, 11, 2.2, isNavyMode ? '#EED074' : '#B91C1C', 5);
      drawSineRibbon(ctx, 0, 260, ribbonY, 11, 2.2, isNavyMode ? '#38BDF8' : '#15803D', 5);
      drawSineRibbon(ctx, 0, 260, ribbonY + 22, 11, 2.2, isNavyMode ? '#FFFFFF' : '#0F172A', 5);

      drawSineRibbon(ctx, W - 260, W, ribbonY - 22, 11, 2.2, isNavyMode ? '#EED074' : '#B91C1C', 5);
      drawSineRibbon(ctx, W - 260, W, ribbonY, 11, 2.2, isNavyMode ? '#38BDF8' : '#15803D', 5);
      drawSineRibbon(ctx, W - 260, W, ribbonY + 22, 11, 2.2, isNavyMode ? '#FFFFFF' : '#0F172A', 5);

      // 4. Center Golden Arch Frame + Curved Malayalam Slogan + User Portrait
      const archCX = W / 2;
      const archCY = 415;
      const outerR = 272;
      const innerR = 200;
      const archBottomY = 668;

      // Golden Arch Outer Silhouette
      drawArchPath(ctx, archCX, archCY, outerR, archBottomY);
      ctx.fillStyle = archGold;
      ctx.fill();

      // Curved Malayalam Slogan along Top of Golden Arch ("ഞാനും കാപ്പാട്ടേക്ക് !")
      drawCurvedTextOnArc(
        ctx,
        'ഞാനും കാപ്പാട്ടേക്ക് !',
        '800 35px "Noto Sans Malayalam", sans-serif',
        isNavyMode ? '#0A1120' : '#111827',
        archCX,
        archCY,
        (outerR + innerR) / 2 + 2,
        0,
        1.04
      );

      // Inner Arch Background & Portrait Clip
      ctx.save();
      drawArchPath(ctx, archCX, archCY, innerR, archBottomY);
      ctx.fillStyle = isNavyMode ? '#111D35' : '#FFFFFF';
      ctx.fill();
      ctx.clip();

      const photoW = innerR * 2;
      const photoH = archBottomY - (archCY - innerR);
      const drawSize = Math.max(photoW, photoH);
      ctx.drawImage(
        portraitImg,
        archCX - drawSize / 2,
        archCY - innerR,
        drawSize,
        drawSize
      );
      ctx.restore();

      // Thin inner trim inside photo arch
      ctx.save();
      drawArchPath(ctx, archCX, archCY, innerR, archBottomY);
      ctx.strokeStyle = isNavyMode ? '#0A1120' : 'rgba(17, 24, 39, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // 5. Crisp Solid Nameplate Rectangle Directly Under Arch
      const barW = 584;
      const barH = placeVal ? 88 : 74;
      const barX = (W - barW) / 2;
      const barY = archBottomY;

      ctx.fillStyle = crimsonBar;
      ctx.fillRect(barX, barY, barW, barH);
      if (isNavyMode) {
        ctx.strokeStyle = '#EED074';
        ctx.lineWidth = 2;
        ctx.strokeRect(barX, barY, barW, barH);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 36px Montserrat, "Noto Sans Malayalam", sans-serif';
      ctx.fillText(nameVal, W / 2, barY + (placeVal ? 43 : 49), barW - 40);

      if (placeVal) {
        ctx.fillStyle = '#FDE68A';
        ctx.font = '700 20px Montserrat, "Noto Sans Malayalam", sans-serif';
        ctx.fillText(placeVal, W / 2, barY + 73, barW - 40);
      }

      // 6. Dual-Column Event Title Section
      const titleY = barY + barH + 74;
      // Left Column (Olive/Navy): ഐനുൽ ഹുദാ / 40-ാം വാർഷികവും
      ctx.textAlign = 'right';
      ctx.fillStyle = oliveTitle;
      ctx.font = '800 50px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ഐനുൽ ഹുദാ', 506, titleY, 420);
      ctx.fillText('40-ാം വാർഷികവും', 506, titleY + 62, 420);

      // Right Column (Crimson/Gold): ഹസനി സനദ് ദാന / സമ്മേളനവും
      ctx.textAlign = 'left';
      ctx.fillStyle = crimsonTitle;
      ctx.font = '800 28px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ഹസനി സനദ് ദാന', 536, titleY - 12, 460);
      ctx.font = '900 66px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('സമ്മേളനവും', 534, titleY + 60, 472);

      // 7. Delicate Wavy Divider Across Width
      drawSineRibbon(ctx, 72, W - 72, titleY + 104, 4.5, 14, isNavyMode ? 'rgba(238,208,116,0.55)' : '#C2745E', 2);

      // 8. Bottom 3-Column Program Highlights | Circle Seal | Date & Venue
      const rowY = titleY + 148;

      // Left Info Column
      ctx.textAlign = 'left';
      ctx.fillStyle = darkInk;
      ctx.font = '800 22px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('🎓  ഹസനി സനദ് ദാന', 76, rowY + 16, 330);
      ctx.fillText('     മഹാ സമ്മേളനം', 76, rowY + 46, 330);

      ctx.font = '800 21px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('📖  40-ാം വാർഷിക സുവനീർ', 76, rowY + 106, 330);
      ctx.fillText('     & 12 സ്ഥാപന സംഗമം', 76, rowY + 136, 330);

      // Center Circular Seal ("Kappad Beach Rd • Pin 673304")
      const sealCX = 516;
      const sealCY = rowY + 72;
      ctx.beginPath();
      ctx.arc(sealCX, sealCY, 74, 0, Math.PI * 2);
      ctx.fillStyle = isNavyMode ? '#111D35' : '#FAF7F0';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = isNavyMode ? '#EED074' : '#C2745E';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sealCX, sealCY, 66, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = isNavyMode ? 'rgba(238,208,116,0.45)' : 'rgba(194,116,94,0.45)';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = crimsonTitle;
      ctx.font = '800 19px Montserrat, sans-serif';
      ctx.fillText('KAPPAD', sealCX, sealCY - 16);
      ctx.font = '800 21px Montserrat, sans-serif';
      ctx.fillText('BEACH RD', sealCX, sealCY + 10);
      ctx.fillStyle = mutedInk;
      ctx.font = '700 16px Montserrat, sans-serif';
      ctx.fillText('PIN 673304', sealCX, sealCY + 36);

      // Right Date & Venue Column
      const dateX = 630;
      ctx.textAlign = 'left';
      ctx.fillStyle = darkInk;
      ctx.font = '900 48px Montserrat, sans-serif';
      ctx.fillText('24–26', dateX, rowY + 34);

      ctx.font = '800 20px Montserrat, sans-serif';
      ctx.fillStyle = crimsonTitle;
      ctx.fillText('DEC', dateX + 156, rowY + 12);
      ctx.fillStyle = darkInk;
      ctx.fillText('2026', dateX + 156, rowY + 36);

      ctx.font = '900 30px Montserrat, sans-serif';
      ctx.fillStyle = darkInk;
      ctx.fillText('3 DAYS', dateX + 232, rowY + 34);

      ctx.font = '900 22px Montserrat, sans-serif';
      ctx.fillText('AINUL HUDA CAMPUS', dateX, rowY + 78, 378);

      ctx.fillStyle = mutedInk;
      ctx.font = '700 17px Montserrat, sans-serif';
      ctx.fillText('Khazi Kunhi Hassan Musliyar Jamia', dateX, rowY + 106, 378);

      ctx.fillStyle = darkInk;
      ctx.font = '800 25px Montserrat, sans-serif';
      ctx.fillText('Kappad – ', dateX, rowY + 140);
      const kw = ctx.measureText('Kappad – ').width;
      ctx.fillStyle = crimsonTitle;
      ctx.fillText('Kozhikode', dateX + kw, rowY + 140);

      // 9. Bottom Rounded Pill Footer anchored cleanly at bottom edge
      const pillW = 540;
      const pillH = 74;
      const pillX = (W - pillW) / 2;
      const pillY = H - pillH;
      ctx.beginPath();
      ctx.moveTo(pillX, H);
      ctx.lineTo(pillX, pillY + 34);
      ctx.arcTo(pillX, pillY, pillX + 34, pillY, 34);
      ctx.lineTo(pillX + pillW - 34, pillY);
      ctx.arcTo(pillX + pillW, pillY, pillX + pillW, pillY + 34, 34);
      ctx.lineTo(pillX + pillW, H);
      ctx.closePath();
      ctx.fillStyle = isNavyMode ? '#EED074' : '#0B0F17';
      ctx.fill();

      ctx.textAlign = 'center';
      ctx.fillStyle = isNavyMode ? '#0A1120' : '#FFFFFF';
      ctx.font = '800 26px "Noto Sans Malayalam", Montserrat, sans-serif';
      ctx.fillText('ഐനുൽ ഹുദാ കാമ്പസ് കാപ്പാട്', W / 2, pillY + 46);

      generatedPosterDataUrl = campResultCanvas.toDataURL('image/png');
      if (campPreviewImg) campPreviewImg.src = generatedPosterDataUrl;
      if (campResultArea) {
        campResultArea.style.display = 'block';
        campResultArea.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      if (incrementCounter) {
        extraJoined += 1;
        localStorage.setItem('ainulhuda_campaign_joined', String(extraJoined));
        updateJoinedBadge();
      }
    };
    portraitImg.src = croppedPhotoDataUrl;
  }

  if (campaignForm) {
    campaignForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = campNameInput ? campNameInput.value.trim() : '';
      if (!nameVal) {
        if (campNameInput) campNameInput.focus();
        return;
      }
      if (!croppedPhotoDataUrl) {
        alert('ദയവായി നിങ്ങളുടെ ഫോട്ടോ തിരഞ്ഞെടുക്കുക (Please upload and crop your photo first).');
        if (campPhotoInput) campPhotoInput.click();
        return;
      }
      renderCampaignPoster(true);
    });
  }

  if (campDownloadBtn) {
    campDownloadBtn.addEventListener('click', () => {
      if (!generatedPosterDataUrl) return;
      const safeName = ((campNameInput && campNameInput.value.trim()) || 'kappad-ainul-huda')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '') || 'poster';
      const a = document.createElement('a');
      a.href = generatedPosterDataUrl;
      a.download = `njanum-kappattekk-${safeName}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  if (campShareWaBtn) {
    campShareWaBtn.addEventListener('click', async () => {
      const shareUrl = getDirectCampaignShareUrl();
      const shareText = `*ഞാനും കാപ്പാട്ടേക്ക് !*\nഐനുൽ ഹുദാ 40-ാം വാർഷികവും ഹസനി സനദ് ദാന സമ്മേളനവും\n2026 ഡിസംബർ 24, 25, 26 • കാപ്പാട്\n\nഈ ഒറ്റ ലിങ്കിൽ കയറി നിങ്ങളുടെ ഫോട്ടോയും പേരും നൽകി പോസ്റ്ററും 30 സെക്കന്റ് വീഡിയോയും നിർമ്മിക്കൂ:\n${shareUrl}`;

      // Try native Web Share with PNG image on mobile devices
      if (navigator.share && generatedPosterDataUrl) {
        try {
          const res = await fetch(generatedPosterDataUrl);
          const blob = await res.blob();
          const file = new File([blob], 'njanum-kappattekk.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'ഞാനും കാപ്പാട്ടേക്ക് ! • Kappad Ainul Huda 40th Anniversary',
              text: shareText,
              files: [file]
            });
            return;
          }
        } catch (err) {
          // Fallback to WhatsApp link below
        }
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
    });
  }

  if (campResetBtn) {
    campResetBtn.addEventListener('click', () => {
      if (campResultArea) campResultArea.style.display = 'none';
      if (campPhotoInput) campPhotoInput.click();
    });
  }

  /* ==========================================================================
     15. Personalized Campaign Status Video Generator ("ഞാനും കാപ്പാടേക്ക് !")
     ========================================================================== */
  const campGenerateVideoBtn = document.getElementById('campGenerateVideoBtn');
  const campQuickVideoBtn = document.getElementById('campQuickVideoBtn');
  const campVideoAudioOptions = document.getElementById('campVideoAudioOptions');
  const campVideoArea = document.getElementById('campVideoArea');
  const campVideoStatusBadge = document.getElementById('campVideoStatusBadge');
  const campVideoProgressWrap = document.getElementById('campVideoProgressWrap');
  const campVideoProgressFill = document.getElementById('campVideoProgressFill');
  const campVideoProgressText = document.getElementById('campVideoProgressText');
  const campVideoCanvas = document.getElementById('campVideoCanvas');
  const campVideoPlayer = document.getElementById('campVideoPlayer');
  const campVideoActions = document.getElementById('campVideoActions');
  const campVideoDownloadBtn = document.getElementById('campVideoDownloadBtn');
  const campVideoDownloadLabel = document.getElementById('campVideoDownloadLabel');
  const campVideoShareBtn = document.getElementById('campVideoShareBtn');
  const campVideoReplayBtn = document.getElementById('campVideoReplayBtn');

  let selectedAudioMode = 'voice';
  if (campVideoAudioOptions) {
    campVideoAudioOptions.addEventListener('click', (e) => {
      const pill = e.target.closest('.camp-audio-pill');
      if (!pill) return;
      campVideoAudioOptions.querySelectorAll('.camp-audio-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      selectedAudioMode = pill.getAttribute('data-audio') || 'voice';
    });
  }

  let generatedVideoBlob = null;
  let generatedVideoUrl = '';
  let generatedVideoExt = 'webm';
  let isRenderingCampaignVideo = false;
  let cachedRenderedAudioBuf = null;
  let cachedScaledAssets = null;
  const cachedAacBuffers = {};

  function clamp01(v) {
    return Math.min(1, Math.max(0, v));
  }

  function easeOutCubic(t) {
    const x = clamp01(t);
    return 1 - Math.pow(1 - x, 3);
  }

  function easeInOutQuad(t) {
    const x = clamp01(t);
    return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
  }

  function makePreRenderedAsset(src, targetW) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (!targetW || img.width <= targetW) {
          resolve(img);
          return;
        }
        const scale = targetW / img.width;
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        const cx = c.getContext('2d');
        cx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function loadImageAsset(src) {
    return makePreRenderedAsset(src, 0);
  }

  function drawCoverImage(ctx, img, W, H, zoom = 1, panX = 0, panY = 0) {
    if (!img || !img.width || !img.height) return;
    const scale = Math.max(W / img.width, H / img.height) * zoom;
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (W - dw) / 2 + panX;
    const dy = (H - dh) / 2 + panY;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function pickSupportedVideoMime() {
    if (typeof MediaRecorder === 'undefined') return '';
    const candidates = [
      'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
      'video/mp4;codecs=avc1',
      'video/mp4',
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm'
    ];
    for (const mime of candidates) {
      try {
        if (MediaRecorder.isTypeSupported(mime)) return mime;
      } catch (e) {}
    }
    return '';
  }

  // Pre-build static Scene 5 overlay cache so rendering 600 frames runs in <1ms/frame
  function buildScene5StaticBackdrop(W, H, isIvory) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    const finGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isIvory) {
      finGrad.addColorStop(0, '#FFFDF7');
      finGrad.addColorStop(0.6, '#F8F4E8');
      finGrad.addColorStop(1, '#EDE4CA');
    } else {
      finGrad.addColorStop(0, '#070E1E');
      finGrad.addColorStop(0.55, '#0E1D3B');
      finGrad.addColorStop(1, '#060B17');
    }
    ctx.fillStyle = finGrad;
    ctx.fillRect(0, 0, W, H);

    const aura = ctx.createRadialGradient(W / 2, 470, 20, W / 2, 470, 380);
    aura.addColorStop(0, isIvory ? 'rgba(217, 165, 32, 0.2)' : 'rgba(238, 208, 116, 0.26)');
    aura.addColorStop(1, 'transparent');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = isIvory ? '#B48B28' : '#EED074';
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 22, 22, W - 44, H - 44, 30);
    ctx.stroke();

    ctx.strokeStyle = isIvory ? 'rgba(10, 17, 32, 0.2)' : 'rgba(238, 208, 116, 0.32)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 34, 34, W - 68, H - 68, 24);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isIvory ? '#0A1120' : '#EED074';
    ctx.font = '800 18px Montserrat, sans-serif';
    ctx.fillText('1986 – 2026  •  40TH ANNIVERSARY', W / 2, 86);

    ctx.fillStyle = isIvory ? '#1E3A6E' : '#FFFFFF';
    ctx.font = '800 28px "Noto Sans Malayalam", sans-serif';
    ctx.fillText('ഐനുൽ ഹുദാ യതീംഖാന കാപ്പാട്', W / 2, 132);

    ctx.fillStyle = isIvory ? '#475569' : '#CBD5E1';
    ctx.font = '700 15px Montserrat, sans-serif';
    ctx.fillText('KHAZI KUNHI HASSAN MUSLIYAR JAMIA AINUL HUDA', W / 2, 162);

    return c;
  }

  function buildGradientOverlay(W, H, topAlpha, midAlpha, botAlpha) {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `rgba(7, 14, 30, ${topAlpha})`);
    g.addColorStop(0.46, `rgba(10, 17, 32, ${midAlpha})`);
    g.addColorStop(1, `rgba(7, 14, 30, ${botAlpha})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    return c;
  }

  function renderVideoFrame(ctx, W, H, elapsedSec, assets, opts) {
    const { coastImg, gatewayImg, campusImg, portraitImg, grad1Img, grad2Img, grad3Img, grad4Img, scene5Bg } = assets;
    const { nameVal, placeVal, isIvory } = opts;
    const SAFE_W = W - 88; // 632px crisp safe margin

    ctx.fillStyle = '#070E1E';
    ctx.fillRect(0, 0, W, H);

    // ------------------------------------------------------------------------
    // SCENE 1 (0.0s - 6.0s): 1498 Vasco da Gama & Historic Kappad Coast
    // Matches Voiceover s1 (0.15s - 5.77s)
    // ------------------------------------------------------------------------
    if (elapsedSec < 6.05) {
      const p1 = clamp01(elapsedSec / 6.0);
      const alpha1 = elapsedSec < 0.55 ? clamp01(elapsedSec / 0.55) : (elapsedSec > 5.4 ? 1 - clamp01((elapsedSec - 5.4) / 0.65) : 1);
      ctx.save();
      ctx.globalAlpha = alpha1;
      if (coastImg) {
        drawCoverImage(ctx, coastImg, W, H, 1.04 + p1 * 0.1, -24 + p1 * 48, 0);
      }
      if (grad1Img) ctx.drawImage(grad1Img, 0, 0, W, H);

      const textUp = (1 - easeOutCubic(elapsedSec / 1.0)) * 26;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '800 22px Montserrat, sans-serif';
      ctx.fillText('MAY 20, 1498  •  HISTORIC KAPPAD SHORES', W / 2, 235 + textUp, SAFE_W);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 42px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ചരിത്രമുറങ്ങുന്ന കാപ്പാട് തീരം', W / 2, 310 + textUp, SAFE_W);

      // Clean dark pill box for bottom narration subtitle alignment
      ctx.fillStyle = 'rgba(10, 17, 32, 0.78)';
      drawRoundedRect(ctx, 48, 860 - textUp * 0.35, W - 96, 175, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(238, 208, 116, 0.55)';
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 48, 860 - textUp * 0.35, W - 96, 175, 22);
      ctx.stroke();

      ctx.fillStyle = '#EED074';
      ctx.font = '700 24px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('1498-ൽ വാസ്കോഡഗാമ കപ്പലിറങ്ങിയ', W / 2, 916 - textUp * 0.35, SAFE_W - 40);
      ctx.fillText('അറബിക്കടലിന്റെ ചരിത്ര തീരം...', W / 2, 958 - textUp * 0.35, SAFE_W - 40);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 18px Montserrat, sans-serif';
      ctx.fillText('WHERE GLOBAL MARITIME HISTORY BEGAN', W / 2, 1006 - textUp * 0.35, SAFE_W - 40);
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // SCENE 2 (5.8s - 11.4s): Zamorin Defense & PKK Bava's Compassionate Dream
    // Matches Voiceover s2 (6.00s - 11.04s)
    // ------------------------------------------------------------------------
    if (elapsedSec >= 5.8 && elapsedSec < 11.5) {
      const localT = elapsedSec - 5.8;
      const alpha2 = localT < 0.6 ? clamp01(localT / 0.6) : (elapsedSec > 10.8 ? 1 - clamp01((elapsedSec - 10.8) / 0.7) : 1);
      const p2 = clamp01(localT / 5.6);
      ctx.save();
      ctx.globalAlpha = alpha2;
      if (coastImg) {
        drawCoverImage(ctx, coastImg, W, H, 1.15 - p2 * 0.08, 30 - p2 * 56, -14 + p2 * 20);
      }
      if (grad2Img) ctx.drawImage(grad2Img, 0, 0, W, H);

      const s2Ease = (1 - easeOutCubic(localT / 1.0)) * 24;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '800 22px Montserrat, sans-serif';
      ctx.fillText('FROM STRUGGLE TO HOPE', W / 2, 240 + s2Ease, SAFE_W);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 36px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('സാമൂതിരി പോരാടിയ തീരം', W / 2, 306 + s2Ease, SAFE_W);

      const qAlpha = clamp01((localT - 0.35) / 0.65);
      ctx.save();
      ctx.globalAlpha = alpha2 * qAlpha;
      ctx.fillStyle = 'rgba(10, 17, 32, 0.86)';
      drawRoundedRect(ctx, 48, 440, W - 96, 415, 24);
      ctx.fill();
      ctx.strokeStyle = '#EED074';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, 48, 440, W - 96, 415, 24);
      ctx.stroke();

      ctx.fillStyle = '#EED074';
      ctx.font = '800 24px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('പി.കെ.കെ. ബാവ (PKK Bava)', W / 2, 510, SAFE_W - 48);
      ctx.fillText('കരുണയോടെ കണ്ട വിശുദ്ധ സ്വപ്നം', W / 2, 554, SAFE_W - 48);

      ctx.strokeStyle = 'rgba(238, 208, 116, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(130, 588);
      ctx.lineTo(W - 130, 588);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 24px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('"അനാഥ മക്കൾക്ക് അഭയവും അറിവും നൽകുന്ന', W / 2, 650, SAFE_W - 48);
      ctx.fillText('ഒരു വിജ്ഞാന സാമ്രാജ്യം ഈ തീരത്ത്', W / 2, 698, SAFE_W - 48);
      ctx.fillText('ഉയർന്നുവരണം!"', W / 2, 746, SAFE_W - 48);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '700 17px Montserrat, sans-serif';
      ctx.fillText('A SANCTUARY OF CARE & EDUCATION', W / 2, 814, SAFE_W - 48);
      ctx.restore();
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // SCENE 3 (11.1s - 17.1s): 1986 Birth of Ainul Huda & Khazi Kunhi Hassan Musliyar
    // Matches Voiceover s3 (11.30s - 16.84s)
    // ------------------------------------------------------------------------
    if (elapsedSec >= 11.1 && elapsedSec < 17.2) {
      const localT = elapsedSec - 11.1;
      const alpha3 = localT < 0.6 ? clamp01(localT / 0.6) : (elapsedSec > 16.5 ? 1 - clamp01((elapsedSec - 16.5) / 0.7) : 1);
      const p3 = clamp01(localT / 6.0);
      ctx.save();
      ctx.globalAlpha = alpha3;
      if (gatewayImg) {
        drawCoverImage(ctx, gatewayImg, W, H, 1.04 + p3 * 0.1, 0, 10 - p3 * 20);
      }
      if (grad3Img) ctx.drawImage(grad3Img, 0, 0, W, H);

      const s3Ease = (1 - easeOutCubic(localT / 0.95)) * 22;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '900 62px Montserrat, sans-serif';
      ctx.fillText('1986', W / 2, 260 + s3Ease, SAFE_W);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 36px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ഐനുൽ ഹുദയുടെ ഉദയം', W / 2, 325 + s3Ease, SAFE_W);

      ctx.fillStyle = 'rgba(10, 17, 32, 0.84)';
      drawRoundedRect(ctx, 48, 815 - s3Ease * 0.3, W - 96, 200, 22);
      ctx.fill();
      ctx.strokeStyle = 'rgba(238, 208, 116, 0.6)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 48, 815 - s3Ease * 0.3, W - 96, 200, 22);
      ctx.stroke();

      ctx.fillStyle = '#EED074';
      ctx.font = '800 26px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ഖാസി കുഞ്ഞിഹസ്സൻ മുസ്ലിയാരുടെ', W / 2, 875 - s3Ease * 0.3, SAFE_W - 44);
      ctx.fillText('ആത്മീയ നേതൃത്വത്തിൽ ശിലാസ്ഥാപനം', W / 2, 918 - s3Ease * 0.3, SAFE_W - 44);

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '600 19px "Noto Sans Malayalam", Montserrat, sans-serif';
      ctx.fillText('ചെറിയൊരു ഷെഡ്ഡിൽ നിന്നും മഹാ കാമ്പസിലേക്ക്', W / 2, 974 - s3Ease * 0.3, SAFE_W - 44);
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // SCENE 4 (16.9s - 22.5s): 40 Golden Years, 12 Institutions & 350+ Scholars
    // Matches Voiceover s4 (17.10s - 22.19s)
    // ------------------------------------------------------------------------
    if (elapsedSec >= 16.9 && elapsedSec < 22.6) {
      const localT = elapsedSec - 16.9;
      const alpha4 = localT < 0.6 ? clamp01(localT / 0.6) : (elapsedSec > 21.9 ? 1 - clamp01((elapsedSec - 21.9) / 0.7) : 1);
      const p4 = clamp01(localT / 5.5);
      ctx.save();
      ctx.globalAlpha = alpha4;
      if (campusImg) {
        drawCoverImage(ctx, campusImg, W, H, 1.12 - p4 * 0.08, 16 - p4 * 32, 0);
      }
      if (grad4Img) ctx.drawImage(grad4Img, 0, 0, W, H);

      const crestScale = 0.74 + easeOutCubic(localT / 0.85) * 0.26;
      ctx.save();
      ctx.translate(W / 2, 345);
      ctx.scale(crestScale, crestScale);
      ctx.beginPath();
      ctx.arc(0, 0, 90, 0, Math.PI * 2);
      ctx.fillStyle = '#0A1120';
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#EED074';
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '900 72px Montserrat, sans-serif';
      ctx.fillText('40', 0, 25);
      ctx.restore();

      const slide4 = (1 - easeOutCubic(localT / 0.9)) * 22;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '800 21px Montserrat, sans-serif';
      ctx.fillText('1986 – 2026  •  FOUR DECADES OF GRACE', W / 2, 492 + slide4, SAFE_W);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 38px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('40 സുവർണ്ണ വർഷങ്ങൾ', W / 2, 558 + slide4, SAFE_W);

      ctx.fillStyle = '#EED074';
      ctx.font = '700 25px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('12 മഹാ പ്രസ്ഥാനങ്ങൾ • 350+ ഹസനി പണ്ഡിതർ', W / 2, 616 + slide4, SAFE_W);

      ctx.fillStyle = 'rgba(10, 17, 32, 0.84)';
      drawRoundedRect(ctx, 56, 915 - slide4 * 0.3, W - 112, 130, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(238, 208, 116, 0.55)';
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 56, 915 - slide4 * 0.3, W - 112, 130, 20);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 24px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('കാപ്പാടിന്റെ തിരുമുറ്റത്ത് മഹാ സംഗമം', W / 2, 968 - slide4 * 0.3, SAFE_W - 44);

      ctx.fillStyle = '#EED074';
      ctx.font = '800 23px Montserrat, sans-serif';
      ctx.fillText('DECEMBER 24, 25, 26, 2026', W / 2, 1014 - slide4 * 0.3, SAFE_W - 44);
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // SCENE 5 (22.2s - 30.0s): User Photo + Name + Grand Finale "ഞാനും കാപ്പാട്ടേക്ക് !"
    // Matches Voiceover s5 (22.45s - 29.48s)
    // ------------------------------------------------------------------------
    if (elapsedSec >= 22.2) {
      const localT = elapsedSec - 22.2;
      const enterAlpha = clamp01(localT / 0.65);

      ctx.save();
      ctx.globalAlpha = enterAlpha;

      if (scene5Bg) {
        ctx.drawImage(scene5Bg, 0, 0, W, H);
      }

      // Subtle orbiting sparkles around portrait
      ctx.fillStyle = isIvory ? 'rgba(180, 139, 40, 0.42)' : 'rgba(238, 208, 116, 0.5)';
      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2 + elapsedSec * 0.45;
        const rad = 225 + (i % 3) * 44;
        const sx = W / 2 + Math.cos(angle) * rad;
        const sy = 405 + Math.sin(angle) * rad;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      // Centered User Portrait Reveal
      const picScale = 0.8 + easeOutCubic(localT / 0.85) * 0.2;
      const cx = W / 2;
      const cy = 400;
      const radius = 165 * picScale;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(elapsedSec * 0.35);
      ctx.beginPath();
      ctx.setLineDash([14, 10]);
      ctx.arc(0, 0, radius + 15, 0, Math.PI * 2);
      ctx.strokeStyle = isIvory ? '#B48B28' : 'rgba(238, 208, 116, 0.75)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
      ctx.fillStyle = isIvory ? '#B48B28' : '#EED074';
      ctx.fill();

      if (portraitImg) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(portraitImg, cx - radius, cy - radius, radius * 2, radius * 2);
        ctx.restore();
      }

      const badgePop = easeOutCubic((localT - 0.3) / 0.45);
      if (badgePop > 0) {
        ctx.save();
        ctx.translate(cx + 120 * picScale, cy - 120 * picScale);
        ctx.scale(badgePop, badgePop);
        ctx.beginPath();
        ctx.arc(0, 0, 32, 0, Math.PI * 2);
        ctx.fillStyle = '#0A1120';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#EED074';
        ctx.stroke();
        ctx.fillStyle = '#EED074';
        ctx.font = '900 23px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('40', 0, 8);
        ctx.restore();
      }

      // Clean Centered Nameplate Pill
      const plateSlide = (1 - easeOutCubic((localT - 0.35) / 0.6)) * 28;
      const plateAlpha = clamp01((localT - 0.3) / 0.45);
      ctx.save();
      ctx.globalAlpha = enterAlpha * plateAlpha;
      const plateW = 580;
      const plateH = placeVal ? 108 : 82;
      const plateX = (W - plateW) / 2;
      const plateY = 612 + plateSlide;

      ctx.fillStyle = isIvory ? '#0A1120' : '#FFFFFF';
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 20);
      ctx.fill();
      ctx.strokeStyle = '#EED074';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, plateX, plateY, plateW, plateH, 20);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = isIvory ? '#EED074' : '#0A1120';
      ctx.font = '800 31px Montserrat, "Noto Sans Malayalam", sans-serif';
      ctx.fillText(nameVal, W / 2, plateY + (placeVal ? 48 : 52), plateW - 44);

      if (placeVal) {
        ctx.fillStyle = isIvory ? '#FFFFFF' : '#1E3A6E';
        ctx.font = '700 20px Montserrat, "Noto Sans Malayalam", sans-serif';
        ctx.fillText(placeVal, W / 2, plateY + 84, plateW - 44);
      }
      ctx.restore();

      // GRAND FINALE: "ഞാനും കാപ്പാട്ടേക്ക് !"
      const heroT = clamp01((localT - 0.8) / 0.75);
      const heroEase = easeOutCubic(heroT);
      const heroScale = 0.82 + heroEase * 0.18;
      const pulse = localT > 1.6 ? 1 + Math.sin((localT - 1.6) * 4.0) * 0.024 : 1;

      ctx.save();
      ctx.globalAlpha = enterAlpha * heroEase;
      ctx.translate(W / 2, 875);
      ctx.scale(heroScale * pulse, heroScale * pulse);

      ctx.fillStyle = isIvory ? '#0A1120' : 'rgba(238, 208, 116, 0.15)';
      drawRoundedRect(ctx, -296, -74, 592, 134, 24);
      ctx.fill();
      ctx.strokeStyle = isIvory ? '#B48B28' : '#EED074';
      ctx.lineWidth = 2.8;
      drawRoundedRect(ctx, -296, -74, 592, 134, 24);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '800 50px "Noto Sans Malayalam", sans-serif';
      ctx.fillText('ഞാനും കാപ്പാട്ടേക്ക് !', 0, -2, 540);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 19px "Noto Sans Malayalam", Montserrat, sans-serif';
      ctx.fillText('ഹസനി സനദ് ദാന മഹാ സമ്മേളനത്തിലേക്ക് സ്വാഗതം', 0, 38, 540);
      ctx.restore();

      // Bottom Event Date Bar (Clean Symmetry)
      const footAlpha = clamp01((localT - 1.0) / 0.6);
      ctx.save();
      ctx.globalAlpha = enterAlpha * footAlpha;
      ctx.fillStyle = isIvory ? '#0A1120' : 'rgba(255, 255, 255, 0.08)';
      drawRoundedRect(ctx, 76, 1058, W - 152, 110, 18);
      ctx.fill();
      ctx.strokeStyle = isIvory ? '#B48B28' : 'rgba(238, 208, 116, 0.48)';
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, 76, 1058, W - 152, 110, 18);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#EED074';
      ctx.font = '800 27px "Noto Sans Malayalam", Montserrat, sans-serif';
      ctx.fillText('2026 ഡിസംബർ 24, 25, 26', W / 2, 1104, W - 184);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 19px "Noto Sans Malayalam", Montserrat, sans-serif';
      ctx.fillText('ഐനുൽ ഹുദാ കാമ്പസ് • കാപ്പാട്, കോഴിക്കോട്', W / 2, 1142, W - 184);
      ctx.restore();

      ctx.restore();
    }
  }

  async function pickWebCodecsProfile(width, height, fps) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
      return null;
    }

    const candidates = [];
    if (typeof Mp4Muxer !== 'undefined') {
      candidates.push(
        { container: 'mp4', muxerVideoCodec: 'avc', webCodec: 'avc1.42001f', hw: 'prefer-hardware' },
        { container: 'mp4', muxerVideoCodec: 'avc', webCodec: 'avc1.42001f', hw: 'no-preference' },
        { container: 'mp4', muxerVideoCodec: 'avc', webCodec: 'avc1.4d001f', hw: 'no-preference' }
      );
    }
    if (typeof WebMMuxer !== 'undefined') {
      candidates.push(
        { container: 'webm', muxerVideoCodec: 'V_VP8', webCodec: 'vp8', hw: 'no-preference' },
        { container: 'webm', muxerVideoCodec: 'V_VP9', webCodec: 'vp09.00.10.08', hw: 'no-preference' }
      );
    }

    for (const c of candidates) {
      try {
        const res = await VideoEncoder.isConfigSupported({
          codec: c.webCodec,
          width,
          height,
          bitrate: 1600000,
          framerate: fps,
          hardwareAcceleration: c.hw
        });
        if (res && res.supported) {
          return res.config ? { ...c, config: res.config } : c;
        }
      } catch (e) {}
    }
    return null;
  }

  async function pickAudioCodecProfile(container) {
    if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
      return null;
    }
    const list = container === 'mp4'
      ? [
          { muxerCodec: 'aac', webCodec: 'mp4a.40.2', sampleRate: 48000, channels: 2, bitrate: 128000 },
          { muxerCodec: 'opus', webCodec: 'opus', sampleRate: 48000, channels: 2, bitrate: 96000 }
        ]
      : [
          { muxerCodec: 'A_OPUS', webCodec: 'opus', sampleRate: 48000, channels: 2, bitrate: 96000 }
        ];

    for (const a of list) {
      try {
        const res = await AudioEncoder.isConfigSupported({
          codec: a.webCodec,
          sampleRate: a.sampleRate,
          numberOfChannels: a.channels,
          bitrate: a.bitrate
        });
        if (res && res.supported) return a;
      } catch (e) {}
    }
    return null;
  }

  // Parse raw ADTS (.aac) file into { sampleRate, numberOfChannels, frames: [{ payload, timestampUs, durationUs }] }
  // Works on EVERY browser (including iOS Safari & Android Chrome) with ZERO AudioEncoder needed!
  function parseAdtsAacBuffer(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const freqTable = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350];
    const frames = [];
    let offset = 0;
    let detectedSampleRate = 48000;
    let detectedChannels = 2;
    let frameIndex = 0;

    while (offset + 7 <= bytes.length) {
      if (bytes[offset] !== 0xFF || (bytes[offset + 1] & 0xF0) !== 0xF0) {
        offset += 1;
        continue;
      }
      const protectionAbsent = bytes[offset + 1] & 0x01;
      const headerSize = protectionAbsent ? 7 : 9;
      const freqIdx = (bytes[offset + 2] >> 2) & 0x0F;
      const chanCfg = ((bytes[offset + 2] & 0x01) << 2) | ((bytes[offset + 3] >> 6) & 0x03);
      const frameLen = ((bytes[offset + 3] & 0x03) << 11) | (bytes[offset + 4] << 3) | ((bytes[offset + 5] >> 5) & 0x07);
      if (frameLen < headerSize || offset + frameLen > bytes.length) break;

      if (frameIndex === 0) {
        detectedSampleRate = freqTable[freqIdx] || 48000;
        detectedChannels = chanCfg || 2;
      }

      const payload = bytes.subarray(offset + headerSize, offset + frameLen);
      const timestampUs = Math.round((frameIndex * 1024 * 1e6) / detectedSampleRate);
      const durationUs = Math.round((1024 * 1e6) / detectedSampleRate);
      frames.push({ payload, timestampUs, durationUs });

      offset += frameLen;
      frameIndex += 1;
    }
    return { sampleRate: detectedSampleRate, numberOfChannels: detectedChannels, frames };
  }

  let cachedAudioRawPromise = null;
  function getCampaignAudioFileUrl(mode) {
    return mode === 'music'
      ? `${ASSET_PREFIX}assets/campaign-music-30s.aac`
      : `${ASSET_PREFIX}assets/campaign-voice-30s.aac`;
  }

  async function fetchParsedAdtsTrack(mode) {
    if (mode === 'mute') return null;
    const key = mode === 'music' ? 'music' : 'voice';
    if (!cachedAacBuffers[key]) {
      const resp = await fetch(getCampaignAudioFileUrl(key));
      const ab = await resp.arrayBuffer();
      cachedAacBuffers[key] = parseAdtsAacBuffer(ab);
    }
    return cachedAacBuffers[key];
  }

  function preloadCampaignVideoDeps() {
    fetchParsedAdtsTrack(selectedAudioMode).catch(() => {});
    if (!cachedScaledAssets) {
      Promise.all([
        makePreRenderedAsset(`${ASSET_PREFIX}assets/kappad-maritime-panorama.jpg`, 640),
        makePreRenderedAsset(`${ASSET_PREFIX}assets/campus-entrance.jpg`, 540),
        makePreRenderedAsset(`${ASSET_PREFIX}assets/campus-courtyard.jpg`, 600)
      ]).then(([coastImg, gatewayImg, campusImg]) => {
        if (!cachedScaledAssets) {
          cachedScaledAssets = {
            coastImg,
            gatewayImg,
            campusImg,
            grad1Img: buildGradientOverlay(720, 1280, 0.78, 0.30, 0.94),
            grad2Img: buildGradientOverlay(720, 1280, 0.86, 0.64, 0.96),
            grad3Img: buildGradientOverlay(720, 1280, 0.88, 0.56, 0.94),
            grad4Img: buildGradientOverlay(720, 1280, 0.86, 0.62, 0.95)
          };
        }
      }).catch(() => {});
    }
  }

  if (campNameInput) {
    campNameInput.addEventListener('focus', preloadCampaignVideoDeps, { once: true });
  }

  async function renderVideoFastWebCodecs(opts) {
    const {
      canvas,
      ctx,
      ENC_W,
      ENC_H,
      LOGICAL_W,
      LOGICAL_H,
      TOTAL_DURATION_SEC,
      FPS,
      audioMode,
      assets,
      renderOpts,
      onProgress
    } = opts;

    const profile = await pickWebCodecsProfile(ENC_W, ENC_H, FPS);
    if (!profile) return null;

    // Fetch & parse pre-rendered ADTS AAC soundtrack (Voiceover+Music OR Music-Only)
    // Works directly on iPhone Safari, Android Chrome & Desktop WITHOUT needing AudioEncoder!
    let adtsTrack = null;
    if (audioMode !== 'mute' && profile.container === 'mp4') {
      try {
        adtsTrack = await fetchParsedAdtsTrack(audioMode);
      } catch (e) {
        adtsTrack = null;
      }
    }

    // For WebM container fallback (only when H.264 MP4 isn't supported), try AudioEncoder Opus
    let webmAudioProfile = null;
    let renderedAudioBuffer = null;
    if (audioMode !== 'mute' && profile.container === 'webm') {
      webmAudioProfile = await pickAudioCodecProfile('webm');
      if (webmAudioProfile) {
        try {
          renderedAudioBuffer = await prepareThemeAudioBuffer(TOTAL_DURATION_SEC, webmAudioProfile.sampleRate, webmAudioProfile.channels);
        } catch (e) {
          renderedAudioBuffer = null;
        }
      }
    }

    const useAdtsAudio = Boolean(adtsTrack && adtsTrack.frames && adtsTrack.frames.length > 0);
    const useWebmOpus = Boolean(!useAdtsAudio && webmAudioProfile && renderedAudioBuffer);
    const isMp4 = profile.container === 'mp4';

    const target = isMp4 ? new Mp4Muxer.ArrayBufferTarget() : new WebMMuxer.ArrayBufferTarget();
    const muxerConfig = {
      target,
      video: {
        codec: profile.muxerVideoCodec,
        width: ENC_W,
        height: ENC_H,
        ...(isMp4 ? {} : { frameRate: FPS })
      },
      firstTimestampBehavior: 'offset',
      ...(isMp4 ? { fastStart: 'in-memory' } : {})
    };

    if (useAdtsAudio) {
      muxerConfig.audio = {
        codec: 'aac',
        numberOfChannels: adtsTrack.numberOfChannels,
        sampleRate: adtsTrack.sampleRate
      };
    } else if (useWebmOpus) {
      muxerConfig.audio = {
        codec: webmAudioProfile.muxerCodec,
        numberOfChannels: webmAudioProfile.channels,
        sampleRate: webmAudioProfile.sampleRate
      };
    }

    const muxer = isMp4 ? new Mp4Muxer.Muxer(muxerConfig) : new WebMMuxer.Muxer(muxerConfig);

    // Copy ADTS AAC audio frames directly into MP4 muxer (~3ms total!)
    if (useAdtsAudio) {
      for (let aIdx = 0; aIdx < adtsTrack.frames.length; aIdx++) {
        const f = adtsTrack.frames[aIdx];
        muxer.addAudioChunkRaw(f.payload, 'key', f.timestampUs, f.durationUs);
      }
    } else if (useWebmOpus) {
      const audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => { console.warn('AudioEncoder warning:', err); }
      });
      audioEncoder.configure({
        codec: webmAudioProfile.webCodec,
        sampleRate: webmAudioProfile.sampleRate,
        numberOfChannels: webmAudioProfile.channels,
        bitrate: webmAudioProfile.bitrate
      });
      const sr = webmAudioProfile.sampleRate;
      const chCount = webmAudioProfile.channels;
      const totalSamples = renderedAudioBuffer.length;
      const ch0 = renderedAudioBuffer.getChannelData(0);
      const ch1 = chCount > 1 ? renderedAudioBuffer.getChannelData(1) : ch0;
      const chunkFrames = 2048;
      for (let pos = 0; pos < totalSamples; pos += chunkFrames) {
        const len = Math.min(chunkFrames, totalSamples - pos);
        const planar = new Float32Array(len * chCount);
        planar.set(ch0.subarray(pos, pos + len), 0);
        if (chCount > 1) planar.set(ch1.subarray(pos, pos + len), len);
        const audioData = new AudioData({
          format: 'f32-planar',
          sampleRate: sr,
          numberOfFrames: len,
          numberOfChannels: chCount,
          timestamp: Math.round((pos / sr) * 1e6),
          data: planar
        });
        audioEncoder.encode(audioData);
        audioData.close();
      }
      await audioEncoder.flush();
      audioEncoder.close();
    }

    let encodeErr = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => { encodeErr = err; }
    });

    videoEncoder.configure({
      codec: profile.webCodec,
      width: ENC_W,
      height: ENC_H,
      bitrate: 1300000,
      framerate: FPS,
      latencyMode: 'realtime',
      hardwareAcceleration: profile.hw || 'no-preference'
    });

    // Render and encode all video frames offline in rapid burst (~4-6s)
    const totalFrames = Math.round(TOTAL_DURATION_SEC * FPS);
    const frameDurUs = Math.round(1e6 / FPS);
    const scaleX = ENC_W / LOGICAL_W;
    const scaleY = ENC_H / LOGICAL_H;

    for (let i = 0; i < totalFrames; i++) {
      if (encodeErr) throw encodeErr;

      while (videoEncoder.encodeQueueSize > 12) {
        await new Promise((r) => setTimeout(r, 2));
      }

      const elapsedSec = i / FPS;
      ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
      renderVideoFrame(ctx, LOGICAL_W, LOGICAL_H, elapsedSec, assets, renderOpts);
      ctx.setTransform(1, 0, 0, 1, 0, 0);

      const frame = new VideoFrame(canvas, {
        timestamp: i * frameDurUs,
        duration: frameDurUs
      });
      const isKey = (i % (FPS * 3)) === 0;
      videoEncoder.encode(frame, { keyFrame: isKey });
      frame.close();

      if (i % 18 === 0 || i === totalFrames - 1) {
        onProgress(Math.min(99, Math.round(((i + 1) / totalFrames) * 100)), elapsedSec);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    await videoEncoder.flush();
    videoEncoder.close();
    muxer.finalize();

    onProgress(100, TOTAL_DURATION_SEC);
    const mime = isMp4 ? 'video/mp4' : 'video/webm';
    return {
      blob: new Blob([target.buffer], { type: mime }),
      ext: isMp4 ? 'mp4' : 'webm',
      mime
    };
  }

  async function prepareThemeAudioBuffer(durationSec, targetSampleRate, targetChannels) {
    if (cachedRenderedAudioBuf && cachedRenderedAudioBuf.sampleRate === targetSampleRate) {
      return cachedRenderedAudioBuf;
    }
    const resp = await fetch(`${ASSET_PREFIX}assets/theme-song.m4a`);
    const arrBuf = await resp.arrayBuffer();
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const tempCtx = new AudioCtx();
    const decoded = await tempCtx.decodeAudioData(arrBuf);
    try { await tempCtx.close(); } catch (e) {}

    const totalSamples = Math.ceil(durationSec * targetSampleRate);
    const offline = new OfflineAudioContext(targetChannels, totalSamples, targetSampleRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.loop = true;

    const gain = offline.createGain();
    gain.gain.setValueAtTime(0.01, 0);
    gain.gain.linearRampToValueAtTime(0.9, 0.7);
    gain.gain.setValueAtTime(0.9, Math.max(0.8, durationSec - 1.5));
    gain.gain.linearRampToValueAtTime(0.01, durationSec);

    src.connect(gain);
    gain.connect(offline.destination);
    src.start(0, 0, durationSec);

    cachedRenderedAudioBuf = await offline.startRendering();
    return cachedRenderedAudioBuf;
  }

  async function generateCampaignStatusVideo() {
    if (isRenderingCampaignVideo) return;
    const nameVal = campNameInput ? campNameInput.value.trim() : '';
    const placeVal = campPlaceInput ? campPlaceInput.value.trim() : '';

    if (!nameVal) {
      if (campNameInput) campNameInput.focus();
      alert('ദയവായി നിങ്ങളുടെ പേര് നൽകുക (Please enter your Name first).');
      return;
    }
    if (!croppedPhotoDataUrl) {
      alert('ദയവായി നിങ്ങളുടെ ഫോട്ടോ തിരഞ്ഞെടുക്കുക (Please upload and crop your photo first).');
      if (campPhotoInput) campPhotoInput.click();
      return;
    }

    isRenderingCampaignVideo = true;
    if (campGenerateVideoBtn) campGenerateVideoBtn.disabled = true;
    if (campQuickVideoBtn) campQuickVideoBtn.disabled = true;

    if (campVideoArea) {
      campVideoArea.style.display = 'block';
      campVideoArea.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (campVideoActions) campVideoActions.style.display = 'none';
    if (campVideoProgressWrap) campVideoProgressWrap.style.display = 'block';
    if (campVideoProgressFill) campVideoProgressFill.style.width = '4%';
    if (campVideoProgressText) campVideoProgressText.textContent = 'Preparing audio & scenes...';
    if (campVideoCanvas) campVideoCanvas.style.display = 'block';
    if (campVideoPlayer) {
      campVideoPlayer.style.display = 'none';
      campVideoPlayer.removeAttribute('src');
    }
    if (campVideoStatusBadge) {
      campVideoStatusBadge.textContent = '⚡ 30s "ഞാനും കാപ്പാട്ടേക്ക് !" വീഡിയോ അതിവേഗം നിർമ്മിക്കുന്നു...';
    }

    const LOGICAL_W = 720;
    const LOGICAL_H = 1280;
    const ENC_W = 432;
    const ENC_H = 768;
    const FPS = 12;
    const TOTAL_DURATION_SEC = 30.0;
    const isIvory = selectedTheme === 'ivory';
    const audioMode = selectedAudioMode || 'voice';

    // Pre-scale background images once & reuse across subsequent renders
    if (!cachedScaledAssets) {
      const [coastImg, gatewayImg, campusImg] = await Promise.all([
        makePreRenderedAsset(`${ASSET_PREFIX}assets/kappad-maritime-panorama.jpg`, 720),
        makePreRenderedAsset(`${ASSET_PREFIX}assets/campus-entrance.jpg`, 600),
        makePreRenderedAsset(`${ASSET_PREFIX}assets/campus-courtyard.jpg`, 700)
      ]);
      cachedScaledAssets = {
        coastImg,
        gatewayImg,
        campusImg,
        grad1Img: buildGradientOverlay(LOGICAL_W, LOGICAL_H, 0.78, 0.30, 0.94),
        grad2Img: buildGradientOverlay(LOGICAL_W, LOGICAL_H, 0.86, 0.64, 0.96),
        grad3Img: buildGradientOverlay(LOGICAL_W, LOGICAL_H, 0.88, 0.56, 0.94),
        grad4Img: buildGradientOverlay(LOGICAL_W, LOGICAL_H, 0.86, 0.62, 0.95)
      };
    }

    const portraitImg = await makePreRenderedAsset(croppedPhotoDataUrl, 420);
    const assets = {
      ...cachedScaledAssets,
      portraitImg,
      scene5Bg: buildScene5StaticBackdrop(LOGICAL_W, LOGICAL_H, isIvory)
    };

    campVideoCanvas.width = ENC_W;
    campVideoCanvas.height = ENC_H;
    const ctx = campVideoCanvas.getContext('2d', { alpha: false });
    const renderOpts = { nameVal, placeVal, isIvory };

    const updateProgressUI = (pct, elapsedSec) => {
      if (campVideoProgressFill) campVideoProgressFill.style.width = `${pct}%`;
      if (campVideoProgressText) {
        let label = '1498 കാപ്പാട് ചരിത്രം...';
        if (elapsedSec >= 5.8 && elapsedSec < 11.1) label = 'സാമൂതിരി & പി.കെ.കെ. ബാവ...';
        else if (elapsedSec >= 11.1 && elapsedSec < 16.9) label = '1986 ഖാസി കുഞ്ഞിഹസ്സൻ മുസ്ലിയാർ...';
        else if (elapsedSec >= 16.9 && elapsedSec < 22.2) label = '40 വർഷങ്ങൾ & 12 സ്ഥാപനങ്ങൾ...';
        else if (elapsedSec >= 22.2) label = 'നിങ്ങളുടെ ഫോട്ടോ & "ഞാനും കാപ്പാട്ടേക്ക് !"...';
        campVideoProgressText.textContent = `${pct}% • ${label}`;
      }
    };

    let resultVideo = null;

    // Tier 1: Ultra-Fast Offline WebCodecs Render with direct ADTS AAC audio (~4-6 seconds!)
    try {
      resultVideo = await renderVideoFastWebCodecs({
        canvas: campVideoCanvas,
        ctx,
        ENC_W,
        ENC_H,
        LOGICAL_W,
        LOGICAL_H,
        TOTAL_DURATION_SEC,
        FPS,
        audioMode,
        assets,
        renderOpts,
        onProgress: updateProgressUI
      });
    } catch (wcErr) {
      console.warn('WebCodecs offline fallback to MediaRecorder:', wcErr);
      resultVideo = null;
    }

    // Tier 2 Fallback: Zero-lag Pre-cached MediaRecorder ONLY if WebCodecs is unsupported
    if (!resultVideo) {
      let audioCtx = null;
      let audioSrc = null;
      let combinedStream = null;
      const mimeType = pickSupportedVideoMime();
      const canRecord = Boolean(mimeType && typeof campVideoCanvas.captureStream === 'function');

      if (canRecord) {
        const videoStream = campVideoCanvas.captureStream(24);
        if (audioMode !== 'mute') {
          try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
              audioCtx = new AudioCtx();
              if (audioCtx.state === 'suspended') await audioCtx.resume();
              const audioUrl = audioMode === 'music'
                ? `${ASSET_PREFIX}assets/campaign-music-30s.aac`
                : `${ASSET_PREFIX}assets/campaign-voice-30s.aac`;
              const resp = await fetch(audioUrl);
              const arrBuf = await resp.arrayBuffer();
              const audioBuf = await audioCtx.decodeAudioData(arrBuf);
              const dest = audioCtx.createMediaStreamDestination();
              audioSrc = audioCtx.createBufferSource();
              audioSrc.buffer = audioBuf;
              audioSrc.connect(dest);
              combinedStream = new MediaStream([
                ...videoStream.getVideoTracks(),
                ...dest.stream.getAudioTracks()
              ]);
            }
          } catch (err) {
            combinedStream = videoStream;
          }
        }
        if (!combinedStream) combinedStream = videoStream;
      }

      const chunks = [];
      let recorder = null;
      let recordingStoppedResolve = null;
      const recordingDonePromise = canRecord
        ? new Promise((resolve) => { recordingStoppedResolve = resolve; })
        : Promise.resolve();

      if (canRecord && combinedStream) {
        try {
          recorder = new MediaRecorder(combinedStream, { mimeType, videoBitsPerSecond: 1600000 });
          recorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };
          recorder.onstop = () => { if (recordingStoppedResolve) recordingStoppedResolve(); };
          recorder.start(250);
          if (audioSrc) audioSrc.start(0, 0, TOTAL_DURATION_SEC + 0.1);
        } catch (recErr) {
          recorder = null;
          if (recordingStoppedResolve) recordingStoppedResolve();
        }
      }

      const startTime = performance.now();
      const scaleX = ENC_W / LOGICAL_W;
      const scaleY = ENC_H / LOGICAL_H;

      await new Promise((resolveAnim) => {
        function tick(now) {
          const elapsedSec = Math.min(TOTAL_DURATION_SEC, (now - startTime) / 1000);
          const pct = Math.min(100, Math.round((elapsedSec / TOTAL_DURATION_SEC) * 100));

          ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
          renderVideoFrame(ctx, LOGICAL_W, LOGICAL_H, elapsedSec, assets, renderOpts);
          ctx.setTransform(1, 0, 0, 1, 0, 0);

          updateProgressUI(pct, elapsedSec);

          if (elapsedSec < TOTAL_DURATION_SEC) {
            requestAnimationFrame(tick);
          } else {
            resolveAnim();
          }
        }
        requestAnimationFrame(tick);
      });

      if (recorder && recorder.state !== 'inactive') recorder.stop();
      if (audioSrc) { try { audioSrc.stop(); } catch (e) {} }
      if (audioCtx) { try { await audioCtx.close(); } catch (e) {} }
      await recordingDonePromise;

      if (chunks.length > 0) {
        const actualMime = recorder.mimeType || mimeType || 'video/webm';
        const ext = actualMime.includes('mp4') ? 'mp4' : 'webm';
        resultVideo = {
          blob: new Blob(chunks, { type: actualMime }),
          ext,
          mime: actualMime
        };
      }
    }

    if (resultVideo && resultVideo.blob) {
      generatedVideoExt = resultVideo.ext;
      generatedVideoBlob = resultVideo.blob;
      if (generatedVideoUrl) URL.revokeObjectURL(generatedVideoUrl);
      generatedVideoUrl = URL.createObjectURL(generatedVideoBlob);

      if (campVideoPlayer) {
        campVideoPlayer.muted = false;
        campVideoPlayer.volume = 1.0;
        campVideoPlayer.src = generatedVideoUrl;
        campVideoPlayer.style.display = 'block';
        campVideoPlayer.play().catch(() => {});
      }
      if (campVideoCanvas) campVideoCanvas.style.display = 'none';
      if (campVideoDownloadLabel) {
        campVideoDownloadLabel.textContent = `DOWNLOAD 30s VIDEO (.${generatedVideoExt.toUpperCase()})`;
      }
      if (campVideoStatusBadge) {
        campVideoStatusBadge.textContent = audioMode === 'mute'
          ? '✨ നിങ്ങളുടെ 30 സെക്കന്റ് "ഞാനും കാപ്പാട്ടേക്ക് !" വീഡിയോ തയ്യാറായി!'
          : '✨ വോയിസും മ്യൂസിക്കും ചേർത്ത 30s "ഞാനും കാപ്പാട്ടേക്ക് !" വീഡിയോ തയ്യാറായി!';
      }
      if (campVideoActions) campVideoActions.style.display = 'flex';
    } else {
      if (campVideoStatusBadge) {
        campVideoStatusBadge.textContent = '🎬 30 സെക്കന്റ് ലൈവ് പ്രിവ്യൂ പൂർത്തിയായി!';
      }
      if (campVideoActions) campVideoActions.style.display = 'flex';
    }

    if (campVideoProgressWrap) campVideoProgressWrap.style.display = 'none';
    extraJoined += 1;
    localStorage.setItem('ainulhuda_campaign_joined', String(extraJoined));
    updateJoinedBadge();

    isRenderingCampaignVideo = false;
    if (campGenerateVideoBtn) campGenerateVideoBtn.disabled = false;
    if (campQuickVideoBtn) campQuickVideoBtn.disabled = false;
  }

  if (campGenerateVideoBtn) {
    campGenerateVideoBtn.addEventListener('click', generateCampaignStatusVideo);
  }

  if (campQuickVideoBtn) {
    campQuickVideoBtn.addEventListener('click', generateCampaignStatusVideo);
  }

  if (campVideoReplayBtn) {
    campVideoReplayBtn.addEventListener('click', generateCampaignStatusVideo);
  }

  if (campVideoDownloadBtn) {
    campVideoDownloadBtn.addEventListener('click', () => {
      if (!generatedVideoUrl) return;
      const safeName = ((campNameInput && campNameInput.value.trim()) || 'kappad-ainul-huda')
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '') || 'status-video';
      const a = document.createElement('a');
      a.href = generatedVideoUrl;
      a.download = `njanum-kappattekk-${safeName}.${generatedVideoExt}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  if (campVideoShareBtn) {
    campVideoShareBtn.addEventListener('click', async () => {
      const shareUrl = getDirectCampaignShareUrl();
      const shareText = `*ഞാനും കാപ്പാട്ടേക്ക് !*\nഐനുൽ ഹുദാ 40-ാം വാർഷികവും ഹസനി സനദ് ദാന സമ്മേളനവും\n2026 ഡിസംബർ 24, 25, 26 • കാപ്പാട്\n\nഈ ഒറ്റ ലിങ്കിൽ കയറി നിങ്ങളുടെ ഫോട്ടോയും പേരും ചേർത്ത് 30 സെക്കന്റ് സ്റ്റാറ്റസ് വീഡിയോയും പോസ്റ്ററും നിർമ്മിക്കൂ:\n${shareUrl}`;

      if (navigator.share && generatedVideoBlob) {
        try {
          const mime = generatedVideoBlob.type || (generatedVideoExt === 'mp4' ? 'video/mp4' : 'video/webm');
          const file = new File([generatedVideoBlob], `njanum-kappattekk.${generatedVideoExt}`, { type: mime });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({
              title: 'ഞാനും കാപ്പാട്ടേക്ക് ! • 30s Status Video',
              text: shareText,
              files: [file]
            });
            return;
          }
        } catch (err) {
          // Fallback to WhatsApp text share
        }
      }
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
    });
  }

});
