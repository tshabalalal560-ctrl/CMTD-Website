(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
  const safeUrl = (u, rel = true) => {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^https?:\/\//i.test(u)) return u;
    return rel && !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//") ? u : "";
  };
  const mailOk = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e || "");
  document.addEventListener("error", e => {
    const t = e.target;
    if (t && t.tagName === "IMG" && t.hasAttribute("data-rm")) t.remove();
  }, true);
  const lastSend = {};
  const cooling = k => {
    const n = Date.now();
    if (n - (lastSend[k] || 0) < 5e3) return true;
    lastSend[k] = n;
    return false;
  };
  const pad = n => String(n).padStart(2, "0");
  const money = n => {
    n = Number(n);
    const [i, d] = n.toFixed(2).split(".");
    return "R" + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d === "00" ? "" : "." + d);
  };
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const t0 = performance.now(), DATA = await CMTD.api.load();
  const B = DATA.books, P = DATA.profile, ST = DATA.settings, C = CMTD.config;
  const pick = (a, b) => a || b;
  const S = {
    phone: pick(ST.phone, C.phone),
    email: pick(ST.email, C.email),
    whatsapp: pick(ST.whatsapp, C.whatsapp),
    address: pick(ST.address, C.address),
    social: {
      ...C.social,
      ...ST.social || {}
    }
  };
  const first = P.name.replace(/\s+\S+$/, ""), fill = t => String(t || "").replace(/\{name\}/g, P.name).replace(/\{first\}/g, first);
  const paras = t => fill(t).trim().split(/\n\s*\n/).filter(Boolean).map(x => `<p>${esc(x)}</p>`).join("");
  if (ST.heroHeading) $("#heroH").innerHTML = `<span class="ln">${esc(ST.heroHeading)}</span>`;
  $("#heroText").textContent = ST.heroText || `Christian Marriage Therapy & Development provides professional, faith-centred guidance for couples, families and individuals, led by author, spiritual therapist and family mentor ${P.name}.`;
  $("#heroName").textContent = P.name;
  $("#heroRole").textContent = (P.role || "").toUpperCase();
  $("#bandName").textContent = P.name;
  const tags = String(P.tags || "").split(",").map(x => x.trim()).filter(Boolean);
  $("#bandTags").textContent = tags.filter(t => !/^founder/i.test(t)).join(" · ").toUpperCase();
  $("#bandText").textContent = `As founder of Christian Marriage Therapy & Development, ${first} is committed to equipping marriages and families with insight, spiritual grounding and practical pathways toward growth.`;
  $("#aboutName").textContent = P.name;
  $("#aboutPills").innerHTML = tags.map(t => `<span>${esc(t)}</span>`).join("");
  $("#aboutBio").innerHTML = paras(P.biography);
  const MORE = [ [ "background", "Professional background" ], [ "philosophy", "Marriage development philosophy" ], [ "values", "Christian values and beliefs" ], [ "leadership", "Leadership and mentorship" ], [ "publications", "Publications and achievements" ] ];
  $("#aboutMore").innerHTML = MORE.filter(([k]) => (P[k] || "").trim()).map(([k, l]) => `<details><summary>${l}</summary>${paras(P[k])}</details>`).join("");
  $("#yr").textContent = (new Date).getFullYear();
  const cr = C.credit || {}, crUrl = safeUrl(cr.url, false);
  if (cr.name) $("#credit").innerHTML = crUrl ? `<a href="${esc(crUrl)}" target="_blank" rel="noopener noreferrer">${esc(cr.name)}</a>` : esc(cr.name);
  const SV = CMTD.services;
  $("#svcGrid").innerHTML = SV.map((s, i) => `<article class="card" data-r="up"><span class="num">${pad(i + 1)}</span><h3>${s[0]}</h3><p>${s[1]}</p><a class="link" href="#contact" data-svc="${esc(s[0])}">Make an enquiry <span aria-hidden="true">&rarr;</span></a></article>`).join("");
  $("#svcSel").insertAdjacentHTML("beforeend", SV.map(s => `<option>${esc(s[0])}</option>`).join("") + "<option>A book or an order</option><option>Something else</option>");
  $$("[data-svc]").forEach(a => a.addEventListener("click", () => {
    $("#svcSel").value = a.dataset.svc;
  }));
  const okRes = DATA.resources.filter(r => safeUrl(r.url, false));
  $("#resList").innerHTML = okRes.length ? `<h3 class="subh">Resources</h3>` + okRes.map(r => `<a class="res" href="${esc(safeUrl(r.url, false))}" target="_blank" rel="noopener noreferrer"><b>${esc(r.title)}</b><span>${esc(r.type === "video" ? "Video" : "Resource")}${r.description ? " · " + esc(r.description) : ""}</span></a>`).join("") : "";
  const soc = Object.entries(S.social).filter(([, v]) => safeUrl(v, false));
  $("#contactDl").innerHTML = `<dt>Telephone</dt><dd>${S.phone ? `<a href="tel:${esc(S.phone.replace(/[^\d+]/g, ""))}">${esc(S.phone)}</a>` : '<span class="empty">To be added</span>'}</dd><dt>Email</dt><dd>${mailOk(S.email) ? `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a>` : '<span class="empty">To be added</span>'}</dd><dt>Social media</dt><dd>${soc.length ? soc.map(([k, v]) => `<a href="${esc(safeUrl(v, false))}" target="_blank" rel="noopener noreferrer">${esc(k[0].toUpperCase() + k.slice(1))}</a>`).join(" · ") : '<span class="empty">To be added</span>'}</dd><dt>Location</dt><dd>${S.address ? esc(S.address) : '<span class="empty">To be added</span>'}</dd>`;
  const wa = (S.whatsapp || "").replace(/\D/g, "");
  $("#contactBtns").innerHTML = wa ? `<a class="btn gold" target="_blank" rel="noopener noreferrer" href="https://wa.me/${wa}?text=${encodeURIComponent("Hello, I would like to make an enquiry.")}">WhatsApp enquiry</a>` : `<button class="btn" disabled>WhatsApp enquiry (number to be added)</button>`;
  $("#mapBox").innerHTML = S.address ? `<iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(S.address)}&output=embed"></iframe>` : `<div class="empty">A map will appear here once an address is supplied.</div>`;
  const coverIn = b => safeUrl(b.cover) ? `<img src="${esc(safeUrl(b.cover))}" alt="Cover of ${esc(b.title)}" data-rm>` : `<div class="cv"><i></i><b>${pad(b.id)}</b><span>${esc(b.title)}</span><em>Cover to be added</em></div>`;
  const book3d = (b, cls = "") => `<div class="book ${b.id % 2 ? "navy" : "green"} ${cls}"><div class="bi"><div class="face front">${coverIn(b)}</div><div class="face back"></div><div class="face spine"><span>${esc(b.title)}</span></div><div class="face pgs"></div><div class="face top"></div><div class="face bot"></div></div></div>`;
  const slot = b => `<article class="slot"><button class="bk" data-view="${b.id}" aria-label="View details of ${esc(b.title)}">${book3d(b)}</button><div class="stand"></div><h3>${esc(b.title)}</h3><p class="pr">${money(b.price)}</p><div class="rowb"><button class="btn sm ghost" data-view="${b.id}">View Details</button><button class="btn sm gold" data-buy="${b.id}">Order Book</button></div></article>`;
  $("#track").innerHTML = B.map(slot).join("");
  setTimeout(() => {
    const track = $("#track"), bar = $("#sBar");
    let hold = false, resume = 0, seen = true;
    const slotW = () => track.querySelector(".slot").getBoundingClientRect().width, page = () => Math.max(1, Math.floor(track.clientWidth / slotW()));
    const go = d => {
      const max = track.scrollWidth - track.clientWidth;
      let x = track.scrollLeft + d * page() * slotW();
      if (d > 0 && track.scrollLeft >= max - 4) x = 0; else if (d < 0 && track.scrollLeft <= 4) x = max;
      track.scrollTo({
        left: x,
        behavior: calm ? "auto" : "smooth"
      });
    };
    $("#sNext").onclick = () => go(1);
    $("#sPrev").onclick = () => go(-1);
    track.addEventListener("keydown", e => {
      if (e.key === "ArrowRight") {
        go(1);
        e.preventDefault();
      } else if (e.key === "ArrowLeft") {
        go(-1);
        e.preventDefault();
      }
    });
    track.addEventListener("scroll", () => {
      const max = track.scrollWidth - track.clientWidth;
      bar.style.width = (max > 0 ? 20 + 80 * track.scrollLeft / max : 100) + "%";
    }, {
      passive: true
    });
    const pause = () => {
      hold = true;
      clearTimeout(resume);
    }, play = () => {
      clearTimeout(resume);
      resume = setTimeout(() => hold = false, 2500);
    };
    [ "pointerenter", "focusin", "touchstart" ].forEach(ev => $("#slider").addEventListener(ev, pause, {
      passive: true
    }));
    [ "pointerleave", "focusout", "touchend" ].forEach(ev => $("#slider").addEventListener(ev, play, {
      passive: true
    }));
    new IntersectionObserver(([e]) => seen = e.isIntersecting).observe($("#slider"));
    if (!calm) setInterval(() => {
      if (!hold && seen && !document.hidden && !bookDlg.open && !cartDlg.open) go(1);
    }, 4500);
    track.dispatchEvent(new Event("scroll"));
  }, 0);
  const bookDlg = $("#bookDlg"), cartDlg = $("#cartDlg"), toast = $("#toast");
  const say = t => {
    toast.textContent = t;
    toast.classList.add("on");
    clearTimeout(say.t);
    say.t = setTimeout(() => toast.classList.remove("on"), 2200);
  };
  function openBook(id, push = true) {
    const b = B.find(x => x.id === id);
    if (!b) return;
    const i = B.indexOf(b), rel = [ 1, 2, 3 ].map(k => B[(i + k) % B.length]);
    $("#bookBody").innerHTML = `<button class="x" data-close aria-label="Close">×</button><div class="bd"><div class="obcol"><div class="ob-wrap ${b.id % 2 ? "navy" : "green"}"><div class="ob"><div class="o-pg"><h4>About this book</h4><p>${esc(b.description || "A description of this book will be added soon.")}</p></div><div class="o-leaf l2"><div class="lb">${esc(b.title)}</div></div><div class="o-leaf l1"><div class="lb sm">${esc(b.author)}</div></div><div class="o-cover"><div class="of">${coverIn(b)}</div><div class="ob2">${esc(b.title)}</div></div></div></div><button class="btn ghost sm" data-flip aria-pressed="false">Look inside</button></div><div class="info"><p class="tag">BOOK ${pad(b.id)} OF ${B.length}</p><h2>${esc(b.title)}</h2><p class="by">${esc(b.author)}</p><p>${esc(b.description || "A description of this book will be added soon.")}</p><dl><dt>Price</dt><dd>${money(b.price)}</dd>${b.format ? `<dt>Format</dt><dd>${esc(b.format)}</dd>` : ""}</dl><div class="rowb" style="justify-content:flex-start"><label class="qtyl">Qty <input type="number" min="1" max="99" value="1" id="dQty" aria-label="Quantity"></label><button class="btn gold" data-add="${b.id}">ADD TO CART</button><button class="btn ghost" data-buyq="${b.id}">ORDER NOW</button></div><h3 style="margin-top:1.6rem;font-size:1.05rem">More books</h3><div class="rel">${rel.map(r => `<button data-view="${r.id}" aria-label="View ${esc(r.title)}">${book3d(r, "mini")}<span>${esc(r.title)}</span></button>`).join("")}</div></div></div>`;
    if (!bookDlg.open) bookDlg.showModal();
    if (push) history.replaceState(null, "", "#book-" + pad(b.id));
  }
  bookDlg.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));
  let cart = {};
  try {
    cart = JSON.parse(localStorage.getItem("cmtd_cart") || "{}");
  } catch (e) {}
  const save = () => {
    try {
      localStorage.setItem("cmtd_cart", JSON.stringify(cart));
    } catch (e) {}
  };
  const lines = () => Object.entries(cart).map(([id, q]) => ({
    b: B.find(x => x.id == id),
    q
  })).filter(l => l.b && l.q > 0);
  const total = () => lines().reduce((t, l) => t + l.b.price * l.q, 0), count = () => lines().reduce((t, l) => t + l.q, 0), badge = () => $("#cartCount").textContent = count();
  const add = (id, q = 1) => {
    const b = B.find(x => x.id === id);
    if (!b) return;
    cart[id] = Math.min(99, (cart[id] || 0) + q);
    save();
    badge();
    say(b.title + " added to your cart");
  };
  const setQ = (id, q) => {
    q = Math.max(0, Math.min(99, q || 0));
    q ? cart[id] = q : delete cart[id];
    save();
    badge();
  };
  const summary = () => `<div class="sum"><span>Order total</span><span>${money(total())}</span></div><p class="note">Delivery costs are not included. They are confirmed with you after you place your order.</p>`;
  function cartView(view = "cart", data) {
    const L = lines();
    let h = `<button class="x" data-close aria-label="Close">×</button><div class="cl">`;
    if (view === "cart") {
      h += `<h2>Your cart</h2>` + (L.length ? L.map(({b, q}) => `<div class="item"><div><b>${esc(b.title)}</b><br><small>${money(b.price)} each</small></div><b>${money(b.price * q)}</b><div class="qty"><button data-q="${b.id}" data-d="-1" aria-label="Decrease quantity">−</button><input type="number" min="1" max="99" value="${q}" data-qin="${b.id}" aria-label="Quantity for ${esc(b.title)}"><button data-q="${b.id}" data-d="1" aria-label="Increase quantity">+</button></div><button class="link" data-rm="${b.id}">Remove</button></div>`).join("") + summary() + `<div class="rowb" style="justify-content:flex-start;margin-top:1rem"><button class="btn ghost" data-close>CONTINUE SHOPPING</button><button class="btn gold" data-go="checkout">CHECKOUT</button></div>` : `<p>Your cart is empty.</p><button class="btn gold" data-close>BROWSE BOOKS</button>`);
    } else if (view === "checkout") {
      h += `<h2>Checkout</h2>${L.map(({b, q}) => `<p style="margin:0">${q} × ${esc(b.title)}: ${money(b.price * q)}</p>`).join("")}${summary()}<form id="order" novalidate><div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div><label>Full name<input name="name" autocomplete="name" required maxlength="120"></label><label>Email<input name="email" type="email" autocomplete="email" required maxlength="200"></label><label>Phone number<input name="phone" type="tel" autocomplete="tel" required maxlength="40"></label><label>Delivery details<textarea name="address" rows="3" required maxlength="500" placeholder="Street, suburb, city, postal code"></textarea></label><label>Notes (optional)<textarea name="notes" rows="2" maxlength="1000"></textarea></label><div class="rowb" style="justify-content:flex-start"><button type="button" class="btn ghost" data-go="cart">BACK</button><button class="btn gold" type="submit">PLACE ORDER</button></div><p class="st" id="orderSt" role="status" aria-live="polite"></p><p class="note">Online payment is not connected yet. No payment is taken when you place this order. We will contact you to confirm delivery and payment.</p></form>`;
    } else {
      h += `<h2>Order received</h2><p>Thank you. Your order reference is <b>${esc(data.reference)}</b>${data.total != null ? ` and the order total is <b>${money(data.total)}</b>` : ""}.</p><p>No payment has been taken. We will contact you to confirm your order, delivery and how to pay.</p><button class="btn gold" data-close>CLOSE</button>`;
    }
    $("#cartBody").innerHTML = h + "</div>";
  }
  const openCart = v => {
    cartView(v);
    if (!cartDlg.open) cartDlg.showModal();
  };
  const contactHint = () => mailOk(S.email) ? ` Please email <a href="mailto:${esc(S.email)}">${esc(S.email)}</a>.` : " Please try again later.";
  const bad = f => {
    $$("input,select,textarea", f).forEach(x => x.classList.add("touched"));
    if (!f.checkValidity()) {
      f.querySelector(":invalid").focus();
      return true;
    }
    const ph = f.querySelector("[name=phone]");
    if (ph && !/^[0-9+()\-\s]{5,40}$/.test(ph.value.trim())) {
      ph.focus();
      return true;
    }
    return false;
  };
  document.addEventListener("submit", async e => {
    const f = e.target;
    if (f.id === "order") {
      e.preventDefault();
      const st = $("#orderSt");
      if (bad(f)) {
        st.textContent = "Please complete the required fields.";
        return;
      }
      if (f.website && f.website.value) {
        st.textContent = "Please wait a moment.";
        return;
      }
      if (cooling("order")) {
        st.textContent = "Please wait a few seconds before trying again.";
        return;
      }
      const sbtn = $("button[type=submit]", f);
      sbtn.disabled = true;
      st.textContent = "Sending your order…";
      const v = Object.fromEntries(new FormData(f));
      delete v.website;
      const r = await CMTD.api.placeOrder({
        ...v,
        items: lines().map(l => ({
          id: l.b.id,
          qty: l.q,
          title: l.b.title,
          price: l.b.price
        })),
        total: total()
      });
      sbtn.disabled = false;
      if (r.ok) {
        cart = {};
        save();
        badge();
        cartView("done", r);
      } else st.innerHTML = r.reason === "none" ? "Ordering is not connected yet, so your order was not sent." + contactHint() : "Your order could not be sent." + contactHint();
    } else if (f.id === "enq") {
      e.preventDefault();
      const st = $("#enqSt");
      if (bad(f)) {
        st.textContent = "Please complete every field with a valid email and phone number.";
        return;
      }
      if (f.website.value) {
        f.reset();
        st.textContent = "Thank you. Your enquiry has been sent.";
        return;
      }
      if (cooling("enq")) {
        st.textContent = "Please wait a few seconds before trying again.";
        return;
      }
      const sbtn = $("button[type=submit]", f);
      sbtn.disabled = true;
      st.textContent = "Sending…";
      const ev = Object.fromEntries(new FormData(f));
      delete ev.website;
      const r = await CMTD.api.enquiry(ev);
      sbtn.disabled = false;
      if (r.ok) {
        f.reset();
        $$(".touched", f).forEach(x => x.classList.remove("touched"));
        st.textContent = "Thank you. Your enquiry has been sent.";
      } else st.innerHTML = r.reason === "none" ? "The enquiry form is not connected yet, so nothing was sent." + contactHint() : "Your enquiry could not be sent." + contactHint();
    }
  });
  document.addEventListener("click", e => {
    const t = e.target, g = a => t.closest(`[${a}]`);
    let el;
    if (g("data-close")) {
      t.closest("dialog").close();
      return;
    }
    if (t.tagName === "DIALOG") {
      t.close();
      return;
    }
    if (el = g("data-flip")) {
      const o = $(".ob").classList.toggle("open");
      el.textContent = o ? "Close the book" : "Look inside";
      el.setAttribute("aria-pressed", o);
      return;
    }
    if (el = g("data-view")) {
      openBook(+el.dataset.view);
      return;
    }
    if (el = g("data-add")) {
      add(+el.dataset.add, Math.max(1, +($("#dQty") || {}).value || 1));
      return;
    }
    if (el = g("data-buyq")) {
      add(+el.dataset.buyq, Math.max(1, +($("#dQty") || {}).value || 1));
      bookDlg.close();
      openCart("checkout");
      return;
    }
    if (el = g("data-buy")) {
      add(+el.dataset.buy);
      openCart("checkout");
      return;
    }
    if (el = g("data-go")) {
      cartView(el.dataset.go);
      return;
    }
    if (el = g("data-q")) {
      setQ(+el.dataset.q, (cart[el.dataset.q] || 0) + +el.dataset.d);
      cartView();
      return;
    }
    if (el = g("data-rm")) {
      setQ(+el.dataset.rm, 0);
      cartView();
    }
  });
  document.addEventListener("change", e => {
    if (e.target.dataset.qin) {
      setQ(+e.target.dataset.qin, +e.target.value);
      cartView();
    }
  });
  $("#cartOpen").addEventListener("click", () => openCart());
  badge();
  const nav = $("#nav"), menu = $("#menu"), burger = $(".burger");
  burger.onclick = () => {
    const o = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", o);
    burger.setAttribute("aria-label", o ? "Close menu" : "Open menu");
  };
  $$("#menu a").forEach(a => a.addEventListener("click", () => {
    menu.classList.remove("open");
    burger.setAttribute("aria-expanded", false);
  }));
  const onScroll = () => {
    nav.classList.toggle("scrolled", scrollY > 20);
    $(".progress").style.transform = `scaleX(${scrollY / (document.body.scrollHeight - innerHeight || 1)})`;
  };
  addEventListener("scroll", onScroll, {
    passive: true
  });
  onScroll();
  const navMap = {
    founder: "about"
  };
  const navIO = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const id = navMap[e.target.id] || e.target.id;
    $$("#menu a").forEach(a => a.getAttribute("href") === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
  }), {
    rootMargin: "-45% 0px -50% 0px"
  });
  $$("main section").forEach(s => navIO.observe(s));
  const hash = () => {
    const m = /^#book-(\d+)/.exec(location.hash);
    if (m) openBook(+m[1], false);
  };
  hash();
  addEventListener("hashchange", hash);
  if (window.gsap && window.ScrollTrigger && !calm) {
    document.documentElement.classList.add("anim");
    gsap.registerPlugin(ScrollTrigger);
    const from = {
      up: {
        y: 32
      },
      right: {
        x: 48
      }
    };
    $$("[data-r]").forEach(el => {
      if (el.dataset.r === "mask") gsap.fromTo(el, {
        opacity: 1,
        clipPath: "inset(0 100% 0 0)"
      }, {
        clipPath: "inset(0 0% 0 0)",
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 85%",
          once: true
        }
      }); else gsap.fromTo(el, {
        opacity: 0,
        ...from[el.dataset.r]
      }, {
        opacity: 1,
        x: 0,
        y: 0,
        duration: .7,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true
        }
      });
    });
    gsap.to(".cutout", {
      yPercent: -4,
      ease: "none",
      scrollTrigger: {
        trigger: ".hero",
        start: "top top",
        end: "bottom top",
        scrub: true
      }
    });
  }
  const hide = () => {
    $("#loader").classList.add("gone");
    setTimeout(() => $("#loader").remove(), 700);
    if (window.gsap && !calm) gsap.timeline({
      defaults: {
        ease: "power3.out"
      }
    }).from(".biglogo", {
      opacity: 0,
      y: -14,
      duration: .6
    }).from(".eyebrow", {
      opacity: 0,
      y: 14,
      duration: .45
    }, "-=.3").from(".hero .ln", {
      opacity: 0,
      y: 36,
      stagger: .14,
      duration: .7
    }, "-=.2").from(".hero .lead,.hero .actions", {
      opacity: 0,
      y: 20,
      stagger: .1,
      duration: .5
    }, "-=.3").from(".arch", {
      scaleY: .3,
      opacity: 0,
      transformOrigin: "50% 100%",
      duration: .9
    }, "-=1.4").from(".cutout", {
      opacity: 0,
      y: 60,
      duration: .9
    }, "-=.7").from(".namecard", {
      opacity: 0,
      x: -40,
      duration: .6
    }, "-=.4");
  };
  setTimeout(hide, Math.max(0, 1100 - (performance.now() - t0)));
  document.documentElement.dataset.ready = "1";
})();