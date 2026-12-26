"use strict";
const app = document.querySelector("#app"),
  pop = document.querySelector("#pop"),
  notice = document.querySelector("#notice");
const storage = "joka-retail-v1",
  $ = (s) => document.querySelector(s);
let db = initialState(),
  toastTimer,
  slide = 0,
  query = "",
  sort = "default",
  chosen,
  selectedSize,
  selectedColor,
  detailImage = 0,
  addingPhoto;
try {
  db = JSON.parse(localStorage.getItem(storage)) || db;
} catch {}
const ar = () => db.lang === "ar",
  t = (a, b) => (ar() ? a : b),
  tr = (pair) => pair[ar() ? 0 : 1];
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const nameOf = (p) => esc(t(p.ar, p.en));
const money = (x) =>
  "<bdi>" +
  Number(x).toLocaleString("en-US") +
  " " +
  t("ج.م", "EGP") +
  "</bdi>";
const price = (p) => Math.round((p.price * (100 - p.discount)) / 100);
const item = (id) => db.items.find((p) => p.id === +id);
const picture = (path) => window.JOKA_BUNDLE?.[path] || path;
const img = (id) =>
  typeof id === "number" ? picture("assets/img/" + id + ".jpg") : picture(id);
const icons = {
  bag: '<path d="M4 7h16l1 14H3L4 7Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/>',
  heart:
    '<path d="M12 21 3.6 12.6C-2 6.4 5.5-1 12 5.8 18.5-1 26 6.4 20.4 12.6Z"/>',
  search: '<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16 16 5 5"/>',
  menu: '<path d="M2 5h20M2 12h20M2 19h20"/>',
  left: '<path d="M22 12H2m8-8-8 8 8 8"/>',
  right: '<path d="M2 12h20m-8-8 8 8-8 8"/>',
  x: '<path d="m5 5 14 14M19 5 5 19"/>',
  dash: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  truck:
    '<path d="M2 17V5h12v12H8m6-9h4l4 5v4h-2m-6 0h2M2 17h2"/><circle cx="6" cy="17" r="2"/><circle cx="18" cy="17" r="2"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  filter:
    '<path d="M3 7h7m4 0h7M3 17h3m4 0h11"/><circle cx="12" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
};
function icon(k) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.55">' +
    icons[k] +
    "</svg>"
  );
}
const arrow = () => icon(t("left", "right"));
const btn = (action, label, inner, cls = "") =>
  '<button type="button" class="' +
  cls +
  '" data-action="' +
  action +
  '" aria-label="' +
  esc(label) +
  '">' +
  inner +
  "</button>";
const link = (hash, label, cls = "") =>
  '<a href="#' + hash + '" class="' + cls + '">' + label + "</a>";
const mainBtn = (action, label) =>
  btn(action, label, label + arrow(), "primary");
function showToast(msg) {
  clearTimeout(toastTimer);
  notice.textContent = msg;
  notice.classList.add("show");
  toastTimer = setTimeout(() => notice.classList.remove("show"), 3000);
}
function save() {
  try {
    localStorage.setItem(storage, JSON.stringify(db));
  } catch {
    showToast(
      t(
        "التعديلات مؤقتة. مساحة التخزين غير متاحة.",
        "Storage unavailable. Changes are temporary.",
      ),
    );
  }
}
const demo = () => t("نسخة تجريبية", "Demo store");
const disclaimer = () =>
  t(
    "عرض تجريبي فقط. الأسعار والمخزون والشحن بيانات افتراضية، ولا تُرسل أي طلبات حقيقية.",
    "Demo only. Prices, stock and shipping are examples. No real orders are sent.",
  );
const cities = [
  ["القاهرة", "Cairo"],
  ["الجيزة", "Giza"],
  ["الإسكندرية", "Alexandria"],
  ["محافظة أخرى", "Other governorate"],
];
const logo = () =>
  '<span class="logo" dir="ltr">JOKA<svg viewBox="0 0 135 60" aria-hidden="true"><g fill="none" stroke="currentColor"><path d="M30 42C35 76 82 37 97 10M89 21Q107 12 116 21"/><path d="M91 18Q78 10 86 2Q94 8 91 18M95 13Q94 4 108 1Q105 10 95 13M97 17Q108 10 115 21Q106 24 97 17Z" fill="currentColor"/></g></svg><small>CASUAL WEAR</small></span>';
const count = () => db.cart.reduce((a, l) => a + l.qty, 0);
function nav() {
  const links =
    link("shop", t("تسوّقي الكل", "Shop all")) +
    link("shop/1", tr(categories[1])) +
    link("shop/2", tr(categories[2])) +
    link("about", t("عن جوكا", "Our story"));
  return (
    '<div class="bar"><div>' +
    icon("truck") +
    t("شحن مجاني للطلبات من ", "Free shipping from ") +
    money(db.threshold) +
    "</div>" +
    link("admin", icon("dash") + t("لوحة التحكم", "Admin") + " · " + demo()) +
    "</div><header><nav>" +
    links +
    "</nav>" +
    btn("menu", "Menu", icon("menu"), "menu") +
    link("home", logo(), "brand") +
    '<div class="tools">' +
    btn(
      "bag",
      t("السلة", "Bag"),
      icon("bag") + '<span id="count">' + count() + "</span>",
      "bag",
    ) +
    link(
      "saved",
      icon("heart") + '<span class="sr">' + t("المفضلة", "Saved") + "</span>",
      "saved",
    ) +
    btn("search", t("بحث", "Search"), icon("search")) +
    btn("lang", "Language", t("EN", "عربي"), "lang") +
    "</div></header>"
  );
}
function footer() {
  return (
    '<footer><div class="foot"><a href="#home"><img class="seal" src="' +
    picture("assets/img/joka.jpg") +
    '" alt="Joka Casual Wear"></a><div><b>' +
    t("جوكا للملابس الحريمي", "JOKA Casual Wear") +
    "</b><p>" +
    t("من شبرا، القاهرة", "From Shubra, Cairo") +
    "</p></div><div>" +
    link("about", t("حكايتنا", "Our story")) +
    link("shipping", t("الشحن والاستبدال", "Shipping & exchanges")) +
    '</div><div><a href="https://www.facebook.com/joka.casual.wear/" rel="noopener" target="_blank">Facebook ↗</a>' +
    link("admin", t("لوحة التحكم التجريبية", "Demo dashboard")) +
    '</div></div><div class="fine">' +
    disclaimer() +
    "</div></footer>"
  );
}
function hero() {
  const slides = [
    [
      t("مجموعة الموسم", "The seasonal edit"),
      t("أناقة تشبهك", "Simply you."),
      t(
        "قصّات مريحة وتفاصيل ناعمة، صُنعت في القاهرة.",
        "Relaxed shapes and soft details, made in Cairo.",
      ),
      "assets/img/campaign.webp",
      "shop",
    ],
    [
      t("تشكيلة الفساتين", "The dress edit"),
      t("تفاصيل ناعمة", "In bloom."),
      t(
        "من النقشات الهادية للألوان الجريئة.",
        "Soft prints and bold colours for sunny days.",
      ),
      img(17),
      "shop/1",
    ],
    [
      t("قمصان جوكا", "The shirt edit"),
      t("على ذوقكِ", "Your way."),
      t(
        "قميص واحد، بأكتر من طريقة للتنسيق.",
        "Easy shirts for the way you dress.",
      ),
      img(16),
      "shop/2",
    ],
  ];
  const [over, title, para, photo, target] = slides[slide];
  return (
    '<section class="hero slide' +
    slide +
    '"><img fetchpriority="high" src="' +
    picture(photo) +
    '" alt=""><div class="heroText"><div class="eyebrow">' +
    over +
    "</div><h1>" +
    title +
    "</h1><p>" +
    para +
    "</p>" +
    link(target, t("تسوّقي الآن", "Shop now") + arrow(), "primary") +
    '</div><div class="slider" dir="ltr">' +
    btn("prev", t("السابق", "Previous"), icon("left")) +
    "<span>0" +
    (slide + 1) +
    '</span><i><i style="width:' +
    ((slide + 1) * 100) / 3 +
    '%"></i></i><span>03</span>' +
    btn("next", t("التالي", "Next"), icon("right")) +
    "</div></section>"
  );
}
const prices = (p) =>
  '<span class="prices">' +
  money(price(p)) +
  (p.discount ? "<del>" + money(p.price) + "</del>" : "") +
  "</span>";
const saved = (id) => db.favorites.includes(+id);
function heart(id) {
  return btn(
    "fav:" + id,
    t("المفضلة", "Favorite"),
    icon("heart"),
    "heart " + (saved(id) ? "loved" : ""),
  );
}
function card(p) {
  return (
    '<article class="card" data-item="' +
    p.id +
    '"><div class="thumb"><a href="#product/' +
    p.id +
    '"><img loading="lazy" src="' +
    img(p.variants[0][1]) +
    '" alt="' +
    nameOf(p) +
    '"></a>' +
    heart(p.id) +
    (!p.stock
      ? "<small>" + t("نفدت الكمية", "Sold out") + "</small>"
      : p.discount
        ? '<small dir="ltr">−' + p.discount + "%</small>"
        : "") +
    btn(
      "quick:" + p.id,
      t("اختيار المقاس", "Choose size"),
      icon("plus"),
      "quick",
    ) +
    '</div><div class="caption">' +
    link("product/" + p.id, nameOf(p)) +
    prices(p) +
    '</div><div class="swatches">' +
    p.variants
      .map(([color, photo], i) =>
        btn(
          "swatch:" + p.id + ":" + i,
          tr(colors[color]),
          '<i style="background:' + colors[color][2] + '"></i>',
          !i ? "on" : "",
        ),
      )
      .join("") +
    "</div></article>"
  );
}
function grid(items) {
  return items.length
    ? '<div class="grid">' + items.map(card).join("") + "</div>"
    : '<div class="empty">' +
        t("مفيش قطع هنا حاليًا.", "No pieces here yet.") +
        "<br>" +
        link("shop", t("كل المنتجات", "Browse all"), "under") +
        "</div>";
}
function home() {
  return (
    hero() +
    '<section class="wrap"><div class="title"><h2>' +
    t("وصل حديثًا", "New arrivals") +
    "</h2>" +
    link("shop", t("عرض الكل", "View all") + arrow(), "under") +
    "</div>" +
    grid(db.items.slice(0, 4)) +
    '</section><section class="edits">' +
    [1, 2, 3]
      .map((c, i) =>
        link(
          "shop/" + c,
          '<img loading="lazy" src="' +
            img([23, 29, 38][i]) +
            '" alt=""><span>' +
            tr(categories[c]) +
            arrow() +
            "</span>",
        ),
      )
      .join("") +
    '</section><section class="wrap"><div class="title"><h2>' +
    t("اختيارات جوكا", "The JOKA edit") +
    "</h2>" +
    link("shop/4", tr(categories[4]) + arrow(), "under") +
    "</div>" +
    grid(db.items.slice(4, 8)) +
    link("shop", t("كل المنتجات", "Shop all") + arrow(), "primary center") +
    "</section>"
  );
}
function shop(cat = 0, favs = false) {
  const list = db.items.filter((p) =>
    favs
      ? saved(p.id)
      : (!cat || p.cat === cat) &&
        [p.ar, p.en]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
  );
  if (sort === "low") list.sort((a, b) => price(a) - price(b));
  if (sort === "high") list.sort((a, b) => price(b) - price(a));
  return (
    '<section class="wrap catalog"><h1>' +
    (favs
      ? t("المفضلة", "Favorites")
      : query
        ? t("نتائج البحث عن ", "Results for ") + esc(query)
        : t("تسوّقي المجموعة", "Shop collection")) +
    '</h1><div class="filter">' +
    (!favs
      ? "<div>" +
        categories
          .map((c, i) => link("shop/" + i, tr(c), cat === i ? "active" : ""))
          .join("") +
        "</div>"
      : "") +
    "<label>" +
    icon("filter") +
    '<select id="sort" aria-label="' +
    t("ترتيب", "Sort") +
    '">' +
    [
      ["default", t("الترتيب الأصلي", "Featured")],
      ["low", t("السعر من الأقل", "Lowest price")],
      ["high", t("السعر من الأعلى", "Highest price")],
    ]
      .map(
        ([v, k]) =>
          '<option value="' +
          v +
          '" ' +
          (v === sort ? "selected" : "") +
          ">" +
          k +
          "</option>",
      )
      .join("") +
    "</select></label></div>" +
    grid(list) +
    "</section>"
  );
}
function product(p, quick = false) {
  const v = p.variants[selectedColor] || p.variants[0];
  return (
    '<div class="product ' +
    (quick ? "compact" : "") +
    '"><div class="gallery"><img class="focus" src="' +
    img(v[1 + detailImage]) +
    '" alt="' +
    nameOf(p) +
    '">' +
    (v.length > 2
      ? v
          .slice(1)
          .map((n, i) =>
            btn(
              "photo:" + i,
              String(i + 1),
              '<img src="' + img(n) + '" alt="">',
              i === detailImage ? "on" : "",
            ),
          )
          .join("")
      : "") +
    '</div><section><div class="title"><h1>' +
    nameOf(p) +
    "</h1>" +
    heart(p.id) +
    "</div>" +
    prices(p) +
    "<p>" +
    esc(t(p.desc, p.detail)) +
    '</p><div class="label">' +
    t("اللون", "Colour") +
    " — " +
    tr(colors[v[0]]) +
    '</div><div class="swatches">' +
    p.variants
      .map(([c], i) =>
        btn(
          "color:" + i,
          tr(colors[c]),
          '<i style="background:' + colors[c][2] + '"></i>',
          i === selectedColor ? "on" : "",
        ),
      )
      .join("") +
    '</div><div class="label">' +
    t("اختاري المقاس", "Select size") +
    '</div><div class="sizes" dir="ltr">' +
    p.sizes
      .map((s) => btn("size:" + s, s, s, selectedSize === s ? "on" : ""))
      .join("") +
    '</div><p class="error" role="alert"></p>' +
    (p.stock
      ? mainBtn("add", t("أضيفي للسلة", "Add to bag"))
      : t("نفدت الكمية", "Sold out")) +
    "<details><summary>" +
    t("دليل المقاسات", "Size guide") +
    "</summary><p>" +
    t(
      "محيط الصدر / الوسط / الأرداف بالسنتيمتر، مقاسات تقريبية للتجربة.",
      "Bust / waist / hips in cm, illustrative only.",
    ) +
    '</p><p dir="ltr">S　86 / 68 / 92<br>M　92 / 74 / 98<br>L　98 / 80 / 104<br>XL　104 / 86 / 110<br>XXL　110 / 92 / 116</p></details><details><summary>' +
    t("الشحن والدفع", "Delivery & payment") +
    "</summary>" +
    shipping() +
    "</details></section></div>"
  );
}
function shipping() {
  return (
    "<p>" +
    t(
      "الدفع عند الاستلام. تكلفة الشحن داخل مصر ",
      "Cash on delivery. Delivery in Egypt costs ",
    ) +
    money(db.shipping) +
    t("، ومجانًا للطلبات من ", " and is free from ") +
    money(db.threshold) +
    ".</p><p>" +
    disclaimer() +
    "</p>"
  );
}
function info(about) {
  return (
    '<section class="info"><img src="' +
    picture("assets/img/" + (about ? "joka" : "16") + ".jpg") +
    '" class="' +
    (about ? "seal" : "") +
    '" alt="JOKA"><div><h1>' +
    (about
      ? t("حكاية جوكا", "About JOKA")
      : t("الشحن والاستبدال", "Shipping & exchanges")) +
    "</h1>" +
    (about
      ? "<p>" +
        t(
          "من شبرا في القاهرة، بنصنّع في جوكا ملابس حريمي كاجوال. جمعنالك هنا قمصان وفساتين وقطع يومية تقدري تختاري منها على ذوقك.",
          "JOKA makes women’s casualwear in Shubra, Cairo. Browse our shirts, dresses and easy everyday layers.",
        ) +
        "</p><p>" +
        t(
          "١٦ شارع البحيري، شبرا، القاهرة",
          "16 El Behairy St., Shubra, Cairo",
        ) +
        "</p>"
      : shipping() +
        "<p>" +
        t(
          "للاستفسار عن شروط الاستبدال الفعلية، تواصلي مع جوكا.",
          "Contact JOKA for current exchange terms.",
        ) +
        "</p>") +
    '<a class="under" target="_blank" href="https://www.facebook.com/joka.casual.wear/" rel="noopener">' +
    t("جوكا على فيسبوك", "JOKA on Facebook") +
    " ↗</a></div></section>"
  );
}
function dialog(content, cls = "drawer") {
  pop.className = cls;
  pop.innerHTML =
    btn("close", t("إغلاق", "Close"), icon("x"), "close") + content;
  if (!pop.open) pop.showModal();
  pop.scrollTop = 0;
}
function lineView(l, i, edit) {
  const p = item(l.id);
  const photo = p?.variants.find((v) => v[0] === l.color)?.[1] || l.photo;
  return (
    '<div class="line">' +
    (photo ? '<img src="' + img(photo) + '" alt="">' : "") +
    "<div><strong>" +
    nameOf(edit ? p : l) +
    "</strong><p>" +
    tr(colors[l.color]) +
    " · " +
    l.size +
    "</p>" +
    (edit
      ? '<div class="qty">' +
        btn("dec:" + i, "−", "−") +
        l.qty +
        btn("inc:" + i, "+", "+") +
        "</div>"
      : "× " + l.qty) +
    "</div><div>" +
    money((edit ? price(p) : l.unit) * l.qty) +
    (edit
      ? btn("remove:" + i, t("حذف", "Remove"), t("حذف", "Remove"), "remove")
      : "") +
    "</div></div>"
  );
}
const cartQty = (id) =>
  db.cart.filter((l) => l.id === id).reduce((n, l) => n + l.qty, 0);
function summary() {
  const subtotal = db.cart.reduce((n, l) => n + price(item(l.id)) * l.qty, 0),
    ship = subtotal >= db.threshold ? 0 : db.shipping;
  return {
    total: subtotal + ship,
    ship,
    html:
      '<div class="totals"><div>' +
      t("المنتجات", "Subtotal") +
      money(subtotal) +
      "</div><div>" +
      t("التوصيل", "Delivery") +
      money(ship) +
      "</div><div>" +
      t("الإجمالي", "Total") +
      money(subtotal + ship) +
      "</div></div>",
  };
}
function bag() {
  dialog(
    "<h2>" +
      t("سلة التسوق", "Shopping bag") +
      " (" +
      count() +
      ")</h2>" +
      (db.cart.length
        ? db.cart.map((l, i) => lineView(l, i, true)).join("") +
          summary().html +
          mainBtn("checkout", t("إتمام الطلب التجريبي", "Demo checkout"))
        : "<p>" +
          t("السلة فاضية حاليًا.", "Your bag is empty.") +
          "</p>" +
          link("shop", t("تسوّقي الآن", "Browse the collection"), "primary")),
  );
}
const options = (list, current) =>
  list
    .map(
      (s, i) =>
        '<option value="' +
        i +
        '" ' +
        (+current === i ? "selected" : "") +
        ">" +
        tr(s) +
        "</option>",
    )
    .join("");
function checkout() {
  dialog(
    "<h2>" +
      t("إتمام الطلب", "Checkout") +
      '</h2><p class="banner">' +
      disclaimer() +
      '</p><form id="checkout"><label>' +
      t("الاسم التجريبي", "Demo name") +
      '<input readonly value="' +
      t("عميلة تجريبية", "Demo customer") +
      '"></label><label>' +
      t("المحافظة", "Governorate") +
      '<select name="city">' +
      options(cities, 0) +
      "</select></label><label>" +
      t("عنوان تجريبي", "Sample address") +
      '<input readonly value="' +
      t("١٢ شارع المثال", "12 Example Street") +
      '"></label><p>' +
      t("طريقة الدفع — عند الاستلام", "Payment — Cash on delivery") +
      "</p>" +
      db.cart
        .map((l) =>
          lineView(
            {
              ...l,
              ...{
                ar: item(l.id).ar,
                en: item(l.id).en,
                unit: price(item(l.id)),
              },
            },
            0,
            false,
          ),
        )
        .join("") +
      summary().html +
      '<button class="primary">' +
      t("تأكيد الطلب التجريبي", "Place demo order") +
      arrow() +
      "</button></form>",
  );
}
function submitOrder(city) {
  if (
    !db.cart.length ||
    db.cart.some((l) => !item(l.id) || cartQty(l.id) > item(l.id).stock)
  )
    return bag();
  const { total, ship } = summary();
  const lines = db.cart.map((l) => {
    const p = item(l.id);
    p.stock -= l.qty;
    return { ...l, en: p.en, ar: p.ar, unit: price(p) };
  });
  const ref = "J-" + (1001 + db.orders.length);
  db.orders.unshift({ ref, lines, city, total, ship, status: 0 });
  db.cart = [];
  save();
  render();
  dialog(
    "<h2>" +
      t("تم تسجيل طلب تجريبي", "Demo order created") +
      '</h2><h3 dir="ltr">' +
      ref +
      "</h3><p>" +
      t(
        "الطلب محفوظ في المتصفح ده فقط. مفيش شحنة أو دفع حقيقي.",
        "Saved in this browser only. No shipping or payment will take place.",
      ) +
      "</p>" +
      link(
        "admin/orders",
        t("عرض الطلب في لوحة التحكم", "View in dashboard"),
        "primary",
      ),
  );
}
const adminLabels = [
  ["نظرة عامة", "Overview"],
  ["المنتجات", "Products"],
  ["الطلبات", "Orders"],
  ["إعدادات المتجر", "Store settings"],
];
function dashboard(tab) {
  const keys = ["overview", "items", "orders", "settings"];
  const active = Math.max(0, keys.indexOf(tab));
  let content = "";
  const orders = db.orders;
  const orderList = (list) =>
    '<div class="panel">' +
    list
      .map(
        (o, i) =>
          '<button class="row" data-action="order:' +
          i +
          '"><b dir="ltr">' +
          o.ref +
          "</b><span>" +
          tr(cities[o.city]) +
          "</span>" +
          money(o.total) +
          '<span class="badge status' +
          o.status +
          '">' +
          tr(statuses[o.status]) +
          "</span>" +
          arrow() +
          "</button>",
      )
      .join("") +
    "</div>";
  if (active === 0) {
    const metrics = [
      [t("طلبات جديدة", "New orders"), orders.filter((o) => !o.status).length],
      [
        t("قيمة الطلبات المسلّمة", "Delivered sales"),
        money(
          orders.filter((o) => o.status === 3).reduce((n, o) => n + o.total, 0),
        ),
      ],
      [t("عدد المنتجات", "Products"), db.items.length],
      [
        t("مخزون أقل من ٥ قطع", "Low stock (<5)"),
        db.items.filter((p) => p.stock < 5).length,
      ],
    ];
    content =
      '<div class="metrics">' +
      metrics
        .map(
          ([key, val]) => "<div>" + key + "<strong>" + val + "</strong></div>",
        )
        .join("") +
      '</div><div class="title"><h3>' +
      t("أحدث الطلبات", "Recent orders") +
      "</h3>" +
      link("admin/orders", t("كل الطلبات", "All orders"), "under") +
      "</div>" +
      orderList(orders.slice(0, 5));
  } else if (active === 1) {
    content =
      '<div class="title"><h3>' +
      db.items.length +
      " " +
      t("منتج", "products") +
      "</h3>" +
      mainBtn("new", t("إضافة منتج", "Add product")) +
      '</div><div class="panel">' +
      db.items
        .map(
          (p) =>
            '<button class="row inventory" data-action="edit:' +
            p.id +
            '"><img src="' +
            img(p.variants[0][1]) +
            '" alt=""><strong>' +
            nameOf(p) +
            "</strong>" +
            prices(p) +
            "<span>" +
            p.stock +
            " " +
            t("قطعة", "units") +
            '</span><span class="under">' +
            t("تعديل", "Edit") +
            "</span></button>",
        )
        .join("") +
      "</div>";
  } else if (active === 2) content = orderList(orders);
  else
    content =
      '<form class="panel settings" id="settings">' +
      field(
        "shipping",
        t("مصاريف الشحن بالجنيه", "Delivery fee in EGP"),
        db.shipping,
        "number",
      ) +
      field(
        "threshold",
        t("حد الشحن المجاني بالجنيه", "Free shipping from (EGP)"),
        db.threshold,
        "number",
      ) +
      '<button class="primary">' +
      t("حفظ", "Save") +
      "</button></form>";
  return (
    '<div class="dashboard"><div class="dashTop"><img class="seal" src="' +
    picture("assets/img/joka.jpg") +
    '" alt="JOKA"><b>' +
    t("لوحة التحكم", "Dashboard") +
    "</b>" +
    btn("lang", "Language", t("EN", "عربي")) +
    link("home", t("عرض المتجر", "View store") + arrow(), "under") +
    '</div><main class="dashBody"><p class="banner">' +
    t(
      "لوحة تجريبية — كل التغييرات والطلبات محفوظة في المتصفح ده فقط.",
      "Demo dashboard — all edits and orders stay in this browser.",
    ) +
    '</p><div class="tabs">' +
    keys
      .map((k, i) =>
        link("admin/" + k, tr(adminLabels[i]), active === i ? "active" : ""),
      )
      .join("") +
    "</div><h2>" +
    tr(adminLabels[active]) +
    "</h2>" +
    content +
    btn(
      "reset",
      t("إعادة ضبط البيانات التجريبية", "Reset demo data"),
      t("إعادة ضبط البيانات التجريبية", "Reset demo data"),
      "reset",
    ) +
    "</main></div>"
  );
}
function order(i) {
  const o = db.orders[i];
  dialog(
    "<h2>" +
      t("طلب تجريبي", "Demo order") +
      " <bdi>" +
      o.ref +
      "</bdi></h2><p>" +
      tr(cities[o.city]) +
      " · " +
      t("الدفع عند الاستلام", "Cash on delivery") +
      "</p>" +
      o.lines.map((l) => lineView(l, 0, false)).join("") +
      "<p>" +
      t("الشحن", "Shipping") +
      " " +
      money(o.ship) +
      "</p><h3>" +
      t("الإجمالي", "Total") +
      " " +
      money(o.total) +
      "</h3>" +
      (o.status >= 3
        ? tr(statuses[o.status])
        : '<form id="status" data-i="' +
          i +
          '"><label>' +
          t("حالة الطلب", "Order status") +
          '<select name="status">' +
          options(statuses, o.status) +
          '</select></label><button class="primary">' +
          t("حفظ التغييرات", "Save changes") +
          "</button></form>"),
  );
}
const field = (key, label, value = "", type = "text", max = 100000) =>
  "<label>" +
  label +
  '<input name="' +
  key +
  '" value="' +
  esc(value) +
  '" type="' +
  type +
  '" required ' +
  (type === "number"
    ? 'min="' + (key === "price" ? 1 : 0) + '" max="' + max + '" step="1"'
    : 'maxlength="120" pattern=".*\\S.*"') +
  "></label>";
function editor(p) {
  addingPhoto = null;
  dialog(
    "<h2>" +
      (p ? t("تعديل المنتج", "Edit product") : t("منتج جديد", "New product")) +
      '</h2><form id="editor" data-id="' +
      (p?.id || 0) +
      '"><img id="preview" class="mini" alt="" src="' +
      img(p?.variants[0][1] || "assets/img/joka.jpg") +
      '"><label>' +
      t("صورة المنتج", "Product photo") +
      '<input type="file" accept="image/jpeg,image/webp,image/png" id="upload" ' +
      (!p ? "required" : "") +
      "></label>" +
      field("ar", t("الاسم بالعربي", "Arabic name"), p?.ar) +
      field("en", t("الاسم بالإنجليزي", "English name"), p?.en) +
      "<label>" +
      t("القسم", "Category") +
      '<select name="cat">' +
      categories
        .map((c, i) =>
          i
            ? '<option value="' +
              i +
              '" ' +
              (p?.cat === i ? "selected" : "") +
              ">" +
              tr(c) +
              "</option>"
            : "",
        )
        .join("") +
      '</select></label><div class="fields">' +
      field("price", t("السعر", "Price"), p?.price, "number") +
      field(
        "discount",
        t("خصم %", "Discount %"),
        p?.discount || 0,
        "number",
        95,
      ) +
      field("stock", t("المخزون", "Stock"), p?.stock ?? 10, "number") +
      "</div><label>" +
      t("الوصف بالعربي", "Arabic description") +
      '<textarea name="desc" maxlength="500">' +
      esc(p?.desc) +
      "</textarea></label><label>" +
      t("الوصف بالإنجليزي", "English description") +
      '<textarea name="detail" maxlength="500">' +
      esc(p?.detail) +
      "</textarea></label><label>" +
      t("لون الصورة الأساسية", "Main colour") +
      '<select name="color">' +
      Object.keys(colors)
        .map(
          (c) =>
            '<option value="' +
            c +
            '" ' +
            (p?.variants[0][0] === c ? "selected" : "") +
            ">" +
            tr(colors[c]) +
            "</option>",
        )
        .join("") +
      '</select></label><div class="fields" dir="ltr">' +
      sizes
        .map(
          (s) =>
            "<label>" +
            s +
            '<input type="checkbox" name="sizes" value="' +
            s +
            '" ' +
            ((p?.sizes || sizes).includes(s) ? "checked" : "") +
            "></label>",
        )
        .join("") +
      '</div><p class="error" role="alert"></p><button class="primary">' +
      t("حفظ المنتج", "Save product") +
      "</button>" +
      (p
        ? btn(
            "delete:" + p.id,
            "Delete",
            t("حذف المنتج", "Delete product"),
            "remove",
          )
        : "") +
      "</form>",
  );
}
function saveItem(form, data) {
  const id = +form.dataset.id,
    old = item(id),
    fit = data.getAll("sizes");
  if (!fit.length) {
    $(".error").textContent = t(
      "اختاري مقاس واحد على الأقل",
      "Choose at least one size",
    );
    return;
  }
  const obj = Object.fromEntries(data);
  const variants = old
    ? structuredClone(old.variants)
    : [[obj.color, addingPhoto]];
  if (variants.slice(1).some((v) => v[0] === obj.color)) {
    $(".error").textContent = t(
      "اللون موجود بالفعل",
      "That colour already exists",
    );
    return;
  }
  if (addingPhoto) variants[0] = [obj.color, addingPhoto];
  variants[0][0] = obj.color;
  const updated = {
    id: id || Date.now(),
    cat: +obj.cat,
    ar: obj.ar.trim(),
    en: obj.en.trim(),
    desc: obj.desc,
    detail: obj.detail,
    price: +obj.price,
    discount: +obj.discount,
    stock: +obj.stock,
    sizes: fit,
    variants,
  };
  if (old) {
    Object.assign(old, updated);
    db.cart = db.cart.filter(
      (l) =>
        l.id !== id ||
        (fit.includes(l.size) &&
          variants.some((v) => v[0] === l.color) &&
          cartQty(id) <= updated.stock),
    );
  } else db.items.unshift(updated);
  finish();
}
function finish() {
  pop.close();
  render();
  showToast(t("تم الحفظ في النسخة التجريبية", "Demo updated"));
  save();
}
function render() {
  document.documentElement.lang = db.lang;
  document.documentElement.dir = t("rtl", "ltr");
  const [route, id] = location.hash.slice(1).split("/");
  if (route === "admin") {
    app.innerHTML = dashboard(id);
    return;
  }
  let body;
  if (route === "shop") body = shop(categories[+id] ? +id : 0);
  else if (route === "search") body = shop();
  else if (route === "saved") body = shop(0, true);
  else if (route === "product" && item(id)) {
    chosen = item(id);
    selectedSize = "";
    selectedColor = chosen.variants[+location.hash.split("/")[2]]
      ? +location.hash.split("/")[2]
      : 0;
    detailImage = 0;
    body =
      '<section class="wrap"><div class="crumb">' +
      link("shop", t("المتجر", "Shop")) +
      " / " +
      link("shop/" + chosen.cat, tr(categories[chosen.cat])) +
      '</div><div id="pdp">' +
      product(chosen) +
      "</div><h2>" +
      t("قطع تانية ممكن تعجبك", "You may also like") +
      "</h2>" +
      grid(
        db.items
          .filter((p) => p.id !== chosen.id)
          .sort(
            (a, b) =>
              Number(b.cat === chosen.cat) - Number(a.cat === chosen.cat),
          )
          .slice(0, 4),
      ) +
      "</section>";
  } else if (["about", "shipping"].includes(route))
    body = info(route === "about");
  else body = home();
  app.innerHTML = nav() + "<main>" + body + "</main>" + footer();
}
function transition() {
  pop.close();
  if (location.hash !== "#search") query = "";
  render();
  window.scrollTo(0, 0);
}
function refreshProduct() {
  if (pop.open) {
    pop.innerHTML =
      btn("close", t("إغلاق", "Close"), icon("x"), "close") +
      product(chosen, true);
  } else $("#pdp").innerHTML = product(chosen);
}
function search() {
  dialog(
    "<h2>" +
      t("بحث", "Search") +
      '</h2><form id="find"><input autofocus type="search" aria-label="Search" name="q" placeholder="' +
      t("ابحثي باسم القطعة", "Search by name") +
      '" value="' +
      esc(query) +
      '"><button class="primary">' +
      t("عرض النتائج", "Show results") +
      '</button></form><div id="matches"></div>',
  );
  pop.querySelector("input").focus();
}
function confirmAction(key) {
  dialog(
    "<h2>" +
      t("تأكيد", "Confirm") +
      "</h2><p>" +
      (key === "wipe"
        ? t(
            "استرجاع الكتالوج الأصلي ومسح التغييرات المحلية؟",
            "Restore the initial catalog and clear local changes?",
          )
        : t(
            "حذف المنتج من النسخة التجريبية؟",
            "Remove this product from the demo?",
          )) +
      "</p>" +
      mainBtn(key, t("تأكيد", "Confirm")),
    "small",
  );
}
document.addEventListener("click", (e) => {
  const a = e.target.closest("a");
  if (a?.hash && a.origin === location.origin) {
    pop.close();
    if (a.hash === location.hash) transition();
    return;
  }
  if (e.target === pop) {
    const r = pop.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      pop.close();
  }
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const [action, arg, extra] = b.dataset.action.split(":"),
    id = +arg,
    p = item(id);
  switch (action) {
    case "lang":
      db.lang = t("en", "ar");
      save();
      render();
      break;
    case "close":
      pop.close();
      break;
    case "menu":
      dialog(
        '<h2>JOKA</h2><div class="mobilelinks">' +
          categories
            .map((c, i) => link("shop/" + i, tr(c) + arrow()))
            .join("") +
          link("saved", t("المفضلة", "Saved")) +
          link("about", t("عن جوكا", "Our story")) +
          link("admin", t("لوحة التحكم التجريبية", "Dashboard demo")) +
          btn("lang", t("English", "عربي"), t("English", "عربي")) +
          "</div>",
      );
      break;
    case "prev":
    case "next":
      slide = (slide + (action === "next" ? 1 : 2)) % 3;
      $(".hero").outerHTML = hero();
      break;
    case "search":
      search();
      break;
    case "fav":
      if (saved(id)) db.favorites = db.favorites.filter((n) => n !== id);
      else db.favorites.push(id);
      save();
      document
        .querySelectorAll('[data-action="fav:' + id + '"]')
        .forEach((x) => x.classList.toggle("loved", saved(id)));
      if (location.hash === "#saved") render();
      break;
    case "swatch": {
      const card = b.closest("article");
      card.dataset.col = extra;
      card.querySelector("img").src = img(p.variants[+extra][1]);
      card
        .querySelectorAll(".swatches button")
        .forEach((el) => el.classList.toggle("on", el === b));
      card
        .querySelectorAll("a")
        .forEach((el) => (el.href = "#product/" + id + "/" + extra));
      break;
    }
    case "quick":
      if ($("#pdp")) {
        location.hash =
          "product/" + id + "/" + (b.closest("article").dataset.col || 0);
        break;
      }
      chosen = p;
      selectedColor = +(b.closest("article").dataset.col || 0);
      selectedSize = "";
      detailImage = 0;
      dialog(product(p, true), "modal");
      break;
    case "color":
      selectedColor = id;
      detailImage = 0;
      refreshProduct();
      break;
    case "photo":
      detailImage = id;
      refreshProduct();
      break;
    case "size":
      selectedSize = arg;
      refreshProduct();
      break;
    case "add": {
      if (!selectedSize) {
        (pop.open ? pop : app).querySelector(".error").textContent = t(
          "اختاري المقاس الأول",
          "Select a size first",
        );
        return;
      }
      if (cartQty(chosen.id) >= chosen.stock) {
        (pop.open ? pop : app).querySelector(".error").textContent = t(
          "وصلتي لآخر كمية متاحة",
          "All available stock is in your bag",
        );
        return;
      }
      const color = chosen.variants[selectedColor][0],
        line = db.cart.find(
          (l) =>
            l.id === chosen.id && l.size === selectedSize && l.color === color,
        );
      if (line) line.qty++;
      else db.cart.push({ id: chosen.id, color, size: selectedSize, qty: 1 });
      save();
      $("#count").textContent = count();
      bag();
      break;
    }
    case "bag":
      bag();
      break;
    case "inc":
    case "dec":
    case "remove": {
      const l = db.cart[id];
      if (action === "inc" && cartQty(l.id) >= item(l.id).stock) {
        b.disabled = true;
        return;
      }
      l.qty += action === "inc" ? 1 : -1;
      if (!l.qty || action === "remove") db.cart.splice(id, 1);
      save();
      $("#count").textContent = count();
      bag();
      break;
    }
    case "checkout":
      checkout();
      break;
    case "order":
      order(id);
      break;
    case "new":
      editor();
      break;
    case "edit":
      editor(p);
      break;
    case "delete":
      confirmAction("drop:" + id);
      break;
    case "drop":
      db.items = db.items.filter((it) => it.id !== id);
      db.cart = db.cart.filter((l) => l.id !== id);
      db.favorites = db.favorites.filter((n) => n !== id);
      finish();
      break;
    case "reset":
      confirmAction("wipe");
      break;
    case "wipe":
      db = { ...initialState(), lang: db.lang };
      finish();
      break;
  }
  if (action === "lang" && pop.open) pop.close();
});
document.addEventListener("input", (e) => {
  if (e.target.name !== "q") return;
  const val = e.target.value.trim().toLowerCase();
  $("#matches").innerHTML = val
    ? db.items
        .filter((p) => (p.ar + " " + p.en).toLowerCase().includes(val))
        .slice(0, 5)
        .map((p) =>
          link(
            "product/" + p.id,
            '<img src="' +
              img(p.variants[0][1]) +
              '" alt="">' +
              nameOf(p) +
              prices(p),
          ),
        )
        .join("")
    : "";
});
document.addEventListener("change", async (e) => {
  const el = e.target;
  if (el.id === "sort") {
    sort = el.value;
    render();
  }
  if (el.id === "upload") {
    const file = el.files[0];
    if (!file) return;
    const button = $("#editor .primary");
    button.disabled = true;
    try {
      if (
        !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
        file.size > 8000000
      )
        throw Error();
      const bitmap = await createImageBitmap(file);
      const canvas = document.createElement("canvas"),
        scale = Math.min(1, 860 / Math.max(bitmap.width, bitmap.height));
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      canvas
        .getContext("2d")
        .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      bitmap.close();
      if (!el.isConnected) return;
      addingPhoto = canvas.toDataURL("image/jpeg", 0.82);
      $("#preview").src = addingPhoto;
      $(".error").textContent = "";
    } catch {
      el.value = "";
      addingPhoto = null;
      $(".error").textContent = t(
        "اختاري صورة صالحة أصغر من ٨ ميجا",
        "Select a valid picture under 8 MB",
      );
    } finally {
      button.disabled = false;
    }
  }
});
document.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    data = new FormData(f);
  if (f.id === "checkout") submitOrder(+data.get("city"));
  if (f.id === "find") {
    query = data.get("q").trim();
    pop.close();
    if (location.hash === "#search") transition();
    else location.hash = "search";
  }
  if (f.id === "editor") saveItem(f, data);
  if (f.id === "settings") {
    db.shipping = +data.get("shipping");
    db.threshold = +data.get("threshold");
    finish();
  }
  if (f.id === "status") {
    const o = db.orders[+f.dataset.i];
    if (o.status >= 3) return;
    o.status = +data.get("status");
    if (o.status === 4)
      o.lines.forEach((l) => {
        const p = item(l.id);
        if (p) p.stock += l.qty;
      });
    finish();
  }
});
window.addEventListener("hashchange", transition);
window.addEventListener("storage", (e) => {
  if (e.key === storage && e.newValue) {
    db = JSON.parse(e.newValue);
    pop.close();
    render();
  }
});
render();
