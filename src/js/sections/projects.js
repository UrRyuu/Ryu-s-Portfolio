/**
 * Featured Projects: LiquidDrag WebGL2 showcase + preview lightbox modal.
 */
export function initProjectsShowcase() {
  const host = document.getElementById('projectLiquidDrag');
  if (!host) return;

  const canvas = host.querySelector('.liquid-drag__canvas');
  const fallbackEl = host.querySelector('.liquid-drag__fallback');
  const fallbackTitle = host.querySelector('.liquid-drag__fallback-title');
  const fallbackImg = host.querySelector('.liquid-drag__fallback-img');
  const statusEl = host.querySelector('.liquid-drag__status');
  const prevBtn = host.querySelector('.liquid-drag__prev');
  const nextBtn = host.querySelector('.liquid-drag__next');

  const actionLink = document.getElementById('liquidProjectActionLink');
  const actionPreview = document.getElementById('liquidProjectActionPreview');

  const items = [
      {
          title: 'Al Furqon Al Islami',
          category: 'Web Development • Educational Website',
          description: 'Website resmi Pondok Pesantren Al Furqon Al Islami untuk informasi profil lembaga, berita, galeri, akademik, dan layanan dalam dukungan bahasa Indonesia dan Arab.',
          image: 'poto/alfurqon-al-islami.webp',
          alt: 'Pondok Pesantren Al Furqon Al Islami website',
          background: '#d7e3dc',
          color: '#10241c',
          imageScale: 1.24,
          url: 'https://alfurqonalislami.id/'
      },
      {
          title: 'Majalah Al Furqon',
          category: 'Web Development • Digital Publication',
          description: 'Platform publikasi digital berisi karya ilmiah, artikel majalah, dan literatur kajian asatidzah dengan fitur pencarian, rubrik, penulis, dan pembaca PDF.',
          image: 'poto/majalah-alfurqon.webp',
          alt: 'Majalah Pondok Pesantren Al Furqon Al Islami website',
          background: '#132720',
          color: '#f4efe2',
          imageScale: 1.24,
          url: 'https://majalah.alfurqonalislami.id/'
      },
      {
          title: 'Validasi Dokumen',
          category: 'Web Application • Document Verification',
          description: 'Aplikasi verifikasi keaslian ijazah dan dokumen akademik Pondok Pesantren Al Furqon Al Islami menggunakan kode dokumen dalam tiga bahasa (ID, EN, AR).',
          image: 'poto/cek-alfurqon.png',
          alt: 'Validasi Dokumen Pondok Pesantren Al Furqon Al Islami website',
          background: '#e5ebe8',
          color: '#11221b',
          imageScale: 1.24,
          url: 'https://cek.alfurqonalislami.id/'
      },
      {
          title: 'SiTatib Dashboard',
          category: 'System Management • Frontend',
          description: 'Dashboard manajemen pendidikan dan tata tertib siswa untuk memantau jurnal KAIH, poin, leaderboard, analisis perkembangan, serta jadwal shalat harian.',
          image: 'poto/Screenshot 2026-03-17 140825.webp',
          alt: 'SiTatib Educational Dashboard',
          background: '#dfe6f4',
          color: '#111827',
          imageScale: 1.24,
          url: null
      }
  ];

  const count = items.length;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const at = n => ((n % count) + count) % count;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const options = {
      draggable: true,
      rotateImages: false,
      loop: true,
      duration: 0.85,
      dragSensitivity: 1,
      distortion: 1,
      dispersion: 1,
      shine: 1,
      titleSize: 0.78,
      imageSize: 1.05,
      fontFamily: "'Space Grotesk', sans-serif",
      fontWeight: 700,
      maxDpr: 2
  };

  const vertexSrc = `#version 300 es
  out vec2 uv;
  void main() {
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    uv = vec2(p.x, 1.0 - p.y);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
  }`;
  const fragmentSrc = `#version 300 es
  precision highp float;
  in vec2 uv;
  out vec4 fragColor;
  uniform sampler2D titleA, titleB, imageA, imageB;
  uniform vec3 bgA, bgB;
  uniform vec2 sizes;
  uniform bool rotateImages;
  uniform vec4 layoutA, layoutB;
  uniform vec3 effects;
  uniform float aspect, progress, velocity, pointerY;

  float bell(float x) { return exp(-x * x); }

  vec3 layer(sampler2D tex, vec2 p, float split, vec3 base) {
    vec2 dx = dFdx(p), dy = dFdy(p);
    vec4 c = textureGrad(tex, p, dx, dy);
    if (split < 0.00005) return c.rgb + base * (1.0 - c.a);
    vec4 r = textureGrad(tex, p - vec2(split, 0.0), dx, dy);
    vec4 b = textureGrad(tex, p + vec2(split, 0.0), dx, dy);
    return vec3(r.r, c.g, b.b) + base * (1.0 - vec3(r.a, c.a, b.a));
  }

  vec3 slide(vec2 p, float offset, vec3 bg, sampler2D title, sampler2D product, vec4 metrics, float split) {
    float scale = min(1.0, aspect / 1.9);
    float unit = min(1.0, aspect * 0.8);
    vec2 light = (p - vec2(0.5 - offset * 0.2, 0.24)) * vec2(aspect, 1.0);
    vec3 color = bg + 0.08 * exp(-2.55 * dot(light, light));

    bool isSplit = metrics.w > 1.5;
    float titleY = isSplit ? 0.145 : (0.165 + 0.05 * (1.0 - scale));
    vec2 t = (p - vec2(0.5 - offset * 0.2422, titleY + 0.084 * abs(offset))) * vec2(aspect, 1.0);
    t.y += 0.07 * offset * t.x;
    float textWidth = min(0.24 * scale * metrics.x, 0.82 * aspect) * sizes.x;
    vec2 q = t / max(0.001, textWidth) * vec2(1.0, metrics.y) + 0.5;
    color = layer(title, q, split / max(0.001, textWidth), color);

    float imgY = isSplit ? 0.59 : (0.58 + 0.02 * (1.0 - scale));
    vec2 i = (p - vec2(0.5 - offset * 0.26, imgY)) * vec2(aspect, 1.0);
    if (rotateImages) {
      float a = offset * 0.52;
      i = mat2(cos(a), -0.74 * sin(a), 1.35 * sin(a), cos(a)) * i;
    }
    vec2 contentSize;
    if (isSplit) {
      float maxH = 0.67;
      float contentW = min(0.82 * aspect, maxH * metrics.w);
      contentSize = vec2(contentW, contentW / max(0.1, metrics.w));
    } else {
      float side = max(0.001, 1.08 * unit * sizes.y * metrics.z);
      contentSize = vec2(side, side);
    }
    return layer(product, i / contentSize + 0.5, split / contentSize.x, color);
  }

  void main() {
    float amount = smoothstep(0.0, 0.18, min(progress, 1.0 - progress));
    float speed = clamp(velocity, -3.0, 3.0);
    float y = uv.y - pointerY;
    float bow = bell(y * 3.45);
    float curl = cos(uv.y * 6.28 - 0.45) * 0.017;
    float edge = 1.125 - 1.25 * progress + amount * (curl + 0.035 * speed - 0.185 * tanh(speed * 0.62) * bow);
    float d = uv.x - edge;
    float w = 1.0 + 0.08 * sin(uv.y * 5.4 - progress * 4.0) - 0.16 * bow;
    float x = d / w;
    float lens = bell(x * (14.0 + 2.0 * bow));
    float band = bell(x * 6.2);
    vec2 p = uv;
    p.x += (x * 1.22 * lens - 0.004 * sin(x * 48.0) * band + 0.012 * speed * band) * amount * effects.x;
    p.y += (y * 0.023 * lens + 0.013 * sin(uv.y * 7.5 + x * 21.0) * band) * amount * effects.x;
    float split = (0.006 * lens + 0.0018 * band) * effects.y * amount;
    float mixEdge = smoothstep(-0.014, 0.014, d);
    vec3 color;
    if (mixEdge < 1.0) color = slide(p, progress, bgA, titleA, imageA, layoutA, split);
    if (mixEdge > 0.0) {
      vec3 other = slide(p, progress - 1.0, bgB, titleB, imageB, layoutB, split);
      color = mixEdge == 1.0 ? other : mix(color, other, mixEdge);
    }
    float ridge = x + 0.023 * cos(uv.y * 6.28) + 0.008 + 0.008 * sin(uv.y * 14.0);
    float glint = smoothstep(-1.25, 1.25, speed);
    float gleam = 0.19 * bell(ridge * 63.0) + 0.095 * bell(ridge * 34.0);
    gleam += mix(0.23, 0.035, glint) * bell((ridge + 0.083) * 90.0);
    gleam += mix(0.052, 0.223, glint) * bell((ridge - 0.134) * 92.0);
    gleam += 0.075 * bell((ridge - 0.207) * 52.0) + 0.061 * bell((ridge + 0.174) * 44.0);
    color += amount * effects.z * (gleam * (1.0 - color * 0.62) + 0.13 * band * (0.53 - color));
    fragColor = vec4(color, 1.0);
  }`;

  const makeProgram = (gl) => {
      const program = gl.createProgram();
      for (const [type, source] of [[gl.VERTEX_SHADER, vertexSrc], [gl.FRAGMENT_SHADER, fragmentSrc]]) {
          const shader = gl.createShader(type);
          gl.shaderSource(shader, source);
          gl.compileShader(shader);
          gl.attachShader(program, shader);
          gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.deleteProgram(program);
          return null;
      }
      gl.useProgram(program);
      return program;
  };

  const wrapLines = (ctx, text, maxWidth) => {
      const words = text.split(' ');
      const lines = [];
      let line = '';
      words.forEach(word => {
          const candidate = line ? `${line} ${word}` : word;
          if (ctx.measureText(candidate).width > maxWidth && line) {
              lines.push(line);
              line = word;
          } else {
              line = candidate;
          }
      });
      if (line) lines.push(line);
      return lines;
  };

  const createRenderer = (refresh) => {
      const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
      if (!gl) return null;
      const program = makeProgram(gl);
      if (!program) return null;

      const uniforms = {};
      ['aspect', 'progress', 'velocity', 'pointerY', 'bgA', 'bgB', 'layoutA', 'layoutB', 'sizes', 'rotateImages', 'effects'].forEach(k => {
          uniforms[k] = gl.getUniformLocation(program, k);
      });
      ['titleA', 'imageA', 'titleB', 'imageB'].forEach((name, i) => gl.uniform1i(gl.getUniformLocation(program, name), i));
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

      const buffer = document.createElement('canvas');
      const ctx = buffer.getContext('2d');
      const swatch = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      swatch.canvas.width = swatch.canvas.height = 1;
      const cache = new Map();
      let lastFont = '';
      let lastSplitMode = null;

      const upload = (texture) => {
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
      };

      const paintTitle = (idx, entry) => {
          const { title, color, background } = items[idx];
          buffer.width = Math.round(clamp(canvas.width * 1.5, 960, 1536));
          buffer.height = Math.round(buffer.width / 3);
          swatch.fillStyle = background || '#d4d7e5';
          swatch.fillRect(0, 0, 1, 1);
          entry.bg = Array.from(swatch.getImageData(0, 0, 1, 1).data.slice(0, 3), v => v / 255);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, buffer.width, buffer.height);
          ctx.font = lastFont;
          if ('letterSpacing' in ctx) ctx.letterSpacing = '-6px';
          const measured = ctx.measureText(title);
          const width = measured.width;
          const fullWidth = Math.max(920, width + 80);
          const h = measured.actualBoundingBoxAscent || 140;
          const scale = buffer.width / fullWidth;
          ctx.translate(buffer.width / 2, buffer.height / 2);
          ctx.scale(scale, scale);
          ctx.fillStyle = color || '#171923';
          ctx.fillText(title, -width / 2, h / 2);
          entry.metrics = [fullWidth / 200, buffer.width / buffer.height, items[idx].imageScale ?? 1, lastSplitMode ? 2.47 : 1];
          upload(entry.title);
      };

      const paintContent = (idx, entry, isSplit) => {
          const item = items[idx];
          const image = entry.image;
          if (!image.naturalWidth) return;

          if (isSplit) {
              const W = 1680;
              const H = 680;
              buffer.width = W;
              buffer.height = H;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.clearRect(0, 0, W, H);
              if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

              // Left column: category eyebrow, accent bar, crisp website description
              const leftX = 36;
              const leftW = 550;
              const ink = item.color || '#111827';

              ctx.font = "700 21px 'Space Grotesk', sans-serif";
              const catText = item.category.toUpperCase();
              ctx.font = "500 32px 'Inter', sans-serif";
              const descLines = wrapLines(ctx, item.description, leftW);
              const lineH = 50;
              const blockH = 24 + 28 + descLines.length * lineH;
              let cursorY = Math.max(40, (H - blockH) / 2);

              ctx.fillStyle = ink;
              ctx.globalAlpha = 0.72;
              ctx.font = "700 20px 'Space Grotesk', sans-serif";
              if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
              ctx.fillText(catText, leftX, cursorY + 18);
              if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

              cursorY += 48;
              ctx.fillStyle = ink;
              ctx.globalAlpha = 0.92;
              ctx.font = "500 31px 'Inter', sans-serif";
              descLines.forEach((line, i) => {
                  ctx.fillText(line, leftX, cursorY + 28 + i * lineH);
              });
              ctx.globalAlpha = 1;

              // Right column: large rounded screenshot card with dual soft shadow
              const rightAreaX = 655;
              const rightAreaW = W - rightAreaX - 36;
              const rightMaxH = H - 96;
              const drawScale = Math.min(rightAreaW / image.naturalWidth, rightMaxH / image.naturalHeight);
              const w = image.naturalWidth * drawScale;
              const h = image.naturalHeight * drawScale;
              const x = rightAreaX + (rightAreaW - w) / 2;
              const y = (H - h) / 2;
              const r = Math.min(26, w * 0.028);

              const roundedPath = () => {
                  ctx.beginPath();
                  ctx.roundRect(x, y, w, h, r);
                  ctx.closePath();
              };

              ctx.save();
              ctx.shadowColor = 'rgba(0,0,0,0.28)';
              ctx.shadowBlur = 46;
              ctx.shadowOffsetY = 24;
              ctx.fillStyle = '#ffffff';
              roundedPath();
              ctx.fill();
              ctx.shadowColor = 'rgba(0,0,0,0.16)';
              ctx.shadowBlur = 16;
              ctx.shadowOffsetY = 10;
              roundedPath();
              ctx.fill();
              ctx.restore();

              ctx.save();
              roundedPath();
              ctx.clip();
              ctx.drawImage(image, x, y, w, h);
              ctx.restore();

              ctx.save();
              roundedPath();
              ctx.lineWidth = 3;
              ctx.strokeStyle = 'rgba(0,0,0,0.16)';
              ctx.stroke();
              ctx.restore();

              entry.metrics[3] = W / H;
          } else {
              const side = Math.round(clamp(canvas.width * 1.25, 768, 1280));
              buffer.width = side;
              buffer.height = side;
              ctx.setTransform(1, 0, 0, 1, 0, 0);
              ctx.clearRect(0, 0, side, side);
              const drawScale = (0.86 * side) / Math.max(image.naturalWidth, image.naturalHeight * 1.6);
              const w = image.naturalWidth * drawScale;
              const h = image.naturalHeight * drawScale;
              const x = (side - w) / 2;
              const y = (side - h) / 2;
              const r = Math.min(24, w * 0.032);

              const roundedPath = () => {
                  ctx.beginPath();
                  ctx.roundRect(x, y, w, h, r);
                  ctx.closePath();
              };

              ctx.save();
              ctx.shadowColor = 'rgba(0,0,0,0.28)';
              ctx.shadowBlur = side * 0.04;
              ctx.shadowOffsetY = side * 0.022;
              ctx.fillStyle = '#ffffff';
              roundedPath();
              ctx.fill();
              ctx.restore();

              ctx.save();
              roundedPath();
              ctx.clip();
              ctx.drawImage(image, x, y, w, h);
              ctx.restore();

              ctx.save();
              roundedPath();
              ctx.lineWidth = Math.max(2, side * 0.0025);
              ctx.strokeStyle = 'rgba(0,0,0,0.16)';
              ctx.stroke();
              ctx.restore();

              entry.metrics[3] = 1;
          }

          upload(entry.product);
          entry.ready = true;
      };

      const load = (idx) => {
          const cached = cache.get(idx);
          if (cached) return cached;
          const image = new Image();
          const entry = {
              title: gl.createTexture(),
              product: gl.createTexture(),
              image,
              bg: [0.85, 0.85, 0.88],
              metrics: [4, 3, 1, lastSplitMode ? 2.47 : 1],
              ready: false
          };
          cache.set(idx, entry);
          paintTitle(idx, entry);
          image.crossOrigin = 'anonymous';
          image.decoding = 'async';
          image.onload = () => {
              paintContent(idx, entry, lastSplitMode);
              refresh();
          };
          image.src = items[idx].image;
          return entry;
      };

      const bind = (entry, start) => {
          gl.activeTexture(gl.TEXTURE0 + start);
          gl.bindTexture(gl.TEXTURE_2D, entry.title);
          gl.activeTexture(gl.TEXTURE0 + start + 1);
          gl.bindTexture(gl.TEXTURE_2D, entry.product);
      };

      return {
          resetFont() { lastFont = ''; },
          draw(position, speed, y) {
              const isSplit = host.clientWidth > 768;
              const font = `${options.fontWeight} 200px ${options.fontFamily}`;
              if (lastFont !== font || lastSplitMode !== isSplit) {
                  lastFont = font;
                  lastSplitMode = isSplit;
                  cache.forEach((entry, i) => {
                      paintTitle(i, entry);
                      if (entry.image.complete && entry.image.naturalWidth) paintContent(i, entry, isSplit);
                  });
              }
              const base = Math.floor(position);
              const progress = position - base;
              const current = at(base);
              const next = at(base + 1);
              const prev = at(base - 1);
              const a = load(current);
              const b = progress ? load(next) : a;
              if (!progress && a.ready) {
                  load(next);
                  load(prev);
              }
              if (!a.ready || !b.ready) return false;
              bind(a, 0);
              bind(b, 2);
              gl.uniform3fv(uniforms.bgA, a.bg);
              gl.uniform3fv(uniforms.bgB, b.bg);
              gl.uniform4fv(uniforms.layoutA, a.metrics);
              gl.uniform4fv(uniforms.layoutB, b.metrics);
              const dynamicImageSize = isSplit ? options.imageSize : 0.8;
              const dynamicTitleSize = isSplit ? options.titleSize : 0.92;
              gl.uniform2f(uniforms.sizes, dynamicTitleSize, dynamicImageSize);
              gl.uniform1i(uniforms.rotateImages, options.rotateImages ? 1 : 0);
              gl.uniform3f(uniforms.effects, options.distortion, options.dispersion, options.shine);
              gl.uniform1f(uniforms.aspect, canvas.width / canvas.height);
              gl.uniform1f(uniforms.progress, progress);
              gl.uniform1f(uniforms.velocity, speed);
              gl.uniform1f(uniforms.pointerY, y);
              gl.viewport(0, 0, canvas.width, canvas.height);
              gl.drawArrays(gl.TRIANGLES, 0, 3);
              return true;
          },
          dispose() {
              cache.forEach(entry => {
                  entry.image.onload = null;
                  gl.deleteTexture(entry.title);
                  gl.deleteTexture(entry.product);
              });
              cache.clear();
              gl.deleteProgram(program);
          }
      };
  };

  let frame = 0;
  let last = performance.now();
  let selected = 0;
  let position = 0;
  let target = 0;
  let velocity = 0;
  let pointerY = 0.5;
  let drag = null;
  let tween = null;
  let useFallback = true;

  const syncUI = (idx) => {
      const item = items[idx];
      host.style.background = item.background;
      statusEl.textContent = `${idx + 1} of ${count}. ${item.title}. ${item.category}. ${item.description}`;
      fallbackTitle.textContent = item.title;
      fallbackTitle.style.color = item.color;
      fallbackImg.src = item.image;
      fallbackImg.alt = item.alt;

      if (item.url) {
          if (actionLink) {
              actionLink.hidden = false;
              actionLink.href = item.url;
          }
          if (actionPreview) actionPreview.hidden = true;
      } else {
          if (actionLink) actionLink.hidden = true;
          if (actionPreview) {
              actionPreview.hidden = false;
              actionPreview.dataset.previewSrc = item.image;
              actionPreview.dataset.previewAlt = item.alt;
          }
      }
  };

  const setFallbackVisibility = (show) => {
      if (useFallback === show) return;
      useFallback = show;
      canvas.style.visibility = show ? 'hidden' : 'visible';
      fallbackEl.hidden = !show;
  };

  const refresh = () => {
      if (!frame) {
          last = performance.now();
          frame = requestAnimationFrame(tick);
      }
  };

  let renderer = createRenderer(refresh);
  syncUI(0);
  setFallbackVisibility(!renderer);

  function tick(now) {
      frame = 0;
      const dt = clamp((now - last) / 1000, 0.001, 0.05);
      last = now;
      const before = position;

      if (drag && renderer && !motion.matches) {
          const offset = position - target;
          const decay = Math.exp(-20 * dt);
          const travel = (velocity + 20 * offset) * dt;
          position = target + (offset + travel) * decay;
          velocity = (velocity - 20 * travel) * decay;
          if (Math.abs(target - position) < 0.0001 && Math.abs(velocity) < 0.001) {
              position = target;
              velocity = 0;
          }
      } else if (tween) {
          const t = !renderer || motion.matches || tween.length <= 0 ? 1 : clamp((now - tween.start) / tween.length, 0, 1);
          let ease = t * t * (3 - 2 * t);
          if (tween.momentum !== null) {
              const slope = 1 - tween.momentum;
              ease = (1 - (1 + 7 * t * slope) * Math.exp(-7 * t)) / (1 - (1 + 7 * slope) * Math.exp(-7));
          }
          position = tween.from + (tween.to - tween.from) * ease;
          velocity += ((position - before) / dt - velocity) * (1 - Math.exp(-dt / 0.035));
          if (t === 1) {
              selected = position = target = at(tween.to);
              tween = null;
              velocity = 0;
          }
      }

      const width = host.clientWidth;
      const height = host.clientHeight;
      if (width && height && renderer) {
          const dpr = Math.min(window.devicePixelRatio || 1, options.maxDpr, Math.sqrt(2400000 / (width * height)));
          const w = Math.round(width * dpr);
          const h = Math.round(height * dpr);
          if (canvas.width !== w || canvas.height !== h) {
              canvas.width = w;
              canvas.height = h;
          }
          const ready = renderer.draw(position, velocity, pointerY);
          if (!tween && !drag) setFallbackVisibility(!ready);
      } else {
          setFallbackVisibility(true);
      }

      if (tween || (drag && renderer && !motion.matches && (position !== target || Math.abs(velocity) > 0.001))) {
          refresh();
      }
  }

  const animateTo = (to, release) => {
      const lead = target - position;
      target = to;
      const next = at(target);
      const distance = Math.min(1, Math.abs(target - position));
      const length = options.duration * (release ? 800 : 1000 * Math.sqrt(distance));
      tween = {
          from: position,
          to: target,
          start: performance.now(),
          length: position === target ? 0 : length,
          momentum: release && distance > 0 ? clamp((1.38 * lead) / (target - position), 0, 1) : null
      };
      if (next !== selected) {
          selected = next;
          syncUI(next);
      }
      refresh();
  };

  const go = (step) => {
      if (drag) return;
      pointerY = 0.5;
      const next = (tween ? tween.to : selected) + step;
      if (Math.abs(next - position) > 2) return;
      animateTo(next, false);
  };

  prevBtn.addEventListener('click', () => go(-1));
  nextBtn.addEventListener('click', () => go(1));

  host.addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          go(e.key === 'ArrowRight' ? 1 : -1);
      }
  });

  host.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
      const bounds = host.getBoundingClientRect();
      host.setPointerCapture(e.pointerId);
      host.style.cursor = 'grabbing';
      host.focus({ preventScroll: true });
      drag = { id: e.pointerId, x: e.clientX, origin: position, time: e.timeStamp, speed: 0, bounds };
      tween = null;
      velocity = 0;
      target = position;
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
  });

  host.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const { bounds, origin, x } = drag;
      const delta = ((x - e.clientX) * options.dragSensitivity) / bounds.width;
      const next = clamp(origin + delta, Math.ceil(origin) - 1, Math.floor(origin) + 1);
      const speed = ((next - target) * 1000) / Math.max(8, e.timeStamp - drag.time);
      drag.speed = 0.4 * drag.speed + 0.6 * speed;
      drag.time = e.timeStamp;
      pointerY = clamp((e.clientY - bounds.top) / bounds.height, 0, 1);
      target = next;
      refresh();
  });

  const onPointerUp = (e) => {
      if (!drag || drag.id !== e.pointerId) return;
      const { origin, speed, time } = drag;
      const delta = target - origin;
      const flick = e.timeStamp - time < 100 && Math.abs(speed) > 0.55 && Math.abs(delta) > 0.025;
      const advance = e.type === 'pointerup' && (Math.abs(delta) > 0.15 || flick);
      const to = advance ? (delta > 0 ? Math.floor(origin) + 1 : Math.ceil(origin) - 1) : Math.round(origin);
      drag = null;
      host.style.cursor = 'grab';
      animateTo(to, true);
  };

  host.addEventListener('pointerup', onPointerUp);
  host.addEventListener('pointercancel', onPointerUp);
  host.addEventListener('lostpointercapture', onPointerUp);

  canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      renderer?.dispose();
      renderer = null;
      setFallbackVisibility(true);
  });

  canvas.addEventListener('webglcontextrestored', () => {
      renderer = createRenderer(refresh);
      refresh();
  });

  const observer = new ResizeObserver(refresh);
  observer.observe(host);
  document.fonts?.addEventListener('loadingdone', () => {
      renderer?.resetFont();
      refresh();
  });

  refresh();
}

export function initProjectLightbox() {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('zoomedImage');
  const closeBtn = document.querySelector('.close-modal');
  let lastPreviewTrigger = null;

  const openModal = (src, alt, trigger) => {
      if (!modal || !modalImg) return;
      lastPreviewTrigger = trigger || null;
      modalImg.src = src;
      modalImg.alt = alt || 'Project preview';
      modal.style.display = 'flex';
      requestAnimationFrame(() => {
          modal.classList.add('show');
          closeBtn?.focus();
      });
  };

  const closeModal = () => {
      if (!modal || (!modal.classList.contains('show') && modal.style.display !== 'flex')) return;
      modal.classList.remove('show');
      setTimeout(() => {
          modal.style.display = 'none';
          lastPreviewTrigger?.focus();
      }, 300);
  };

  document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-preview-src]');
      if (!trigger || !trigger.dataset.previewSrc) return;
      openModal(trigger.dataset.previewSrc, trigger.dataset.previewAlt, trigger);
  });

  closeBtn?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
      if (e.target === modal) {
          closeModal();
      }
  });
  document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
          closeModal();
      }
  });
}
