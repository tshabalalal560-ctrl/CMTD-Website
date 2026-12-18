/* Three.js scenes: hero (particles + interlinked gold rings) and the interactive 3D book library. */
(() => {
  const T = window.THREE, mobile = () => innerWidth < 700;
  const mk = (canvas, cam) => { const r = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, mobile() ? 1.5 : 2)); r.outputEncoding = T.sRGBEncoding; return r };
  const visible = (el, set) => { const io = new IntersectionObserver(([e]) => set(e.isIntersecting)); io.observe(el) };
  function radial(c1, c2) { const c = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, c1); g.addColorStop(1, c2); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c) }
  function placeholder(b) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 720; const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 512, 720); g.addColorStop(0, "#0b1f4d"); g.addColorStop(1, "#0e7a55"); x.fillStyle = g; x.fillRect(0, 0, 512, 720);
    x.strokeStyle = "#c9a24e"; x.lineWidth = 6; x.strokeRect(24, 24, 464, 672); x.fillStyle = "#e6c77a"; x.textAlign = "center"; x.font = "bold 120px Georgia"; x.fillText(String(b.id).padStart(2, "0"), 256, 250);
    x.fillStyle = "#fff"; x.font = "bold 38px Georgia"; const words = b.title.split(" "); let line = "", y = 340;
    words.forEach(w => { if (x.measureText(line + w).width > 380) { x.fillText(line.trim(), 256, y); y += 48; line = "" } line += w + " " }); x.fillText(line.trim(), 256, y);
    x.font = "26px Arial"; x.fillStyle = "#e6c77a"; x.fillText("Cover to be added", 256, 650);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }

  CMTD.hero = (canvas, calm) => {
    if (!T) return false; let r; try { r = mk(canvas) } catch (e) { return false }
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(45, 1, .1, 100); cam.position.set(0, 0, 10);
    scene.add(new T.AmbientLight(0xffffff, .55)); const p1 = new T.PointLight(0xffd37a, 1.6, 40); p1.position.set(5, 4, 6); scene.add(p1);
    const p2 = new T.PointLight(0x4f7bff, 1.4, 40); p2.position.set(-6, -3, 5); scene.add(p2); const d = new T.DirectionalLight(0xffffff, .6); d.position.set(0, 5, 5); scene.add(d);
    const gold = new T.MeshStandardMaterial({ color: 0xc9a24e, metalness: .85, roughness: .28 }), rings = new T.Group();
    const a = new T.Mesh(new T.TorusGeometry(1.5, .17, 24, 90), gold), b = new T.Mesh(new T.TorusGeometry(1.5, .17, 24, 90), gold);
    a.position.x = -.75; b.position.x = .75; b.rotation.x = Math.PI / 2; rings.add(a, b); scene.add(rings);
    const n = mobile() ? 60 : 150, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = (Math.random() - .5) * 26; pos[i * 3 + 1] = (Math.random() - .5) * 15; pos[i * 3 + 2] = (Math.random() - .5) * 10 }
    const pg = new T.BufferGeometry(); pg.setAttribute("position", new T.BufferAttribute(pos, 3));
    const pts = new T.Points(pg, new T.PointsMaterial({ size: .07, color: 0xe6c77a, transparent: true, opacity: .8, sizeAttenuation: true })); scene.add(pts);
    let on = true, mx = 0, my = 0; visible(canvas, v => on = v);
    const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); rings.position.set(mobile() ? 0 : 1.7, mobile() ? 3.3 : 2.5, -1.5); rings.scale.setScalar(mobile() ? .6 : .55) };
    size(); addEventListener("resize", size); addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 }, { passive: true });
    const clock = new T.Clock(); (function loop() { requestAnimationFrame(loop); if (!on || document.hidden) return; const t = clock.getElapsedTime();
      if (!calm) { rings.rotation.y = t * .35; rings.rotation.x = Math.sin(t * .4) * .25; const q = pg.attributes.position.array; for (let i = 0; i < n; i++) { q[i * 3 + 1] += .004 + (i % 5) * .0008; if (q[i * 3 + 1] > 7.5) q[i * 3 + 1] = -7.5 } pg.attributes.position.needsUpdate = true }
      cam.position.x += (mx * 1.6 - cam.position.x) * .04; cam.position.y += (-my * 1 - cam.position.y) * .04; cam.lookAt(0, 0, 0); r.render(scene, cam) })();
    return true;
  };

  CMTD.library = (el, books, opt) => {
    if (!T) return null; const canvas = document.createElement("canvas"); canvas.setAttribute("tabindex", "0"); canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-label", "Interactive 3D library. Drag or use the arrow keys to rotate, Enter to open the book in front."); el.prepend(canvas);
    let r; try { r = mk(canvas) } catch (e) { canvas.remove(); return null }
    const N = books.length, step = Math.PI * 2 / N, R = Math.max(6.2, N * .52), W = 1.7, H = 2.4, Dp = .38;
    const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 100); cam.position.set(0, 1.4, R + 5.6);
    scene.add(new T.AmbientLight(0xffffff, .62)); const dl = new T.DirectionalLight(0xffffff, .9); dl.position.set(3, 6, R + 8); scene.add(dl);
    const gl = new T.PointLight(0xc9a24e, .8, 30); gl.position.set(0, 3, R); scene.add(gl);
    const floor = new T.Mesh(new T.CircleGeometry(R + 3.5, 64), new T.MeshBasicMaterial({ map: radial("rgba(201,162,78,.38)", "rgba(11,31,77,0)"), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; floor.position.y = -H / 2 - .02; scene.add(floor);
    const ring = new T.Mesh(new T.TorusGeometry(R, .035, 8, 140), new T.MeshBasicMaterial({ color: 0xc9a24e })); ring.rotation.x = Math.PI / 2; ring.position.y = -H / 2; scene.add(ring);
    const group = new T.Group(); scene.add(group); const meshes = [], loader = new T.TextureLoader(), shadowTex = radial("rgba(0,0,0,.55)", "rgba(0,0,0,0)");
    books.forEach((b, i) => {
      const side = new T.MeshStandardMaterial({ color: b.id % 2 ? 0x03102e : 0x03281c, roughness: .7 }), page = new T.MeshStandardMaterial({ color: 0xd9d2bd, roughness: .95 }), cap = new T.MeshStandardMaterial({ color: 0xc9c2ad, roughness: .95 });
      const front = new T.MeshStandardMaterial({ map: placeholder(b), roughness: .45, metalness: .05 });
      const m = new T.Mesh(new T.BoxGeometry(W, H, Dp), [page, side, cap, cap, front, side]); m.position.set(0, 0, R); m.userData = { book: b, i, lift: 0 };
      const piv = new T.Object3D(); piv.rotation.y = i * step; piv.add(m);
      const sh = new T.Mesh(new T.PlaneGeometry(W * 1.5, Dp * 5), new T.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.set(0, -H / 2 + .01, R); piv.add(sh);
      group.add(piv); meshes.push(m);
      if (b.cover) loader.load(b.cover, t => { t.encoding = T.sRGBEncoding; t.anisotropy = 4; front.map = t; front.needsUpdate = true });
    });
    const st = { a: 0, t: 0, drag: false, lx: 0, sx: 0, moved: 0, hover: -1, front: -1, vis: true, inside: false }; visible(el, v => st.vis = v);
    const ray = new T.Raycaster(), v2 = new T.Vector2(), tip = opt.tip;
    const pick = e => { const b = canvas.getBoundingClientRect(); v2.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); ray.setFromCamera(v2, cam); const h = ray.intersectObjects(meshes); return h.length ? h[0].object : null };
    const snap = () => st.t = Math.round(st.t / step) * step, go = d => { st.t += d * step; snap() };
    canvas.addEventListener("pointerdown", e => { st.drag = true; st.lx = st.sx = e.clientX; st.moved = 0; canvas.setPointerCapture(e.pointerId) });
    canvas.addEventListener("pointermove", e => {
      if (st.drag) { const dx = e.clientX - st.lx; st.lx = e.clientX; st.moved += Math.abs(dx); st.t += dx * .006; st.a = st.t; return }
      const m = pick(e); st.hover = m ? m.userData.i : -1; canvas.style.cursor = m ? "pointer" : "grab";
      if (tip) { if (m) { tip.textContent = m.userData.book.title; tip.style.left = e.clientX - canvas.getBoundingClientRect().left + "px"; tip.style.top = e.clientY - canvas.getBoundingClientRect().top - 14 + "px"; tip.classList.add("on") } else tip.classList.remove("on") }
    });
    const up = e => { if (!st.drag) return; st.drag = false; if (st.moved < 6) { const m = pick(e); if (m) opt.onPick(m.userData.book.id) } snap() };
    canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", () => { st.drag = false; snap() });
    canvas.addEventListener("pointerenter", () => st.inside = true); canvas.addEventListener("pointerleave", () => { st.inside = false; st.hover = -1; tip && tip.classList.remove("on") });
    const frontIdx = () => ((Math.round(-st.t / step) % N) + N) % N;
    canvas.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { go(1); e.preventDefault() } else if (e.key === "ArrowRight") { go(-1); e.preventDefault() } else if (e.key === "Enter") opt.onPick(books[frontIdx()].id) });
    const size = () => { const w = el.clientWidth, h = el.clientHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cam.position.z = R + (w < 600 ? 8.6 : 5.6) }; size(); new ResizeObserver(size).observe(el);
    let idle = 0, last = performance.now();
    (function loop() { requestAnimationFrame(loop); if (!st.vis || document.hidden) { last = performance.now(); return } const now = performance.now(), dt = Math.min((now - last) / 1000, .1), t = now / 1000; last = now;
      const ease = 1 - Math.exp(-dt * 9);
      if (!opt.calm && !st.drag && st.hover < 0 && !st.inside && document.activeElement !== canvas) { idle += dt; if (idle > 1.5) st.t -= .21 * dt } else idle = 0;
      st.a += (st.t - st.a) * ease; group.rotation.y = st.a;
      meshes.forEach((m, i) => { const u = m.userData, want = st.hover === i ? 1 : 0; u.lift += (want - u.lift) * ease; m.position.z = R + u.lift * .6; m.position.y = Math.sin(t * .9 + i) * .05 + u.lift * .1; m.scale.setScalar(1 + u.lift * .08) });
      const f = frontIdx(); if (f !== st.front) { st.front = f; opt.onFront && opt.onFront(books[f]) }
      cam.lookAt(0, 0, R - .6); r.render(scene, cam) })();
    return { next: () => go(-1), prev: () => go(1), canvas };
  };
})();
