import React, { useEffect, useRef, useState } from 'react';
import './TreasureMapSection.css';

const MOBILE_BREAKPOINT = 850;
const fmt = (value) => Number(value.toFixed(2));
const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

// Deterministic "randomness" (0..1) so the hand-drawn irregularity is stable
// between renders, resizes and reloads instead of jumping around.
const rand = (index, salt) => {
  const s = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const pointOnCubic = (p0, p1, p2, p3, t) => {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return {
    x: a * p0.x + b * p1.x + c * p2.x + d * p3.x,
    y: a * p0.y + b * p1.y + c * p2.y + d * p3.y,
  };
};

const readRect = (element, flowRect) => {
  if (!element) return null;
  const rect = element.getBoundingClientRect();
  return {
    left: rect.left - flowRect.left,
    right: rect.right - flowRect.left,
    top: rect.top - flowRect.top,
    bottom: rect.bottom - flowRect.top,
    width: rect.width,
    height: rect.height,
    centerX: rect.left - flowRect.left + rect.width / 2,
    centerY: rect.top - flowRect.top + rect.height / 2,
  };
};

const routeIsMobile = (flowWidth) => {
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
  }
  return flowWidth <= MOBILE_BREAKPOINT;
};

const cubicHitsRects = (p0, p1, p2, p3, rects) => {
  for (let i = 1; i < 30; i += 1) {
    const pt = pointOnCubic(p0, p1, p2, p3, i / 30);
    for (const r of rects) {
      if (pt.x > r.left && pt.x < r.right && pt.y > r.top && pt.y < r.bottom) return true;
    }
  }
  return false;
};

const padRect = (r, pad) => ({
  left: r.left - pad,
  right: r.right + pad,
  top: r.top - pad,
  bottom: r.bottom + pad,
});

const segmentPath = (a, p1, p2, b) =>
  `M ${fmt(a.x)} ${fmt(a.y)} C ${fmt(p1.x)} ${fmt(p1.y)} ${fmt(p2.x)} ${fmt(p2.y)} ${fmt(b.x)} ${fmt(b.y)}`;

/**
 * Build the route from the real rendered positions.
 *
 * Desktop: each connector leaves the edge of one icon, meanders through one
 * irregular waypoint (a gentle, uneven wave with a horizontal tangent so the
 * two Bézier halves join without a kink) and lands on the edge of the next.
 *
 * Mobile: the steps zig-zag (icon on one side, copy on the other, alternating).
 * The connector drops out of the bottom of an icon, stays in that icon's clear
 * column until it is below the row, swings across in the whitespace between
 * rows and arrives from above on the next icon. A sampling check guarantees it
 * never cuts through any paragraph; if a sample would, the handles are pulled
 * longer/straighter until it is clear.
 */
const measureRoute = (flow) => {
  const flowRect = flow.getBoundingClientRect();
  const { width, height } = flowRect;
  const nodeEls = Array.from(flow.querySelectorAll('.howto-step-node'));
  if (width <= 0 || height <= 0 || nodeEls.length < 2) return null;

  const nodes = nodeEls.map((n) => readRect(n, flowRect));
  const icons = nodeEls.map((n) => readRect(n.querySelector('.howto-icon-art'), flowRect));
  const contents = nodeEls.map((n) => readRect(n.querySelector('.howto-step-content'), flowRect));
  if ([...nodes, ...icons, ...contents].some((r) => !r)) return null;

  const mobile = routeIsMobile(width);
  const paths = [];
  const segments = [];
  const dots = [];

  for (let i = 0; i < nodes.length - 1; i += 1) {
    const s = icons[i];
    const e = icons[i + 1];
    const trim = s.width * 0.43; // stop at the edge of the illustration, not its centre

    if (!mobile) {
      const dir = Math.sign(e.centerX - s.centerX) || 1;
      const a = { x: s.centerX + dir * trim, y: s.centerY };
      const b = { x: e.centerX - dir * trim, y: e.centerY };
      const dx = b.x - a.x;
      const amp = (i % 2 === 0 ? -1 : 1) * (12 + rand(i, 1) * 18);
      const mid = {
        x: a.x + dx * (0.4 + rand(i, 2) * 0.2),
        y: (a.y + b.y) / 2 + amp,
      };

      const c1 = { x: a.x + (mid.x - a.x) * 0.5, y: a.y - amp * (0.25 + rand(i, 3) * 0.3) };
      const c2 = { x: mid.x - (mid.x - a.x) * 0.42, y: mid.y };
      const c3 = { x: mid.x + (b.x - mid.x) * 0.42, y: mid.y };
      const c4 = { x: b.x - (b.x - mid.x) * 0.5, y: b.y + amp * (0.2 + rand(i, 4) * 0.3) };

      const first = segmentPath(a, c1, c2, mid);
      const second = `C ${fmt(c3.x)} ${fmt(c3.y)} ${fmt(c4.x)} ${fmt(c4.y)} ${fmt(b.x)} ${fmt(b.y)}`;
      paths.push(first);
      paths.push(second);
      segments.push(`${first} ${second}`);
      dots.push(pointOnCubic(a, c1, c2, mid, 0.5));
      continue;
    }

    // ── Mobile zig-zag ────────────────────────────────────────────
    const a = { x: s.centerX, y: s.centerY + trim };
    const b = { x: e.centerX, y: e.centerY - trim };
    const rowBottom = Math.max(nodes[i].bottom, a.y + 6);
    const gap = Math.max(28, b.y - rowBottom);
    const sideWobble = clamp(Math.abs(e.centerX - s.centerX) * 0.12, 4, 14);

    let p1 = {
      x: a.x + (rand(i, 1) - 0.5) * sideWobble * 2,
      y: Math.min(b.y - 8, rowBottom + gap * (0.22 + rand(i, 2) * 0.16)),
    };
    let p2 = {
      x: b.x + (rand(i, 3) - 0.5) * sideWobble * 2,
      y: b.y - gap * (0.3 + rand(i, 4) * 0.16),
    };
    p2.y = Math.max(p2.y, p1.y);

    const blockers = [contents[i], contents[i + 1]].map((c) => padRect(c, 12));
    for (let n = 0; n < 16 && cubicHitsRects(a, p1, p2, b, blockers); n += 1) {
      // Keep the line in its own column for longer before it swings across.
      p1 = { x: a.x + (p1.x - a.x) * 0.75, y: Math.min(b.y - 4, p1.y + gap * 0.07) };
      p2 = { x: b.x + (p2.x - b.x) * 0.75, y: Math.max(p1.y, p2.y) };
    }

    p1.x = clamp(p1.x, 4, width - 4);
    p2.x = clamp(p2.x, 4, width - 4);

    const seg = segmentPath(a, p1, p2, b);
    paths.push(seg);
    segments.push(seg);
    dots.push(pointOnCubic(a, p1, p2, b, 0.5));
  }

  return { width, height, path: paths.join(' '), segments, dots };
};

// ── Illustrations ──────────────────────────────────────────────
// Every moving part carries a `howto-*` class; the motion lives in the CSS
// (same approach as the Bento section), so the SVG markup stays static.
const INK = '#163f33';
const MINT = '#35b98d';
const SAGE = '#8cb9a5';
const PALE = '#deefe6';
const PAPER = '#edf6f1';

/* Step 1 — "Picture the ingredients": a label with an ingredient list,
   scanner brackets + a scan line sweeping over it, and a magnifier that
   ticks it off. */
const Step1SearchIcon = () => (
  <svg viewBox="0 0 80 80" fill="none" className="howto-step-svg" aria-hidden="true">
    <path d="M22 28C16 18 32 10 44 14C56 18 68 28 64 44C60 60 46 72 30 68C14 64 28 38 22 28Z" fill={PALE} className="howto-blob" />
    <rect x="20" y="16" width="34" height="46" rx="5" fill="#fff" stroke={INK} strokeWidth="2.5" />
    <circle cx="27" cy="26" r="2" fill={MINT} className="howto-list-dot howto-list-dot--a" />
    <line x1="33" y1="26" x2="47" y2="26" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="27" cy="34" r="2" fill={MINT} className="howto-list-dot howto-list-dot--b" />
    <line x1="33" y1="34" x2="43" y2="34" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="27" cy="42" r="2" fill={MINT} className="howto-list-dot howto-list-dot--c" />
    <line x1="33" y1="42" x2="46" y2="42" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
    <line x1="16" y1="50" x2="46" y2="50" stroke={MINT} strokeWidth="2" strokeLinecap="round" strokeDasharray="3 3" className="howto-scan-line" />
    <g className="howto-scan-brackets">
      <path d="M13 20V13H20" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M60 13H67V20" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M13 60V67H20" stroke={INK} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <g className="howto-magnifier">
      <circle cx="55" cy="53" r="9" fill="#fff" fillOpacity="0.92" stroke={INK} strokeWidth="2.5" />
      <path d="M51 53L54 56L59 50" pathLength="1" className="howto-check-draw" stroke={MINT} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="62" y1="60" x2="69" y2="67" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    </g>
  </svg>
);

/* Step 2 — "Set the claims": a dropper serum beside a stack of claim chips,
   ticked one after another. */
const Step2AnalyzeIcon = () => (
  <svg viewBox="0 0 80 80" fill="none" className="howto-step-svg" aria-hidden="true">
    <path d="M24 24C42 12 66 22 68 44C70 66 56 74 34 70C12 66 6 42 16 28C22 18 16 24 24 24Z" fill={PALE} className="howto-blob" />
    {/* dropper serum bottle */}
    <g className="howto-bottle">
      <path d="M20 29V21C20 15 29 15 29 21V29" fill={PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="18" y="29" width="13" height="6" rx="1.5" fill="#fff" stroke={INK} strokeWidth="2.5" />
      <rect x="14" y="35" width="21" height="28" rx="6" fill={SAGE} stroke={INK} strokeWidth="2.5" />
      <rect x="19" y="43" width="11" height="10" rx="2" fill="#fff" stroke={INK} strokeWidth="2" />
      <path d="M24.5 45.5C23 47.5 23 49 24.5 50C26 49 26 47.5 24.5 45.5Z" fill={MINT} className="howto-serum-drop" />
    </g>
    {/* claim chips */}
    <g className="howto-chip howto-chip--a">
      <rect x="40" y="15" width="30" height="13" rx="6.5" fill="#b8e3d0" stroke={INK} strokeWidth="2.2" />
      <circle cx="47" cy="21.5" r="3.6" fill={INK} />
      <path d="M45.2 21.6L46.6 23L49 20.2" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="53" y1="21.5" x2="64" y2="21.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </g>
    <g className="howto-chip howto-chip--b">
      <rect x="40" y="34" width="30" height="13" rx="6.5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="47" cy="40.5" r="3.4" stroke={INK} strokeWidth="1.8" />
      <circle cx="47" cy="40.5" r="3.4" fill={INK} className="howto-tick-fill howto-tick-fill--b" />
      <path d="M45.2 40.6L46.6 42L49 39.2" pathLength="1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="howto-tick-check howto-tick-check--b" />
      <line x1="53" y1="40.5" x2="62" y2="40.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </g>
    <g className="howto-chip howto-chip--c">
      <rect x="40" y="53" width="30" height="13" rx="6.5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="47" cy="59.5" r="3.4" stroke={INK} strokeWidth="1.8" />
      <circle cx="47" cy="59.5" r="3.4" fill={INK} className="howto-tick-fill howto-tick-fill--c" />
      <path d="M45.2 59.6L46.6 61L49 58.2" pathLength="1" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="howto-tick-check howto-tick-check--c" />
      <line x1="53" y1="59.5" x2="65" y2="59.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </g>
    {/* sparkle */}
    <path d="M34 11C34 14 35.5 15.5 38.5 15.5C35.5 15.5 34 17 34 20C34 17 32.5 15.5 29.5 15.5C32.5 15.5 34 14 34 11Z" fill={MINT} className="howto-sparkle" />
  </svg>
);

/* Step 3 — "Get the result": a verified shield, a score ring that fills,
   and a "matches you" verdict pill. */
const Step3ResultIcon = () => (
  <svg viewBox="0 0 80 80" fill="none" className="howto-step-svg" aria-hidden="true">
    <path d="M22 28C38 16 64 20 68 42C72 64 54 72 34 70C14 68 8 46 14 34C18 24 16 32 22 28Z" fill={PALE} className="howto-blob" />
    <g className="howto-shield">
      <path d="M31 14L48 21V40C48 52 31 62 31 62C31 62 14 52 14 40V21L31 14Z" fill={SAGE} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M23 38L29 44L40 31" pathLength="1" className="howto-check-draw howto-check-draw--shield" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* score ring */}
    <g className="howto-score">
      <circle cx="60" cy="25" r="10" fill="#fff" stroke="#c4e3d4" strokeWidth="4" />
      <circle cx="60" cy="25" r="10" stroke={MINT} strokeWidth="4" strokeLinecap="round" strokeDasharray="46 63" transform="rotate(-90 60 25)" className="howto-score-ring" />
      <path d="M56.5 25.2L59 27.7L63.8 22.4" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    {/* verdict pill */}
    <g className="howto-verdict">
      <rect x="42" y="50" width="28" height="13" rx="6.5" fill="#fff" stroke={INK} strokeWidth="2.2" />
      <circle cx="49" cy="56.5" r="3.4" fill={MINT} className="howto-verdict-dot" />
      <line x1="55" y1="56.5" x2="65" y2="56.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    </g>
  </svg>
);

/* Wrapper layers keep the motions from fighting each other (and keep the
   measured .howto-icon-art box perfectly still, so the route stays put):
   reveal → float → svg (hover). */
const HowToNode = ({ title, desc, position, Icon, flipped }) => (
  <div className={`howto-step-node howto-step-node--${position}${flipped ? ' is-flipped' : ''}`}>
    <div className="howto-icon-container">
      <span className="howto-step-number">0{position}</span>
      <div className="howto-icon-art">
        <div className="howto-icon-reveal">
          <div className="howto-icon-float">
            <Icon />
          </div>
        </div>
      </div>
    </div>
    <div className="howto-step-content">
      <h3 className="howto-step-title">{title}</h3>
      <p className="howto-step-desc">{desc}</p>
    </div>
  </div>
);

export default function TreasureMapSection({ t, isRtl }) {
  const flowRef = useRef(null);
  const travelRef = useRef(null);
  const [route, setRoute] = useState(null);
  const [routeIsVisible, setRouteIsVisible] = useState(false);

  // Re-measure after viewport changes, wrapping changes, and font loading.
  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return undefined;

    let frameId = 0;
    let disposed = false;
    const updateRoute = () => {
      if (disposed) return;
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        const next = measureRoute(flow);
        if (!next) return;
        setRoute((prev) =>
          prev && prev.path === next.path && prev.width === next.width && prev.height === next.height
            ? prev
            : next
        );
      });
    };

    let resizeObserver;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(updateRoute);
      resizeObserver.observe(flow);
      flow.querySelectorAll('.howto-step-node, .howto-step-content').forEach((node) => resizeObserver.observe(node));
    }

    let mutationObserver;
    if (typeof MutationObserver !== 'undefined') {
      mutationObserver = new MutationObserver(updateRoute);
      flow.querySelectorAll('.howto-step-node').forEach((node) => {
        mutationObserver.observe(node, { subtree: true, childList: true, characterData: true });
      });
    }

    window.addEventListener('resize', updateRoute, { passive: true });
    window.addEventListener('orientationchange', updateRoute, { passive: true });
    updateRoute();

    if (document.fonts?.ready) document.fonts.ready.then(updateRoute).catch(() => {});

    return () => {
      disposed = true;
      if (frameId) window.cancelAnimationFrame(frameId);
      if (resizeObserver) resizeObserver.disconnect();
      if (mutationObserver) mutationObserver.disconnect();
      window.removeEventListener('resize', updateRoute);
      window.removeEventListener('orientationchange', updateRoute);
    };
  }, [isRtl]);

  useEffect(() => {
    const flow = flowRef.current;
    if (!flow) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setRouteIsVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setRouteIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.05, rootMargin: '0px 0px -4% 0px' }
    );
    observer.observe(flow);
    return () => observer.disconnect();
  }, []);

  // A single dot travels the connectors one after another. It follows each
  // curve with an eased glide, fades out as it reaches an icon and fades in as
  // it leaves, so it never jumps across the gap between two connectors.
  useEffect(() => {
    const flow = flowRef.current;
    const dot = travelRef.current;
    if (!routeIsVisible || !route || !flow || !dot) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const measured = Array.from(flow.querySelectorAll('.howto-route-measure'));
    if (!measured.length) return undefined;
    const lengths = measured.map((el) => el.getTotalLength());

    const START_DELAY = 1700; // let the line finish drawing first
    const SEGMENT_MS = 2600;
    const GAP_MS = 450;       // short rest while "inside" an icon
    const END_REST_MS = 1200;
    const cycle = measured.length * (SEGMENT_MS + GAP_MS) + END_REST_MS;
    const ease = (x) => 0.5 - Math.cos(Math.PI * x) / 2;
    const fade = (x) => clamp(x / 0.12, 0, 1) * clamp((1 - x) / 0.12, 0, 1);

    // The step badges "light up" as the dot arrives at (or leaves from) them.
    const badges = Array.from(flow.querySelectorAll('.howto-step-number'));
    const pulse = (el) => {
      if (!el) return;
      el.classList.remove('is-pulse');
      void el.offsetWidth; // restart the animation
      el.classList.add('is-pulse');
    };
    let lastCycle = -1;
    let arrivedAt = -1;

    let frameId = 0;
    const startedAt = performance.now() + START_DELAY;

    const tick = (now) => {
      const elapsed = now - startedAt;
      if (elapsed >= 0) {
        const local = elapsed % cycle;
        const cycleNo = Math.floor(elapsed / cycle);
        if (cycleNo !== lastCycle) {
          lastCycle = cycleNo;
          arrivedAt = -1;
          pulse(badges[0]); // the journey starts at step 1
        }
        const index = Math.floor(local / (SEGMENT_MS + GAP_MS));
        const within = local - index * (SEGMENT_MS + GAP_MS);
        if (index < measured.length && within <= SEGMENT_MS) {
          const x = within / SEGMENT_MS;
          if (x > 0.94 && arrivedAt < index) {
            arrivedAt = index;
            pulse(badges[index + 1]); // arrived at the next step
          }
          const pt = measured[index].getPointAtLength(ease(x) * lengths[index]);
          dot.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
          dot.setAttribute('opacity', String(fade(x)));
        } else {
          dot.setAttribute('opacity', '0');
        }
      }
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
      badges.forEach((el) => el.classList.remove('is-pulse'));
      dot.setAttribute('opacity', '0');
    };
  }, [route, routeIsVisible]);

  return (
    <section className="container wathiq-howto-section" dir={isRtl ? 'rtl' : 'ltr'}>
      <header className="wathiq-section-header">
        <h2 className="wathiq-section-title">
          {t('hiw_title_1')}
          <span className="wathiq-section-accent">{t('hiw_title_mint')}</span>
        </h2>
      </header>

      <div className={`howto-process-flow${routeIsVisible ? ' is-in' : ''}`} ref={flowRef}>
        {route?.path && (
          <svg
            className={`howto-route${routeIsVisible ? ' is-drawn' : ''}`}
            viewBox={`0 0 ${route.width} ${route.height}`}
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <path d={route.path} pathLength="1" />
            {/* invisible copies of each connector, used to steer the travelling dot */}
            {route.segments.map((d, index) => (
              <path className="howto-route-measure" d={d} key={`seg-${index}`} />
            ))}
            <g className="howto-route-travel" ref={travelRef} opacity="0">
              <circle r="7" fill="#35b98d" fillOpacity="0.22" />
              <circle r="3.2" fill="#35b98d" stroke="#fff" strokeWidth="1.2" />
            </g>
            {route.dots.map((dot, index) => (
              <circle
                className="howto-route-dot"
                key={`${index}-${fmt(dot.x)}-${fmt(dot.y)}`}
                cx={dot.x}
                cy={dot.y}
                r="2.5"
              />
            ))}
          </svg>
        )}

        <HowToNode title={t('hiw_step1_title')} desc={t('hiw_step1_desc')} position="1" Icon={Step1SearchIcon} />
        <HowToNode title={t('hiw_step2_title')} desc={t('hiw_step2_desc')} position="2" Icon={Step2AnalyzeIcon} flipped />
        <HowToNode title={t('hiw_step3_title')} desc={t('hiw_step3_desc')} position="3" Icon={Step3ResultIcon} />
      </div>
    </section>
  );
}