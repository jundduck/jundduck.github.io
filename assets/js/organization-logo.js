// Render the original supplied logos without their white backing.
// This presentation-only transform keeps the originals available unchanged.
(function () {
  function prepareLogo(img) {
    if (!img.naturalWidth || !img.naturalHeight || img.dataset.logoPrepared) return;
    const motif = img.dataset.organizationLogo === 'motif';
    const w = img.naturalWidth, h = img.naturalHeight;
    // The original MOTIF asset contains the wordmark below the monogram.
    const x = motif ? Math.round(w * 0.31) : 0;
    const y = motif ? Math.round(h * 0.24) : 0;
    const cw = motif ? Math.round(w * 0.38) : w;
    const ch = motif ? Math.round(h * 0.31) : h;
    const canvas = document.createElement('canvas');
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      ctx.drawImage(img, x, y, cw, ch, 0, 0, cw, ch);
      const pixels = ctx.getImageData(0, 0, cw, ch);
      const d = pixels.data;
      for (let i = 0; i < d.length; i += 4) {
        const px = (i / 4) % cw, py = Math.floor(i / 4 / cw);
        // Retain the white/silver details within the Army's central seal.
        if (!motif && Math.hypot(px / cw - 0.5, py / ch - 0.49) < 0.20) continue;
        const lo = Math.min(d[i], d[i + 1], d[i + 2]);
        const hi = Math.max(d[i], d[i + 1], d[i + 2]);
        if (hi - lo > 40 || lo < 190) continue;
        // Fade near-white antialiased edges instead of leaving a white halo.
        const alpha = Math.max(0, Math.min(1, (247 - lo) / 57));
        d[i + 3] = Math.round(d[i + 3] * alpha);
      }
      ctx.putImageData(pixels, 0, 0);
      img.dataset.logoPrepared = 'true';
      img.src = canvas.toDataURL('image/png');
    } catch (error) {
      // Keep the source image if canvas processing is unavailable.
      console.warn('Organization logo could not be prepared', error);
    }
  }
  document.querySelectorAll('img[data-organization-logo]').forEach(function (img) {
    if (img.complete) prepareLogo(img);
    else img.addEventListener('load', function () { prepareLogo(img); }, { once: true });
  });
})();
