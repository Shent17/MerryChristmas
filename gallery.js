/**
 * Interactive 3D Starlight Photo Wall & Polaroid Gallery
 * Supports:
 * - Custom photos from photos.js (permanent when deployed)
 * - Built-in illustrated winter/Christmas memory postcards as fallback showcase
 * - Live drag-and-drop & file picker upload (auto-compressed & persisted in localStorage)
 * - 3D orbiting starlight carousel with drag inertia & wheel support + Polaroid Wall grid
 * - Lightbox viewer with floating starlight like animation & keyboard navigation
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'christmas_card_local_photos_v1';

  function svgToDataUri(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  // 6 bespoke winter holiday artworks so the photo wall looks magical out-of-the-box
  const DEFAULT_SHOWCASE_PHOTOS = [
    {
      id: 'demo-1',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#07152e"/>
              <stop offset="55%" stop-color="#123456"/>
              <stop offset="100%" stop-color="#1e4d6b"/>
            </linearGradient>
            <linearGradient id="aur1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#34d399" stop-opacity="0"/>
              <stop offset="50%" stop-color="#34d399" stop-opacity="0.55"/>
              <stop offset="100%" stop-color="#60a5fa" stop-opacity="0"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg1)"/>
          <path d="M0 110 Q110 40 210 105 T400 85 L400 175 Q270 130 180 175 T0 165 Z" fill="url(#aur1)"/>
          <circle cx="315" cy="78" r="24" fill="#fff7d6" opacity="0.92"/>
          <circle cx="305" cy="72" r="21" fill="#0c2240"/>
          <g fill="#fff8d6" opacity="0.85">
            <circle cx="52" cy="52" r="2"/><circle cx="120" cy="36" r="1.6"/><circle cx="195" cy="60" r="2.2"/>
            <circle cx="255" cy="40" r="1.5"/><circle cx="88" cy="112" r="1.8"/><circle cx="356" cy="130" r="2"/>
          </g>
          <path d="M-20 330 Q100 280 220 315 T420 300 L420 410 L-20 410 Z" fill="#e2effc"/>
          <path d="M-20 355 Q150 325 270 355 T420 340 L420 410 L-20 410 Z" fill="#f8fbff"/>
          <!-- Snowy Cabin -->
          <rect x="148" y="255" width="104" height="68" rx="4" fill="#6b3e26"/>
          <polygon points="134,260 200,208 266,260" fill="#a8333a"/>
          <polygon points="134,260 200,208 266,260 256,266 200,222 144,266" fill="#ffffff"/>
          <rect x="188" y="286" width="24" height="37" rx="3" fill="#462514"/>
          <rect x="160" y="272" width="20" height="20" rx="2" fill="#ffe58f"/>
          <rect x="220" y="272" width="20" height="20" rx="2" fill="#ffe58f"/>
          <rect x="228" y="216" width="14" height="28" fill="#5c321e"/>
          <circle cx="238" cy="204" r="7" fill="#ffffff" opacity="0.5"/>
          <circle cx="246" cy="190" r="10" fill="#ffffff" opacity="0.35"/>
          <!-- Pine Trees -->
          <polygon points="75,320 98,255 121,320" fill="#14532d"/>
          <polygon points="82,285 98,238 114,285" fill="#166534"/>
          <polygon points="292,324 318,250 344,324" fill="#14532d"/>
          <polygon points="300,284 318,232 336,284" fill="#166534"/>
        </svg>
      `),
      title: '极光下的冬日木屋',
      date: '2026.12',
      note: '愿这个冬天有暖炉、初雪与极光，也有最懂你的好朋友陪在身旁。',
      likes: 12,
      isDemo: true
    },
    {
      id: 'demo-2',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#2b1224"/>
              <stop offset="55%" stop-color="#4c1d2e"/>
              <stop offset="100%" stop-color="#1e1121"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg2)"/>
          <circle cx="200" cy="215" r="145" fill="#f6d365" opacity="0.1"/>
          <g fill="#fde68a" opacity="0.65">
            <circle cx="65" cy="78" r="3"/><circle cx="332" cy="95" r="3.5"/><circle cx="110" cy="120" r="2"/>
            <circle cx="290" cy="60" r="2.5"/><circle cx="348" cy="175" r="2"/><circle cx="52" cy="185" r="2.5"/>
          </g>
          <!-- Table -->
          <rect x="0" y="315" width="400" height="95" fill="#2c161c"/>
          <line x1="0" y1="315" x2="400" y2="315" stroke="#f6d365" stroke-opacity="0.3" stroke-width="2"/>
          <!-- Cocoa Mug -->
          <path d="M258 228 C294 228 294 282 258 282" fill="none" stroke="#e63946" stroke-width="14" stroke-linecap="round"/>
          <rect x="132" y="205" width="132" height="114" rx="22" fill="#e63946"/>
          <rect x="132" y="246" width="132" height="22" fill="#ffd666" opacity="0.9"/>
          <ellipse cx="198" cy="208" rx="64" ry="16" fill="#5a2e1f"/>
          <!-- Marshmallows -->
          <rect x="158" y="192" width="22" height="18" rx="6" fill="#fffaf0"/>
          <rect x="188" y="188" width="24" height="20" rx="6" fill="#fffdf7"/>
          <rect x="218" y="193" width="20" height="17" rx="6" fill="#fff5e6"/>
          <!-- Steam -->
          <path d="M168 172 Q156 146 172 124 T168 82" fill="none" stroke="#fff6d6" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
          <path d="M202 166 Q216 138 198 114 T206 72" fill="none" stroke="#fff6d6" stroke-width="4" stroke-linecap="round" opacity="0.55"/>
          <path d="M234 172 Q246 148 230 126" fill="none" stroke="#fff6d6" stroke-width="3.5" stroke-linecap="round" opacity="0.4"/>
          <!-- Candy Cane -->
          <path d="M236 205 L254 152 C260 134 282 140 276 158" fill="none" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
          <path d="M236 205 L254 152 C260 134 282 140 276 158" fill="none" stroke="#e63946" stroke-width="10" stroke-dasharray="9 9" stroke-linecap="round"/>
        </svg>
      `),
      title: '热可可与棉花糖的约定',
      date: '2026.12',
      note: '把一整年的烦恼融进热腾腾的棉花糖可可里，见面时记得一起干杯！',
      likes: 18,
      isDemo: true
    },
    {
      id: 'demo-3',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#09122b"/>
              <stop offset="60%" stop-color="#192f59"/>
              <stop offset="100%" stop-color="#2c4e7e"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg3)"/>
          <path d="M0 325 Q200 295 400 325 L400 410 L0 410 Z" fill="#eef6ff"/>
          <!-- Snowman -->
          <circle cx="200" cy="296" r="64" fill="#ffffff"/>
          <circle cx="200" cy="212" r="46" fill="#ffffff"/>
          <circle cx="200" cy="146" r="34" fill="#ffffff"/>
          <!-- Scarf -->
          <rect x="166" y="168" width="68" height="16" rx="8" fill="#e63946"/>
          <path d="M214 178 L230 226 L210 230 L198 182 Z" fill="#d62828"/>
          <!-- Hat -->
          <rect x="166" y="112" width="68" height="10" rx="5" fill="#1e293b"/>
          <rect x="178" y="76" width="44" height="40" rx="5" fill="#1e293b"/>
          <rect x="178" y="102" width="44" height="8" fill="#f6d365"/>
          <!-- Face & Buttons -->
          <circle cx="188" cy="140" r="3.6" fill="#1e293b"/>
          <circle cx="212" cy="140" r="3.6" fill="#1e293b"/>
          <polygon points="200,146 226,152 200,156" fill="#f97316"/>
          <circle cx="200" cy="206" r="4.5" fill="#1e293b"/>
          <circle cx="200" cy="226" r="4.5" fill="#1e293b"/>
          <circle cx="200" cy="276" r="4.5" fill="#1e293b"/>
          <!-- Snowfall -->
          <g fill="#ffffff" opacity="0.82">
            <circle cx="54" cy="60" r="3"/><circle cx="112" cy="110" r="2.5"/><circle cx="315" cy="70" r="3.2"/>
            <circle cx="350" cy="160" r="2.4"/><circle cx="70" cy="210" r="3"/><circle cx="288" cy="225" r="2.2"/>
            <circle cx="128" cy="45" r="2"/><circle cx="264" cy="42" r="2.6"/><circle cx="330" cy="275" r="3"/>
          </g>
        </svg>
      `),
      title: '初雪堆起的圣诞雪人',
      date: '2026.12',
      note: '听说和重要的人一起看过初雪，来年就会一路闪闪发光。',
      likes: 15,
      isDemo: true
    },
    {
      id: 'demo-4',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg4" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#090720"/>
              <stop offset="55%" stop-color="#221242"/>
              <stop offset="100%" stop-color="#3c1b52"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg4)"/>
          <!-- Glowing Ferris Wheel -->
          <circle cx="200" cy="188" r="104" fill="none" stroke="#f6d365" stroke-width="5" opacity="0.9"/>
          <circle cx="200" cy="188" r="72" fill="none" stroke="#f472b6" stroke-width="2.5" opacity="0.65"/>
          <g stroke="#fde68a" stroke-width="2" opacity="0.55">
            <line x1="200" y1="84" x2="200" y2="292"/>
            <line x1="96" y1="188" x2="304" y2="188"/>
            <line x1="126" y1="114" x2="274" y2="262"/>
            <line x1="274" y1="114" x2="126" y2="262"/>
          </g>
          <polygon points="200,188 140,355 156,355 200,210 244,355 260,355" fill="#94a3b8" opacity="0.7"/>
          <circle cx="200" cy="188" r="13" fill="#fff7d6"/>
          <!-- Cabins -->
          <g fill="#ff6b6b">
            <rect x="191" y="75" width="18" height="16" rx="4"/>
            <rect x="295" y="180" width="18" height="16" rx="4" fill="#38bdf8"/>
            <rect x="87" y="180" width="18" height="16" rx="4" fill="#34d399"/>
            <rect x="266" y="106" width="18" height="16" rx="4" fill="#fbbf24"/>
            <rect x="116" y="106" width="18" height="16" rx="4" fill="#f472b6"/>
            <rect x="266" y="254" width="18" height="16" rx="4" fill="#a78bfa"/>
            <rect x="116" y="254" width="18" height="16" rx="4" fill="#fb923c"/>
          </g>
          <rect x="0" y="348" width="400" height="62" fill="#120924"/>
          <g fill="#fde68a" opacity="0.8">
            <circle cx="48" cy="65" r="2.2"/><circle cx="348" cy="54" r="2.5"/><circle cx="72" cy="122" r="1.8"/>
            <circle cx="330" cy="130" r="2"/><circle cx="145" cy="48" r="2"/><circle cx="255" cy="42" r="1.8"/>
          </g>
        </svg>
      `),
      title: '圣诞市集的星光摩天轮',
      date: '2026.12',
      note: '霓虹闪烁的圣诞集市里，最想分享的永远是那些有趣的小瞬间。',
      likes: 21,
      isDemo: true
    },
    {
      id: 'demo-5',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg5" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#071920"/>
              <stop offset="50%" stop-color="#0f343c"/>
              <stop offset="100%" stop-color="#091a26"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg5)"/>
          <circle cx="200" cy="215" r="135" fill="#ffd666" opacity="0.1"/>
          <!-- Gift Box -->
          <rect x="114" y="190" width="172" height="136" rx="12" fill="#c1121f"/>
          <rect x="104" y="160" width="192" height="42" rx="10" fill="#e63946"/>
          <rect x="184" y="160" width="32" height="166" fill="#f6d365"/>
          <rect x="114" y="242" width="172" height="24" fill="#f6d365"/>
          <!-- Ribbon Bow -->
          <ellipse cx="170" cy="144" rx="34" ry="20" transform="rotate(-18 170 144)" fill="none" stroke="#ffd666" stroke-width="12"/>
          <ellipse cx="230" cy="144" rx="34" ry="20" transform="rotate(18 230 144)" fill="none" stroke="#ffd666" stroke-width="12"/>
          <circle cx="200" cy="154" r="13" fill="#fff1b8"/>
          <!-- Sparkles -->
          <g fill="#fff5cc">
            <text x="68" y="112" font-size="24">✦</text>
            <text x="304" y="102" font-size="28">✦</text>
            <text x="86" y="346" font-size="18">❄</text>
            <text x="296" y="350" font-size="20">✦</text>
          </g>
        </svg>
      `),
      title: '拆不完的好运礼盒',
      date: '2026.12',
      note: '里面装着健康、暴富、好心情，还有一份永不过期的真诚祝福！',
      likes: 24,
      isDemo: true
    },
    {
      id: 'demo-6',
      src: svgToDataUri(`
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 410">
          <defs>
            <linearGradient id="bg6" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#050819"/>
              <stop offset="55%" stop-color="#141e46"/>
              <stop offset="100%" stop-color="#1f2e63"/>
            </linearGradient>
          </defs>
          <rect width="400" height="410" fill="url(#bg6)"/>
          <!-- Fireworks -->
          <g stroke-linecap="round">
            <g transform="translate(135,140)" stroke="#ffd666" stroke-width="3">
              <line x1="0" y1="-50" x2="0" y2="-16"/><line x1="0" y1="16" x2="0" y2="50"/>
              <line x1="-50" y1="0" x2="-16" y2="0"/><line x1="16" y1="0" x2="50" y2="0"/>
              <line x1="-35" y1="-35" x2="-12" y2="-12"/><line x1="12" y1="12" x2="35" y2="35"/>
              <line x1="35" y1="-35" x2="12" y2="-12"/><line x1="-12" y1="12" x2="-35" y2="35"/>
            </g>
            <g transform="translate(274,116)" stroke="#f472b6" stroke-width="2.6">
              <line x1="0" y1="-38" x2="0" y2="-12"/><line x1="0" y1="12" x2="0" y2="38"/>
              <line x1="-38" y1="0" x2="-12" y2="0"/><line x1="12" y1="0" x2="38" y2="0"/>
              <line x1="-26" y1="-26" x2="-9" y2="-9"/><line x1="9" y1="9" x2="26" y2="26"/>
              <line x1="26" y1="-26" x2="9" y2="-9"/><line x1="-9" y1="9" x2="-26" y2="26"/>
            </g>
            <g transform="translate(225,212)" stroke="#38bdf8" stroke-width="2.4">
              <line x1="0" y1="-30" x2="0" y2="-10"/><line x1="0" y1="10" x2="0" y2="30"/>
              <line x1="-30" y1="0" x2="-10" y2="0"/><line x1="10" y1="0" x2="30" y2="0"/>
              <line x1="-21" y1="-21" x2="-7" y2="-7"/><line x1="7" y1="7" x2="21" y2="21"/>
              <line x1="21" y1="-21" x2="7" y2="-7"/><line x1="-7" y1="7" x2="-21" y2="21"/>
            </g>
          </g>
          <!-- City Skyline Silhouette -->
          <path d="M0 355 L0 310 L35 310 L35 280 L76 280 L76 320 L118 320 L118 265 L162 265 L162 315 L210 315 L210 272 L254 272 L254 305 L302 305 L302 258 L345 258 L345 318 L400 318 L400 410 L0 410 Z" fill="#091024"/>
          <g fill="#ffe58f" opacity="0.75">
            <rect x="46" y="295" width="8" height="10"/><rect x="60" y="295" width="8" height="10"/>
            <rect x="130" y="282" width="8" height="10"/><rect x="145" y="282" width="8" height="10"/>
            <rect x="224" y="288" width="8" height="10"/><rect x="315" y="276" width="8" height="10"/>
            <rect x="330" y="276" width="8" height="10"/>
          </g>
        </svg>
      `),
      title: '零点钟声与满城烟火',
      date: '2026.12.25',
      note: '点击右上角「➕ 添加照片」，随时把你们的合照挂上这面星光墙！',
      likes: 29,
      isDemo: true
    }
  ];

  class ChristmasPhotoWall {
    constructor(options = {}) {
      this.audio = options.audio || null;
      this.onToast = options.onToast || (() => {});

      // DOM elements
      this.modal = document.getElementById('gallery-modal');
      this.dropBanner = document.getElementById('gallery-drop-banner');
      this.btnClose = document.getElementById('btn-close-gallery');
      this.btnView3d = document.getElementById('btn-view-3d');
      this.btnViewGrid = document.getElementById('btn-view-grid');
      this.btnAddPhotos = document.getElementById('btn-add-photos');
      this.inputFiles = document.getElementById('input-photo-files');

      this.carouselView = document.getElementById('carousel-view');
      this.carouselStage = document.getElementById('carousel-stage');
      this.carouselRing = document.getElementById('carousel-ring');
      this.btnPrev = document.getElementById('btn-carousel-prev');
      this.btnNext = document.getElementById('btn-carousel-next');
      this.btnSpin = document.getElementById('btn-carousel-spin');
      this.countEl = document.getElementById('gallery-count');

      this.gridView = document.getElementById('grid-view');
      this.gridContainer = document.getElementById('polaroid-grid');

      // Lightbox DOM
      this.lightbox = document.getElementById('lightbox-modal');
      this.lightboxImg = document.getElementById('lightbox-img');
      this.lightboxTitle = document.getElementById('lightbox-title');
      this.lightboxDate = document.getElementById('lightbox-date');
      this.lightboxNote = document.getElementById('lightbox-note');
      this.lightboxLikes = document.getElementById('lightbox-likes');
      this.lightboxHearts = document.getElementById('lightbox-hearts');
      this.btnCloseLightbox = document.getElementById('btn-close-lightbox');
      this.btnLightboxPrev = document.getElementById('btn-lightbox-prev');
      this.btnLightboxNext = document.getElementById('btn-lightbox-next');
      this.btnLike = document.getElementById('btn-like-photo');
      this.btnDelete = document.getElementById('btn-delete-photo');

      // State
      this.photos = this._loadPhotos();
      this.viewMode = '3d'; // '3d' | 'grid'
      this.isOpen = false;
      this.lightboxIndex = -1;

      // 3D Carousel animation state
      this.angle = 0;
      this.targetVelocity = 0.22;
      this.velocity = 0.22;
      this.autoSpin = true;
      this.tiltX = -5;
      this.hoveringCard = false;
      this.drag = { active: false, startX: 0, lastX: 0, moved: 0 };
      this.rafId = null;

      this._bindEvents();
      this._renderAll();
    }

    _loadPhotos() {
      const configured = Array.isArray(global.CUSTOM_PHOTOS)
        ? global.CUSTOM_PHOTOS.filter((p) => p && p.src).map((p, i) => ({
            id: `cfg-${i}`,
            src: p.src,
            title: p.title || `圣诞回忆 #${i + 1}`,
            date: p.date || '2026.12',
            note: p.note || '愿这份美好的冬日记忆永远闪耀 ✨',
            likes: p.likes || 9,
            isCustomFile: true
          }))
        : [];

      let localSaved = [];
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            localSaved = parsed;
          }
        }
      } catch (_) {
        // ignore storage errors
      }

      if (configured.length > 0 || localSaved.length > 0) {
        return [...localSaved, ...configured];
      }
      return DEFAULT_SHOWCASE_PHOTOS.map((p) => ({ ...p }));
    }

    _persistLocalPhotos() {
      const locals = this.photos.filter((p) => p.isLocalUpload);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(locals));
      } catch (_) {
        this.onToast('⚠️ 浏览器本地缓存空间已满，部分新照片仅本次会话可见');
      }
    }

    /* ========================
       Open / Close
       ======================== */
    open() {
      this.isOpen = true;
      this.modal.classList.add('is-open');
      this.modal.setAttribute('aria-hidden', 'false');
      if (this.audio) this.audio.playCardOpen();
      this._startCarouselLoop();
    }

    close() {
      this.closeLightbox();
      this.isOpen = false;
      this.modal.classList.remove('is-open');
      this.modal.setAttribute('aria-hidden', 'true');
      this._stopCarouselLoop();
    }

    setView(mode) {
      this.viewMode = mode;
      const is3d = mode === '3d';
      this.btnView3d.classList.toggle('is-active', is3d);
      this.btnView3d.setAttribute('aria-selected', String(is3d));
      this.btnViewGrid.classList.toggle('is-active', !is3d);
      this.btnViewGrid.setAttribute('aria-selected', String(!is3d));
      this.carouselView.classList.toggle('is-hidden', !is3d);
      this.gridView.classList.toggle('is-hidden', is3d);
    }

    /* ========================
       Render 3D Ring & Grid
       ======================== */
    _renderAll() {
      this.countEl.textContent = `共 ${this.photos.length} 张回忆`;
      this._renderCarousel();
      this._renderGrid();
    }

    _computeRingRadius(count) {
      const isMobile = window.innerWidth <= 680;
      const cardW = isMobile ? 190 : 230;
      if (count <= 2) return isMobile ? 160 : 210;
      const raw = Math.round((cardW + 46) / (2 * Math.tan(Math.PI / count)));
      return Math.max(isMobile ? 210 : 285, Math.min(raw, isMobile ? 380 : 520));
    }

    _renderCarousel() {
      this.carouselRing.innerHTML = '';
      const count = this.photos.length;
      if (count === 0) return;

      const radius = this._computeRingRadius(count);
      const stepDeg = 360 / count;

      this.photos.forEach((photo, idx) => {
        const item = document.createElement('div');
        item.className = 'carousel-item';
        item.style.transform = `rotateY(${idx * stepDeg}deg) translateZ(${radius}px)`;

        const polaroid = this._createPolaroidNode(photo);
        item.appendChild(polaroid);

        item.addEventListener('mouseenter', () => {
          this.hoveringCard = true;
        });
        item.addEventListener('mouseleave', () => {
          this.hoveringCard = false;
        });
        item.addEventListener('click', () => {
          if (this.drag.moved < 8) {
            this.openLightbox(idx);
          }
        });

        this.carouselRing.appendChild(item);
      });

      this._applyRingTransform();
    }

    _renderGrid() {
      this.gridContainer.innerHTML = '';
      const tilts = [-3.2, 2.4, -1.8, 3.1, -2.5, 1.9];

      this.photos.forEach((photo, idx) => {
        const wrap = document.createElement('div');
        wrap.className = 'grid-card';
        wrap.style.setProperty('--tilt', `${tilts[idx % tilts.length]}deg`);
        wrap.appendChild(this._createPolaroidNode(photo));
        wrap.addEventListener('click', () => this.openLightbox(idx));
        this.gridContainer.appendChild(wrap);
      });
    }

    _createPolaroidNode(photo) {
      const card = document.createElement('div');
      card.className = 'polaroid';

      const front = document.createElement('div');
      front.className = 'polaroid-face';

      const frame = document.createElement('div');
      frame.className = 'polaroid-frame';
      const img = document.createElement('img');
      img.src = photo.src;
      img.alt = photo.title;
      img.loading = 'lazy';
      frame.appendChild(img);

      const caption = document.createElement('div');
      caption.className = 'polaroid-caption';
      const title = document.createElement('div');
      title.className = 'polaroid-title';
      title.textContent = photo.title;
      const date = document.createElement('div');
      date.className = 'polaroid-date';
      date.textContent = photo.date;

      caption.appendChild(title);
      caption.appendChild(date);
      front.appendChild(frame);
      front.appendChild(caption);

      const back = document.createElement('div');
      back.className = 'polaroid-back';
      back.setAttribute('aria-hidden', 'true');
      back.innerHTML = '<span class="polaroid-back-emblem">❄</span><span class="polaroid-back-text">NOEL 2026</span>';

      card.appendChild(front);
      card.appendChild(back);
      return card;
    }

    /* ========================
       3D Ring Animation Loop
       ======================== */
    _startCarouselLoop() {
      if (this.rafId) return;
      const tick = () => {
        if (!this.isOpen) {
          this.rafId = null;
          return;
        }
        if (this.viewMode === '3d') {
          if (!this.drag.active) {
            const desired = this.autoSpin && !this.hoveringCard ? this.targetVelocity : 0;
            this.velocity += (desired - this.velocity) * 0.06;
            this.angle += this.velocity;
          }
          this._applyRingTransform();
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    _stopCarouselLoop() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _applyRingTransform() {
      this.carouselRing.style.transform = `rotateX(${this.tiltX.toFixed(2)}deg) rotateY(${this.angle.toFixed(2)}deg)`;
    }

    _stepCarousel(dir) {
      const count = Math.max(1, this.photos.length);
      const step = 360 / count;
      this.angle += dir * step;
      this.velocity = dir * 1.4;
      if (this.audio) this.audio.playStarChime();
    }

    /* ========================
       Lightbox Viewer
       ======================== */
    openLightbox(index) {
      if (index < 0 || index >= this.photos.length) return;
      this.lightboxIndex = index;
      const photo = this.photos[index];

      this.lightboxImg.src = photo.src;
      this.lightboxImg.alt = photo.title;
      this.lightboxTitle.textContent = photo.title;
      this.lightboxDate.textContent = photo.date;
      this.lightboxNote.textContent = photo.note;
      this.lightboxLikes.textContent = `点亮回忆 (${photo.likes || 1})`;
      this.btnDelete.classList.toggle('is-hidden', !photo.isLocalUpload);

      this.lightbox.classList.add('is-open');
      this.lightbox.setAttribute('aria-hidden', 'false');
      if (this.audio) this.audio.playStarChime();
    }

    closeLightbox() {
      this.lightboxIndex = -1;
      this.lightbox.classList.remove('is-open');
      this.lightbox.setAttribute('aria-hidden', 'true');
    }

    _spawnLikeSparks() {
      const icons = ['✨', '⭐', '💖', '❄️', '🎄'];
      for (let i = 0; i < 8; i++) {
        const el = document.createElement('span');
        el.className = 'float-spark';
        el.textContent = icons[Math.floor(Math.random() * icons.length)];
        el.style.left = `${18 + Math.random() * 64}%`;
        el.style.animationDelay = `${i * 0.05}s`;
        this.lightboxHearts.appendChild(el);
        setTimeout(() => el.remove(), 1250);
      }
    }

    /* ========================
       Upload / Drag-and-Drop Photos
       ======================== */
    async _handleFiles(fileList) {
      const files = Array.from(fileList || []).filter((f) => f.type && f.type.startsWith('image/'));
      if (files.length === 0) return;

      // If currently showing default demo showcase only, keep user's photos at the front
      const hasOnlyDemo = this.photos.every((p) => p.isDemo);
      const added = [];

      for (const file of files.slice(0, 12)) {
        try {
          const dataUrl = await this._compressImage(file, 960, 0.82);
          const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 18) || '冬日回忆';
          const now = new Date();
          const dateStr = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}`;
          added.push({
            id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            src: dataUrl,
            title: cleanName,
            date: dateStr,
            note: '定格这一刻的温暖，愿我们的友谊像圣诞星光一样永远璀璨 ✨',
            likes: 1,
            isLocalUpload: true
          });
        } catch (_) {
          // skip unreadable image
        }
      }

      if (added.length === 0) return;

      if (hasOnlyDemo) {
        this.photos = [...added, ...this.photos.slice(0, Math.max(0, 4 - added.length))];
      } else {
        this.photos = [...added, ...this.photos];
      }

      this._persistLocalPhotos();
      this._renderAll();
      if (this.audio) this.audio.playStarChime();
      this.onToast(`📸 已将 ${added.length} 张照片挂上圣诞照片墙！`);
    }

    _compressImage(file, maxEdge, quality) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
          const img = new Image();
          img.onerror = reject;
          img.onload = () => {
            let { width, height } = img;
            if (width > maxEdge || height > maxEdge) {
              const ratio = Math.min(maxEdge / width, maxEdge / height);
              width = Math.round(width * ratio);
              height = Math.round(height * ratio);
            }
            const c = document.createElement('canvas');
            c.width = width;
            c.height = height;
            const ctx = c.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(c.toDataURL('image/jpeg', quality));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    }

    /* ========================
       Event Bindings
       ======================== */
    _bindEvents() {
      this.btnClose.addEventListener('click', () => this.close());
      this.btnView3d.addEventListener('click', () => this.setView('3d'));
      this.btnViewGrid.addEventListener('click', () => this.setView('grid'));

      this.btnAddPhotos.addEventListener('click', () => this.inputFiles.click());
      this.inputFiles.addEventListener('change', (e) => {
        this._handleFiles(e.target.files);
        e.target.value = '';
      });

      this.btnPrev.addEventListener('click', () => this._stepCarousel(1));
      this.btnNext.addEventListener('click', () => this._stepCarousel(-1));

      this.btnSpin.addEventListener('click', () => {
        this.autoSpin = !this.autoSpin;
        this.btnSpin.textContent = this.autoSpin ? '⏸ 暂停旋转' : '▶ 自动旋转';
      });

      // 3D Stage Pointer Drag & Tilt
      this.carouselStage.addEventListener('pointerdown', (e) => {
        this.drag.active = true;
        this.drag.startX = e.clientX;
        this.drag.lastX = e.clientX;
        this.drag.moved = 0;
      });

      window.addEventListener('pointermove', (e) => {
        if (!this.isOpen || this.viewMode !== '3d') return;
        const normY = (e.clientY / window.innerHeight) - 0.5;
        this.tiltX = -5 - normY * 14;

        if (this.drag.active) {
          const dx = e.clientX - this.drag.lastX;
          this.drag.moved += Math.abs(dx);
          this.drag.lastX = e.clientX;
          this.angle += dx * 0.36;
          this.velocity = dx * 0.14;
        }
      });

      window.addEventListener('pointerup', () => {
        this.drag.active = false;
      });

      this.carouselStage.addEventListener('wheel', (e) => {
        if (!this.isOpen || this.viewMode !== '3d') return;
        e.preventDefault();
        this.velocity += (e.deltaY > 0 ? -0.9 : 0.9);
      }, { passive: false });

      window.addEventListener('resize', () => {
        if (this.isOpen) this._renderCarousel();
      });

      // Drag-and-drop image files onto photo wall
      let dragDepth = 0;
      this.modal.addEventListener('dragenter', (e) => {
        e.preventDefault();
        dragDepth++;
        this.dropBanner.classList.add('is-active');
      });
      this.modal.addEventListener('dragover', (e) => {
        e.preventDefault();
      });
      this.modal.addEventListener('dragleave', () => {
        dragDepth = Math.max(0, dragDepth - 1);
        if (dragDepth === 0) this.dropBanner.classList.remove('is-active');
      });
      this.modal.addEventListener('drop', (e) => {
        e.preventDefault();
        dragDepth = 0;
        this.dropBanner.classList.remove('is-active');
        if (e.dataTransfer && e.dataTransfer.files) {
          this._handleFiles(e.dataTransfer.files);
        }
      });

      // Lightbox controls
      this.btnCloseLightbox.addEventListener('click', () => this.closeLightbox());
      this.lightbox.addEventListener('click', (e) => {
        if (e.target === this.lightbox) this.closeLightbox();
      });
      this.btnLightboxPrev.addEventListener('click', () => {
        if (this.photos.length === 0) return;
        const nextIdx = (this.lightboxIndex - 1 + this.photos.length) % this.photos.length;
        this.openLightbox(nextIdx);
      });
      this.btnLightboxNext.addEventListener('click', () => {
        if (this.photos.length === 0) return;
        const nextIdx = (this.lightboxIndex + 1) % this.photos.length;
        this.openLightbox(nextIdx);
      });

      this.btnLike.addEventListener('click', () => {
        if (this.lightboxIndex < 0) return;
        const photo = this.photos[this.lightboxIndex];
        photo.likes = (photo.likes || 0) + 1;
        this.lightboxLikes.textContent = `点亮回忆 (${photo.likes})`;
        this._spawnLikeSparks();
        if (this.audio) this.audio.playStarChime();
        if (photo.isLocalUpload) this._persistLocalPhotos();
      });

      this.btnDelete.addEventListener('click', () => {
        if (this.lightboxIndex < 0) return;
        const photo = this.photos[this.lightboxIndex];
        if (!photo.isLocalUpload) return;
        this.photos.splice(this.lightboxIndex, 1);
        if (this.photos.length === 0) {
          this.photos = DEFAULT_SHOWCASE_PHOTOS.map((p) => ({ ...p }));
        }
        this._persistLocalPhotos();
        this.closeLightbox();
        this._renderAll();
        this.onToast('🗑️ 已移除该照片');
      });

      // Keyboard navigation
      window.addEventListener('keydown', (e) => {
        if (!this.isOpen) return;
        if (this.lightboxIndex >= 0) {
          if (e.key === 'Escape') {
            this.closeLightbox();
          } else if (e.key === 'ArrowLeft') {
            this.btnLightboxPrev.click();
          } else if (e.key === 'ArrowRight') {
            this.btnLightboxNext.click();
          }
        } else if (e.key === 'Escape') {
          this.close();
        }
      });
    }
  }

  global.ChristmasPhotoWall = ChristmasPhotoWall;
})(window);
