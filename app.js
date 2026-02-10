const CART_KEY = "ym_cart_v3";
const COOKIE_KEY = "ym_cookie_ok_v1";
const LANG_KEY = "ym_lang_v1";
const THEME_KEY = "ym_theme_v1";
const ORDERS_KEY = "ym_orders_v1";

function egp(n){
  return `EGP ${Number(n).toLocaleString("en-US")}`;
}

function getCart(){
  try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; }
  catch { return {}; }
}
function setCart(c){ localStorage.setItem(CART_KEY, JSON.stringify(c)); }
function cartCount(c){ return Object.values(c).reduce((a,b)=>a+b,0); }

function toast(msg){
  const t = document.getElementById("toast");
  if(!t) return;
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 1200);
}

function setActiveNav(){
  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("[data-nav]").forEach(a=>{
    a.classList.toggle("active", a.getAttribute("href").toLowerCase() === path);
  });
}

function setCartBadge(){
  const badge = document.getElementById("cartCount");
  if(badge) badge.textContent = cartCount(getCart());
}

function openCart(){ document.getElementById("drawer")?.classList.add("open"); }
function closeCart(){ document.getElementById("drawer")?.classList.remove("open"); }

function renderCart(){
  const body = document.getElementById("cartBody");
  const totalEl = document.getElementById("cartTotal");
  if(!body || !totalEl) return;

  const cart = getCart();
  const ids = Object.keys(cart);

  if(ids.length === 0){
    body.innerHTML = `<div class="note">Your cart is empty.</div>`;
    totalEl.textContent = "EGP 0";
    setCartBadge();
    return;
  }

  let total = 0;
  body.innerHTML = ids.map(id=>{
    const p = (window.YM_PRODUCTS||[]).find(x=>x.id===id);
    const qty = cart[id];
    const price = p?.price || 0;
    total += price * qty;
    return `
      <div class="cartItem">
        <div style="min-width:0">
          <div class="cartName">${p?.name || id}</div>
          <div class="cartSmall">${p?.category || ""} • ${egp(price)}</div>
        </div>
        <div class="qty">
          <button data-dec="${id}" aria-label="decrease">−</button>
          <div style="min-width:18px;text-align:center;font-weight:900;">${qty}</div>
          <button data-inc="${id}" aria-label="increase">+</button>
        </div>
      </div>
    `;
  }).join("");

  totalEl.textContent = egp(total);

  body.querySelectorAll("[data-inc]").forEach(b=>b.addEventListener("click",()=>changeQty(b.dataset.inc, +1)));
  body.querySelectorAll("[data-dec]").forEach(b=>b.addEventListener("click",()=>changeQty(b.dataset.dec, -1)));

  setCartBadge();
}

function changeQty(id, delta){
  const cart = getCart();
  cart[id] = (cart[id] || 0) + delta;
  if(cart[id] <= 0) delete cart[id];
  setCart(cart);
  renderCart();
}

function addToCart(id){
  const cart = getCart();
  cart[id] = (cart[id] || 0) + 1;
  setCart(cart);
  setCartBadge();
  toast("Added to cart ✓");
}

function clearCart(){
  localStorage.removeItem(CART_KEY);
  renderCart();
  setCartBadge();
  toast("Cart cleared");
}

function whatsappCheckout(extra){
  const cart = getCart();
  const ids = Object.keys(cart);
  if(ids.length === 0){ toast("Cart is empty"); return; }

  let lines = [];
  let total = 0;

  ids.forEach(id=>{
    const p = (window.YM_PRODUCTS||[]).find(x=>x.id===id);
    const qty = cart[id];
    const price = p?.price || 0;
    total += price * qty;
    lines.push(`- ${p?.name || id} x${qty} = ${egp(price*qty)}`);
  });

  const brand = window.YM_BRAND || "YM";
  const wa = window.YM_WA_NUMBER || "";

  const msg =
`Hello ${brand} 👋
I want to order:
${lines.join("\n")}

Total: ${egp(total)}

${extra ? extra : "Please confirm availability & delivery."}`;

  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
}

function getParam(name){
  return new URL(location.href).searchParams.get(name);
}

/* SOCIAL ICONS + FLOATING WHATSAPP + MOBILE BAR */
function injectSocialAndButtons(){
  const makeIcons = () => `
    <a class="iconBtn" href="${window.YM_INSTAGRAM}" target="_blank" rel="noreferrer" title="Instagram" aria-label="Instagram">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z" stroke="rgba(255,255,255,.85)" stroke-width="1.6"/>
        <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" stroke="rgba(0,212,255,.85)" stroke-width="1.6"/>
        <path d="M17.5 6.5h.01" stroke="rgba(255,255,255,.85)" stroke-width="3" stroke-linecap="round"/>
      </svg>
    </a>
    <a class="iconBtn" href="${window.YM_LINKTREE}" target="_blank" rel="noreferrer" title="Linktree" aria-label="Linktree">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M12 3v18" stroke="rgba(255,255,255,.85)" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M7 7l5-4 5 4" stroke="rgba(168,85,247,.9)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M7 11h10" stroke="rgba(0,212,255,.85)" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M9 21l3-4 3 4" stroke="rgba(34,197,94,.85)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </a>
    <a class="iconBtn" href="${window.YM_FACEBOOK}" target="_blank" rel="noreferrer" title="Facebook" aria-label="Facebook">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="M14 8h2V5h-2c-2.21 0-4 1.79-4 4v2H8v3h2v7h3v-7h2.3l.7-3H13V9c0-.55.45-1 1-1Z" fill="rgba(255,255,255,.85)"/>
      </svg>
    </a>
  `;

  const top = document.getElementById("socialTop");
  if(top && !top.dataset.done){ top.innerHTML = makeIcons(); top.dataset.done = "1"; }

  const foot = document.getElementById("socialFooter");
  if(foot && !foot.dataset.done){ foot.innerHTML = makeIcons(); foot.dataset.done = "1"; }

  if(!document.getElementById("fabWA")){
    const btn = document.createElement("button");
    btn.id = "fabWA";
    btn.className = "fabWA";
    btn.title = "WhatsApp";
    btn.innerHTML = `
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M19.11 17.43c-.27-.14-1.6-.79-1.85-.88-.25-.09-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.18-1.34-.81-.72-1.36-1.6-1.52-1.87-.16-.27-.02-.41.12-.55.12-.12.27-.32.41-.48.14-.16.18-.27.27-.45.09-.18.05-.34-.02-.48-.07-.14-.61-1.47-.83-2.01-.22-.52-.45-.45-.61-.45h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27 0 1.34.98 2.64 1.11 2.82.14.18 1.93 2.95 4.68 4.13.66.28 1.17.45 1.57.57.66.21 1.26.18 1.73.11.53-.08 1.6-.65 1.82-1.28.23-.63.23-1.17.16-1.28-.07-.11-.25-.18-.52-.32z"/>
        <path d="M26.7 5.3A13.3 13.3 0 0 0 3.9 22.3L3 29l6.9-1.8A13.3 13.3 0 0 0 29 16c0-3.55-1.38-6.9-3.9-9.4zM16 26.2c-2.05 0-4.05-.55-5.8-1.6l-.42-.25-4.1 1.07 1.1-4-.27-.41A10.2 10.2 0 1 1 16 26.2z"/>
      </svg>
    `;
    btn.addEventListener("click", ()=>window.open(`https://wa.me/${window.YM_WA_NUMBER}`, "_blank"));
    document.body.appendChild(btn);
  }
}

/* COOKIE BANNER */
function setupCookie(){
  const el = document.getElementById("cookie");
  if(!el) return;
  const ok = localStorage.getItem(COOKIE_KEY);
  if(ok) return;
  el.style.display = "block";
  document.getElementById("cookieOk")?.addEventListener("click", ()=>{
    localStorage.setItem(COOKIE_KEY, "1");
    el.style.display = "none";
  });
}

/* FAQ accordion */
function setupAccordion(){
  document.querySelectorAll(".accBtn").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const item = btn.closest(".accItem");
      if(item) item.classList.toggle("open");
    });
  });
}

/* SHOP: search + filters + skeleton */
function renderShop(){
  const grid = document.getElementById("shopGrid");
  if(!grid) return;

  const qEl = document.getElementById("q");
  const cEl = document.getElementById("cat");

  const products = window.YM_PRODUCTS || [];
  const cats = ["all", ...Array.from(new Set(products.map(p=>p.category))).sort()];

  cEl.innerHTML = cats.map(x=>`<option value="${x}">${x==="all"?"All categories":x}</option>`).join("");

  const fromUrl = getParam("category");
  if(fromUrl) cEl.value = fromUrl;

  // Skeleton first (professional feel)
  const skel = document.getElementById("shopSkeleton");
  if(skel) skel.classList.remove("hidden");
  grid.innerHTML = "";

  setTimeout(()=>{ // quick fake load for smoothness
    if(skel) skel.classList.add("hidden");
    rerender();
  }, 250);

  function rerender(){
    const q = (qEl.value || "").toLowerCase().trim();
    const cat = cEl.value || "all";

    const list = products.filter(p=>{
      const okQ = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || (p.short||"").toLowerCase().includes(q);
      const okC = (cat==="all") || p.category===cat;
      return okQ && okC;
    });

    grid.innerHTML = list.map(p=>{
      const img = (p.images && p.images.length) ? p.images[p.images.length-1] : "assets/solution-placeholder.svg";
      return `
      <article class="card">
        <div class="cardBody">
          <div class="galleryMain" style="height:180px;border-radius:18px;margin-bottom:12px">
            <img src="${img}" alt="${p.name}" style="height:180px;object-fit:contain">
          </div>
          <span class="badge">${p.tag || p.category}</span>
          <span class="badge">✔ Verified</span>
          <div class="cardTitle" style="margin-top:10px">${p.name}</div>
          <div class="cardDesc">${p.short || ""}</div>
          <div class="cardMeta">
            <div>
              <div class="kicker">${p.category}</div>
              <div class="price">${egp(p.price)}</div>
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <button class="btn small" data-view="${p.id}">View</button>
              <button class="btn small primary" data-add="${p.id}">Add</button>
            </div>
          </div>
        </div>
      </article>
      `;
    }).join("");

    grid.querySelectorAll("[data-add]").forEach(b=>b.addEventListener("click", ()=>addToCart(b.dataset.add)));
    grid.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click", ()=>location.href=`product.html?id=${encodeURIComponent(b.dataset.view)}`));
  }

  qEl.addEventListener("input", rerender);
  cEl.addEventListener("change", rerender);
}

/* CATEGORIES: force only Airbag + Solutions */
function renderCategories(){
  const host = document.getElementById("catGrid");
  if(!host) return;

  const cats = ["Airbag", "Solutions"];
  host.innerHTML = cats.map(c=>{
    const count = (window.YM_PRODUCTS||[]).filter(p=>p.category===c).length;
    return `
      <a class="card" href="shop.html?category=${encodeURIComponent(c)}" style="display:block">
        <div class="cardBody">
          <span class="badge">${count} items</span>
          <div class="cardTitle" style="margin-top:10px">${c}</div>
          <div class="cardDesc">Browse ${c} products.</div>
          <div style="margin-top:12px">
            <span class="btn primary">Open</span>
          </div>
        </div>
      </a>
    `;
  }).join("");
}

/* PRODUCT: gallery + zoom + reviews */
function renderProduct(){
  const wrap = document.getElementById("productWrap");
  if(!wrap) return;

  const id = getParam("id") || "cartridge";
  const p = (window.YM_PRODUCTS||[]).find(x=>x.id===id) || (window.YM_PRODUCTS||[])[0];

  const imgs = (p.images && p.images.length) ? p.images : ["assets/cartridge-placeholder.svg"];

  wrap.innerHTML = `
    <section class="hero">
      <h1>${p.name}</h1>
      <p>${p.short || ""}</p>
      <div class="heroRow">
        <span class="badge">${p.category}</span>
        <span class="badge">${egp(p.price)}</span>
        <span class="badge">Stock: ${p.stock ?? "—"}</span>
        <button class="btn primary" id="pAdd">Add to cart</button>
        <button class="btn" id="pAsk">Ask on WhatsApp</button>
      </div>
    </section>

    <section class="grid" style="grid-template-columns: 1.2fr .8fr;">
      <article class="card">
        <div class="cardBody">
          <div class="cardTitle">Gallery</div>
          <div class="hr"></div>
          <div class="gallery">
            <div class="galleryMain">
              <img id="mainImg" src="${imgs[0]}" alt="${p.name}">
            </div>
            <div class="galleryThumbs">
              ${imgs.map((src,i)=>`
                <div class="thumb ${i===0?"active":""}" data-src="${src}">
                  <img src="${src}" alt="thumb">
                </div>`).join("")}
            </div>
            <div class="note">Tip: click the main image to zoom.</div>
          </div>
        </div>
      </article>

      <article class="card">
        <div class="cardBody">
          <div class="cardTitle">Details</div>
          <div class="hr"></div>
          ${(p.details||[]).map(x=>`<div class="cardDesc">• ${x}</div>`).join("")}
          <div class="hr"></div>
          <div class="cardTitle">Checkout</div>
          <div class="cardDesc">Delivery all over Egypt 🇪🇬 — fast confirmation on WhatsApp.</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px">
            <button class="btn primary" id="pCheckout">Checkout on WhatsApp</button>
            <a class="btn" href="shop.html">Back to shop</a>
          </div>
        </div>
      </article>
    </section>

    <section class="grid" style="margin-top:16px">
      <article class="review">
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:center">
          <div style="font-weight:950">Fast delivery</div>
          <div class="stars">${starSVG(5)}</div>
        </div>
        <div class="cardDesc">“Very quick response on WhatsApp and smooth delivery.”</div>
        <div class="kicker" style="margin-top:8px">Customer review</div>
      </article>

      <article class="review">
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:center">
          <div style="font-weight:950">Great support</div>
          <div class="stars">${starSVG(5)}</div>
        </div>
        <div class="cardDesc">“They helped me confirm compatibility before ordering.”</div>
        <div class="kicker" style="margin-top:8px">Customer review</div>
      </article>

      <article class="review">
        <div style="display:flex; justify-content:space-between; gap:10px; align-items:center">
          <div style="font-weight:950">Professional</div>
          <div class="stars">${starSVG(5)}</div>
        </div>
        <div class="cardDesc">“Clean packaging and professional experience.”</div>
        <div class="kicker" style="margin-top:8px">Customer review</div>
      </article>
    </section>
  `;

  // Gallery thumbs
  document.querySelectorAll(".thumb").forEach(t=>{
    t.addEventListener("click", ()=>{
      document.querySelectorAll(".thumb").forEach(x=>x.classList.remove("active"));
      t.classList.add("active");
      const src = t.dataset.src;
      const main = document.getElementById("mainImg");
      if(main) main.src = src;
    });
  });

  // Zoom
  document.getElementById("mainImg")?.addEventListener("click", ()=>{
    const src = document.getElementById("mainImg").src;
    window.open(src, "_blank");
  });

  document.getElementById("pAdd")?.addEventListener("click", ()=>addToCart(p.id));
  document.getElementById("pAsk")?.addEventListener("click", ()=>{
    const wa = window.YM_WA_NUMBER || "";
    const msg = `Hello ${window.YM_BRAND} 👋\nI have a question about: ${p.name}\n\nMy question:`;
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
  });
  document.getElementById("pCheckout")?.addEventListener("click", ()=>{
    whatsappCheckout(`From product page: ${p.name}`);
  });
}

function starSVG(n){
  const s = `<svg class="star" viewBox="0 0 24 24"><path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>`;
  return new Array(n).fill(s).join("");
}

/* Page fade-in */
function pageFadeIn(){
  document.querySelectorAll(".pageFade").forEach(el=>{
    requestAnimationFrame(()=>el.classList.add("ready"));
  });
}


/* -------------------------
   Language + Theme
--------------------------*/
const I18N = {
  en: {
    home:"Home", shop:"Shop", categories:"Categories", about:"About", contact:"Contact",
    compare:"Compare", track:"Track", blog:"Blog", qr:"QR",
    cart:"Cart", orderWA:"Order on WhatsApp"
  },
  ar: {
    home:"الرئيسية", shop:"المتجر", categories:"الأقسام", about:"من نحن", contact:"تواصل معنا",
    compare:"مقارنة", track:"تتبع الطلب", blog:"مقالات", qr:"QR",
    cart:"السلة", orderWA:"اطلب واتساب"
  }
};

function getLang(){
  return localStorage.getItem(LANG_KEY) || "en";
}
function setLang(l){
  localStorage.setItem(LANG_KEY, l);
}
function applyLang(){
  const lang = getLang();
  document.documentElement.dir = (lang==="ar") ? "rtl" : "ltr";
  const btn = document.getElementById("langToggle");
  if(btn) btn.textContent = (lang==="ar") ? "عربي / EN" : "EN / عربي";

  // Translate nav links that have data-nav
  const map = (lang==="ar") ? I18N.ar : I18N.en;
  document.querySelectorAll("[data-nav]").forEach(a=>{
    const href = (a.getAttribute("href")||"").toLowerCase();
    if(href.includes("index")) a.textContent = map.home;
    else if(href.includes("shop")) a.textContent = map.shop;
    else if(href.includes("categories")) a.textContent = map.categories;
    else if(href.includes("about")) a.textContent = map.about;
    else if(href.includes("contact")) a.textContent = map.contact;
    else if(href.includes("qr")) a.textContent = map.qr;
  });

  // Cart labels
  const cartBtn = document.getElementById("cartOpen");
  if(cartBtn){
    const count = document.getElementById("cartCount")?.textContent || "0";
    cartBtn.innerHTML = `${map.cart} (<span id="cartCount">${count}</span>)`;
  }
}

function applyTheme(){
  const t = localStorage.getItem(THEME_KEY) || "dark";
  document.body.classList.toggle("light", t==="light");
  const btn = document.getElementById("themeToggle");
  if(btn) btn.textContent = (t==="light") ? "Light / Dark" : "Dark / Light";
}

function setupLangTheme(){
  applyLang();
  applyTheme();
  document.getElementById("langToggle")?.addEventListener("click", ()=>{
    const next = (getLang()==="en") ? "ar" : "en";
    setLang(next);
    applyLang();
    toast(next==="ar" ? "تم تغيير اللغة" : "Language changed");
  });
  document.getElementById("themeToggle")?.addEventListener("click", ()=>{
    const cur = localStorage.getItem(THEME_KEY) || "dark";
    const next = (cur==="dark") ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    applyTheme();
  });
}

/* -------------------------
   Delivery price + big professional WhatsApp message + Order ID
--------------------------*/
function deliveryTime(city){
  const map={
    "Cairo":"24–48 hours",
    "Giza":"24–48 hours",
    "Alexandria":"2–3 days",
    "Delta":"2–3 days",
    "Upper Egypt":"3–5 days",
    "Other":"3–5 days"
  };
  return map[city] ?? "To be confirmed";
}

function deliveryPrice(city){
  // Edit these prices anytime
  const map = {
    "Cairo": 60,
    "Giza": 60,
    "Alexandria": 80,
    "Delta": 80,
    "Upper Egypt": 120,
    "Other": 120
  };
  return map[city] ?? 0;
}

function makeOrderId(){
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "YM-";
  for(let i=0;i<6;i++) s += chars[Math.floor(Math.random()*chars.length)];
  return s;
}

function getOrders(){
  try { return JSON.parse(localStorage.getItem(ORDERS_KEY)) || {}; } catch { return {}; }
}
function setOrders(o){ localStorage.setItem(ORDERS_KEY, JSON.stringify(o)); }

/* Override whatsappCheckout to include professional details */
function whatsappCheckout(extra){
  const cart = getCart();
  const ids = Object.keys(cart);
  if(ids.length === 0){ toast("Cart is empty"); return; }

  const name = (document.getElementById("custName")?.value || "").trim();
  const city = (document.getElementById("custCity")?.value || "").trim();
  const phone = (document.getElementById("custPhone")?.value || "").trim();
  const pay = (document.getElementById("custPay")?.value || "").trim();
  const notes = (document.getElementById("custNotes")?.value || "").trim();

  const ship = city ? deliveryPrice(city) : 0;

  let lines = [];
  let subtotal = 0;

  ids.forEach(id=>{
    const p = (window.YM_PRODUCTS||[]).find(x=>x.id===id);
    const qty = cart[id];
    const price = p?.price || 0;
    subtotal += price * qty;
    lines.push(`• ${p?.name || id}\n  Qty: ${qty}\n  Unit: ${egp(price)}\n  Line: ${egp(price*qty)}`);
  });

  const total = subtotal + ship;

  const orderId = makeOrderId();
  const orders = getOrders();
  orders[orderId] = {
    status: "Order received",
    createdAt: new Date().toISOString(),
    total,
    city: city || "",
    name: name || ""
  };
  setOrders(orders);

  const brand = window.YM_BRAND || "YM";
  const wa = window.YM_WA_NUMBER || "";

  const msg =
`Hello ${brand} 👋
✅ NEW ORDER

Order ID: ${orderId}

Customer:
${name ? `Name: ${name}\n` : ""}${phone ? `Phone: ${phone}\n` : ""}${city ? `City: ${city}\n` : ""}${pay ? `Payment: ${pay}\n` : ""}

Items:
${lines.join("\n\n")}

Summary:
Subtotal: ${egp(subtotal)}
Delivery: ${city ? egp(ship) : "To be confirmed"}
Total: ${city ? egp(total) : "Subtotal + delivery"}

Notes:
${notes ? notes : "—"}

If a compatibility photo is needed, I will attach it in WhatsApp now.`;

  window.open(`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`, "_blank");
  toast("WhatsApp checkout opened ✓");
}

/* -------------------------
   Compare page
--------------------------*/
function renderCompare(){
  const aSel = document.getElementById("cmpA");
  const bSel = document.getElementById("cmpB");
  const grid = document.getElementById("cmpGrid");
  if(!aSel || !bSel || !grid) return;

  const list = window.YM_PRODUCTS || [];
  const opts = list.map(p=>`<option value="${p.id}">${p.name}</option>`).join("");
  aSel.innerHTML = opts;
  bSel.innerHTML = opts;
  bSel.selectedIndex = Math.min(1, list.length-1);

  const render = ()=>{
    const A = list.find(x=>x.id===aSel.value);
    const B = list.find(x=>x.id===bSel.value);
    if(!A || !B) return;

    const card = (p)=>`
      <article class="card">
        <div class="cardBody">
          <div class="galleryMain" style="height:220px;border-radius:18px;margin-bottom:12px">
            <img src="${(p.images||[])[0] || "assets/solution-placeholder.svg"}" alt="${p.name}" style="height:220px;object-fit:contain">
          </div>
          <span class="badge">${p.category}</span>
          <div class="cardTitle" style="margin-top:10px">${p.name}</div>
          <div class="cardDesc">${p.short||""}</div>
          <div class="hr"></div>
          <div class="cardDesc"><b>Price:</b> ${egp(p.price)}</div>
          <div class="cardDesc"><b>Stock:</b> ${p.stock ?? "—"}</div>
          <div class="cardDesc"><b>Tag:</b> ${p.tag || "—"}</div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:12px">
            <button class="btn primary" onclick="addToCart('${p.id}')">Add</button>
            <a class="btn" href="product.html?id=${encodeURIComponent(p.id)}">View</a>
          </div>
        </div>
      </article>
    `;
    grid.innerHTML = card(A)+card(B);
  };

  document.getElementById("cmpGo")?.addEventListener("click", render);
  aSel.addEventListener("change", render);
  bSel.addEventListener("change", render);
  render();
}

/* -------------------------
   Tracking page
--------------------------*/
function renderTracking(){
  const btn = document.getElementById("trackBtn");
  const out = document.getElementById("trackResult");
  const inp = document.getElementById("trackId");
  if(!btn || !out || !inp) return;

  btn.addEventListener("click", ()=>{
    const id = (inp.value||"").trim();
    const orders = getOrders();
    const o = orders[id];
    if(!o){
      out.innerHTML = `<div class="cardTitle">Not found</div><div class="cardDesc">Check your Order ID in WhatsApp and try again.</div>`;
      return;
    }
    out.innerHTML = `
      <div class="cardTitle">Order ${id}</div>
      <div class="cardDesc"><b>Status:</b> ${o.status}</div>
      <div class="cardDesc"><b>Total:</b> ${egp(o.total)}</div>
      ${o.city ? `<div class="cardDesc"><b>City:</b> ${o.city}</div>` : ``}
      <div class="cardDesc"><b>Created:</b> ${new Date(o.createdAt).toLocaleString()}</div>
      <div class="hr"></div>
      <div class="note">Note: This tracking is saved in your browser. For real server tracking later, we can connect a free CMS.</div>
    `;
  });
}

/* -------------------------
   Admin (local)
--------------------------*/
function renderAdmin(){
  const enter = document.getElementById("adminEnter");
  const reset = document.getElementById("adminReset");
  const listEl = document.getElementById("adminList");
  const save = document.getElementById("adminSave");
  const add = document.getElementById("adminAdd");
  const pin = document.getElementById("adminPin");
  if(!enter || !reset || !listEl || !save || !add || !pin) return;

  let unlocked = false;
  let data = JSON.parse(JSON.stringify(window.YM_PRODUCTS || []));

  function row(p,i){
    return `
      <div class="cartItem" style="align-items:flex-start">
        <div style="min-width:0; flex:1">
          <div class="cartName">#${i+1} • ${p.id}</div>
          <div class="heroRow" style="margin-top:10px">
            <input class="input" data-k="name" data-i="${i}" value="${p.name||""}" placeholder="Name"/>
            <input class="input" data-k="price" data-i="${i}" value="${p.price||0}" placeholder="Price"/>
            <input class="input" data-k="stock" data-i="${i}" value="${p.stock??0}" placeholder="Stock"/>
          </div>
          <div class="heroRow" style="margin-top:10px">
            <input class="input" data-k="category" data-i="${i}" value="${p.category||""}" placeholder="Category"/>
            <input class="input" data-k="tag" data-i="${i}" value="${p.tag||""}" placeholder="Tag"/>
          </div>
          <div class="heroRow" style="margin-top:10px">
            <input class="input" style="width:100%" data-k="img0" data-i="${i}" value="${(p.images&&p.images[0])||""}" placeholder="Main image path (assets/...)"/>
          </div>
          <div class="note">Tip: keep image inside /assets and use path like: assets/cartridge.jpg</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:10px">
          <button class="btn" data-del="${i}">Delete</button>
        </div>
      </div>
    `;
  }

  function render(){
    listEl.innerHTML = data.map((p,i)=>row(p,i)).join("");
    listEl.querySelectorAll("[data-k]").forEach(inp=>{
      inp.addEventListener("input", ()=>{
        const i = Number(inp.dataset.i);
        const k = inp.dataset.k;
        if(k==="price" || k==="stock") data[i][k] = Number(inp.value||0);
        else if(k==="img0"){
          data[i].images = [inp.value, (data[i].images && data[i].images[1]) ? data[i].images[1] : inp.value];
        } else data[i][k] = inp.value;
      });
    });
    listEl.querySelectorAll("[data-del]").forEach(b=>{
      b.addEventListener("click", ()=>{
        data.splice(Number(b.dataset.del),1);
        render();
      });
    });
  }

  enter.addEventListener("click", ()=>{
    const v = (pin.value||"").trim();
    if(v !== "1234"){
      toast("Wrong PIN");
      return;
    }
    unlocked = true;
    toast("Admin unlocked");
    render();
  });

  reset.addEventListener("click", ()=>{
    localStorage.removeItem("ym_products_admin_v1");
    toast("Reset done — reload page");
  });

  add.addEventListener("click", ()=>{
    if(!unlocked){ toast("Enter PIN first"); return; }
    data.push({id:"new-"+Date.now(), name:"New Product", category:"Solutions", price:0, stock:0, short:"", details:[""], tag:"New", images:["assets/solution-placeholder.svg"]});
    render();
  });

  save.addEventListener("click", ()=>{
    if(!unlocked){ toast("Enter PIN first"); return; }
    localStorage.setItem("ym_products_admin_v1", JSON.stringify(data));
    toast("Saved ✓ Refresh site");
  });
}

/* -------------------------
   Social proof notifications (fake but common)
--------------------------*/
function setupNotifications(){
  const box = document.getElementById("notify");
  const txt = document.getElementById("notifyText");
  if(!box || !txt) return;

  const names = ["Ahmed","Mona","Omar","Sara","Youssef","Hana"];
  const cities = ["Cairo","Giza","Alexandria","Mansoura","Tanta","Aswan"];
  setInterval(()=>{
    const n = names[Math.floor(Math.random()*names.length)];
    const c = cities[Math.floor(Math.random()*cities.length)];
    txt.textContent = `${n} from ${c} just placed an order.`;
    box.classList.add("show");
    setTimeout(()=>box.classList.remove("show"), 3500);
  }, 28000);
}

/* -------------------------
   Chat assistant (simple keyword bot)
--------------------------*/
function setupChat(){
  const btn = document.getElementById("chatBtn");
  const chat = document.getElementById("chat");
  const close = document.getElementById("chatClose");
  const body = document.getElementById("chatBody");
  const input = document.getElementById("chatInput");
  const send = document.getElementById("chatSend");
  if(!btn || !chat || !close || !body || !input || !send) return;

  const say = (text, who)=>{
    const div = document.createElement("div");
    div.className = `bubble ${who}`;
    div.textContent = text;
    body.appendChild(div);
    body.scrollTop = body.scrollHeight;
  };

  const answer = (q)=>{
    const t = q.toLowerCase();
    if(t.includes("price") || t.includes("cost") || t.includes("سعر")){
      return "Prices are shown on the product cards. Add to cart and checkout on WhatsApp for a full invoice.";
    }
    if(t.includes("delivery") || t.includes("ship") || t.includes("توصيل")){
      return "We deliver all over Egypt 🇪🇬. Delivery cost depends on your city — choose your city in the cart for an estimate, then confirm on WhatsApp.";
    }
    if(t.includes("compat") || t.includes("fits") || t.includes("vest") || t.includes("مقاس")){
      return "For cartridge compatibility: send your airbag vest model + a clear photo on WhatsApp. We confirm before shipping.";
    }
    if(t.includes("solutions") || t.includes("saline") || t.includes("ringer") || t.includes("محلول")){
      return "Solutions are available (Saline, Ringer, Ringer Lactate). Confirm sizes and availability on WhatsApp. Use under professional guidance.";
    }
    return "I can help with compatibility, delivery, prices, and ordering. Try: “Does this cartridge fit my vest?”";
  };

  btn.addEventListener("click", ()=>{
    chat.classList.toggle("open");
    if(body.childElementCount===0){
      say("Hi 👋 I’m YM Assistant. How can I help you today?", "bot");
    }
  });
  close.addEventListener("click", ()=>chat.classList.remove("open"));

  const sendMsg = ()=>{
    const q = (input.value||"").trim();
    if(!q) return;
    say(q, "me");
    input.value="";
    setTimeout(()=>say(answer(q), "bot"), 250);
  };

  send.addEventListener("click", sendMsg);
  input.addEventListener("keydown", (e)=>{ if(e.key==="Enter") sendMsg(); });
}

/* -------------------------
   QR page
--------------------------*/
function renderQR(){
  const t = document.getElementById("qrText");
  const img = document.getElementById("qrImg");
  const btn = document.getElementById("qrGen");
  if(!t || !img || !btn) return;

  const set = ()=>{
    const url = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(t.value)}`;
    img.src = url;
  };
  btn.addEventListener("click", set);
  set();
}

document.addEventListener("DOMContentLoaded", ()=>{
  setActiveNav();
  setCartBadge();
  injectSocialAndButtons();
  setupLangTheme();
  setupNotifications();
  setupChat();
  setupCookie();
  setupAccordion();
  pageFadeIn();

  document.getElementById("cartOpen")?.addEventListener("click", ()=>{ openCart(); renderCart(); });
  document.getElementById("cartClose")?.addEventListener("click", closeCart);
  document.getElementById("cartClear")?.addEventListener("click", clearCart);
  document.getElementById("cartCheckout")?.addEventListener("click", ()=>{ whatsappCheckout(); });

  // Delivery estimator
  const citySel = document.getElementById('custCity');
  const paySel = document.getElementById('custPay');
  const info = document.getElementById('deliveryInfo');
  const upd = ()=>{
    if(!info) return;
    const city = citySel?.value || '';
    const price = city ? deliveryPrice(city) : 0;
    const time = city ? deliveryTime(city) : 'To be confirmed';
    const pay = paySel?.value || 'Choose payment method';
    info.textContent = city ? `Estimated delivery: ${time} • Delivery: ${price?('EGP '+price):'To be confirmed'} • Payment: ${pay}` : 'Delivery: choose a city to see time & price estimate.';
  };
  citySel?.addEventListener('change', upd);
  paySel?.addEventListener('change', upd);
  upd();

  if(document.getElementById("shopGrid")) renderShop();
  if(document.getElementById("catGrid")) renderCategories();
  if(document.getElementById("productWrap")) renderProduct();
  if(document.getElementById("cmpGrid")) renderCompare();
  if(document.getElementById("trackResult")) renderTracking();
  if(document.getElementById("adminList")) renderAdmin();
  if(document.getElementById("qrImg")) renderQR();

  renderCart();
});
