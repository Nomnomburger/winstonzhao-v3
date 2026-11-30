'use client';

import { animate, motion, useAnimationControls, useMotionValue, useReducedMotion } from 'framer-motion';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { HERO_BIO_LAYOUT_TRANSITION, bioBlurTransition } from './MorphingBio';
import { ScrambleText } from './shared';

// Rows of a paragraph follow one another in by this much.
const ROW_STAGGER = 0.035;

interface Token {
  text: string;
  spaceAfter: boolean;
}

// Han characters stand alone, as in the expanded bio, so Chinese wraps and
// reveals a character at a time; closing punctuation (，。：) stays with the
// character before it so it never starts a line. Other text splits at spaces.
function tokenize(text: string): Token[] {
  const pieces = text.match(/\p{Script=Han}[\p{Pe}\p{Pf}\p{Po}]*|[^\s\p{Script=Han}]+|\s+/gu) ?? [];
  return pieces.flatMap((piece, index) => /^\s+$/.test(piece) ? [] : [{
    text: piece,
    spaceAfter: /^\s+$/.test(pieces[index + 1] ?? ''),
  }]);
}

// Same rise, fade and blur as the expanded bio's new lines (MorphingBio's
// continuation reveal), timed by the element's row within its block.
function useBioReveal(ref: RefObject<HTMLElement | null>, active: boolean, baseDelay: number, reducedMotion: boolean | null) {
  // Something added part-way through a language scramble just appears.
  const [initialActive] = useState(active);
  const y = useMotionValue(initialActive ? '0em' : '0.26em');
  const opacity = useMotionValue(initialActive ? 1 : 0);
  const filter = useAnimationControls();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || (!active && opacity.get() <= 0.001)) return;
    const restart = active && opacity.get() <= 0.001;
    if (restart) y.set('0.26em');
    const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || element.offsetHeight || 1;
    const row = Math.max(0, Math.round(element.offsetTop / lineHeight));
    const delay = reducedMotion ? 0 : active ? baseDelay + row * ROW_STAGGER : row * 0.0085;
    const transition = {
      duration: reducedMotion ? 0 : active ? 0.67 : 0.29,
      delay,
      ease: HERO_BIO_LAYOUT_TRANSITION.ease,
    };
    const controls = [
      animate(y, active ? '0em' : '-0.16em', transition),
      animate(opacity, active ? 1 : 0, transition),
    ];
    void filter.start({
      filter: restart ? ['blur(5px)', 'blur(0px)'] : active ? 'blur(0px)' : 'blur(5px)',
      transition: bioBlurTransition(active, reducedMotion, delay),
    });
    return () => {
      controls.forEach((control) => control.stop());
      filter.stop();
    };
  }, [active, baseDelay, filter, opacity, reducedMotion, ref, y]);

  return {
    style: { y, opacity },
    initial: { filter: initialActive ? 'blur(0px)' : 'blur(5px)' },
    animate: filter,
  };
}

function BioMoreWord({ text, active, baseDelay, reducedMotion }: {
  text: string;
  active: boolean;
  baseDelay: number;
  reducedMotion: boolean | null;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reveal = useBioReveal(ref, active, baseDelay, reducedMotion);
  return (
    <motion.span ref={ref} className="text-reveal-word inline-block align-bottom" {...reveal}>
      {text}
    </motion.span>
  );
}

// A block reveals once it's in the scroll area's view. One already showing,
// or coming into view while the bio is still opening (mobile's scroll area
// grows as it opens), waits for the bio's own new words; later ones reveal
// as they're scrolled to. Returns the block's delay, or null until it has
// been in view. Each opening starts over, so a block showing when the bio
// reopens follows the bio in again rather than appearing ahead of it.
function useRevealInView(ref: RefObject<HTMLElement | null>, open: boolean, openDelay: number, scrollRef: RefObject<HTMLDivElement | null>) {
  const [baseDelay, setBaseDelay] = useState<number | null>(null);
  if (!open && baseDelay !== null) setBaseDelay(null);
  const seen = baseDelay !== null;

  useEffect(() => {
    const element = ref.current;
    if (!open || seen || !element) return;
    const openedAt = performance.now();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      const wait = openDelay - (performance.now() - openedAt) / 1000;
      // Blocks further down join the opening cascade a little later.
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight) || element.offsetHeight || 1;
      setBaseDelay(wait > 0 ? wait + Math.round(element.offsetTop / lineHeight) * ROW_STAGGER : 0);
    }, { root: scrollRef.current, rootMargin: '0px 0px -8% 0px' });
    observer.observe(element);
    return () => observer.disconnect();
  }, [open, openDelay, ref, scrollRef, seen]);

  return baseDelay;
}

function BioMoreParagraph({ text, open, openDelay, scrollRef, reducedMotion }: {
  text: string;
  open: boolean;
  openDelay: number;
  scrollRef: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean | null;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const baseDelay = useRevealInView(ref, open, openDelay, scrollRef);
  const active = open && baseDelay !== null;
  return (
    <p ref={ref} className="relative">
      <ScrambleText
        charDelay={0.01}
        renderDisplay={(display) => tokenize(display).map((token, index) => (
          <Fragment key={index}>
            <BioMoreWord text={token.text} active={active} baseDelay={baseDelay ?? 0} reducedMotion={reducedMotion} />
            {token.spaceAfter && ' '}
          </Fragment>
        ))}
      >
        {text}
      </ScrambleText>
    </p>
  );
}

// Anything after the paragraphs (mobile's roles) comes in as one piece.
function BioMoreBlock({ children, open, openDelay, scrollRef, reducedMotion }: {
  children: ReactNode;
  open: boolean;
  openDelay: number;
  scrollRef: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const baseDelay = useRevealInView(ref, open, openDelay, scrollRef);
  const reveal = useBioReveal(contentRef, open && baseDelay !== null, baseDelay ?? 0, reducedMotion);
  // The positioned wrapper keeps the block's own reveal on its first row.
  return (
    <div ref={ref} className="relative">
      <motion.div ref={contentRef} {...reveal}>
        {children}
      </motion.div>
    </div>
  );
}

// The longer read below the expanded bio, inside its scroll area.
export default function BioMore({ paragraphs, open, openDelay, scrollRef, className = '', children }: {
  paragraphs: readonly string[];
  open: boolean;
  // When paragraphs already in view start, so they follow the bio in.
  openDelay: number;
  scrollRef: RefObject<HTMLDivElement | null>;
  // Spacing and measure, which differ between the desktop and mobile bios
  className?: string;
  children?: ReactNode;
}) {
  const reducedMotion = useReducedMotion();
  return (
    <div className={`relative flex flex-col whitespace-normal ${className}`}>
      {paragraphs.map((text, index) => (
        <BioMoreParagraph key={index} text={text} open={open} openDelay={openDelay} scrollRef={scrollRef} reducedMotion={reducedMotion} />
      ))}
      {children && (
        <BioMoreBlock open={open} openDelay={openDelay} scrollRef={scrollRef} reducedMotion={reducedMotion}>
          {children}
        </BioMoreBlock>
      )}
    </div>
  );
}

// Starts the bio's scroll area at the top each time it opens, and scrolls it
// back there while the bio collapses.
export function useBioScroll(ref: RefObject<HTMLDivElement | null>, opening: boolean, returning: boolean) {
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (opening && ref.current) ref.current.scrollTop = 0;
  }, [opening, ref]);

  // A layout effect, so a reopen part-way through stops this before the
  // reset above runs, rather than letting it take one more step after.
  useLayoutEffect(() => {
    const element = ref.current;
    if (!returning || !element || element.scrollTop <= 0) return;
    const control = animate(element.scrollTop, 0, {
      duration: reducedMotion ? 0 : 0.8,
      ease: HERO_BIO_LAYOUT_TRANSITION.ease,
      onUpdate: (value) => { element.scrollTop = value; },
    });
    return () => control.stop();
  }, [returning, ref, reducedMotion]);
}
