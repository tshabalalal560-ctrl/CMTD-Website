(async () => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [ ...r.querySelectorAll(s) ];
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
  if (window.top !== window.self) {
    document.documentElement.innerHTML = "";
    return;
  }
  const sb = CMTD.api.sb, app = $("#app");
  const safeUrl = (u, rel = true) => {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^https?:\/\//i.test(u)) return u;
    return rel && !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//") ? u : "";
  };
  document.addEventListener("error", e => {
    const t = e.target;
    if (t && t.tagName === "IMG" && t.hasAttribute("data-hide")) t.style.visibility = "hidden";
  }, true);
  let fails = 0, lockUntil = 0, idleTimer = null;
  const armIdle = () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(async () => {
      await sb.auth.signOut();
      login("You were signed out after 30 minutes of inactivity.");
    }, 30 * 60 * 1e3);
  };
  [ "click", "keydown", "pointermove" ].forEach(ev => addEventListener(ev, () => idleTimer && armIdle(), {
    passive: true
  }));
  const money = n => {
    n = Number(n);
    const [i, d] = n.toFixed(2).split(".");
    return "R" + i.replace(/\B(?=(\d{3})+(?!\d))/g, " ") + (d === "00" ? "" : "." + d);
  };
  const msg = (el, t, ok = true) => {
    el.className = "msg " + (ok ? "ok" : "err");
    el.textContent = t;
  };
  if (!sb) {
    app.innerHTML = `<div class="card"><h1>Admin dashboard not connected yet</h1><p>The dashboard needs to be connected to its database first. Please follow the setup instructions that came with the website.</p></div>`;
    return;
  }
  const login = (note = "") => {
    $("#out").hidden = true;
    $("#who").textContent = "";
    app.innerHTML = `<form class="card login" id="lf" novalidate><h1>Administrator sign in</h1><label>Email<input name="email" type="email" autocomplete="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" required></label><button>Sign in</button><p class="msg err" id="lm">${esc(note)}</p></form>`;
    $("#lf").onsubmit = async e => {
      e.preventDefault();
      const f = new FormData(e.target), m = $("#lm");
      if (Date.now() < lockUntil) return msg(m, "Too many attempts. Please wait a minute and try again.", false);
      m.textContent = "Signing in…";
      m.className = "msg";
      const {data, error} = await sb.auth.signInWithPassword({
        email: f.get("email"),
        password: f.get("password")
      });
      e.target.password.value = "";
      if (error) {
        if (++fails >= 5) {
          lockUntil = Date.now() + 6e4;
          fails = 0;
        }
        return msg(m, "Sign in failed. Check your email and password.", false);
      }
      fails = 0;
      enter(data.user);
    };
  };
  async function enter(user) {
    const {data} = await sb.from("admins").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!data) {
      await sb.auth.signOut();
      return login("This account is not an administrator.");
    }
    $("#who").textContent = user.email;
    $("#out").hidden = false;
    armIdle();
    dash();
  }
  $("#out").onclick = async () => {
    clearTimeout(idleTimer);
    idleTimer = null;
    await sb.auth.signOut();
    login();
  };
  const {data: {session}} = await sb.auth.getSession();
  session ? enter(session.user) : login();
  const TABS = [ [ "books", "Books" ], [ "orders", "Orders" ], [ "enquiries", "Enquiries" ], [ "profile", "Sir BM's profile" ], [ "resources", "Videos & resources" ], [ "content", "Website content" ] ];
  function dash(tab = "books") {
    app.innerHTML = `<div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" data-t="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</div><div id="pane"></div>`;
    $$(".tabs button").forEach(b => b.onclick = () => dash(b.dataset.t));
    ({
      books,
      orders,
      enquiries,
      profile,
      resources,
      content
    })[tab]();
  }
  const upload = async (bucket, file, prefix) => {
    const ext = (file.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, ""), path = `${prefix}-${Date.now()}.${ext}`;
    const {error} = await sb.storage.from(bucket).upload(path, file, {
      upsert: true,
      contentType: file.type
    });
    if (error) throw error;
    return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  };
  const bookFields = b => `<div class="grid"><label>Order<input type="number" name="sort" value="${b.sort ?? 0}"></label><label>Title<input name="title" value="${esc(b.title)}"></label><label>Author<input name="author" value="${esc(b.author)}"></label><label>Price (R)<input type="number" step="0.01" min="0" name="price" value="${b.price ?? ""}"></label><label>Format<input name="format" value="${esc(b.format)}"></label></div><label>Description<textarea name="description">${esc(b.description)}</textarea></label>`;
  async function books() {
    const pane = $("#pane");
    const {data, error} = await sb.from("books").select("*").order("sort");
    if (error) return pane.innerHTML = `<p class="msg err">Could not load books.</p>`;
    pane.innerHTML = `<div class="card"><h2>Add a book</h2><form id="nb" novalidate>${bookFields({
      sort: (data.length ? Math.max(...data.map(x => x.sort)) : 0) + 1
    })}<label>Cover image<input type="file" name="cover" accept="image/*"></label><button>Add book</button><p class="msg" id="nbm"></p></form></div>` + data.map(b => `<div class="card" data-id="${b.id}"><form novalidate><div class="row"><img class="cov" src="${esc(safeUrl(b.cover_url))}" alt="" data-hide><div><h3>Book ${b.id}</h3><small>Upload a new cover to replace it.</small><br><input type="file" name="cover" accept="image/*"></div></div>${bookFields(b)}<div class="row"><button>Save changes</button><button type="button" class="del" data-del>Delete</button><span class="msg"></span></div></form></div>`).join("");
    const read = (f, extra = {}) => {
      const v = Object.fromEntries(new FormData(f));
      const price = parseFloat(v.price);
      if (!v.title.trim()) throw new Error("A title is required.");
      if (!(price >= 0)) throw new Error("Enter a valid price.");
      return {
        sort: parseInt(v.sort) || 0,
        title: v.title.trim(),
        author: v.author.trim(),
        price,
        format: v.format.trim(),
        description: v.description.trim(),
        ...extra
      };
    };
    $("#nb").onsubmit = async e => {
      e.preventDefault();
      const m = $("#nbm");
      try {
        const row = read(e.target), file = e.target.cover.files[0];
        if (file) row.cover_url = await upload("covers", file, "book-new");
        const {error} = await sb.from("books").insert(row);
        if (error) throw error;
        books();
      } catch (x) {
        msg(m, x.message || "Could not add the book.", false);
      }
    };
    $$(".card[data-id] form").forEach(f => {
      const id = +f.closest(".card").dataset.id, m = $(".msg", f);
      f.onsubmit = async e => {
        e.preventDefault();
        msg(m, "Saving…");
        try {
          const row = read(f), file = f.cover.files[0];
          if (file) row.cover_url = await upload("covers", file, "book-" + id);
          const {error} = await sb.from("books").update(row).eq("id", id);
          if (error) throw error;
          msg(m, "Saved.");
          if (row.cover_url) $(".cov", f).src = row.cover_url, $(".cov", f).style.visibility = "visible";
        } catch (x) {
          msg(m, x.message || "Could not save.", false);
        }
      };
      $("[data-del]", f).onclick = async () => {
        if (!confirm("Delete this book permanently?")) return;
        const {error} = await sb.from("books").delete().eq("id", id);
        error ? msg(m, "Could not delete.", false) : books();
      };
    });
  }
  async function orders() {
    const pane = $("#pane");
    const {data, error} = await sb.from("orders").select("*").order("created_at", {
      ascending: false
    });
    if (error) return pane.innerHTML = `<p class="msg err">Could not load orders.</p>`;
    const S = [ "new", "contacted", "paid", "shipped", "completed", "cancelled" ];
    pane.innerHTML = `<p><small>Online payment is not connected. Mark an order "paid" only after you have confirmed payment yourself.</small></p>` + (data.length ? data.map(o => `<div class="card" data-id="${o.id}"><div class="row"><h3>${esc(o.reference)}</h3><span class="pill">${new Date(o.created_at).toLocaleString("en-ZA")}</span><b style="margin-left:auto">${money(o.total)}</b></div><p><b>${esc(o.customer_name)}</b><br>${esc(o.email)} · ${esc(o.phone)}</p><pre>${esc(o.address)}${o.notes ? "\n\nNotes: " + esc(o.notes) : ""}</pre><ul>${(o.items || []).map(i => `<li>${i.qty} × ${esc(i.title)} (${money(i.price)})</li>`).join("")}</ul><div class="row"><select>${S.map(s => `<option ${s === o.status ? "selected" : ""}>${s}</option>`).join("")}</select><button>Update status</button><span class="msg"></span></div></div>`).join("") : `<p class="empty">No orders yet.</p>`);
    $$(".card[data-id]").forEach(c => $("button", c).onclick = async () => {
      const m = $(".msg", c);
      const {error} = await sb.from("orders").update({
        status: $("select", c).value
      }).eq("id", +c.dataset.id);
      error ? msg(m, "Could not update.", false) : msg(m, "Updated.");
    });
  }
  async function enquiries() {
    const pane = $("#pane");
    const {data, error} = await sb.from("enquiries").select("*").order("created_at", {
      ascending: false
    });
    if (error) return pane.innerHTML = `<p class="msg err">Could not load enquiries.</p>`;
    pane.innerHTML = data.length ? data.map(q => `<div class="card" data-id="${q.id}"><div class="row"><h3>${esc(q.name)}</h3><span class="pill">${new Date(q.created_at).toLocaleString("en-ZA")}</span><span class="pill">${esc(q.service || "General")}</span></div><p>${esc(q.email)} · ${esc(q.phone)}</p><pre>${esc(q.message)}</pre><div class="row"><select><option ${q.status === "new" ? "selected" : ""}>new</option><option ${q.status === "handled" ? "selected" : ""}>handled</option></select><button>Update status</button><span class="msg"></span></div></div>`).join("") : `<p class="empty">No enquiries yet.</p>`;
    $$(".card[data-id]").forEach(c => $("button", c).onclick = async () => {
      const m = $(".msg", c);
      const {error} = await sb.from("enquiries").update({
        status: $("select", c).value
      }).eq("id", +c.dataset.id);
      error ? msg(m, "Could not update.", false) : msg(m, "Updated.");
    });
  }
  const getKey = async k => {
    const {data} = await sb.from("site_content").select("value").eq("key", k).maybeSingle();
    return data && data.value || {};
  };
  const putKey = (k, value) => sb.from("site_content").upsert({
    key: k,
    value,
    updated_at: (new Date).toISOString()
  }, {
    onConflict: "key"
  });
  async function profile() {
    const v = await getKey("profile"), d = CMTD.profile, F = [ [ "biography", "Biography" ], [ "background", "Professional background" ], [ "philosophy", "Marriage development philosophy" ], [ "values", "Christian values and beliefs" ], [ "leadership", "Leadership and mentorship" ], [ "publications", "Publications and achievements" ] ];
    const g = k => v[k] !== undefined ? v[k] : d[k];
    $("#pane").innerHTML = `<form class="card" id="pf"><h2>Founder profile</h2><p><small>Only enter information that is true and that has been approved. In the biography you can write {name} and it is replaced by the name below. Separate paragraphs with a blank line. Empty extra sections are hidden on the website.</small></p><div class="grid"><label>Name (shown everywhere)<input name="name" maxlength="120" value="${esc(g("name"))}"></label><label>Short role line<input name="role" maxlength="120" value="${esc(g("role"))}"></label></div><label>Titles (separate with commas)<input name="tags" maxlength="300" value="${esc(g("tags"))}"></label>${F.map(([k, l]) => `<label>${l}<textarea name="${k}" rows="5" maxlength="6000">${esc(g(k))}</textarea></label>`).join("")}<button>Save profile</button><p class="msg" id="pm"></p></form>`;
    $("#pf").onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      if (!f.name.trim()) return msg($("#pm"), "A name is required.", false);
      const {error} = await putKey("profile", f);
      error ? msg($("#pm"), "Could not save.", false) : msg($("#pm"), "Saved. The website will show it on the next page load.");
    };
  }
  async function content() {
    const v = await getKey("settings"), s = v.social || {}, L = (n, l, x = "") => `<label>${l}<input name="${n}" value="${esc(x)}"></label>`;
    $("#pane").innerHTML = `<form class="card" id="cf"><h2>Website content</h2><h3>Home page</h3>${L("heroHeading", "Main heading (leave empty for BUILD. STRENGTHEN. GROW.)", v.heroHeading)}<label>Supporting text under the heading<textarea name="heroText">${esc(v.heroText || "")}</textarea></label><h3>Contact details</h3><div class="grid">${L("phone", "Telephone", v.phone)}${L("email", "Email", v.email)}${L("whatsapp", "WhatsApp (digits, with country code)", v.whatsapp)}${L("address", "Address (shows a Google Map)", v.address)}</div><h3>Social media links</h3><div class="grid">${[ "facebook", "youtube", "instagram", "tiktok" ].map(k => L("s_" + k, k[0].toUpperCase() + k.slice(1) + " link", s[k])).join("")}</div><button>Save content</button><p class="msg" id="cm"></p></form>`;
    $("#cf").onsubmit = async e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target)), social = {};
      [ "facebook", "youtube", "instagram", "tiktok" ].forEach(k => social[k] = (f["s_" + k] || "").trim());
      const {error} = await putKey("settings", {
        heroHeading: f.heroHeading.trim(),
        heroText: f.heroText.trim(),
        phone: f.phone.trim(),
        email: f.email.trim(),
        whatsapp: f.whatsapp.trim(),
        address: f.address.trim(),
        social
      });
      error ? msg($("#cm"), "Could not save.", false) : msg($("#cm"), "Saved.");
    };
  }
  async function resources() {
    const pane = $("#pane");
    const {data, error} = await sb.from("resources").select("*").order("created_at", {
      ascending: false
    });
    if (error) return pane.innerHTML = `<p class="msg err">Could not load resources.</p>`;
    pane.innerHTML = `<form class="card" id="rf"><h2>Add a video or resource</h2><div class="grid"><label>Title<input name="title" required></label><label>Type<select name="type"><option value="video">Video</option><option value="resource">Resource (PDF, document, link)</option></select></label></div><label>Link (for example a YouTube address) or upload a file below<input name="url" placeholder="https://…"></label><label>Or upload a file<input type="file" name="file"></label><label>Short description<input name="description"></label><button>Add</button><p class="msg" id="rm"></p></form>` + (data.length ? data.map(r => `<div class="card" data-id="${r.id}"><div class="row"><b>${esc(r.title)}</b><span class="pill">${esc(r.type)}</span>${safeUrl(r.url, false) ? `<a href="${esc(safeUrl(r.url, false))}" target="_blank" rel="noopener noreferrer">Open</a>` : `<small>(link blocked: not http/https)</small>`}<button class="del" style="margin-left:auto">Delete</button></div></div>`).join("") : `<p class="empty">Nothing added yet.</p>`);
    $("#rf").onsubmit = async e => {
      e.preventDefault();
      const m = $("#rm"), f = e.target;
      try {
        let url = f.url.value.trim();
        if (f.file.files[0]) url = await upload("media", f.file.files[0], "res");
        if (!f.title.value.trim() || !url) throw new Error("Enter a title and a link or file.");
        const {error} = await sb.from("resources").insert({
          title: f.title.value.trim(),
          type: f.type.value,
          url,
          description: f.description.value.trim()
        });
        if (error) throw error;
        resources();
      } catch (x) {
        msg(m, x.message || "Could not add.", false);
      }
    };
    $$(".card[data-id] .del").forEach(b => b.onclick = async () => {
      if (!confirm("Delete this item?")) return;
      await sb.from("resources").delete().eq("id", +b.closest(".card").dataset.id);
      resources();
    });
  }
})();