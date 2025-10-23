// script.js — main product page
document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('productGrid');
  const countEl = document.getElementById('count');
  const searchInput = document.getElementById('searchInput');
  const clearBtn = document.getElementById('clearBtn');
  const sortSelect = document.getElementById('sortSelect');

  // modal refs
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalImage = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalPrice = document.getElementById('modalPrice');
  const modalDesc = document.getElementById('modalDesc');
  const modalStores = document.getElementById('modalStores');
  const modalShare = document.getElementById('modalShare');
  const modalFind = document.getElementById('modalFind');
  const modalClose = document.getElementById('modalClose');
  const modalLoader = document.getElementById('modalLoader');

  // image pool: mix of reliable amazon images + picsum seeds for variety
  const imagePool = [
    "https://m.media-amazon.com/images/I/61jFQ6IjAAL.jpg",
    "https://m.media-amazon.com/images/I/51XprIG82rL.jpg",
    "https://m.media-amazon.com/images/I/51dA3SgLLdL._UL1500_.jpg",
    "https://m.media-amazon.com/images/I/61A+W0I1NHL._AC_SL1500_.jpg",
    // picsum seeded images (reliable)
    "https://picsum.photos/seed/infinix1/800/800",
    "https://picsum.photos/seed/infinix2/800/800",
    "https://picsum.photos/seed/infinix3/800/800",
    "https://picsum.photos/seed/infinix4/800/800",
    "https://picsum.photos/seed/infinix5/800/800",
    "https://picsum.photos/seed/infinix6/800/800"
  ];

  const types = [
    "Fast Charger","USB-C Cable","Earbuds","Bluetooth Earbuds","True Wireless Earbuds",
    "Smartwatch","Power Bank","Protective Case","Screen Protector","Wireless Charger",
    "Car Charger","Magnetic Cable","USB Wall Adapter","Portable Speaker","Sport Earphones"
  ];

  // build 100 products using image pool rotation for variety
  const products = [];
  for (let i=1;i<=100;i++){
    const type = types[i % types.length];
    const model = (i % 10 === 0) ? "Pro" : "X" + ((i % 7) + 1);
    const name = `Infinix ${type} ${model} ${i}`;
    const base = [3500,5000,12000,22000,8000,6500,15000,4000][i % 8];
    const price = base + ((i * 37) % 4000);
    const img = imagePool[i % imagePool.length] + (i%2===0 ? '' : '?q=' + i);
    const desc = `High-quality ${type.toLowerCase()} from Infinix. Model: ${model}. Durable and built for daily use.`;
    products.push({id:i,name,price,img,type,desc});
  }

  // render products
  function formatPrice(n){ return "₦" + n.toLocaleString(); }
  function escapeHtml(str){ return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[s]); }

  function render(list){
    grid.innerHTML = '';
    countEl.textContent = list.length;
    if (!list.length){ grid.innerHTML = '<p class="no-results">No products found.</p>'; return; }
    const frag = document.createDocumentFragment();
    list.forEach(p=>{
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <img loading="lazy" src="${p.img}" alt="${escapeHtml(p.name)}" data-id="${p.id}">
        <div class="product-info">
          <h3>${escapeHtml(p.name)}</h3>
          <div class="ptype">${escapeHtml(p.type)}</div>
          <div class="price">${formatPrice(p.price)}</div>
          <div class="card-actions">
            <button class="where-btn" data-id="${p.id}">Where to buy</button>
            <a class="share-link" href="https://wa.me/?text=${encodeURIComponent(p.name + ' - ' + location.href)}" target="_blank" rel="noopener">Share</a>
          </div>
        </div>
      `;
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  render(products);

  // search & sort
  function doSearch(){
    const q = searchInput.value.trim().toLowerCase();
    let filtered = products.filter(p => p.name.toLowerCase().includes(q) || p.type.toLowerCase().includes(q));
    const s = sortSelect.value;
    if (s === 'price-asc') filtered.sort((a,b)=>a.price-b.price);
    else if (s === 'price-desc') filtered.sort((a,b)=>b.price-a.price);
    else if (s === 'name-asc') filtered.sort((a,b)=>a.name.localeCompare(b.name));
    render(filtered);
  }

  searchInput.addEventListener('input', doSearch);
  clearBtn.addEventListener('click', ()=>{ searchInput.value=''; searchInput.focus(); doSearch(); });
  sortSelect.addEventListener('change', doSearch);

  // click handlers for modal & where buttons
  document.addEventListener('click', (e)=>{
    const t = e.target;
    if (t.tagName === 'IMG' && t.dataset && t.dataset.id){
      const id = Number(t.dataset.id);
      const p = products.find(x=>x.id===id);
      if (p) openModalWithLoader(p);
      return;
    }
    if (t.matches('.where-btn') && t.dataset && t.dataset.id){
      const id = Number(t.dataset.id);
      const p = products.find(x=>x.id===id);
      if (p){
        // open google maps search
        const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(p.name + ' Infinix accessories near me')}`;
        window.open(mapsUrl,'_blank');
      }
      return;
    }
  });

  // modal open -> loader -> populate
  function openModalWithLoader(p){
    modalBackdrop.style.display = 'flex';
    modalBackdrop.setAttribute('aria-hidden','false');
    modalLoader.style.display = 'block';
    modalImage.style.display = 'none';
    modalTitle.textContent = ''; modalPrice.textContent=''; modalDesc.textContent=''; modalStores.innerHTML='';
    modalShare.href = '#';
    modalFind.href = '#';

    setTimeout(()=>{
      modalLoader.style.display = 'none';
      modalImage.src = p.img;
      modalImage.alt = p.name;
      modalImage.style.display = 'block';
      modalTitle.textContent = p.name;
      modalPrice.textContent = formatPrice(p.price);
      modalDesc.textContent = p.desc;
      modalStores.innerHTML = `
        <a href="https://www.jumia.com.ng/catalog/?q=${encodeURIComponent(p.name)}" target="_blank">Buy on Jumia</a>
        <a href="https://www.slot.ng/search?query=${encodeURIComponent(p.name)}" target="_blank">Buy on Slot</a>
        <a href="https://www.konga.com/search?search=${encodeURIComponent(p.name)}" target="_blank">Buy on Konga</a>
      `;
      // modalFind links to find.html with product query
      modalFind.href = `find.html?product=${encodeURIComponent(p.name)}`;
      modalShare.href = `https://wa.me/?text=${encodeURIComponent(p.name + ' — ' + location.href)}`;
    }, 850);
  }

  // close modal
  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', (e)=>{ if (e.target === modalBackdrop) closeModal(); });
  document.addEventListener('keydown', (e)=>{ if (e.key==='Escape' && modalBackdrop.style.display==='flex') closeModal(); });

  function closeModal(){ modalBackdrop.style.display='none'; modalBackdrop.setAttribute('aria-hidden','true'); modalImage.src=''; }

});