import { useEffect, useRef } from 'react';

// The org headers open out of their marks, as the Zenderal page's sections open out of its emblem. The header pins
// (`<prefix>__top` over `<prefix>__run`) with the solid mark (`__art`, its name under it as `__byline`) in the middle
// of a black screen. Scrolling on, the mark fades as the scene behind it (`__portal`) shows through its silhouette
// (`mask`: the mark's alpha with its holes filled), which grows about the mark's largest solid circle until that
// circle covers the screen; then the header text (`__inner`) fades in with the shade that keeps it readable (`__shade`).
// `mark` is the art's width in px, its height / width, and that circle's centre (fractions of the art's width and
// height) and radius (a fraction of its width). `onOpen` runs once, as the mark starts to open. The section gets
// `is-portal` while this runs; reduced motion leaves a plain header.

const ramp = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const ease = (x) => x * x * (3 - 2 * x);

export function useMarkReveal(root, { prefix, mark, mask, onOpen }) {
  const opened = useRef(onOpen);
  opened.current = onOpen;
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const section = root.current;
    const q = (name) => section.querySelector(`.${prefix}__${name}`);
    const run = q('run');
    const pin = q('top');
    const portal = q('portal');
    const art = q('art');
    const byline = q('byline');
    const inner = q('inner');
    const shade = q('shade');
    const url = `url(${mask})`;
    let open = false;
    section.classList.add('is-portal');
    let frame = 0;
    const update = () => {
      frame = 0;
      // 0 as the pin sticks, 1 as it lets go; the mark rests at 0, so it scrolls in with the pin first.
      const t = ramp(-run.getBoundingClientRect().top, 0, run.offsetHeight - pin.offsetHeight);
      if (!open && t > 0.02) {
        open = true;
        opened.current?.();
      }
      const text = ease(ramp(t, 0.55, 0.72));
      inner.style.opacity = text.toFixed(3);
      inner.style.transform = `translateY(${(24 * (1 - text)).toFixed(1)}px)`;
      // Hidden until it fades in, so its links can't be clicked through the mark.
      inner.style.visibility = text > 0 ? '' : 'hidden';
      // The scene shows bright through the mark; the shade comes in with the text.
      if (shade) shade.style.opacity = (0.3 + 0.7 * text).toFixed(3);
      if (t === 1) {
        portal.style.maskImage = portal.style.maskSize = portal.style.maskPosition = '';
        art.style.opacity = byline.style.opacity = '0';
        return;
      }
      // Centred at rest (larger on phones); it grows about the circle's centre until the circle covers the farthest
      // corner.
      const W = pin.offsetWidth;
      const H = pin.offsetHeight;
      const w0 = Math.min(W * (W < 760 ? 0.7 : 0.5), (H * 0.56) / mark.ratio);
      const h0 = w0 * mark.ratio;
      const ax = W / 2 + (mark.cx - 0.5) * w0;
      const ay = H / 2 + (mark.cy - 0.5) * h0;
      const w1 = Math.hypot(Math.max(ax, W - ax), Math.max(ay, H - ay)) / mark.radius;
      const w = w0 * (w1 / w0) ** ease(ramp(t, 0.08, 0.6));
      const h = w * mark.ratio;
      const x = ax - mark.cx * w;
      const y = ay - mark.cy * h;
      portal.style.maskImage = url;
      portal.style.maskSize = `${w.toFixed(1)}px ${h.toFixed(1)}px`;
      portal.style.maskPosition = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      const solid = 1 - ease(ramp(t, 0.04, 0.24));
      art.style.opacity = solid.toFixed(3);
      art.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(w / mark.w).toFixed(4)})`;
      byline.style.opacity = solid.toFixed(3);
      byline.style.transform = `translate(${(W / 2).toFixed(1)}px, ${(y + h + 28).toFixed(1)}px) translateX(-50%)`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
      section.classList.remove('is-portal');
      for (const el of [portal, art, byline, inner, shade]) el?.removeAttribute('style');
    };
  }, [root, prefix, mark, mask]);
}
