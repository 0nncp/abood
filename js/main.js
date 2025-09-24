
// Helper: currency format
const fmt = (n) => new Intl.NumberFormat('ar-YE', { style: 'currency', currency: 'YER' }).format(n*550);

// Load product details into modal via AJAX
$(document).on('click','.buy-btn', function(){
  const sku = $(this).data('sku');
  $('#modalContent').text('جاري التحميل...');
  fetch('data/products.json')
    .then(r=>r.json())
    .then(data=>{
      const all = [...data.pubg, ...data.freefire, ...data.other];
      const p = all.find(x=>x.sku===sku);
      if(!p){ $('#modalContent').text('لم يتم العثور على المنتج'); return; }
      $('#modalContent').html(`
        <div class="d-flex align-items-center gap-3">
          <img src="assets/images/logo.png" width="64" height="64" class="rounded-3" />
          <div>
            <div class="fw-bold">${p.title}</div>
            <div class="text-muted">السعر التقريبي: ${fmt(p.price)}</div>
            <button class="btn btn-primary mt-2 add-to-cart" data-sku="${p.sku}" data-title="${p.title}" data-price="${p.price}">أضف إلى السلة</button>
          </div>
        </div>
      `);
    });
  const m = new bootstrap.Modal('#quickBuyModal');
  m.show();
});

// Add to cart with toast
$(document).on('click','.add-to-cart', function(){
  const item = { sku: $(this).data('sku'), title: $(this).data('title'), price: parseFloat($(this).data('price')), qty: 1 };
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  const ex = cart.find(x=>x.sku===item.sku);
  if(ex){ ex.qty += 1; } else { cart.push(item); }
  localStorage.setItem('cart', JSON.stringify(cart));
  // Toast
  const t = bootstrap.Toast.getOrCreateInstance(document.getElementById('cartToast'));
  t.show();
});

// Render PUBG and FF and Other pages
function renderList(containerId, list, img){
  const el = document.getElementById(containerId);
  if(!el) return;
  el.innerHTML = list.map(p => `
    <div class="card">
      <img src="${img}" alt="">
      <div class="p">
        <h5>${p.title}</h5>
        <div class="text-muted mb-2">السعر: ${fmt(p.price)}</div>
        <div class="d-flex gap-2">
          <button class="btn btn-outline buy-btn" data-sku="${p.sku}"><i class="fa-solid fa-bolt"></i> شراء سريع</button>
          <button class="btn btn-primary add-to-cart" data-sku="${p.sku}" data-title="${p.title}" data-price="${p.price}">إضافة للسلة</button>
        </div>
      </div>
    </div>
  `).join('');
}

fetch('data/products.json').then(r=>r.json()).then(data=>{
  renderList('pubgGrid', data.pubg, 'assets/images/pubg.png');
  renderList('ffGrid', data.freefire, 'assets/images/freefire.png');
  renderList('otherGamesGrid', data.other, 'assets/images/mlbb.png');
});

// Cart render
function renderCart(){
  const el = document.getElementById('cartContainer');
  if(!el) return;
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  if(cart.length===0){ el.textContent = 'السلة فارغة حالياً.'; return; }
  el.innerHTML = cart.map(i=>`
    <div class="d-flex justify-content-between align-items-center border-bottom py-2">
      <div>${i.title} × ${i.qty}</div>
      <div>${fmt(i.price * i.qty)}</div>
    </div>
  `).join('') + `
    <div class="d-flex justify-content-between fw-bold py-2">
      <div>الإجمالي</div>
      <div>${fmt(cart.reduce((s,i)=>s+i.price*i.qty,0))}</div>
    </div>
  `;
}
renderCart();

// Summary on checkout
(function(){
  const sum = document.getElementById('summary');
  if(!sum) return;
  const cart = JSON.parse(localStorage.getItem('cart')||'[]');
  if(cart.length===0){ sum.textContent = 'لا توجد عناصر.'; return; }
  sum.innerHTML = cart.map(i=>`<div class="d-flex justify-content-between py-1">
    <span>${i.title} × ${i.qty}</span><span>${fmt(i.price*i.qty)}</span>
  </div>`).join('');
})();

// Simple forms validation
(function(){
  const lf = document.getElementById('loginForm');
  if(lf){
    lf.addEventListener('submit', e=>{
      if(!lf.checkValidity()){ e.preventDefault(); e.stopPropagation(); }
      lf.classList.add('was-validated');
    });
  }
  const sf = document.getElementById('signupForm');
  if(sf){
    sf.addEventListener('submit', e=>{
      if(!sf.checkValidity()){ e.preventDefault(); e.stopPropagation(); }
      sf.classList.add('was-validated');
    });
  }
  const cf = document.getElementById('contactForm');
  if(cf){
    cf.addEventListener('submit', e=>{
      e.preventDefault();
      alert('تم إرسال رسالتك بنجاح!');
      cf.reset();
    });
  }
  const co = document.getElementById('checkoutForm');
  if(co){
    co.addEventListener('submit', e=>{
      if(!co.checkValidity()){ e.preventDefault(); e.stopPropagation(); }
      else{
        e.preventDefault();
        alert('تم استلام طلبك، سيتم التواصل معك قريباً.');
        localStorage.removeItem('cart');
        window.location.href = 'index.html';
      }
      co.classList.add('was-validated');
    });
  }
})();
