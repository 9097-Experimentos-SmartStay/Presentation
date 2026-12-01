(function () {
  const slides = Array.from(document.querySelectorAll('.reveal .slides > section'));
  let currentIdx = 0;
  let usingReveal = false;
  let activeTimeline = null;

  function runGsap(slide) {
    if (!slide || typeof gsap === 'undefined') return;

    if (activeTimeline) {
      activeTimeline.kill();
      activeTimeline = null;
    }

    const tl = gsap.timeline();
    activeTimeline = tl;

    // Slide 1: Portada principal
    const s1 = slide.querySelectorAll('.anim-s1');
    if (s1.length) {
      tl.fromTo(
        s1,
        { opacity: 0, y: 24, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.65, stagger: 0.1, ease: 'power3.out' }
      );
      const logoCard = slide.querySelector('.logo-card');
      if (logoCard) {
        gsap.to(logoCard, {
          y: -6,
          duration: 2.6,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut'
        });
      }
    }

    // Slide 2: Equipo
    const header = slide.querySelectorAll('.anim-s2');
    const cards = slide.querySelectorAll('.anim-card');
    if (header.length) {
      tl.fromTo(
        header,
        { opacity: 0, y: -18 },
        { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }
      );
    }
    if (cards.length) {
      tl.fromTo(
        cards,
        { opacity: 0, y: 30, scale: 0.93 },
        { opacity: 1, y: 0, scale: 1, duration: 0.52, stagger: 0.08, ease: 'back.out(1.3)' },
        '-=0.2'
      );
    }

    // Slide 3: Carátula Capítulo I
    const capContainer = slide.querySelector('.anim-cap-box');
    const capLine = slide.querySelector('.anim-cap-line');
    const capLeft = slide.querySelectorAll('.anim-cap-left');
    const capRoad = slide.querySelectorAll('.anim-cap-road');
    const watermark = slide.querySelector('.chapter-watermark');

    if (capContainer) {
      tl.fromTo(
        capContainer,
        { opacity: 0, scale: 0.96, y: 18 },
        { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' }
      );
    }
    if (capLine) {
      tl.fromTo(
        capLine,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.7, ease: 'power2.inOut' },
        '-=0.35'
      );
    }
    if (watermark) {
      tl.fromTo(
        watermark,
        { opacity: 0, x: 30 },
        { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out' },
        '-=0.55'
      );
    }
    if (capLeft.length) {
      tl.fromTo(
        capLeft,
        { opacity: 0, x: -24 },
        { opacity: 1, x: 0, duration: 0.5, stagger: 0.09, ease: 'power3.out' },
        '-=0.55'
      );
    }
    if (capRoad.length) {
      tl.fromTo(
        capRoad,
        { opacity: 0, x: 26, scale: 0.97 },
        { opacity: 1, x: 0, scale: 1, duration: 0.5, stagger: 0.12, ease: 'back.out(1.25)' },
        '-=0.4'
      );
    }

    // Slides generales TB2: cabecera, tarjetas/tablas y flujos
    const animHeader = slide.querySelectorAll('.anim-header');
    const animItems = slide.querySelectorAll('.anim-item');
    const animFlow = slide.querySelectorAll('.anim-flow');

    if (animHeader.length) {
      tl.fromTo(
        animHeader,
        { opacity: 0, y: -14 },
        { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' }
      );
    }
    if (animItems.length) {
      tl.fromTo(
        animItems,
        { opacity: 0, y: 18, scale: 0.98 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' },
        '-=0.22'
      );
    }
    if (animFlow.length) {
      tl.fromTo(
        animFlow,
        { opacity: 0, x: -16 },
        { opacity: 1, x: 0, duration: 0.38, stagger: 0.07, ease: 'power2.out' },
        '-=0.25'
      );
    }
  }

  function renderFallback(index) {
    currentIdx = (index + slides.length) % slides.length;
    slides.forEach((sec, i) => {
      const active = i === currentIdx;
      sec.style.display = active ? 'flex' : 'none';
      sec.style.flexDirection = 'column';
      sec.style.justifyContent = 'center';
      sec.style.alignItems = 'center';
      sec.style.width = '100%';
      sec.style.height = '100%';
      sec.style.opacity = '1';
    });
    runGsap(slides[currentIdx]);
  }

  window.navSlide = function (delta) {
    if (isViewerOpen()) return;
    if (usingReveal && typeof Reveal !== 'undefined') {
      if (delta > 0) Reveal.next();
      else Reveal.prev();
    } else {
      renderFallback(currentIdx + delta);
    }
  };

  document.addEventListener('keydown', (e) => {
    if (isViewerOpen() || usingReveal) return;
    if (e.key === 'ArrowRight' || e.key === ' ') window.navSlide(1);
    if (e.key === 'ArrowLeft') window.navSlide(-1);
  });

  // ================= VISOR DE IMÁGENES CON ZOOM =================
  const viewer = document.getElementById('imageViewer');
  const viewerStage = document.getElementById('viewerStage');
  const viewerImg = document.getElementById('viewerImg');
  const viewerTitle = document.getElementById('viewerTitle');
  const zoomLevelEl = document.getElementById('zoomLevel');
  const zoomInBtn = document.getElementById('zoomInBtn');
  const zoomOutBtn = document.getElementById('zoomOutBtn');
  const zoomResetBtn = document.getElementById('zoomResetBtn');
  const viewerCloseBtn = document.getElementById('viewerCloseBtn');

  let zoom = 1;
  let fitZoom = 1;
  let baseWidth = 0;
  let baseHeight = 0;
  let pinchDist = null;

  function isViewerOpen() {
    return Boolean(viewer && viewer.open);
  }

  function applyZoom(nextZoom, clientX, clientY) {
    const prevZoom = zoom;
    zoom = Math.min(4, Math.max(0.25, nextZoom));
    if (!viewerStage || !viewerImg || baseWidth <= 0 || baseHeight <= 0) return;

    const rect = viewerStage.getBoundingClientRect();
    const anchorX = typeof clientX === 'number' ? clientX - rect.left : viewerStage.clientWidth / 2;
    const anchorY = typeof clientY === 'number' ? clientY - rect.top : viewerStage.clientHeight / 2;
    const ratio = zoom / prevZoom;
    const prevScrollLeft = viewerStage.scrollLeft;
    const prevScrollTop = viewerStage.scrollTop;

    viewerImg.style.width = `${Math.round(baseWidth * zoom)}px`;
    viewerImg.style.height = `${Math.round(baseHeight * zoom)}px`;

    if (prevZoom > 0 && ratio !== 1) {
      viewerStage.scrollLeft = (prevScrollLeft + anchorX) * ratio - anchorX;
      viewerStage.scrollTop = (prevScrollTop + anchorY) * ratio - anchorY;
    }

    if (zoomLevelEl) {
      zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    }
  }

  function fitImageToStage() {
    if (!viewerStage || !viewerImg || !viewerImg.naturalWidth) return;
    const pad = 40;
    const maxW = Math.max(200, viewerStage.clientWidth - pad);
    const maxH = Math.max(200, viewerStage.clientHeight - pad);
    baseWidth = viewerImg.naturalWidth;
    baseHeight = viewerImg.naturalHeight;
    fitZoom = Math.min(maxW / baseWidth, maxH / baseHeight, 1);
    zoom = fitZoom;
    viewerImg.style.width = `${Math.round(baseWidth * zoom)}px`;
    viewerImg.style.height = `${Math.round(baseHeight * zoom)}px`;
    viewerStage.scrollLeft = 0;
    viewerStage.scrollTop = 0;
    if (zoomLevelEl) {
      zoomLevelEl.textContent = `${Math.round(zoom * 100)}%`;
    }
  }

  function openViewer(img) {
    if (!viewer || !viewerImg) return;
    const frame = img.closest('.media-frame');
    const caption = frame ? frame.querySelector('.media-caption') : null;
    viewerTitle.textContent = (caption && caption.textContent.trim()) || img.alt || 'Vista ampliada';
    viewerImg.src = img.currentSrc || img.src;
    viewerImg.alt = img.alt || '';
    zoom = 1;
    if (!viewer.open) viewer.showModal();
    if (viewerImg.complete && viewerImg.naturalWidth) {
      fitImageToStage();
    } else {
      viewerImg.onload = fitImageToStage;
    }
  }

  if (viewer) {
    document.querySelectorAll('.media-frame img').forEach((img) => {
      if (!img.title) img.title = 'Clic para ampliar y hacer zoom (Ctrl + rueda o touchpad)';
    });

    document.addEventListener('click', (e) => {
      const targetImg = e.target.closest('.media-frame img');
      if (targetImg) {
        e.preventDefault();
        openViewer(targetImg);
      }
    });

    viewer.addEventListener('click', (e) => {
      if (e.target === viewer) viewer.close();
    });

    if (viewerCloseBtn) viewerCloseBtn.addEventListener('click', () => viewer.close());
    if (zoomInBtn) zoomInBtn.addEventListener('click', () => applyZoom(zoom * 1.15));
    if (zoomOutBtn) zoomOutBtn.addEventListener('click', () => applyZoom(zoom / 1.15));
    if (zoomResetBtn) zoomResetBtn.addEventListener('click', () => fitImageToStage());

    // Ctrl + rueda del ratón (paso suave ±12%) o gesto pinch continuo del touchpad
    viewer.addEventListener(
      'wheel',
      (e) => {
        if (!e.ctrlKey) return;
        e.preventDefault();
        const factor =
          Math.abs(e.deltaY) >= 40
            ? e.deltaY < 0
              ? 1.12
              : 1 / 1.12
            : Math.min(1.08, Math.max(0.92, 1 - e.deltaY * 0.003));
        applyZoom(zoom * factor, e.clientX, e.clientY);
      },
      { passive: false }
    );

    // Pellizco táctil (2 dedos)
    if (viewerStage) {
      viewerStage.addEventListener(
        'touchstart',
        (e) => {
          if (e.touches.length === 2) {
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            pinchDist = Math.hypot(dx, dy);
          }
        },
        { passive: true }
      );

      viewerStage.addEventListener(
        'touchmove',
        (e) => {
          if (e.touches.length === 2 && pinchDist) {
            e.preventDefault();
            const dx = e.touches[0].clientX - e.touches[1].clientX;
            const dy = e.touches[0].clientY - e.touches[1].clientY;
            const nextDist = Math.hypot(dx, dy);
            applyZoom(zoom * (nextDist / pinchDist));
            pinchDist = nextDist;
          }
        },
        { passive: false }
      );

      viewerStage.addEventListener('touchend', () => {
        pinchDist = null;
      });

      // Arrastrar para mover cuando hay zoom
      let dragging = false;
      let startX = 0;
      let startY = 0;
      let startLeft = 0;
      let startTop = 0;

      viewerStage.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        dragging = true;
        viewerStage.classList.add('is-panning');
        startX = e.clientX;
        startY = e.clientY;
        startLeft = viewerStage.scrollLeft;
        startTop = viewerStage.scrollTop;
      });

      window.addEventListener('mousemove', (e) => {
        if (!dragging) return;
        viewerStage.scrollLeft = startLeft - (e.clientX - startX);
        viewerStage.scrollTop = startTop - (e.clientY - startY);
      });

      window.addEventListener('mouseup', () => {
        if (!dragging) return;
        dragging = false;
        viewerStage.classList.remove('is-panning');
      });
    }
  }

  function boot() {
    if (typeof Reveal !== 'undefined') {
      const plugins = typeof RevealNotes !== 'undefined' ? [RevealNotes] : [];
      Reveal.initialize({
        hash: true,
        slideNumber: 'c/t',
        transition: 'fade',
        transitionSpeed: 'fast',
        width: 1280,
        height: 720,
        keyboardCondition: () => !isViewerOpen(),
        plugins
      })
        .then(() => {
          usingReveal = true;
          const activeSlide = Reveal.getCurrentSlide ? Reveal.getCurrentSlide() : slides[0];
          runGsap(activeSlide);
          Reveal.on('slidechanged', (event) => {
            runGsap(event.currentSlide);
          });
        })
        .catch(() => renderFallback(0));
    } else {
      renderFallback(0);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
