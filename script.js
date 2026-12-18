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

    // Direct invocation on user gesture unblocks audio smoothly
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

});
