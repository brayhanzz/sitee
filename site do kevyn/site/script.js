document.addEventListener('DOMContentLoaded', function () {

  // Elementos da página
  var searchInput      = document.getElementById('search');
  var filterButtons    = document.querySelectorAll('.filters button');
  var productCards     = Array.from(document.querySelectorAll('.card'));
  var modal            = document.getElementById('modal');
  var modalImg         = document.getElementById('modal-img');
  var modalName        = document.getElementById('modal-name');
  var modalBrandBadge  = document.getElementById('modal-brand-badge');
  var modalPrice       = document.getElementById('modal-price');
  var modalDesc        = document.getElementById('modal-desc');
  var modalClose       = document.getElementById('modal-close');
  var buyBtn           = document.getElementById('buy');
  var emptyState       = document.getElementById('empty-state');
  var resultsCount     = document.getElementById('results-count');
  var clearFilters     = document.getElementById('clear-filters');
  var cartToggle       = document.getElementById('cart-toggle');
  var cartClose        = document.getElementById('cart-close');
  var cartDrawer       = document.getElementById('cart-drawer');
  var cartOverlay      = document.getElementById('cart-overlay');
  var cartItemsEl      = document.getElementById('cart-items');
  var cartFooter       = document.getElementById('cart-footer');
  var cartCountEl      = document.getElementById('cart-count');
  var cartTotalEl      = document.getElementById('cart-total');
  var backToTop        = document.getElementById('back-to-top');
  var toast            = document.getElementById('toast');
  var toastTimer       = null;

  var currentCard = null;
  var cart = {};

  // Carrinho
  function openCart() {
    cartDrawer.classList.remove('hidden');
    cartOverlay.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.add('hidden');
    cartOverlay.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function addToCart(card) {
    var name  = card.dataset.name;
    var price = parseInt(card.dataset.price, 10);
    var label = card.dataset.priceLabel || 'R$ ' + price;

    if (cart[name]) {
      cart[name].qty += 1;
    } else {
      cart[name] = { name: name, price: price, label: label, qty: 1 };
    }

    renderCart();
    showToast(name + ' adicionado ao carrinho 🛒');
    bumpCartCount();
  }

  function removeFromCart(name) {
    delete cart[name];
    renderCart();
  }

  function changeQty(name, delta) {
    if (!cart[name]) return;
    cart[name].qty += delta;
    if (cart[name].qty <= 0) delete cart[name];
    renderCart();
  }

  function renderCart() {
    var items = Object.values(cart);
    var total = items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);

    cartCountEl.textContent = items.reduce(function (sum, item) { return sum + item.qty; }, 0);

    if (items.length === 0) {
      cartItemsEl.innerHTML = '<p class="cart-empty">Seu carrinho está vazio.</p>';
      cartFooter.style.display = 'none';
    } else {
      cartFooter.style.display = 'flex';
      cartItemsEl.innerHTML = items.map(function (item) {
        return '<div class="cart-item">' +
          '<div class="cart-item-name">' + item.name + '</div>' +
          '<div class="cart-item-qty">' +
            '<button onclick="window._bkd.changeQty(\'' + item.name + '\', -1)">−</button>' +
            '<span>' + item.qty + '</span>' +
            '<button onclick="window._bkd.changeQty(\'' + item.name + '\', 1)">+</button>' +
          '</div>' +
          '<div class="cart-item-price">' + item.label + '</div>' +
          '<button class="cart-item-remove" onclick="window._bkd.removeFromCart(\'' + item.name + '\')" aria-label="Remover">🗑</button>' +
        '</div>';
      }).join('');

      cartTotalEl.textContent = 'R$ ' + total.toLocaleString('pt-BR');
    }
  }

  function bumpCartCount() {
    cartCountEl.classList.remove('bump');
    void cartCountEl.offsetWidth;
    cartCountEl.classList.add('bump');
  }

  window._bkd = { removeFromCart: removeFromCart, changeQty: changeQty };

  // Mensagens
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.add('hidden');
    }, 2500);
  }

  // Filtros e busca
  var debounceTimer = null;

  function getActiveBrand() {
    var btn = document.querySelector('.filters button.active');
    return btn ? btn.dataset.brand : 'all';
  }

  function filterProducts(query, brand) {
    query = (query || '').trim().toLowerCase();
    brand = brand || 'all';
    var visible = 0;

    productCards.forEach(function (card) {
      var name      = (card.dataset.name  || '').toLowerCase();
      var cardBrand = (card.dataset.brand || '').toLowerCase();
      var matchText  = !query || name.includes(query) || cardBrand.includes(query);
      var matchBrand = brand === 'all' || cardBrand === brand.toLowerCase();
      var show = matchText && matchBrand;

      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });

    if (query || brand !== 'all') {
      resultsCount.textContent = visible + ' produto' + (visible !== 1 ? 's' : '') + ' encontrado' + (visible !== 1 ? 's' : '');
    } else {
      resultsCount.textContent = '';
    }

    if (visible === 0) {
      emptyState.classList.remove('hidden');
      document.getElementById('products').style.display = 'none';
    } else {
      emptyState.classList.add('hidden');
      document.getElementById('products').style.display = '';
    }
  }

  // Modal
  function openModal(card) {
    currentCard = card;
    modalImg.src = card.dataset.front || card.querySelector('.front').src;
    modalImg.alt = card.dataset.name || '';
    modalName.textContent       = card.dataset.name || '';
    modalBrandBadge.textContent = card.dataset.brand || '';
    modalPrice.textContent      = card.dataset.priceLabel || card.dataset.price || '';
    modalDesc.textContent       = card.dataset.desc || '';

    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    currentCard = null;
  }

  // Botão voltar ao topo
  window.addEventListener('scroll', function () {
    backToTop.classList.toggle('visible', window.scrollY > 300);
  });

  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Eventos de interação
  if (searchInput) {
    searchInput.addEventListener('input', function (e) {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(function () {
        filterProducts(e.target.value, getActiveBrand());
      }, 180);
    });
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filterButtons.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      filterProducts(searchInput ? searchInput.value : '', btn.dataset.brand);
    });
  });

  document.querySelectorAll('.card .view').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var card = e.target.closest('.card');
      if (card) openModal(card);
    });
  });

  document.querySelectorAll('.card .add-cart').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      var card = e.target.closest('.card');
      if (card) addToCart(card);
    });
  });

  document.querySelectorAll('.card').forEach(function (card) {
    var dots   = card.querySelectorAll('.dot');
    var photos = card.querySelectorAll('.photo-box');

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        var idx = Number(dot.dataset.index || 0);
        photos.forEach(function (p, i) { p.classList.toggle('active', i === idx); });
        dots.forEach(function (d) { d.classList.toggle('active', Number(d.dataset.index || 0) === idx); });
      });
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);

  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  if (buyBtn) {
    buyBtn.addEventListener('click', function () {
      if (currentCard) {
        addToCart(currentCard);
        closeModal();
        openCart();
      }
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (!modal.classList.contains('hidden')) closeModal();
      else closeCart();
    }
  });

  cartToggle.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  document.getElementById('btn-checkout').addEventListener('click', function () {
    var items = Object.values(cart);
    if (items.length === 0) return;
    var lista = items.map(function (i) { return i.name + ' (x' + i.qty + ')'; }).join(', ');
    showToast('Pedido confirmado! ' + lista + ' 🎉');
    cart = {};
    renderCart();
    closeCart();
  });

  if (clearFilters) {
    clearFilters.addEventListener('click', function () {
      searchInput.value = '';
      filterButtons.forEach(function (b) { b.classList.remove('active'); });
      document.querySelector('[data-brand="all"]').classList.add('active');
      filterProducts('', 'all');
    });
  }

  // Estado inicial
  renderCart();
  filterProducts();
});