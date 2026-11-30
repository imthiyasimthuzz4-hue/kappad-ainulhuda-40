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

  // Universal Mobile Touch/Click Audio Unlock (Unconditional single gesture)
  const unlockAudioOnTouch = () => {
    if (bgThemeAudio && bgThemeAudio.paused) {
      bgThemeAudio.play().then(() => {
        updateAudioUI(true);
      }).catch(err => console.log('Audio unlock waiting:', err));
    }
    window.removeEventListener('touchstart', unlockAudioOnTouch);
    window.removeEventListener('touchend', unlockAudioOnTouch);
    window.removeEventListener('click', unlockAudioOnTouch);
  };
  window.addEventListener('touchstart', unlockAudioOnTouch, { once: true, passive: true });
  window.addEventListener('touchend', unlockAudioOnTouch, { once: true, passive: true });
  window.addEventListener('click', unlockAudioOnTouch, { once: true });

  /* ==========================================================================
     2. Official Theme Song Audio Player
     ========================================================================== */
  const bgThemeAudio = document.getElementById('bgThemeAudio');
  const audioToggleBtn = document.getElementById('audioToggleBtn');
  const audioPill = document.getElementById('audioPill');
  const audioLabel = document.getElementById('audioLabel');
  const playSvg = document.querySelector('.play-svg');
  const pauseSvg = document.querySelector('.pause-svg');

  let isSongPlaying = false;

  function startThemeSong() {
    if (!bgThemeAudio) return;
    bgThemeAudio.play().then(() => {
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
  }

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

  // Calculate constant smooth velocity mapping total page height to song duration
  function computeConstantScrollSpeed() {
    const scrollDistance = document.documentElement.scrollHeight - window.innerHeight;
    const duration = (bgThemeAudio && bgThemeAudio.duration && !isNaN(bgThemeAudio.duration) && bgThemeAudio.duration > 20)
      ? bgThemeAudio.duration
      : 72; // default duration ~72s
    const calculated = scrollDistance / (duration * 60); // px per frame @ 60fps
    return Math.max(1.8, Math.min(3.2, calculated));
  }

  // Sync audio playhead with scroll progress
  function syncAudioWithScroll() {
    if (!bgThemeAudio || !bgThemeAudio.duration || isNaN(bgThemeAudio.duration)) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const fraction = Math.min(1, Math.max(0, window.pageYOffset / maxScroll));
    const targetTime = fraction * bgThemeAudio.duration;
    if (Math.abs(bgThemeAudio.currentTime - targetTime) > 3.0) {
      bgThemeAudio.currentTime = targetTime;
    }
  }

  function startAutoScroll() {
    if (isAutoScrolling) return;
    isAutoScrolling = true;

    if (cinematicToggleBtn) cinematicToggleBtn.classList.add('active');
    if (autoScrollStatusText) autoScrollStatusText.textContent = '2X AUTO TOUR ACTIVE';
    if (heroAutoTourBtn) heroAutoTourBtn.classList.add('active');

    function step() {
      if (!isAutoScrolling) return;

      // Silky smooth constant scroll speed without any jitter or beat rumble
      const speed = computeConstantScrollSpeed();
      window.scrollBy(0, speed);
      updateVoyagerProgress();

      // Check if reached page bottom
      if ((window.innerHeight + window.pageYOffset) >= document.body.offsetHeight - 8) {
        stopAutoScroll();
        return;
      }
      autoScrollRaf = requestAnimationFrame(step);
    }

    autoScrollRaf = requestAnimationFrame(step);
  }

  function stopAutoScroll() {
    isAutoScrolling = false;
    if (autoScrollRaf) cancelAnimationFrame(autoScrollRaf);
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

  // Gracefully pause auto-scroll if user manually scrolls with wheel or touch
  window.addEventListener('wheel', (e) => {
    if (isAutoScrolling && Math.abs(e.deltaY) > 25) {
      stopAutoScroll();
    }
  }, { passive: true });

  window.addEventListener('touchmove', () => {
    if (isAutoScrolling) {
      stopAutoScroll();
    }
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

  function updateVoyagerProgress() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll <= 0) return;
    const progress = Math.min(1, Math.max(0, window.pageYOffset / maxScroll));
    const percent = progress * 100;

    if (voyagerShipAnchor) {
      // Bound the ship between 2% and 94% of the width
      const shipPos = Math.max(2, Math.min(94, percent));
      voyagerShipAnchor.style.left = shipPos + '%';
    }

    if (voyagerStageText) {
      if (percent < 12) {
        voyagerStageText.textContent = '1498 • കാപ്പാട് തീരം';
      } else if (percent < 30) {
        voyagerStageText.textContent = 'സാമൂതിരി & നാവിക പ്രതിരോധം';
      } else if (percent < 48) {
        voyagerStageText.textContent = '1986 • ഐനുൽ ഹുദയുടെ ജനനം';
      } else if (percent < 68) {
        voyagerStageText.textContent = '12 അൽ ഹുദാ സ്ഥാപനങ്ങൾ';
      } else if (percent < 85) {
        voyagerStageText.textContent = 'കാപ്പാട് മഹാ കാമ്പസ്';
      } else {
        voyagerStageText.textContent = '2026 • 40-ാം വാർഷിക സമ്മേളനം';
      }
    }
  }

  window.addEventListener('scroll', updateVoyagerProgress, { passive: true });
  // Initial position check
  setTimeout(updateVoyagerProgress, 100);

  // Smooth scroll for voyager milestones
  voyagerMilestones.forEach(m => {
    m.addEventListener('click', (e) => {
      const targetId = m.getAttribute('href');
      const targetEl = targetId ? document.querySelector(targetId) : null;
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

});
