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
    // IMPORTANT: Offer ONLY applies when both glasses have the SAME power!
    function isPromoFrame(item) {
      const p = Number(item.original_price);
      return p >= 84000 && p <= 86000;
    }
    function isHighPowerItem(item) {
      const tier = (item.properties && item.properties['Power Tier']) || '';
      return tier.indexOf('High Power') === 0 || tier.indexOf('Above') === 0;
    }
    function getPowerSignature(item) {
      const props = item.properties || {};
      const od = props['Right Eye (OD)'] || '';
      const os = props['Left Eye (OS)'] || '';
      const pd = props['PD (mm)'] || '';
      if (od || os) return (od + '|' + os + '|' + pd).trim();
      return ''; // Pending WhatsApp / Send later — grouped as same pending tier
    }

    // Zero-price protection: flag any invalid/zero-priced items in the cart
    const hasInvalidPrice = items.some((item) => !Number(item.original_price) || Number(item.original_price) <= 0);
    const checkoutBtn = cartDrawer.querySelector('[data-checkout-btn]');
    if (checkoutBtn) {
      checkoutBtn.style.pointerEvents = hasInvalidPrice ? 'none' : '';
      checkoutBtn.style.opacity = hasInvalidPrice ? '0.5' : '';
      checkoutBtn.textContent = hasInvalidPrice ? 'Remove unavailable item to checkout' : 'Proceed to Checkout →';
    }
    if (hasInvalidPrice && bundleBanner) {
      bundleBanner.classList.remove('lm-hidden');
      bundleBanner.style.background = '#fef2f2';
      bundleBanner.style.border = '1px solid #fecaca';
      bundleBanner.style.color = '#991b1b';
      bundleBanner.innerHTML = '<strong>Unavailable item in bag:</strong> Please remove any item without a valid price before checking out.';
    }

    // Group promo units by power signature so only MATCHING powers pair up
    const promoUnits = [];
    items.forEach((item) => {
      if (!isPromoFrame(item)) return;
      const q = Number(item.quantity);
      const hp = isHighPowerItem(item);
      const sig = getPowerSignature(item);
      for (let i = 0; i < q; i++) {
        promoUnits.push({ hp, sig, price: Number(item.original_price) });
      }
    });

    const sigGroups = {};
    promoUnits.forEach((u) => {
      const key = (u.hp ? 'HP:' : 'STD:') + (u.sig || 'PENDING');
      if (!sigGroups[key]) sigGroups[key] = [];
      sigGroups[key].push(u);
    });

    let stdPairs = 0;
    let hpPairs = 0;
    let stdQty = 0;
    let hpQty = 0;
    let stdRawCents = 0;
    let promoTotalCents = 0;
    let distinctManualSigs = new Set();

    Object.entries(sigGroups).forEach(([key, group]) => {
      const isHp = key.startsWith('HP:');
      const sig = key.replace(/^(HP|STD):/, '');
      if (sig !== 'PENDING') distinctManualSigs.add(sig);

      const pairs = Math.floor(group.length / 2);
      const rem = group.length % 2;
      if (isHp) {
        hpQty += group.length;
        hpPairs += pairs;
        promoTotalCents += (pairs * 159900) + (rem * 105000);
      } else {
        stdQty += group.length;
        stdPairs += pairs;
        stdRawCents += group.reduce((s, u) => s + u.price, 0);
        const remPrice = rem > 0 ? group[group.length - 1].price : 84900;
        promoTotalCents += (pairs * 119900) + (rem * remPrice);
      }
    });

    const hasPowerMismatch = promoUnits.length >= 2 && distinctManualSigs.size > 1 && (stdPairs + hpPairs) === 0;
    const otherCents = items.reduce((sum, item) => sum + (isPromoFrame(item) ? 0 : Number(item.final_line_price)), 0);
    const effectiveTotal = promoUnits.length > 0 ? Math.max(0, promoTotalCents + otherCents) : total;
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
    if (!hasInvalidPrice && bundleBanner) {
      if (hasPowerMismatch) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#fef2f2';
        bundleBanner.style.border = '1px solid #fecaca';
        bundleBanner.style.color = '#991b1b';
        bundleBanner.innerHTML = '<strong>Different powers detected:</strong> Offer only applies when both glasses have the <strong>same power</strong>.';
      } else if (hpQty > 0 && hpQty % 2 === 1 && totalPairs === 0) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#fefce8';
        bundleBanner.style.border = '1px solid #fde68a';
        bundleBanner.style.color = '#854d0e';
        bundleBanner.innerHTML = 'High-power rate applied (<strong>₹1,050</strong>). Add <strong>1 more frame with the same power</strong> for <strong>2 @ ₹1,599</strong>!';
      } else if (stdQty > 0 && stdQty % 2 === 1 && totalPairs === 0) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#fefce8';
        bundleBanner.style.border = '1px solid #fde68a';
        bundleBanner.style.color = '#854d0e';
        bundleBanner.innerHTML = 'Add <strong>1 more ₹849/₹850 frame with the same power</strong> to get <strong>2 @ ₹1,199</strong>! <a href="/collections/all" style="text-decoration:underline;font-weight:700;color:#854d0e;display:inline-block;margin-left:4px;">Browse frames →</a>';
      } else if (totalPairs > 0) {
        bundleBanner.classList.remove('lm-hidden');
        bundleBanner.style.background = '#ecfdf5';
        bundleBanner.style.border = '1px solid #a7f3d0';
        bundleBanner.style.color = '#065f46';
        bundleBanner.innerHTML = hpPairs > 0 && stdPairs === 0
          ? '✓ High-power bundle unlocked: <strong>' + (hpPairs * 2) + ' glasses @ ' + formatMoney(hpPairs * 159900) + '</strong> (Same power)!'
          : '✓ Bundle unlocked: <strong>' + (totalPairs * 2) + ' glasses</strong> — Save ' + formatMoney(bundleSavingsCents) + ' (Same power)!';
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

  /* ---------- LENS & PRESCRIPTION SELECTOR MODAL ---------- */
  const lensModal = document.getElementById('lm-lens-modal');
  if (lensModal) {
    let currentStep = 1;
    let isPromoMode = false;
    let selectedLens = { id: 'blue-cut', name: 'Blue Cut (Computer)' };
    let rxMethod = 'manual';
    let lastBagRx = null;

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
    const promoBlueBadge = lensModal.querySelector('[data-promo-blue-badge]');
    const copyBagWrap = lensModal.querySelector('[data-copy-bag-rx-wrap]');
    const copyBagBtn = lensModal.querySelector('[data-copy-bag-rx]');
    const basePriceCents = Number(priceEl?.dataset.basePrice || 0);

    async function checkBagRx() {
      try {
        const res = await fetch(cfg.routes.cartJson, { headers: { Accept: 'application/json' } });
        if (!res.ok) return;
        const cart = await res.json();
        const rxItem = (cart.items || []).find((it) => it.properties && it.properties['Right Eye (OD)'] && it.properties['Left Eye (OS)']);
        if (rxItem) {
          lastBagRx = {
            od: rxItem.properties['Right Eye (OD)'],
            os: rxItem.properties['Left Eye (OS)'],
            pd: rxItem.properties['PD (mm)'] || '63'
          };
          copyBagWrap?.classList.remove('lm-hidden');
        } else {
          lastBagRx = null;
          copyBagWrap?.classList.add('lm-hidden');
        }
      } catch (_) { /* silent */ }
    }

    function applyEyeString(prefix, str) {
      const m = String(str || '').match(/SPH\s+([+\-\d.]+)\s*\/\s*CYL\s+([+\-\d.]+)\s*\/\s*AXIS\s+(\d+)/i);
      if (!m) return;
      const sph = lensModal.querySelector('[name="' + prefix + '_sph"]');
      const cyl = lensModal.querySelector('[name="' + prefix + '_cyl"]');
      const axis = lensModal.querySelector('[name="' + prefix + '_axis"]');
      if (sph) sph.value = m[1];
      if (cyl) cyl.value = m[2];
      if (axis) {
        axis.value = m[3];
        axis.dataset.lastValid = m[3];
      }
    }

    copyBagBtn?.addEventListener('click', () => {
      if (!lastBagRx) return;
      applyEyeString('od', lastBagRx.od);
      applyEyeString('os', lastBagRx.os);
      const pd = lensModal.querySelector('[name="rx_pd"]');
      if (pd) pd.value = lastBagRx.pd;
      updatePowerPricing();
      showToast('Copied same power from your bag!');
    });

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
        const isPromoBase = basePriceCents >= 84000 && basePriceCents <= 86000;
        const displayCents = high ? (isPromoBase ? 105000 : basePriceCents + 20000) : basePriceCents;
        priceEl.textContent = formatMoney(displayCents);
      }
      if (summaryLabel) {
        summaryLabel.textContent = 'Frame + ' + selectedLens.name + (high ? ' · High Power (1 @ ₹1,050 / 2 @ ₹1,599)' : '');
      }
    }

    function syncStep() {
      if (step1) step1.classList.toggle('lm-hidden', isPromoMode || currentStep !== 1);
      if (step2) step2.classList.toggle('lm-hidden', !isPromoMode && currentStep !== 2);
      if (promoBlueBadge) promoBlueBadge.classList.toggle('lm-hidden', !isPromoMode);
      if (stepLabel) {
        stepLabel.textContent = isPromoMode
          ? 'Blue Cut Lens Included • Enter Power'
          : 'Custom Optical Lab • Step ' + currentStep + ' of 2';
      }
      if (titleEl) {
        titleEl.textContent = (isPromoMode || currentStep === 2)
          ? 'Enter Your Prescription Power'
          : 'Select Your Precision Lenses';
      }
      if (btnBack) btnBack.classList.toggle('lm-hidden', isPromoMode || currentStep === 1);
      if (btnNext) btnNext.classList.toggle('lm-hidden', isPromoMode || currentStep !== 1);
      if (btnFinish) btnFinish.classList.toggle('lm-hidden', !isPromoMode && currentStep === 1);
      updatePowerPricing();
    }

    ['od_sph', 'od_cyl', 'os_sph', 'os_cyl'].forEach((n) => {
      lensModal.querySelector('[name="' + n + '"]')?.addEventListener('change', updatePowerPricing);
    });

    // Strictly restrict AXIS values to integers between 0 and 180 (reject invalid input, do not auto-clamp to 180)
    function isValidAxis(raw) {
      if (raw === '') return true;
      if (!/^\d+$/.test(raw)) return false;
      const num = parseInt(raw, 10);
      return num >= 0 && num <= 180;
    }
    ['od_axis', 'os_axis'].forEach((n) => {
      const el = lensModal.querySelector('[name="' + n + '"]');
      if (!el) return;
      el.dataset.lastValid = el.value || '0';
      el.addEventListener('keydown', (e) => {
        if (e.key === '-' || e.key === '+' || e.key === '.' || e.key === 'e' || e.key === 'E') {
          e.preventDefault();
        }
      });
      el.addEventListener('input', () => {
        const raw = el.value.trim();
        if (isValidAxis(raw)) {
          el.dataset.lastValid = raw;
        } else {
          el.value = el.dataset.lastValid || '0';
          showToast('Please enter an AXIS value between 0 and 180.');
        }
      });
      el.addEventListener('blur', () => {
        if (el.value.trim() === '') {
          el.value = '0';
          el.dataset.lastValid = '0';
        }
      });
    });

    document.querySelectorAll('[data-open-lens-modal]').forEach((b) =>
      b.addEventListener('click', () => {
        isPromoMode = b.dataset.isPromo === 'true';
        if (isPromoMode) {
          selectedLens = { id: 'blue-cut', name: 'Blue Cut (Included)' };
          currentStep = 2;
        } else {
          currentStep = 1;
        }
        lensModal.classList.add('is-open');
        document.body.style.overflow = 'hidden';
        syncStep();
        checkBagRx();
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
          const odAxisEl = lensModal.querySelector('[name="od_axis"]');
          const osSph = lensModal.querySelector('[name="os_sph"]')?.value || '0.00';
          const osCyl = lensModal.querySelector('[name="os_cyl"]')?.value || '0.00';
          const osAxisEl = lensModal.querySelector('[name="os_axis"]');
          const odAxis = odAxisEl?.value.trim() || '0';
          const osAxis = osAxisEl?.value.trim() || '0';
          if (!isValidAxis(odAxis) || !isValidAxis(osAxis)) {
            showToast('Please enter an AXIS value between 0 and 180.');
            return;
          }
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

      if (!basePriceCents || basePriceCents <= 0) {
        showToast('This item is currently unavailable for online purchase.');
        return;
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
    const thumbs = Array.from(pdp.querySelectorAll('[data-pdp-thumb]'));
    const prevBtn = pdp.querySelector('[data-pdp-prev]');
    const nextBtn = pdp.querySelector('[data-pdp-next]');
    const counter = pdp.querySelector('[data-pdp-counter]');
    let currentIdx = 0;

    function showSlide(nextIdx) {
      if (thumbs.length === 0) return;
      currentIdx = (nextIdx + thumbs.length) % thumbs.length;
      thumbs.forEach((x, i) => x.classList.toggle('is-active', i === currentIdx));
      const src = thumbs[currentIdx]?.dataset.src;
      if (mainImg && src) mainImg.src = src;
      if (counter) counter.textContent = (currentIdx + 1) + ' / ' + thumbs.length;
    }

    thumbs.forEach((t, i) => {
      t.addEventListener('click', () => showSlide(i));
    });
    prevBtn?.addEventListener('click', () => showSlide(currentIdx - 1));
    nextBtn?.addEventListener('click', () => showSlide(currentIdx + 1));

    // Touch swipe support on main image
    let touchStartX = 0;
    const stage = pdp.querySelector('.lm-pdp-main-img');
    stage?.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0]?.screenX || 0;
    }, { passive: true });
    stage?.addEventListener('touchend', (e) => {
      const dx = (e.changedTouches[0]?.screenX || 0) - touchStartX;
      if (Math.abs(dx) > 45) showSlide(dx < 0 ? currentIdx + 1 : currentIdx - 1);
    }, { passive: true });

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

  /* ---------- WISHLIST (localStorage + Slide-Out Drawer) ---------- */
  const WISH_KEY = 'lm_wishlist_v1';
  const wishDrawer = document.getElementById('lm-wishlist-drawer');

  function openWishlistDrawer() {
    if (!wishDrawer) return;
    wishDrawer.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    syncWishlistUI();
  }
  function closeWishlistDrawer() {
    if (!wishDrawer) return;
    wishDrawer.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('[data-open-wishlist]').forEach((b) =>
    b.addEventListener('click', (e) => {
      e.preventDefault();
      openWishlistDrawer();
    })
  );
  document.querySelectorAll('[data-close-wishlist]').forEach((b) =>
    b.addEventListener('click', closeWishlistDrawer)
  );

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

    const drawerBody = document.querySelector('[data-wishlist-drawer-items]');
    if (drawerBody) {
      if (list.length === 0) {
        drawerBody.innerHTML =
          '<div style="text-align:center;padding:60px 16px;">' +
            '<p style="font-family:var(--lm-font-display);font-size:20px;font-weight:500;margin:0 0 8px;">Your wishlist is empty</p>' +
            '<p style="font-size:13px;color:var(--lm-muted);margin:0 0 22px;">Tap the heart icon on any frame to save it here.</p>' +
          '</div>';
      } else {
        drawerBody.innerHTML = list.map((item) =>
          '<div class="lm-cart-item">' +
            '<a href="' + escapeHtml(item.url) + '" style="flex-shrink:0;"><img src="' + escapeHtml(item.image || '') + '" alt="' + escapeHtml(item.title) + '" style="object-fit:contain;background:#F7F7F5;"></a>' +
            '<div style="flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-between;">' +
              '<div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start;">' +
                '<a href="' + escapeHtml(item.url) + '" style="font-size:14px;font-weight:500;line-height:1.3;">' + escapeHtml(item.title) + '</a>' +
                '<button type="button" data-wish-toggle data-wish-handle="' + escapeHtml(item.handle) + '" style="border:none;background:none;color:var(--lm-muted);font-size:18px;padding:0;line-height:1;" aria-label="Remove">&times;</button>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px;">' +
                '<strong style="font-size:14px;white-space:nowrap;">' + escapeHtml(item.price || '') + '</strong>' +
                '<a href="' + escapeHtml(item.url) + '" class="lm-card-add" style="background:var(--lm-obsidian);color:#fff;border-color:var(--lm-obsidian);width:auto;padding:6px 14px;font-size:11px;">Buy Now</a>' +
              '</div>' +
            '</div>' +
          '</div>'
        ).join('');
      }
    }

    const pageContainer = document.querySelector('[data-wishlist-page]');
    if (pageContainer) {
      if (list.length === 0) {
        pageContainer.innerHTML =
          '<div class="lm-panel lm-text-center" style="padding:60px 24px;">' +
            '<h2 class="lm-display" style="margin:0 0 8px;">Your Wishlist is Empty</h2>' +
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
              '<div class="lm-card-foot"><span class="lm-price">' + escapeHtml(item.price || '') + '</span><a href="' + escapeHtml(item.url) + '" class="lm-card-add" style="background:var(--lm-obsidian);color:#fff;border-color:var(--lm-obsidian);">Buy Now</a></div>' +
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
      closeWishlistDrawer();
      searchModal?.classList.remove('is-open');
      lensModal?.classList.remove('is-open');
      mobileDrawer?.classList.remove('is-open');
      waPopover?.classList.remove('is-open');
      document.body.style.overflow = '';
    }
  });
})();
