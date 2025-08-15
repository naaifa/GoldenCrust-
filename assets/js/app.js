
const state = {
  products: [
    {id:'gc01', name:'Butter Croissant', price:22000, img:'assets/img/produk-croissant.svg', desc:'Flaky & buttery'},
    {id:'gc02', name:'Sourdough Loaf', price:38000, img:'assets/img/produk-sourdough.svg', desc:'Fermentasi alami'},
    {id:'gc03', name:'Honey Bun', price:18000, img:'assets/img/produk-honeybun.svg', desc:'Glasir madu'},
    {id:'gc04', name:'Chocolate Brioche', price:26000, img:'assets/img/produk-brioche.svg', desc:'Lembut manis'},
    {id:'gc05', name:'Almond Danish', price:24000, img:'assets/img/produk-danish.svg', desc:'Kriuk almond'},
  ],
  cart: [],
  testi: JSON.parse(localStorage.getItem('gc_testi')||'[]'),
  feedback: JSON.parse(localStorage.getItem('gc_feedback')||'[]')
};

// Helpers
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const el = (sel, root=document)=>root.querySelector(sel);
const els = (sel, root=document)=>[...root.querySelectorAll(sel)];

// Init
document.addEventListener('DOMContentLoaded', () => {
  renderSlides();
  renderDots();
  attachSlider();
  renderMenu();
  renderCart();
  renderTesti();
  bindForms();
  el('#year').textContent = new Date().getFullYear();

  el('#openCart').addEventListener('click', () => openCart(true));
  el('#closeCart').addEventListener('click', () => openCart(false));
  el('#checkoutBtn').addEventListener('click', checkout);
  el('#checkoutMain').addEventListener('click', checkout);
});

/* ---------- Slider (max 5) ---------- */
let current = 0;
function renderSlides(){
  const slides = el('#slides');
  slides.innerHTML = '';
  state.products.slice(0,5).forEach(p => {
    const a = document.createElement('article');
    a.className = 'slide';
    a.innerHTML = `
      <img src="${p.img}" alt="${p.name}" />
      <div class="slide-info">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price-actions">
          <span class="price">${rupiah(p.price)}</span>
          <button class="btn small add" data-id="${p.id}">Tambah</button>
        </div>
      </div>`;
    slides.appendChild(a);
  });
  slides.addEventListener('click', e => {
    if(e.target.closest('.add')){
      const id = e.target.dataset.id;
      addToCart(id);
    }
  });
}

function renderDots(){
  const dots = el('#dots'); dots.innerHTML='';
  state.products.slice(0,5).forEach((_,i)=>{
    const b = document.createElement('button');
    b.setAttribute('role','tab');
    b.addEventListener('click', ()=>goTo(i));
    dots.appendChild(b);
  });
  updateDots();
}

function goTo(i){
  const slides = el('#slides');
  current = (i+5)%5;
  slides.style.transform = `translateX(-${current*100}%)`;
  updateDots();
}
function updateDots(){
  els('#dots button').forEach((b,i)=>b.classList.toggle('active', i===current));
}
function attachSlider(){
  el('#prevSlide').addEventListener('click', ()=>goTo(current-1));
  el('#nextSlide').addEventListener('click', ()=>goTo(current+1));
  setInterval(()=>goTo(current+1), 5000);
}

/* ---------- Menu Grid ---------- */
function renderMenu(){
  const grid = el('#productGrid'); grid.innerHTML='';
  state.products.forEach(p=>{
    const card = document.createElement('article');
    card.className = 'card product-card';
    card.innerHTML = `
      <img src="${p.img}" alt="${p.name}">
      <h4>${p.name}</h4>
      <p class="muted">${p.desc}</p>
      <div class="row">
        <span class="price">${rupiah(p.price)}</span>
        <button class="btn small" data-add="${p.id}">Tambah</button>
      </div>`;
    grid.appendChild(card);
  });
  grid.addEventListener('click', e=>{
    const id = e.target.dataset.add;
    if(id) addToCart(id);
  });
}

/* ---------- Cart ---------- */
function addToCart(id){
  const found = state.cart.find(i=>i.id===id);
  if(found) found.qty += 1;
  else{
    const p = state.products.find(p=>p.id===id);
    state.cart.push({id:p.id, name:p.name, price:p.price, img:p.img, qty:1});
  }
  renderCart(); openCart(true);
}

function changeQty(id, delta){
  const item = state.cart.find(i=>i.id===id);
  if(!item) return;
  item.qty += delta;
  if(item.qty<=0) state.cart = state.cart.filter(i=>i.id!==id);
  renderCart();
}

function renderCart(){
  const wrap = el('#cartItems'); wrap.innerHTML='';
  let total = 0, count = 0;
  state.cart.forEach(i=>{
    total += i.price*i.qty; count += i.qty;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <img src="${i.img}" alt="${i.name}" width="56" height="56">
      <div><strong>${i.name}</strong><div class="muted">${rupiah(i.price)}</div></div>
      <div class="qty">
        <button aria-label="Kurangi" data-q="-1" data-id="${i.id}">−</button>
        <span style="padding:.35rem .6rem">${i.qty}</span>
        <button aria-label="Tambah" data-q="1" data-id="${i.id}">＋</button>
      </div>`;
    wrap.appendChild(row);
  });
  el('#cartTotal').textContent = rupiah(total);
  el('#cartCount').textContent = count;
  el('#footerCartCount').textContent = count;

  wrap.onclick = e=>{
    const btn = e.target.closest('button[data-q]');
    if(btn){
      changeQty(btn.dataset.id, parseInt(btn.dataset.q,10));
    }
  };
}

function openCart(open){ el('#cartDrawer').classList.toggle('open', !!open); }

function checkout(){
  if(state.cart.length===0){ alert('Keranjang masih kosong.'); return; }
  const lines = state.cart.map(i=>`- ${i.name} x${i.qty} = ${rupiah(i.price*i.qty)}`);
  const total = state.cart.reduce((a,b)=>a+b.price*b.qty,0);
  const msg = `Halo GoldenCrust! Saya ingin pesan:%0A${lines.join('%0A')}%0ATotal: ${rupiah(total)}%0AAlamat: Jl. Rancajaya 67, Bogor`;
  const wa = `https://wa.me/?text=${msg}`;
  window.open(wa, '_blank');
}

/* ---------- Testimoni & Feedback (localStorage) ---------- */
function renderTesti(){
  const list = el('#testiList'); list.innerHTML='';
  const base = state.testi.length? state.testi : [
    {nama:'Rina', rating:5, pesan:'Croissantnya renyah banget!'},
    {nama:'Dimas', rating:4, pesan:'Sourdough asamnya pas, enak.'}
  ];
  base.forEach(t=>{
    const d = document.createElement('div');
    d.className='testi';
    d.innerHTML = `<strong>${t.nama}</strong> · <span class="stars">${'★'.repeat(t.rating)}${'☆'.repeat(5-t.rating)}</span><p>${t.pesan}</p>`;
    list.appendChild(d);
  });
}

function bindForms(){
  el('#testiForm').addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {nama:fd.get('nama'), rating:parseInt(fd.get('rating'),10), pesan:fd.get('pesan')};
    state.testi.push(data);
    localStorage.setItem('gc_testi', JSON.stringify(state.testi));
    e.target.reset(); renderTesti();
  });

  el('#feedbackForm').addEventListener('submit', e=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const data = {nama:fd.get('nama'), email:fd.get('email'), pesan:fd.get('pesan'), t:Date.now()};
    state.feedback.push(data);
    localStorage.setItem('gc_feedback', JSON.stringify(state.feedback));
    el('#feedbackInfo').textContent = 'Terima kasih! Masukan Anda sudah kami terima.';
    e.target.reset();
    setTimeout(()=>el('#feedbackInfo').textContent='', 4000);
  });
}
