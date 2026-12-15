import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ------------------------------------------------------------------ */
/* Scroll fluide (une seule instance pour toute la visite)            */
/* ------------------------------------------------------------------ */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

/* ------------------------------------------------------------------ */
/* Outils de nettoyage : tout ce qui est créé pour une page est       */
/* défait avant la page suivante (navigation avec ClientRouter).      */
/* ------------------------------------------------------------------ */
let ctx: gsap.Context | null = null;
let cleanups: Array<() => void> = [];
let firstLoad = true;

function on(target: EventTarget, type: string, fn: (e: any) => void, opts?: AddEventListenerOptions) {
  target.addEventListener(type, fn, opts);
  cleanups.push(() => target.removeEventListener(type, fn, opts));
}

const q = <T extends Element = HTMLElement>(sel: string) => document.querySelector<T>(sel);
const qa = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);

/* ------------------------------------------------------------------ */
/* Écran de chargement (premier chargement uniquement)                */
/* ------------------------------------------------------------------ */
function playLoader(): gsap.core.Timeline {
  const tl = gsap.timeline();
  const loader = q('[data-loader]');
  if (!loader) return tl;

  const count = loader.querySelector('[data-loader-count]')!;
  const bar = loader.querySelector('[data-loader-bar]');
  const progress = { v: 0 };

  lenis?.stop();
  tl.to(progress, {
    v: 100,
    duration: 1.6,
    ease: 'power2.inOut',
    onUpdate: () => {
      count.textContent = String(Math.round(progress.v));
    },
  })
    .to(bar, { scaleX: 1, duration: 1.6, ease: 'power2.inOut' }, 0)
    .fromTo(
      loader,
      { clipPath: 'inset(0% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'expo.inOut' },
      '+=0.15',
    )
    .set(loader, { display: 'none' })
    .call(() => lenis?.start());
  return tl;
}

/* ------------------------------------------------------------------ */
/* Hero : grand nom lettre par lettre + écartement au scroll          */
/* ------------------------------------------------------------------ */
/* Ajuste la taille du nom [data-fit] pour que sa ligne la plus large
   remplisse toute la largeur (les lignes sont ses enfants directs). */
function fitText() {
  document.querySelectorAll<HTMLElement>('[data-fit]').forEach((box) => {
    box.style.fontSize = '100px';
    const widest = Math.max(...Array.from(box.children, (c) => c.getBoundingClientRect().width));
    if (widest > 0) box.style.fontSize = `${(100 * box.clientWidth) / widest}px`;
  });
}

function hero(intro: gsap.core.Timeline) {
  const section = q('[data-hero]');
  const name = q('[data-hero-name]');
  if (!section || !name) return;

  const lines = qa('[data-hero-line]');
  const media = q('[data-hero-media]');
  const mediaInner = q('[data-hero-media-inner]');
  const rule = q('[data-hero-rule]');
  const star = q('[data-hero-star]');

  const split = SplitText.create(lines, { type: 'chars', charsClass: 'char' });
  name.classList.add('is-split');

  const at = intro.duration() ? '-=0.6' : 0;
  intro
    .fromTo(
      media,
      { clipPath: 'inset(100% 0% 0% 0% round 8px 8px 0px 0px)' },
      { clipPath: 'inset(0% 0% 0% 0% round 8px 8px 0px 0px)', duration: 1.4, ease: 'expo.inOut', clearProps: 'clipPath' },
      at,
    )
    .from(mediaInner, { scale: 1.3, duration: 1.8, ease: 'expo.out' }, '<0.3')
    .from(rule, { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, '<')
    .from(split.chars, { yPercent: 115, duration: 1.3, ease: 'expo.out', stagger: 0.03 }, '<0.2')
    .from(star, { scale: 0, rotation: -180, duration: 1.2, ease: 'expo.out' }, '<0.4')
    .from(qa('[data-hero-fade]'), { opacity: 0, y: 12, duration: 0.8, ease: 'power3.out', stagger: 0.06 }, '<')
    .call(() => {
      gsap.to(star, { rotation: '+=360', duration: 24, ease: 'none', repeat: -1 });
    });

  // Au scroll : les deux lignes du nom s'écartent
  const scrub = { trigger: section, start: 'top top', end: 'bottom top', scrub: true };
  gsap.to(lines[0], { xPercent: -8, ease: 'none', scrollTrigger: scrub });
  gsap.to(lines[1], { xPercent: 10, ease: 'none', scrollTrigger: scrub });
  gsap.to(name, { yPercent: 25, ease: 'none', scrollTrigger: scrub });
}

/* ------------------------------------------------------------------ */
/* La photo du hero descend avec le scroll et se pose dans Infos      */
/* ------------------------------------------------------------------ */
function mediaTravel() {
  const wrap = q('[data-intro]');
  const media = q('[data-hero-media]');
  const slot = q('[data-media-slot]');
  const hero = q('[data-hero]');
  if (!wrap || !media || !slot || !hero) return;

  // Position de départ : celle définie en CSS (variables --media-left / --media-width)
  const start = () => {
    const css = getComputedStyle(document.documentElement);
    const width = wrap.clientWidth;
    const top = parseFloat(css.getPropertyValue('--header-h')) - 40;
    return {
      top,
      left: (width * parseFloat(css.getPropertyValue('--media-left'))) / 100,
      width: (width * parseFloat(css.getPropertyValue('--media-width'))) / 100,
      // Suit la hauteur réelle du hero (plafonnée en CSS via --screen-h)
      height: hero.offsetHeight - top,
    };
  };
  // Arrivée : l'emplacement vide de la section Infos
  const end = () => {
    const w = wrap.getBoundingClientRect();
    const r = slot.getBoundingClientRect();
    return { top: r.top - w.top, left: r.left - w.left, width: r.width, height: r.height };
  };

  gsap.fromTo(
    media,
    {
      top: () => start().top,
      left: () => start().left,
      width: () => start().width,
      height: () => start().height,
      borderRadius: '8px 8px 0px 0px',
    },
    {
      top: () => end().top,
      left: () => end().left,
      width: () => end().width,
      height: () => end().height,
      borderRadius: '8px 8px 8px 8px',
      ease: 'power1.inOut',
      scrollTrigger: {
        trigger: wrap,
        start: 'top top',
        endTrigger: slot,
        end: 'center center',
        scrub: true,
        invalidateOnRefresh: true,
      },
    },
  );
}

/* ------------------------------------------------------------------ */
/* Textes révélés ligne par ligne                                     */
/* ------------------------------------------------------------------ */
function splitReveals(introEnd: number) {
  qa('[data-split]').forEach((el) => {
    const isIntro = el.dataset.splitDelay === 'intro';
    SplitText.create(el, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'line',
      autoSplit: true,
      onSplit(self) {
        el.classList.add('is-split');
        self.masks.forEach((m) => m.classList.add('line-mask'));
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1.1,
          ease: 'expo.out',
          stagger: 0.08,
          ...(isIntro
            ? { delay: Math.max(introEnd - 0.9, 0.1) }
            : { scrollTrigger: { trigger: el, start: 'top 88%' } }),
        });
      },
    });
  });
}

/* Phrase qui s'allume mot par mot pendant le scroll */
function scrubWords() {
  qa('[data-scrub-words]').forEach((el) => {
    const split = SplitText.create(el, { type: 'words' });
    gsap.fromTo(
      split.words,
      { opacity: 0.15 },
      {
        opacity: 1,
        stagger: 0.1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true },
      },
    );
  });
}

/* Lignes d'infos et de projets qui montent à l'arrivée */
function rows() {
  qa('[data-reveal-row], [data-work-item]').forEach((row) => {
    gsap.from(row, {
      opacity: 0,
      y: 40,
      duration: 1,
      ease: 'power3.out',
      scrollTrigger: { trigger: row, start: 'top 92%' },
    });
  });
}

/* ------------------------------------------------------------------ */
/* Liste des projets : aperçu qui suit la souris                      */
/* ------------------------------------------------------------------ */
function workPreview() {
  const preview = q('[data-work-preview]');
  const track = q('[data-work-track]');
  const list = q('.work__list');
  if (!preview || !track || !list || !finePointer) return;

  gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0.6, opacity: 0 });
  const xTo = gsap.quickTo(preview, 'x', { duration: 0.6, ease: 'power3' });
  const yTo = gsap.quickTo(preview, 'y', { duration: 0.6, ease: 'power3' });
  const rotTo = gsap.quickTo(preview, 'rotation', { duration: 0.8, ease: 'power3' });

  let visible = false;
  let lastX = 0;
  let velocity = 0;

  on(window, 'mousemove', (e: MouseEvent) => {
    xTo(e.clientX);
    yTo(e.clientY);
    velocity = gsap.utils.clamp(-14, 14, (e.clientX - lastX) * 0.5);
    lastX = e.clientX;
  });

  const tick = () => {
    rotTo(velocity);
    velocity *= 0.9;
  };
  gsap.ticker.add(tick);
  cleanups.push(() => gsap.ticker.remove(tick));

  qa('[data-work-item]').forEach((item) => {
    const index = Number(item.dataset.index);
    on(item, 'mouseenter', (e: MouseEvent) => {
      if (!visible) {
        xTo(e.clientX, e.clientX);
        yTo(e.clientY, e.clientY);
        visible = true;
        gsap.set(track, { yPercent: -100 * index });
      }
      gsap.to(track, { yPercent: -100 * index, duration: 0.7, ease: 'expo.out', overwrite: true });
      gsap.to(preview, { opacity: 1, scale: 1, duration: 0.5, ease: 'expo.out', overwrite: 'auto' });
    });
  });

  on(list, 'mouseleave', () => {
    visible = false;
    gsap.to(preview, { opacity: 0, scale: 0.6, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
  });
}

/* ------------------------------------------------------------------ */
/* Curseur personnalisé + éléments magnétiques                        */
/* ------------------------------------------------------------------ */
function cursor() {
  const el = q('[data-cursor-el]');
  const label = q('[data-cursor-label]');
  if (!el || !label || !finePointer) return;

  const xTo = gsap.quickTo(el, 'x', { duration: 0.25, ease: 'power3' });
  const yTo = gsap.quickTo(el, 'y', { duration: 0.25, ease: 'power3' });
  let shown = false;

  on(window, 'mousemove', (e: MouseEvent) => {
    if (!shown) {
      xTo(e.clientX, e.clientX);
      yTo(e.clientY, e.clientY);
      shown = true;
    }
    xTo(e.clientX);
    yTo(e.clientY);
    el.classList.add('is-visible');
  });
  on(document, 'mouseleave', () => el.classList.remove('is-visible'));
  on(document, 'mouseover', (e: MouseEvent) => {
    const target = (e.target as Element).closest<HTMLElement>('[data-cursor]');
    if (target) {
      label.textContent = target.dataset.cursor ?? '';
      el.classList.add('is-active');
    } else {
      el.classList.remove('is-active');
    }
  });
}

function magnetic() {
  if (!finePointer) return;
  qa('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 1, ease: 'elastic.out(1, 0.4)' });
    const yTo = gsap.quickTo(el, 'y', { duration: 1, ease: 'elastic.out(1, 0.4)' });
    on(el, 'mousemove', (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
      yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
    });
    on(el, 'mouseleave', () => {
      xTo(0);
      yTo(0);
    });
  });
}

/* ------------------------------------------------------------------ */
/* Header : se cache en descendant, revient en remontant              */
/* ------------------------------------------------------------------ */
function header() {
  const el = q('[data-header]');
  if (!el) return;
  ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate(self) {
      const hide = self.direction === 1 && self.scroll() > 200;
      gsap.to(el, { yPercent: hide ? -100 : 0, duration: 0.4, ease: 'power3.out', overwrite: true });
    },
  });

}

/* ------------------------------------------------------------------ */
/* Footer : texte géant qui défile avec le scroll                     */
/* ------------------------------------------------------------------ */
function marquee() {
  qa('[data-marquee]').forEach((track) => {
    // Défilement en boucle ; le track contient deux copies du texte
    const loop = gsap.to(track, { xPercent: -50, duration: 30, ease: 'none', repeat: -1 });
    // On démarre loin dans la boucle pour pouvoir aussi la jouer à l'envers
    loop.totalTime(loop.duration() * 1000);

    // Le scroll accélère le texte et choisit son sens
    let direction = 1;
    let boost = 0;
    ScrollTrigger.create({
      trigger: track,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate(self) {
        direction = self.direction;
        boost = Math.min(Math.abs(self.getVelocity()) / 250, 6);
      },
    });
    const tick = () => {
      boost *= 0.92;
      loop.timeScale(direction * (1 + boost));
    };
    gsap.ticker.add(tick);
    cleanups.push(() => gsap.ticker.remove(tick));
  });

  qa('[data-footer-rule]').forEach((rule) => {
    gsap.from(rule, {
      scaleX: 0,
      duration: 1.4,
      ease: 'expo.inOut',
      scrollTrigger: { trigger: rule, start: 'top 90%' },
    });
  });

  qa('[data-to-top]').forEach((btn) => {
    on(btn, 'click', () => (lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0 })));
  });
}

/* Page projet : image qui s'ouvre et parallax */
function projectCover() {
  const cover = q('[data-cover]');
  const inner = q('[data-cover-inner]');
  if (!cover || !inner) return;

  gsap.fromTo(
    cover,
    { clipPath: 'inset(12% 8% 12% 8% round 6px)' },
    {
      clipPath: 'inset(0% 0% 0% 0% round 6px)',
      ease: 'none',
      scrollTrigger: { trigger: cover, start: 'top 95%', end: 'top 25%', scrub: true },
    },
  );
  gsap.fromTo(
    inner,
    { yPercent: -8 },
    {
      yPercent: 8,
      ease: 'none',
      scrollTrigger: { trigger: cover, start: 'top bottom', end: 'bottom top', scrub: true },
    },
  );
}

/* ------------------------------------------------------------------ */
/* Cycle de vie des pages                                             */
/* ------------------------------------------------------------------ */
function init() {
  lenis?.resize();
  fitText();
  let resizeId = 0;
  on(window, 'resize', () => {
    clearTimeout(resizeId);
    resizeId = window.setTimeout(() => {
      fitText();
      ScrollTrigger.refresh();
    }, 150);
  });

  if (reduced) {
    header();
    document.fonts.ready.then(fitText);
    return;
  }

  ctx = gsap.context(() => {
    const intro = firstLoad ? playLoader() : gsap.timeline();
    firstLoad = false;

    hero(intro);
    mediaTravel();
    splitReveals(intro.duration());
    scrubWords();
    rows();
    workPreview();
    cursor();
    magnetic();
    header();
    marquee();
    projectCover();
  });

  document.fonts.ready.then(() => {
    fitText();
    ScrollTrigger.refresh();
    // Arrivée sur /#section depuis une autre page : on recale le scroll
    // une fois la mise en page stable (polices chargées, textes découpés).
    const target = location.hash ? document.querySelector<HTMLElement>(location.hash) : null;
    if (target) {
      if (lenis) lenis.scrollTo(target, { immediate: true, force: true });
      else target.scrollIntoView();
    }
  });
}

function destroy() {
  ctx?.revert();
  ctx = null;
  cleanups.forEach((fn) => fn());
  cleanups = [];
}

document.addEventListener('astro:page-load', init);
document.addEventListener('astro:before-swap', destroy);
document.addEventListener('astro:after-swap', () => {
  // ClientRouter remplace les attributs de <html> : on remet nos classes.
  root.classList.add('js');
  if (reduced) root.classList.add('reduced');
  // Le chargement n'est joué qu'une fois par visite.
  document.querySelector('[data-loader]')?.remove();
});

/* Liens d'ancre sur la même page : scroll fluide avec Lenis */
window.addEventListener(
  'click',
  (e) => {
    const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash) return;
    const target = document.querySelector<HTMLElement>(url.hash);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (lenis) lenis.scrollTo(target, { duration: 1.4 });
    else target.scrollIntoView();
  },
  true,
);
