/* ===== N'Kantinë — Website Script ===== */

// Product data will be loaded from embedded JSON
let allProducts = [];

// ---------- Helpers ----------
function categorize(products) {
  const wines = [], spirits = [], gifts = [];
  products.forEach(p => {
    const cat = p.category.toLowerCase();
    if (cat.includes('raki')) spirits.push(p);
    else if (cat.includes('dhurat')) gifts.push(p);
    else wines.push(p);
  });
  return { wines, spirits, gifts };
}

function classifyWineColor(product) {
  const name = product.name.toLowerCase();
  const desc = product.description.toLowerCase();
  const text = name + ' ' + desc;
  if (text.includes('chardonnay') || text.includes('e bardh')) return 'white';
  if (text.includes('pinot') || text.includes('cabernet')) return 'rose'; // could be either
  return 'red'; // default for Vranc, etc.
}

// ---------- Render Product Cards ----------
function createProductCard(product, index) {
  const card = document.createElement('div');
  card.className = 'product-card fade-in';
  card.setAttribute('data-index', index);
  card.innerHTML = `
    <div class="product-img-wrap">
      <img src="${product.imageUrl}" alt="${product.name}" loading="lazy" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 260%22><rect fill=%22%23f5f0e8%22 width=%22200%22 height=%22260%22/><text x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%23c9a96e%22 font-size=%2214%22>N&#39;Kantin&#235;</text></svg>'">
    </div>
    <div class="product-info">
      <div class="product-name" title="${product.name}">${product.name}</div>
      <div class="product-meta">${product.category}${product.size ? ' · ' + product.size : ''}</div>
      <div class="product-price">&euro;${product.price}</div>
    </div>
  `;
  card.addEventListener('click', () => openModal(product));
  return card;
}

function renderProductGrid(containerId, products, initialCount = 6) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const grid = container.querySelector('.product-grid');
  const btnWrap = container.querySelector('.show-more-wrap');
  const btn = btnWrap ? btnWrap.querySelector('.btn-show-more') : null;

  // Render initial set
  products.slice(0, initialCount).forEach((p, i) => {
    grid.appendChild(createProductCard(p, i));
  });

  if (products.length <= initialCount && btn) {
    btnWrap.style.display = 'none';
  } else if (btn) {
    let shown = initialCount;
    btn.addEventListener('click', () => {
      const next = products.slice(shown, shown + 6);
      next.forEach((p, i) => {
        const card = createProductCard(p, shown + i);
        grid.appendChild(card);
        // Trigger animation
        requestAnimationFrame(() => card.classList.add('visible'));
      });
      shown += next.length;
      if (shown >= products.length) {
        btnWrap.style.display = 'none';
      }
    });
  }
}

// ---------- Modal ----------
function openModal(product) {
  const overlay = document.getElementById('productModal');
  overlay.querySelector('.modal-img img').src = product.imageUrl;
  overlay.querySelector('.modal-img img').alt = product.name;
  overlay.querySelector('.modal-body h3').textContent = product.name;
  overlay.querySelector('.modal-meta').textContent =
    `${product.category}${product.size ? ' · ' + product.size : ''}`;
  overlay.querySelector('.modal-desc').textContent = product.description;
  overlay.querySelector('.modal-price').textContent = `\u20AC${product.price}`;
  overlay.querySelector('.modal-link').href = product.url;
  overlay.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('productModal').classList.remove('active');
  document.body.style.overflow = '';
}

// ---------- Navbar ----------
function initNavbar() {
  const nav = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  hamburger.addEventListener('click', () => {
    links.classList.toggle('open');
  });

  // Close mobile menu on link click
  links.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => links.classList.remove('open'));
  });
}

// ---------- Scroll Animations ----------
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
}

// ---------- Smooth scroll for CTA ----------
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
}

// ---------- Counter Animation ----------
function animateCounters() {
  const counters = document.querySelectorAll('.stat-number[data-count]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        let current = 0;
        const step = Math.ceil(target / 40);
        const timer = setInterval(() => {
          current += step;
          if (current >= target) {
            current = target;
            clearInterval(timer);
          }
          el.textContent = current + (el.dataset.suffix || '');
        }, 30);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => observer.observe(c));
}

// ---------- Init ----------
document.addEventListener('DOMContentLoaded', () => {
  // Parse products
  allProducts = PRODUCTS_DATA.map(p => ({
    name: p[0],
    category: p[1],
    size: p[2],
    price: p[3],
    description: p[4],
    url: p[5],
    imageUrl: p[6]
  }));

  const { wines, spirits, gifts } = categorize(allProducts);

  // Separate accessories from wines
  const accessoryKeywords = ['shport', 'kuti', 'veshje', 'qese', 'mbajt'];
  const isAccessory = (w) => accessoryKeywords.some(k => w.name.toLowerCase().includes(k));
  const pureWines = wines.filter(w => !isAccessory(w));
  const accessories = wines.filter(w => isAccessory(w));

  // Render product grids
  renderProductGrid('wines-section', pureWines, 6);
  renderProductGrid('spirits-section', spirits, 6);
  renderProductGrid('gifts-section', [...gifts, ...accessories], 6);

  // Modal close
  document.querySelector('.modal-close').addEventListener('click', closeModal);
  document.getElementById('productModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Init features
  initNavbar();
  initSmoothScroll();
  animateCounters();

  // Delay scroll animations slightly
  setTimeout(initScrollAnimations, 100);
});
