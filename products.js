// Default products. You can edit products in admin.html (stored locally in your browser).
window.YM_DEFAULT_PRODUCTS = [
  {
    id: "cartridge",
    name: "Airbag Vest Cartridge",
    category: "Airbag",
    price: 1500,
    stock: 25,
    short: "Compatibility check before shipping • Solid build • Delivery all over Egypt.",
    details: [
      "Send your vest model/photo on WhatsApp to confirm compatibility.",
      "High pressure cartridge for airbag vests.",
      "Delivery all over Egypt 🇪🇬",
      "Support via WhatsApp."
    ],
    tag: "Best Seller",
    images: ["assets/cartridge.jpg","assets/cartridge-thumb.jpg"]
  },
  {
    id: "saline",
    name: "Saline Solution (0.9%)",
    category: "Solutions",
    price: 550,
    stock: 40,
    short: "Sterile solution • Reliable supply • Fast confirmation.",
    details: [
      "Use under professional guidance.",
      "Available sizes may vary.",
      "Delivery all over Egypt 🇪🇬"
    ],
    tag: "Solutions",
    images: ["assets/saline.jpg","assets/saline-thumb.jpg"]
  },
  {
    id: "ringer",
    name: "Ringer Solution",
    category: "Solutions",
    price: 550,
    stock: 35,
    short: "Electrolyte support • Medical grade • Fast reply.",
    details: [
      "Use under professional guidance.",
      "Available sizes may vary.",
      "Delivery all over Egypt 🇪🇬"
    ],
    tag: "Solutions",
    images: ["assets/ringer.jpg","assets/ringer-thumb.jpg"]
  },
  {
    id: "lactate",
    name: "Ringer Lactate",
    category: "Solutions",
    price: 550,
    stock: 30,
    short: "Professional fluid solution • Fast confirmation.",
    details: [
      "Use under professional guidance.",
      "Available sizes may vary.",
      "Delivery all over Egypt 🇪🇬"
    ],
    tag: "Solutions",
    images: ["assets/lactate.jpg","assets/lactate-thumb.jpg"]
  }
];

window.YM_BRAND = "YM Equestrian";
window.YM_WA_NUMBER = "201113336454";

window.YM_INSTAGRAM = "https://www.instagram.com/ym_equestrain/?hl=en";
window.YM_LINKTREE = "https://l.instagram.com/?u=https%3A%2F%2Flinktr.ee%2FYM_Equestrian%3Futm_source%3Dig%26utm_medium%3Dsocial%26utm_content%3Dlink_in_bio%26fbclid%3DPAZXh0bgNhZW0CMTEAc3J0YwZhcHBfaWQMMjU2MjgxMDQwNTU4AAGnXwsXvk3UYDbzUr5cf-lVgI0dWDQUFwbWMxSUMzHzsLAfb-3h7dpWFecW9hM_aem_vYYM2A42RPRfqfUSlIfdCg&e=AT3fsI6C1kLm8F0xdOXnCrmm__z9PfR9GbbLj_OriEsFdFQcx9-CrauWJPPSgIyUHCmu8oAEFuq7AAXMkBkA04vAMIZKEpz8QLiuMRuBo6oAj9UPo1JdFCJbyQ";
window.YM_FACEBOOK = "https://www.facebook.com/694577973744658?ref=PROFILE_EDIT_xav_ig_profile_page_web";

// Load edited products (admin panel) if available
(function(){
  try{
    const saved = localStorage.getItem("ym_products_admin_v1");
    if(saved){
      const parsed = JSON.parse(saved);
      if(Array.isArray(parsed) && parsed.length) {
        window.YM_PRODUCTS = parsed;
        return;
      }
    }
  }catch(e){}
  window.YM_PRODUCTS = window.YM_DEFAULT_PRODUCTS;
})();
