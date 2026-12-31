/* RYSA GUIDE PRO — pure guide geometry, reusable in browser and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RysaGuides = api;
})(globalThis, function () {
  'use strict';
  const PRESETS = Object.freeze({
    reels: Object.freeze({ name: 'Instagram Reels ads', top: 14, bottom: 35, left: 6, right: 6, verified: true }),
    shorts: Object.freeze({ name: 'YouTube Shorts (starting point)', top: 12, bottom: 25, left: 6, right: 18, verified: false }),
    tiktok: Object.freeze({ name: 'TikTok (starting point)', top: 12, bottom: 28, left: 6, right: 18, verified: false }),
    custom: Object.freeze({ name: 'Custom', top: 10, bottom: 10, left: 10, right: 10, verified: false })
  });
  function validate(width, height, m) {
    if (![width, height].every(n => Number.isInteger(n) && n >= 32 && n <= 4096) || width * height > 16777216)
      throw new Error('Resolution must be 32–4096 pixels per side (max 16.7 MP).');
    if (!['top', 'bottom', 'left', 'right'].every(k => Number.isFinite(m[k]) && m[k] >= 0 && m[k] < 100))
      throw new Error('Each margin must be between 0 and 99.9%.');
    if (m.left + m.right >= 100 || m.top + m.bottom >= 100)
      throw new Error('Opposite margins must add up to less than 100%.');
    return true;
  }
  function geometry(width, height, m) {
    validate(width, height, m);
    const left = Math.round(width * m.left / 100);
    const right = width - Math.round(width * m.right / 100);
    const top = Math.round(height * m.top / 100);
    const bottom = height - Math.round(height * m.bottom / 100);
    if (right <= left || bottom <= top) throw new Error('Safe area must contain at least one pixel.');
    return { width, height, left, right, top, bottom, safeWidth: right - left, safeHeight: bottom - top };
  }
  function colorRGB(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error('Invalid guide color.');
    return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
  }
  function createPremiereTemplate(name, m, color = '#2ed9ff') {
    geometry(1080, 1920, m);
    const [r, g, b] = colorRGB(color);
    function guide(orientationType, position, pinToOpposite) {
      return { orientationType, positionType: 1, position, 'color:red': r, 'color:green': g, 'color:blue': b, pinToOpposite };
    }
    return { version: 1, guideTemplates: [{ name: String(name).slice(0, 100), guides: [
      guide(0, m.top, false), guide(0, m.bottom, true),
      guide(1, m.left, false), guide(1, m.right, true)
    ] }] };
  }
  function createSVG(g, color = '#2ed9ff', opacity = 0.25, shade = true) {
    colorRGB(color);
    if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) throw new Error('Invalid opacity.');
    const { width: w, height: h, left: l, right: r, top: t, bottom: b } = g;
    const sw = Math.max(2, Math.round(w / 360));
    const unsafe = shade ? `<path d="M0 0H${w}V${h}H0Z M${l} ${t}V${b}H${r}V${t}Z" fill="#ff385c" fill-opacity="${opacity}" fill-rule="evenodd"/>` : '';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${unsafe}<rect x="${l}" y="${t}" width="${r-l}" height="${b-t}" fill="none" stroke="${color}" stroke-width="${sw}"/></svg>`;
  }
  function drawOverlay(ctx, g, color, opacity, shade) {
    const { width: w, height: h, left: l, right: r, top: t, bottom: b } = g;
    ctx.clearRect(0, 0, w, h);
    if (shade) {
      ctx.fillStyle = `rgba(255,56,92,${opacity})`;
      ctx.fillRect(0, 0, w, t);
      ctx.fillRect(0, b, w, h - b);
      ctx.fillRect(0, t, l, b - t);
      ctx.fillRect(r, t, w - r, b - t);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, Math.round(w / 360));
    ctx.strokeRect(l, t, r - l, b - t);
  }
  return { PRESETS, validate, geometry, createPremiereTemplate, createSVG, drawOverlay };
});
