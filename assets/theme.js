/* ============================================================================
   LENS MASTER — SHOPIFY THEME INTERACTIVE JS
   Zero dependencies. Works natively with Shopify AJAX Cart & Predictive Search.
   ============================================================================ */

(function () {
  'use strict';

  const cfg = window.LM_CONFIG || {
    currencySymbol: '₹',
    flatShippingAmount: 99,
    whatsappNumber: '919829230548',
    routes: {
      cartAdd: '/cart/add.js',
      cartChange: '/cart/change.js',
      cartJson: '/cart.js',
      predictiveSearch: '/search/suggest.json',
      search: '/search'
    }
  };

  function formatMoney(cents) {
    const num = (Number(cents) || 0) / 100;
    const sym = cfg.currencySymbol || '₹';
    return sym + num.toLocaleString('en-IN', { maximumFractionDigits: 0 });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- STICKY HEADER ---------- */
  const header = document.querySelector('[data-lm-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- ANNOUNCEMENT BAR ---------- */
  document.querySelectorAll('[data-lm-announcement]').forEach((bar) => {
    const slides = bar.querySelectorAll('[data-slide]');
    if (slides.length <= 1) return;
    let idx = 0;
    let timer;
    const show = (next) => {
      slides[idx].classList.remove('is-active');
      idx = (next + slides.length) % slides.length;
      slides[idx].classList.add('is-active');
    };
    const start = () => {
      clearInterval(timer);
      timer = setInterval(() => show(idx + 1), 4500);
    };
    bar.querySelector('[data-prev]')?.addEventListener('click', () => { show(idx - 1); start(); });
    bar.querySelector('[data-next]')?.addEventListener('click', () => { show(idx + 1); start(); });
    start();
  });

  /* ---------- MOBILE DRAWER ---------- */
  const mobileDrawer = document.getElementById('lm-mobile-drawer');
  document.querySelectorAll('[data-open-mobile-menu]').forEach((btn) =>
    btn.addEventListener('click', () => mobileDrawer?.classList.add('is-open'))
  );
  document.querySelectorAll('[data-close-mobile-menu]').forEach((btn) =>
    btn.addEventListener('click', () => mobileDrawer?.classList.remove('is-open'))
  );

  /* ---------- HERO INTERACTIVE LENS LAB ---------- */
  document.querySelectorAll('[data-lm-lens-lab]').forEach((lab) => {
    const buttons = lab.querySelectorAll('[data-coating-btn]');
    const tint = lab.querySelector('[data-lens-tint]');
    const glare = lab.querySelector('[data-lens-glare]');
    const activeName = lab.querySelector('[data-active-coating-name]');
    const activeLabel = lab.querySelector('[data-active-coating-label]');

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        if (tint) tint.style.backgroundColor = btn.dataset.tint || 'transparent';
        if (glare) {
          glare.style.background =
            'radial-gradient(circle at 45% 35%, ' + (btn.dataset.reflection || 'rgba(255,255,255,0.2)') + ' 0%, transparent 62%)';
        }
        if (activeName) activeName.textContent = btn.dataset.name || '';
        if (activeLabel) activeLabel.textContent = btn.dataset.label || '';
      });
    });
  });

  /* ---------- 420NM SPECTRAL COMPARISON ---------- */
  document.querySelectorAll('[data-lm-spectral]').forEach((box) => {
    const btnShield = box.querySelector('[data-mode="shield"]');
    const btnStd = box.querySelector('[data-mode="standard"]');
    const value = box.querySelector('[data-spectral-val]');
    const fill = box.querySelector('[data-spectral-fill]');

    function setMode(mode) {
      if (mode === 'shield') {
        btnShield?.classList.add('is-shield');
        btnStd?.classList.remove('is-std');
        if (value) { value.textContent = '98.4% Shielded'; value.style.color = '#34d399'; }
        if (fill) { fill.style.width = '98.4%'; fill.style.background = '#3b82f6'; }
      } else {
        btnShield?.classList.remove('is-shield');
        btnStd?.classList.add('is-std');
        if (value) { value.textContent = 'Only 12% Shielded'; value.style.color = '#f87171'; }
        if (fill) { fill.style.width = '12%'; fill.style.background = '#ef4444'; }
      }
    }
    btnShield?.addEventListener('click', () => setMode('shield'));
    btnStd?.addEventListener('click', () => setMode('standard'));
  });

  /* ---------- FACE SHAPE TEASER ---------- */
  const faceCopy = {
    Round: 'Rectangular, Wayfarer, and Cat-Eye frames provide contrasting structure.',
    Square: 'Round, Oval, and teardrop Aviator frames soften pronounced jawlines.',
    Diamond: 'Cat-Eye and gentle Oval frames accentuate cheekbones while balancing narrow temples.',
    Oval: 'Universally versatile: Square, Geometric, Wayfarer, or Round frames all complement your symmetry.',
    Heart: 'Bottom-heavy Aviators, Wayfarers, or Rimless silhouettes balance the forehead.'
  };
  document.querySelectorAll('[data-lm-face-teaser]').forEach((wrap) => {
    const pills = wrap.querySelectorAll('[data-face-pill]');
    const target = wrap.querySelector('[data-face-target]');
    const rec = wrap.querySelector('[data-face-rec]');
    const cta = wrap.querySelector('[data-face-cta]');
    const baseUrl = cta ? cta.dataset.baseUrl || '/pages/face-shape-finder' : '/pages/face-shape-finder';

    pills.forEach((p) => {
      p.addEventListener('click', () => {
        const shape = p.dataset.facePill;
        pills.forEach((el) => el.classList.remove('is-active'));
        p.classList.add('is-active');
        if (target) target.textContent = 'Target: ' + shape + ' Face';
        if (rec) rec.textContent = faceCopy[shape] || faceCopy.Oval;
        if (cta) {
          cta.textContent = 'Find My Frames for ' + shape + ' →';
          cta.href = baseUrl + '?shape=' + encodeURIComponent(shape.toLowerCase());
        }
      });
    });
  });

  /* ---------- FACE SHAPE FINDER QUIZ PAGE ---------- */
  document.querySelectorAll('[data-lm-quiz]').forEach((root) => {
    const questions = [
      {
        title: 'Where is your face widest?',
        options: [
          { label: 'Cheekbones', value: 'round-diamond', desc: 'Cheekbones are prominent and form the widest apex.' },
          { label: 'Forehead', value: 'heart', desc: 'Forehead is broad and tapers toward the chin.' },
          { label: 'Jawline', value: 'square', desc: 'Jaw is strong and equal in width to forehead.' },
          { label: 'Even proportions', value: 'oval', desc: 'Forehead and jawline are gracefully balanced.' }
        ]
      },
      {
        title: 'How would you characterize your jawline?',
        options: [
          { label: 'Angular & Sharp', value: 'square', desc: 'Defined squared angles along the jaw.' },
          { label: 'Soft & Curved', value: 'round', desc: 'No sharp corners; gentle curve.' },
          { label: 'Pointed & Delicate', value: 'heart', desc: 'Tapers down to a refined, petite chin.' },
          { label: 'Subtle Oval', value: 'oval', desc: 'Neither sharp nor completely circular.' }
        ]
      },
      {
        title: 'What is your face length compared to width?',
        options: [
          { label: 'Nearly equal length & width', value: 'round-square', desc: 'Face appears circular or square in symmetry.' },
          { label: 'Noticeably longer than wide', value: 'oval-oblong', desc: 'Elongated vertical proportions.' }
        ]
      }
    ];
    const descriptions = {
      Round: 'Your features are naturally soft with equal vertical and horizontal symmetry. Angular rectangular and wayfarer frames will introduce sculpted definition.',
      Square: 'You possess a bold, commanding jawline. Teardrop aviators and rounded titanium wire frames will harmoniously soften angular contours.',
      Oval: 'You have the most versatile face profile in eyewear. Almost all shapes—from architectural octagons to clean rectangles—look balanced effortlessly.',
      Diamond: 'Your cheekbones form the captivating focal point. Cat-eye bevels and rounded frames lift the line of sight while balancing narrow temples.',
      Heart: 'Your face tapers gracefully toward the chin. Light bottom-heavy silhouettes and classic aviators create proportional harmony.'
    };
    const collectionMap = {
      Round: '/collections/eyeglasses?sort_by=best-selling',
      Square: '/collections/eyeglasses',
      Oval: '/collections/all',
      Diamond: '/collections/eyeglasses',
      Heart: '/collections/sunglasses'
    };

    let step = 0;
    const answers = {};
    const qBox = root.querySelector('[data-quiz-question-box]');
    const rBox = root.querySelector('[data-quiz-result-box]');

    function renderQuestion() {
      const q = questions[step];
      qBox.classList.remove('lm-hidden');
      rBox.classList.add('lm-hidden');
      qBox.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:16px;border-bottom:1px solid var(--lm-border);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.14em;color:var(--lm-muted);">' +
          '<span>Question ' + (step + 1) + ' of ' + questions.length + '</span>' +
          '<div style="display:flex;gap:6px;">' +
            questions.map((_, i) => '<span style="width:24px;height:4px;border-radius:99px;background:' + (i <= step ? 'var(--lm-obsidian)' : 'var(--lm-border)') + ';"></span>').join('') +
          '</div>' +
        '</div>' +
        '<h2 class="lm-serif" style="font-size:26px;margin:22px 0 18px;">' + q.title + '</h2>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;">' +
          q.options.map((o) =>
            '<button type="button" data-ans="' + o.value + '" style="padding:20px;border-radius:18px;border:1px solid var(--lm-border);background:var(--lm-bg);text-align:left;transition:all .2s;">' +
              '<strong style="display:block;font-size:14px;color:var(--lm-obsidian);">' + o.label + '</strong>' +
              '<span style="display:block;font-size:12px;color:var(--lm-muted);margin-top:6px;">' + o.desc + '</span>' +
              '<span style="display:inline-block;font-size:11px;font-weight:700;margin-top:14px;color:var(--lm-obsidian);">Select this →</span>' +
            '</button>'
          ).join('') +
        '</div>';

      qBox.querySelectorAll('[data-ans]').forEach((btn) => {
        btn.addEventListener('click', () => {
          answers[step + 1] = btn.dataset.ans;
          if (step < questions.length - 1) {
            step++;
            renderQuestion();
          } else {
            let result = 'Oval';
            if (answers[1] === 'heart' || answers[2] === 'heart') result = 'Heart';
            else if (answers[2] === 'square') result = 'Square';
            else if (answers[2] === 'round') result = 'Round';
            else if (answers[1] === 'round-diamond') result = 'Diamond';
            showResult(result);
          }
        });
      });
    }

    function showResult(shape) {
      qBox.classList.add('lm-hidden');
      rBox.classList.remove('lm-hidden');
      rBox.querySelector('[data-result-shape]').textContent = shape + ' Face Silhouette';
      rBox.querySelector('[data-result-desc]').textContent = descriptions[shape] || descriptions.Oval;
      const cta = rBox.querySelector('[data-result-cta]');
      if (cta) {
        cta.href = collectionMap[shape] || '/collections/all';
        cta.textContent = 'Shop Frames for ' + shape + ' Faces →';
      }
    }

    rBox.querySelector('[data-quiz-reset]')?.addEventListener('click', () => {
      step = 0;
      renderQuestion();
    });

    const params = new URLSearchParams(window.location.search);
    const preset = params.get('shape');
    if (preset) {
      const cap = preset.charAt(0).toUpperCase() + preset.slice(1).toLowerCase();
      if (descriptions[cap]) {
        showResult(cap);
        return;
      }
    }
    renderQuestion();
  });

  /* ---------- AJAX CART DRAWER ---------- */
  const cartDrawer = document.getElementById('lm-cart-drawer');

  function openCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    refreshCart();
  }
  function closeCartDrawer() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-cart]').forEach((b) =>
    b.addEventListener('click', (e) => {
      if (cfg.enableCartDrawer !== false && cartDrawer) {
        e.preventDefault();
        openCartDrawer();
      }
    })
  );
  document.querySelectorAll('[data-close-cart]').forEach((b) =>
    b.addEventListener('click', closeCartDrawer)
  );

  function updateCartBadges(count) {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = count;
      el.classList.toggle('is-empty', count <= 0);
    });
  }

  function showToast(message) {
    let el = document.getElementById('lm-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'lm-toast';
      el.className = 'lm-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add('is-visible');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('is-visible'), 3600);
  }

  async function refreshCart() {
    try {
      const res = await fetch(cfg.routes.cartJson, { headers: { Accept: 'application/json' } });
      if (!res.ok) return;
      const cart = await res.json();
      renderCart(cart);
    } catch (_) {
      /* Silent fail to avoid exposing internal errors to shoppers */
    }
  }

  function renderCart(cart) {
    updateCartBadges(cart.item_count || 0);
    if (!cartDrawer) return;

    const body = cartDrawer.querySelector('[data-cart-items]');
    const subtotalEl = cartDrawer.querySelector('[data-cart-subtotal]');
    const foot = cartDrawer.querySelector('[data-cart-foot]');
    const bundleBanner = cartDrawer.querySelector('[data-bundle-banner]');
    const bundleRow = cartDrawer.querySelector('[data-bundle-discount-row]');
    const bundleVal = cartDrawer.querySelector('[data-bundle-discount-val]');
    const items = cart.items || [];
    const total = Number(cart.total_price) || 0;
    const shopifyDiscount = Number(cart.total_discount) || 0;

    // Bundle pricing math on ₹849 / ₹850 glasses:
    // Standard (SPH <= ±4.00 & CYL <= ±2.00): 1 @ ₹849, 2 @ ₹1,199
    // High Power (SPH > ±4.00 or CYL > ±2.00): 1 @ ₹1,050, 2 @ ₹1,599
    function isPromoFrame(item) {
      const p = Number(item.original_price);
      return p >= 84000 && p <= 86000;
    }
    function isHighPowerItem(item) {
      const tier = (item.properties && item.properties['Power Tier']) || '';
      return tier.indexOf('High Power') === 0 || tier.indexOf('Above') === 0;
    }

    let stdQty = 0;
    let hpQty = 0;
    let stdRawCents = 0;
    let hpRawCents = 0;
    items.forEach((item) => {
      if (!isPromoFrame(item)) return;
      const q = Number(item.quantity);
      if (isHighPowerItem(item)) { hpQty += q; hpRawCents += Number(item.original_line_price); }
      else { stdQty += q; stdRawCents += Number(item.original_line_price); }
    });

    const stdPairs = Math.floor(stdQty / 2);
    const stdRem = stdQty % 2;
    const stdTargetCents = (stdPairs * 119900) + (stdRem * (stdRawCents > 0 ? Math.round(stdRawCents / stdQty) : 84900));

    const hpPairs = Math.floor(hpQty / 2);
    const hpRem = hpQty % 2;
    const hpTargetCents = (hpPairs * 159900) + (hpRem * 105000);

    const otherCents = items.reduce((sum, item) => sum + (isPromoFrame(item) ? 0 : Number(item.final_line_price)), 0);
    const promoTotalCents = stdTargetCents + hpTargetCents;
    const promoRawCents = stdRawCents + hpRawCents;
    const effectiveTotal = (stdQty + hpQty) > 0 ? Math.max(0, promoTotalCents + otherCents) : total;
    const bundleSavingsCents = Math.max(0, (stdRawCents + (hpQty * 105000)) - promoTotalCents);
    const totalPairs = stdPairs + hpPairs;

    if (bundleRow && bundleVal) {
      const labelSpan = bundleRow.querySelector('span:first-child');
      bundleRow.classList.toggle('lm-hidden', totalPairs === 0);
      if (totalPairs > 0) {
        if (labelSpan) {
          labelSpan.textContent = hpPairs > 0 && stdPairs === 0
            ? 'High-Power Bundle (2 @ ₹1,599)'
            : (stdPairs > 0 && hpPairs === 0 ? '2 Glasses @ ₹1,199 Offer' : 'Bundle Offer Savings');
        }
        bundleVal.textContent = '−' + formatMoney(bundleSavingsCents);
      }
    }
    if (bundleBanner) {
      if (hpQty > 0 && hpQty % 2 === 1) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#fefce8';
        bundleBanner.style.border = '1px solid #fde68a';
        bundleBanner.style.color = '#854d0e';
        bundleBanner.innerHTML = 'High-power rate applied (<strong>₹1,050</strong>). Add <strong>1 more</strong> to get <strong>2 @ ₹1,599</strong> (Save ₹501)!';
      } else if (stdQty > 0 && stdQty % 2 === 1) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#fefce8';
        bundleBanner.style.border = '1px solid #fde68a';
        bundleBanner.style.color = '#854d0e';
        bundleBanner.innerHTML = 'Add <strong>1 more ₹849/₹850 frame</strong> (same or different!) to get <strong>2 @ ₹1,199</strong>! <a href="/collections/all" style="text-decoration:underline;font-weight:700;color:#854d0e;display:inline-block;margin-left:4px;">Pick 2nd frame →</a>';
      } else if (totalPairs > 0) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#ecfdf5';
        bundleBanner.style.border = '1px solid #a7f3d0';
        bundleBanner.style.color = '#065f46';
        bundleBanner.innerHTML = hpPairs > 0 && stdPairs === 0
          ? '✓ High-power bundle unlocked: <strong>' + (hpPairs * 2) + ' glasses @ ' + formatMoney(hpPairs * 159900) + '</strong>!'
          : '✓ Bundle unlocked: <strong>' + (totalPairs * 2) + ' glasses</strong> (You save ' + formatMoney(bundleSavingsCents) + '!)';
      } else {
        bundleBanner.classList.add('lm-hidden');
      }
    }

    if (subtotalEl) subtotalEl.textContent = formatMoney(effectiveTotal);

    if (items.length === 0) {
      if (body) {
        body.innerHTML =
          '<div style="text-align:center;padding:60px 16px;">' +
            '<p style="font-family:var(--lm-font-display);font-size:20px;font-weight:500;margin:0 0 8px;">Your bag is empty</p>' +
            '<p style="font-size:13px;color:var(--lm-muted);margin:0 0 22px;">Discover designer frames, sunglasses, and precision lenses.</p>' +
            '<a href="/collections/all" class="lm-btn lm-btn-primary">Explore Eyewear</a>' +
          '</div>';
      }
      if (foot) foot.classList.add('lm-hidden');
      return;
    }

    if (foot) foot.classList.remove('lm-hidden');
    if (body) {
      body.innerHTML = items.map((item, index) => {
        const props = item.properties
          ? Object.entries(item.properties)
              .filter(([k, v]) => v && !k.startsWith('_'))
              .map(([k, v]) => '<span class="lm-prop-tag"><strong>' + escapeHtml(k) + ':</strong> ' + escapeHtml(v) + '</span>')
              .join('')
          : '';
        const promo = isPromoFrame(item);
        const hp = promo && isHighPowerItem(item);
        const lineQty = Number(item.quantity);
        const linePairs = promo ? Math.floor(lineQty / 2) : 0;
        let lineDisplayPrice = Number(item.final_line_price);
        let lineStrike = 0;
        if (hp) {
          lineDisplayPrice = (linePairs * 159900) + ((lineQty % 2) * 105000);
          if (linePairs > 0) lineStrike = lineQty * 105000;
        } else if (promo && linePairs > 0) {
          lineDisplayPrice = (linePairs * 119900) + ((lineQty % 2) * Number(item.original_price));
          lineStrike = Number(item.original_line_price);
        }
        const linePriceHtml = lineStrike > 0
          ? '<span style="font-size:11px;color:var(--lm-muted);text-decoration:line-through;margin-right:6px;">' + formatMoney(lineStrike) + '</span><strong style="font-family:var(--lm-font-display);font-size:14px;color:#047857;">' + formatMoney(lineDisplayPrice) + '</strong>'
          : '<strong style="font-family:var(--lm-font-display);font-size:14px;">' + formatMoney(lineDisplayPrice) + '</strong>';
        const hasRx = item.properties && (item.properties['Right Eye (OD)'] || item.properties['Prescription']);
        const rxLinkHtml = hasRx
          ? ''
          : '<a href="' + escapeHtml(item.url) + '" class="lm-prop-tag" style="color:var(--lm-obsidian);font-weight:600;text-decoration:underline;margin-top:4px;">+ Add prescription power →</a>';
        return (
          '<div class="lm-cart-item">' +
            '<img src="' + escapeHtml(item.image || '') + '" alt="' + escapeHtml(item.product_title) + '">' +
            '<div style="flex:1;min-width:0;">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;">' +
                '<a href="' + escapeHtml(item.url) + '" style="font-family:var(--lm-font-serif);font-weight:700;font-size:14px;">' + escapeHtml(item.product_title) + '</a>' +
                '<button type="button" data-cart-remove="' + (index + 1) + '" style="border:none;background:none;color:var(--lm-muted);font-size:16px;padding:0;" aria-label="Remove">&times;</button>' +
              '</div>' +
              (item.variant_title ? '<span class="lm-prop-tag">' + escapeHtml(item.variant_title) + '</span>' : '') +
              props +
              rxLinkHtml +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;">' +
                '<div class="lm-qty-ctrl">' +
                  '<button type="button" data-cart-qty="' + (index + 1) + '" data-next="' + (item.quantity - 1) + '">−</button>' +
                  '<span>' + item.quantity + '</span>' +
                  '<button type="button" data-cart-qty="' + (index + 1) + '" data-next="' + (item.quantity + 1) + '">+</button>' +
                '</div>' +
                '<div>' + linePriceHtml + '</div>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      body.querySelectorAll('[data-cart-qty]').forEach((b) =>
        b.addEventListener('click', () => changeCartLine(Number(b.dataset.cartQty), Number(b.dataset.next)))
      );
      body.querySelectorAll('[data-cart-remove]').forEach((b) =>
        b.addEventListener('click', () => changeCartLine(Number(b.dataset.cartRemove), 0))
      );
    }
  }

  async function changeCartLine(line, quantity) {
    const res = await fetch(cfg.routes.cartChange, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ line: line, quantity: Math.max(0, quantity) })
    });
    const cart = await res.json();
    renderCart(cart);
  }

  async function addToCart(payload) {
    const res = await fetch(cfg.routes.cartAdd, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      showToast('This item is currently unavailable. Please try again shortly.');
      return false;
    }
    openCartDrawer();
    return true;
  }

  // Quick Add Buttons on Product Cards
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-quick-add]');
    if (!btn) return;
    e.preventDefault();
    const variantId = btn.dataset.quickAdd;
    if (!variantId) return;
    btn.disabled = true;
    addToCart({ id: Number(variantId), quantity: 1 }).finally(() => { btn.disabled = false; });
  });

  // PDP Standard Add-to-Cart Form intercept
  document.querySelectorAll('[data-lm-product-form]').forEach((form) => {
    form.addEventListener('submit', (e) => {
      if (cfg.enableCartDrawer === false) return;
      e.preventDefault();
      const idInput = form.querySelector('[name="id"]');
      const qtyInput = form.querySelector('[name="quantity"]');
      if (!idInput || !idInput.value) return;
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      addToCart({
        id: Number(idInput.value),
        quantity: Number(qtyInput?.value || 1)
      }).finally(() => {
        if (submitBtn) submitBtn.disabled = false;
      });
    });
  });

  /* ---------- INLINE PROMO FORM (₹849 / ₹850 GLASSES — BLUE CUT INCLUDED + MIX & MATCH) ---------- */
  document.querySelectorAll('[data-lm-promo-form]').forEach((promoWrap) => {
    let bundleQty = 1;
    let inlineRx = 'manual';
    let secondVariantId = null;

    const qtyBtns = promoWrap.querySelectorAll('[data-bundle-qty]');
    const samePowerNote = promoWrap.querySelector('[data-same-power-note]');
    const secondPicker = promoWrap.querySelector('[data-second-frame-picker]');
    const secondBtns = promoWrap.querySelectorAll('[data-second-variant]');
    const secondSelectedName = promoWrap.querySelector('[data-second-selected-name]');
    const price1El = promoWrap.querySelector('[data-bundle-price-1]');
    const price2El = promoWrap.querySelector('[data-bundle-price-2]');
    const saveBadge = promoWrap.querySelector('[data-bundle-save-badge]');
    const hpNote = promoWrap.querySelector('[data-inline-high-power-note]');
    const addBtn = promoWrap.querySelector('[data-inline-add-btn]');

    const formEl = promoWrap.closest('form') || document.querySelector('[data-lm-product-form]');
    const primaryDefaultId = formEl?.querySelector('[name="id"]')?.value || '';
    secondVariantId = primaryDefaultId;

    secondBtns.forEach((sb) => {
      sb.addEventListener('click', () => {
        secondVariantId = sb.dataset.secondVariant;
        secondBtns.forEach((x) => { x.style.border = '1px solid var(--lm-border)'; });
        sb.style.border = '2px solid var(--lm-obsidian)';
        if (secondSelectedName) secondSelectedName.textContent = sb.dataset.secondTitle || 'Selected Frame';
      });
    });

    function isInlineHP() {
      const odSph = Math.abs(parseFloat(promoWrap.querySelector('[name="inline_od_sph"]')?.value || '0') || 0);
      const osSph = Math.abs(parseFloat(promoWrap.querySelector('[name="inline_os_sph"]')?.value || '0') || 0);
      const odCyl = Math.abs(parseFloat(promoWrap.querySelector('[name="inline_od_cyl"]')?.value || '0') || 0);
      const osCyl = Math.abs(parseFloat(promoWrap.querySelector('[name="inline_os_cyl"]')?.value || '0') || 0);
      return odSph > 4.0 || osSph > 4.0 || odCyl > 2.0 || osCyl > 2.0;
    }

    function syncInline() {
      const hp = inlineRx === 'manual' && isInlineHP();
      const baseCents = Number(promoWrap.dataset.basePrice || 84900);
      const single = hp ? 105000 : baseCents;
      const pair = hp ? 159900 : 119900;
      const save = Math.max(0, (single * 2) - pair);

      if (price1El) price1El.textContent = formatMoney(single);
      if (price2El) price2El.textContent = formatMoney(pair);
      if (saveBadge) saveBadge.textContent = 'Save ' + formatMoney(save);
      if (hpNote) hpNote.classList.toggle('lm-hidden', !hp);
      if (samePowerNote) samePowerNote.classList.toggle('lm-hidden', bundleQty !== 2);
      if (secondPicker) secondPicker.classList.toggle('lm-hidden', bundleQty !== 2);

      qtyBtns.forEach((b) => {
        const active = Number(b.dataset.bundleQty) === bundleQty;
        b.style.border = active ? '2px solid var(--lm-obsidian)' : '1.5px solid var(--lm-border)';
      });

      if (addBtn) {
        addBtn.textContent = bundleQty === 2
          ? 'Add Both Glasses to Bag — ' + formatMoney(pair)
          : 'Add 1 Pair to Bag — ' + formatMoney(single);
      }
    }

    qtyBtns.forEach((b) =>
      b.addEventListener('click', () => {
        bundleQty = Number(b.dataset.bundleQty) || 1;
        syncInline();
      })
    );

    promoWrap.querySelectorAll('[data-inline-rx-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        inlineRx = tab.dataset.inlineRxTab;
        promoWrap.querySelectorAll('[data-inline-rx-tab]').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        promoWrap.querySelectorAll('[data-inline-rx-panel]').forEach((p) => {
          p.classList.toggle('lm-hidden', p.dataset.inlineRxPanel !== inlineRx);
        });
        syncInline();
      });
    });

    ['inline_od_sph', 'inline_od_cyl', 'inline_os_sph', 'inline_os_cyl'].forEach((n) => {
      promoWrap.querySelector('[name="' + n + '"]')?.addEventListener('change', syncInline);
    });

    addBtn?.addEventListener('click', async () => {
      const variantId = formEl?.querySelector('[name="id"]')?.value;
      if (!variantId) return;

      const props = { 'Lens Package': 'Blue Cut (Included)' };
      if (bundleQty === 2) {
        props['Bundle Power'] = 'Same power for both glasses';
      }

      if (inlineRx === 'manual') {
        const odSph = promoWrap.querySelector('[name="inline_od_sph"]')?.value || '0.00';
        const odCyl = promoWrap.querySelector('[name="inline_od_cyl"]')?.value || '0.00';
        const odAxis = promoWrap.querySelector('[name="inline_od_axis"]')?.value || '0';
        const osSph = promoWrap.querySelector('[name="inline_os_sph"]')?.value || '0.00';
        const osCyl = promoWrap.querySelector('[name="inline_os_cyl"]')?.value || '0.00';
        const osAxis = promoWrap.querySelector('[name="inline_os_axis"]')?.value || '0';
        const pd = promoWrap.querySelector('[name="inline_rx_pd"]')?.value || '63';
        props['Right Eye (OD)'] = 'SPH ' + odSph + ' / CYL ' + odCyl + ' / AXIS ' + odAxis;
        props['Left Eye (OS)'] = 'SPH ' + osSph + ' / CYL ' + osCyl + ' / AXIS ' + osAxis;
        props['PD (mm)'] = pd;
        props['Power Tier'] = isInlineHP()
          ? 'High Power (SPH > ±4.00 or CYL > ±2.00 — 1 @ ₹1,050 / 2 @ ₹1,599)'
          : 'Standard (≤ ±4.00 SPH & ≤ ±2.00 CYL — 1 @ ₹849 / 2 @ ₹1,199)';
      } else if (inlineRx === 'upload') {
        const wa = promoWrap.querySelector('[name="inline_rx_whatsapp"]')?.value || 'Pending';
        props['Prescription'] = 'WhatsApp Slip (' + wa + ')';
      } else {
        props['Prescription'] = 'Will share via WhatsApp / Email';
      }

      addBtn.disabled = true;
      if (bundleQty === 2 && secondVariantId && String(secondVariantId) !== String(variantId)) {
        await addToCart({
          items: [
            { id: Number(variantId), quantity: 1, properties: props },
            { id: Number(secondVariantId), quantity: 1, properties: props }
          ]
        });
      } else {
        await addToCart({ id: Number(variantId), quantity: bundleQty, properties: props });
      }
      addBtn.disabled = false;
    });

    syncInline();
  });

  /* ---------- LENS & PRESCRIPTION SELECTOR MODAL ---------- */
  const lensModal = document.getElementById('lm-lens-modal');
  if (lensModal) {
    let currentStep = 1;
    let selectedLens = { id: 'blue-cut', name: 'Blue Cut (Computer)' };
    let rxMethod = 'manual';

    const step1 = lensModal.querySelector('[data-lens-step="1"]');
    const step2 = lensModal.querySelector('[data-lens-step="2"]');
    const stepLabel = lensModal.querySelector('[data-lens-step-label]');
    const titleEl = lensModal.querySelector('[data-lens-title]');
    const btnBack = lensModal.querySelector('[data-lens-back]');
    const btnNext = lensModal.querySelector('[data-lens-next]');
    const btnFinish = lensModal.querySelector('[data-lens-finish]');
    const summaryLabel = lensModal.querySelector('[data-lens-summary]');
    const priceEl = lensModal.querySelector('[data-lens-price]');
    const highPowerNote = lensModal.querySelector('[data-high-power-note]');
    const basePriceCents = Number(priceEl?.dataset.basePrice || 0);

    function isHighPower() {
      const odSph = Math.abs(parseFloat(lensModal.querySelector('[name="od_sph"]')?.value || '0') || 0);
      const osSph = Math.abs(parseFloat(lensModal.querySelector('[name="os_sph"]')?.value || '0') || 0);
      const odCyl = Math.abs(parseFloat(lensModal.querySelector('[name="od_cyl"]')?.value || '0') || 0);
      const osCyl = Math.abs(parseFloat(lensModal.querySelector('[name="os_cyl"]')?.value || '0') || 0);
      return odSph > 4.0 || osSph > 4.0 || odCyl > 2.0 || osCyl > 2.0;
    }

    function updatePowerPricing() {
      const high = rxMethod === 'manual' && isHighPower();
      if (highPowerNote) highPowerNote.classList.toggle('lm-hidden', !high);
      if (priceEl && basePriceCents > 0) {
        const isPromoBase = basePriceCents === 84900 || basePriceCents === 85000;
        const displayCents = high ? (isPromoBase ? 105000 : basePriceCents + 20000) : basePriceCents;
        priceEl.textContent = formatMoney(displayCents);
      }
      if (summaryLabel) {
        summaryLabel.textContent = 'Frame + ' + selectedLens.name + (high ? ' · High Power (1 @ ₹1,050 / 2 @ ₹1,599)' : '');
      }
    }

    function syncStep() {
      const isFrameOnly = selectedLens.id === 'frame-only';
      if (step1) step1.classList.toggle('lm-hidden', currentStep !== 1);
      if (step2) step2.classList.toggle('lm-hidden', currentStep !== 2);
      if (stepLabel) stepLabel.textContent = 'Custom Optical Lab • Step ' + currentStep + ' of ' + (isFrameOnly ? 1 : 2);
      if (titleEl) titleEl.textContent = currentStep === 1 ? 'Select Your Precision Lenses' : 'Prescription Power Verification';
      if (btnBack) btnBack.classList.toggle('lm-hidden', currentStep === 1);
      if (btnNext) btnNext.classList.toggle('lm-hidden', currentStep !== 1 || isFrameOnly);
      if (btnFinish) btnFinish.classList.toggle('lm-hidden', currentStep === 1 && !isFrameOnly);
      updatePowerPricing();
    }

    ['od_sph', 'od_cyl', 'os_sph', 'os_cyl'].forEach((n) => {
      lensModal.querySelector('[name="' + n + '"]')?.addEventListener('change', updatePowerPricing);
    });

    document.querySelectorAll('[data-open-lens-modal]').forEach((b) =>
      b.addEventListener('click', () => {
        currentStep = 1;
        lensModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        syncStep();
      })
    );
    lensModal.querySelectorAll('[data-close-lens-modal]').forEach((b) =>
      b.addEventListener('click', () => {
        lensModal.classList.remove('is-open');
        document.body.style.overflow = '';
      })
    );

    lensModal.querySelectorAll('[data-lens-opt]').forEach((opt) => {
      opt.addEventListener('click', () => {
        lensModal.querySelectorAll('[data-lens-opt]').forEach((o) => o.classList.remove('is-selected'));
        opt.classList.add('is-selected');
        selectedLens = { id: opt.dataset.lensOpt, name: opt.dataset.lensName };
        syncStep();
      });
    });

    lensModal.querySelectorAll('[data-rx-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        rxMethod = tab.dataset.rxTab;
        lensModal.querySelectorAll('[data-rx-tab]').forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        lensModal.querySelectorAll('[data-rx-panel]').forEach((p) => {
          p.classList.toggle('lm-hidden', p.dataset.rxPanel !== rxMethod);
        });
        updatePowerPricing();
      });
    });

    btnBack?.addEventListener('click', () => { currentStep = 1; syncStep(); });
    btnNext?.addEventListener('click', () => { currentStep = 2; syncStep(); });

    btnFinish?.addEventListener('click', async () => {
      const form = document.querySelector('[data-lm-product-form]');
      const variantId = form?.querySelector('[name="id"]')?.value;
      if (!variantId) return;

      const props = { 'Lens Package': selectedLens.name };
      if (selectedLens.id !== 'frame-only') {
        if (rxMethod === 'later') {
          props['Prescription'] = 'Will share via WhatsApp / Email';
        } else if (rxMethod === 'manual') {
          const odSph = lensModal.querySelector('[name="od_sph"]')?.value || '0.00';
          const odCyl = lensModal.querySelector('[name="od_cyl"]')?.value || '0.00';
          const odAxis = lensModal.querySelector('[name="od_axis"]')?.value || '0';
          const osSph = lensModal.querySelector('[name="os_sph"]')?.value || '0.00';
          const osCyl = lensModal.querySelector('[name="os_cyl"]')?.value || '0.00';
          const osAxis = lensModal.querySelector('[name="os_axis"]')?.value || '0';
          const pd = lensModal.querySelector('[name="rx_pd"]')?.value || '63';
          props['Right Eye (OD)'] = 'SPH ' + odSph + ' / CYL ' + odCyl + ' / AXIS ' + odAxis;
          props['Left Eye (OS)'] = 'SPH ' + osSph + ' / CYL ' + osCyl + ' / AXIS ' + osAxis;
          props['PD (mm)'] = pd;
          if (isHighPower()) {
            props['Power Tier'] = 'High Power (SPH > ±4.00 or CYL > ±2.00 — 1 @ ₹1,050 / 2 @ ₹1,599)';
          } else {
            props['Power Tier'] = 'Standard (≤ ±4.00 SPH & ≤ ±2.00 CYL — 1 @ ₹849 / 2 @ ₹1,199)';
          }
        } else if (rxMethod === 'upload') {
          const note = lensModal.querySelector('[name="rx_whatsapp_note"]')?.value || '';
          props['Prescription'] = 'Send Slip on WhatsApp (' + (note || 'Pending') + ')';
        }
      }

      btnFinish.disabled = true;
      const ok = await addToCart({ id: Number(variantId), quantity: 1, properties: props });
      btnFinish.disabled = false;
      if (ok) lensModal.classList.remove('is-open');
    });
  }

  /* ---------- PDP GALLERY & VARIANT SWITCHER ---------- */
  document.querySelectorAll('[data-lm-pdp]').forEach((pdp) => {
    const mainImg = pdp.querySelector('[data-pdp-main-img]');
    const thumbs = pdp.querySelectorAll('[data-pdp-thumb]');
    thumbs.forEach((t) => {
      t.addEventListener('click', () => {
        thumbs.forEach((x) => x.classList.remove('is-active'));
        t.classList.add('is-active');
        if (mainImg && t.dataset.src) mainImg.src = t.dataset.src;
      });
    });

    const variantBtns = pdp.querySelectorAll('[data-variant-btn]');
    const idInput = pdp.querySelector('[name="id"]');
    const priceEl = pdp.querySelector('[data-pdp-price]');
    const addBtn = pdp.querySelector('[data-pdp-submit]');
    variantBtns.forEach((vb) => {
      vb.addEventListener('click', () => {
        variantBtns.forEach((x) => x.classList.remove('is-active'));
        vb.classList.add('is-active');
        if (idInput) idInput.value = vb.dataset.variantId;
        if (priceEl && vb.dataset.price) priceEl.textContent = vb.dataset.price;
        if (addBtn) {
          const avail = vb.dataset.available === 'true';
          addBtn.disabled = !avail;
          addBtn.textContent = avail ? 'Add Frame Only to Bag' : 'Sold Out';
        }
      });
    });
  });

  /* ---------- PREDICTIVE SEARCH MODAL ---------- */
  const searchModal = document.getElementById('lm-search-modal');
  const searchInput = searchModal?.querySelector('[data-search-input]');
  const searchResults = searchModal?.querySelector('[data-search-results]');

  document.querySelectorAll('[data-open-search]').forEach((b) =>
    b.addEventListener('click', () => {
      searchModal?.classList.add('is-open');
      setTimeout(() => searchInput?.focus(), 60);
    })
  );
  document.querySelectorAll('[data-close-search]').forEach((b) =>
    b.addEventListener('click', () => searchModal?.classList.remove('is-open'))
  );

  let searchTimer;
  searchInput?.addEventListener('input', () => {
    clearTimeout(searchTimer);
    const q = searchInput.value.trim();
    if (!q) {
      if (searchResults) searchResults.innerHTML = '';
      return;
    }
    searchTimer = setTimeout(async () => {
      try {
        const res = await fetch(
          cfg.routes.predictiveSearch + '?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=6'
        );
        const data = await res.json();
        const products = data?.resources?.results?.products || [];
        if (!searchResults) return;
        if (products.length === 0) {
          searchResults.innerHTML = '<p style="font-size:13px;color:var(--lm-muted);padding:16px 0;">No frames matched "' + escapeHtml(q) + '".</p>';
          return;
        }
        searchResults.innerHTML = products.map((p) =>
          '<a href="' + escapeHtml(p.url) + '" style="display:flex;align-items:center;gap:14px;padding:10px;border-radius:14px;border:1px solid var(--lm-border);background:#fff;margin-bottom:8px;">' +
            (p.image ? '<img src="' + escapeHtml(p.image) + '" alt="" style="width:56px;height:44px;object-fit:cover;border-radius:10px;">' : '') +
            '<div style="flex:1;min-width:0;">' +
              '<strong style="display:block;font-family:var(--lm-font-serif);font-size:14px;">' + escapeHtml(p.title) + '</strong>' +
              '<span style="font-size:12px;color:var(--lm-muted);">' + escapeHtml(p.price || '') + '</span>' +
            '</div>' +
            '<span>→</span>' +
          '</a>'
        ).join('') +
        '<a href="' + cfg.routes.search + '?q=' + encodeURIComponent(q) + '" class="lm-head-link" style="display:inline-block;margin-top:8px;">View all results →</a>';
      } catch (_) {
        if (searchResults) searchResults.innerHTML = '<p style="font-size:13px;color:var(--lm-muted);padding:16px 0;">Unable to load suggestions right now. Press Search to view results.</p>';
      }
    }, 240);
  });

  /* ---------- WISHLIST (localStorage) ---------- */
  const WISH_KEY = 'lm_wishlist_v1';
  function getWishlist() {
    try { return JSON.parse(localStorage.getItem(WISH_KEY) || '[]'); } catch { return []; }
  }
  function saveWishlist(list) {
    localStorage.setItem(WISH_KEY, JSON.stringify(list));
    syncWishlistUI();
  }
  function syncWishlistUI() {
    const list = getWishlist();
    document.querySelectorAll('[data-wishlist-count]').forEach((el) => {
      el.textContent = list.length;
      el.classList.toggle('is-empty', list.length === 0);
    });
    document.querySelectorAll('[data-wish-toggle]').forEach((btn) => {
      const handle = btn.dataset.wishHandle;
      btn.classList.toggle('is-saved', list.some((i) => i.handle === handle));
    });
    const pageContainer = document.querySelector('[data-wishlist-page]');
    if (pageContainer) {
      if (list.length === 0) {
        pageContainer.innerHTML =
          '<div class="lm-panel lm-text-center" style="padding:60px 24px;">' +
            '<h2 class="lm-serif" style="margin:0 0 8px;">Your Wishlist is Empty</h2>' +
            '<p style="font-size:13px;color:var(--lm-muted);margin:0 0 22px;">Tap the heart icon on any frame to save your favorites here.</p>' +
            '<a href="/collections/all" class="lm-btn lm-btn-primary">Browse Eyewear</a>' +
          '</div>';
      } else {
        pageContainer.innerHTML = '<div class="lm-product-grid">' + list.map((item) =>
          '<div class="lm-card">' +
            '<button type="button" class="lm-wish-btn is-saved" data-wish-toggle data-wish-handle="' + escapeHtml(item.handle) + '" aria-label="Remove">♥</button>' +
            '<a href="' + escapeHtml(item.url) + '" class="lm-card-media"><img class="is-primary" src="' + escapeHtml(item.image || '') + '" alt="' + escapeHtml(item.title) + '"></a>' +
            '<div class="lm-card-body">' +
              '<a href="' + escapeHtml(item.url) + '" class="lm-card-title">' + escapeHtml(item.title) + '</a>' +
              '<div class="lm-card-foot"><span class="lm-price">' + escapeHtml(item.price || '') + '</span><a href="' + escapeHtml(item.url) + '" class="lm-card-add">View Frame</a></div>' +
            '</div>' +
          '</div>'
        ).join('') + '</div>';
      }
    }
  }

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-wish-toggle]');
    if (!btn) return;
    e.preventDefault();
    const handle = btn.dataset.wishHandle;
    if (!handle) return;
    let list = getWishlist();
    const exists = list.findIndex((i) => i.handle === handle);
    if (exists >= 0) list.splice(exists, 1);
    else list.push({
      handle,
      title: btn.dataset.wishTitle || handle,
      price: btn.dataset.wishPrice || '',
      image: btn.dataset.wishImage || '',
      url: btn.dataset.wishUrl || ('/products/' + handle)
    });
    saveWishlist(list);
  });
  syncWishlistUI();

  /* ---------- WHATSAPP FLOATER ---------- */
  const waTrigger = document.querySelector('[data-wa-toggle]');
  const waPopover = document.querySelector('[data-wa-popover]');
  waTrigger?.addEventListener('click', () => waPopover?.classList.toggle('is-open'));
  document.querySelector('[data-wa-close]')?.addEventListener('click', () => waPopover?.classList.remove('is-open'));
  document.querySelectorAll('[data-wa-intent]').forEach((b) => {
    b.addEventListener('click', () => {
      const msg = encodeURIComponent(b.dataset.waIntent || 'Hi Lens Master!');
      window.open('https://wa.me/' + (cfg.whatsappNumber || '919829230548') + '?text=' + msg, '_blank', 'noopener');
      waPopover?.classList.remove('is-open');
    });
  });

  /* ---------- ORDER STATUS LOOKUP ---------- */
  document.querySelectorAll('[data-lm-tracker]').forEach((wrap) => {
    const form = wrap.querySelector('form');
    const msg = wrap.querySelector('[data-track-message]');
    const waLink = wrap.querySelector('[data-track-wa]');
    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = form.querySelector('input')?.value.trim();
      if (!val) return;
      const clean = val.toUpperCase();
      if (msg) {
        msg.innerHTML = 'Tap <strong>Ask on WhatsApp</strong> below for a live update on order <strong>' + escapeHtml(clean) + '</strong>, or sign in to view your full order history.';
      }
      if (waLink) {
        waLink.href = 'https://wa.me/' + (cfg.whatsappNumber || '919829230548') + '?text=' + encodeURIComponent('Hi Lens Master, please share a live status update for order ' + clean + '.');
      }
    });
  });

  /* ---------- ESCAPE KEY CLOSES MODALS ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCartDrawer();
      searchModal?.classList.remove('is-open');
      lensModal?.classList.remove('is-open');
      mobileDrawer?.classList.remove('is-open');
      waPopover?.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });
})();
