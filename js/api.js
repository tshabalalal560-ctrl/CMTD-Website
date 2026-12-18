(() => {
  const C = CMTD.config, D = {
    books: CMTD.books,
    profile: CMTD.profile,
    settings: CMTD.settings,
    resources: CMTD.resources
  };
  let sb = null;
  try {
    if (C.supabaseUrl && C.supabaseAnonKey && window.supabase) sb = window.supabase.createClient(C.supabaseUrl, C.supabaseAnonKey);
  } catch (e) {
    sb = null;
  }
  const timeout = (p, ms = 6e3) => Promise.race([ p, new Promise((_, r) => setTimeout(() => r(new Error("timeout")), ms)) ]);
  const safe = u => {
    u = String(u || "").trim();
    return /^https:\/\//i.test(u) || u && !/^[a-z][a-z0-9+.-]*:/i.test(u) && !u.startsWith("//") ? u : "";
  };
  const cover = r => safe(r.cover_url);
  const API = {
    live: !!sb,
    sb,
    async load() {
      if (!sb) return D;
      try {
        const [b, c, r] = await timeout(Promise.all([ sb.from("books").select("*").order("sort", {
          ascending: true
        }), sb.from("site_content").select("*"), sb.from("resources").select("*").order("created_at", {
          ascending: false
        }) ]));
        const out = {
          ...D
        };
        if (!b.error && b.data && b.data.length) out.books = b.data.map(x => ({
          id: x.id,
          sort: x.sort,
          title: x.title,
          price: Number(x.price),
          author: x.author || "",
          format: x.format || "",
          description: x.description || "",
          cover: cover(x)
        }));
        if (!c.error && c.data) c.data.forEach(x => {
          if (x.key === "profile") out.profile = {
            ...D.profile,
            ...x.value
          };
          if (x.key === "settings") out.settings = {
            ...D.settings,
            ...x.value
          };
        });
        if (!r.error && r.data) out.resources = r.data;
        return out;
      } catch (e) {
        return D;
      }
    },
    async placeOrder(o) {
      if (sb) {
        const {data, error} = await sb.rpc("place_order", {
          p_items: o.items.map(i => ({
            id: i.id,
            qty: i.qty
          })),
          p_name: o.name,
          p_email: o.email,
          p_phone: o.phone,
          p_address: o.address,
          p_notes: o.notes || ""
        });
        return error ? {
          ok: false,
          reason: "fail"
        } : {
          ok: true,
          reference: data.reference,
          total: Number(data.total)
        };
      }
      return viaEndpoint({
        type: "order",
        ...o,
        items: o.items.map(i => `${i.qty} x ${i.title} (R${i.price})`).join("; ")
      });
    },
    async enquiry(e) {
      if (sb) {
        const {error} = await sb.rpc("submit_enquiry", {
          p_name: e.name,
          p_email: e.email,
          p_phone: e.phone,
          p_service: e.service || "",
          p_message: e.message
        });
        return error ? {
          ok: false,
          reason: "fail"
        } : {
          ok: true
        };
      }
      return viaEndpoint({
        type: "enquiry",
        ...e
      });
    }
  };
  async function viaEndpoint(fields) {
    if (!/^https:\/\//i.test(C.formEndpoint || "")) return {
      ok: false,
      reason: "none"
    };
    const reference = fields.type === "order" ? "CMTD-" + Math.random().toString(36).slice(2, 8).toUpperCase() : undefined;
    const fd = new FormData;
    Object.entries({
      ...fields,
      reference
    }).forEach(([k, v]) => v !== undefined && fd.append(k, v));
    fd.append("_subject", fields.type === "order" ? "New book order request" : "New enquiry");
    fd.append("_template", "table");
    fd.append("_honey", "");
    try {
      const r = await fetch(C.formEndpoint, {
        method: "POST",
        body: fd,
        headers: {
          Accept: "application/json"
        }
      });
      const d = await r.json().catch(() => ({}));
      return !r.ok || d.success === false || d.success === "false" ? {
        ok: false,
        reason: "fail"
      } : {
        ok: true,
        reference
      };
    } catch (e) {
      return {
        ok: false,
        reason: "fail"
      };
    }
  }
  CMTD.api = API;
})();