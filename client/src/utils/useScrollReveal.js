import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const revealElement = (el, observer) => {
  if (!el || el.classList.contains('reveal-visible')) return;
  el.classList.add('reveal-visible');
  observer?.unobserve(el);
};

const leafNodes = () =>
  [...document.querySelectorAll('.public-layout .reveal-init:not(.reveal-visible)')].filter(
    (el) => !el.querySelector('.reveal-init'),
  );

const isClearlyOnScreen = (el) => {
  const rect = el.getBoundingClientRect();
  const viewHeight = window.innerHeight || document.documentElement.clientHeight;
  const visible = Math.min(rect.bottom, viewHeight) - Math.max(rect.top, 0);
  return visible > 28 && rect.top < viewHeight * 0.86;
};

/**
 * Reveals public `.reveal-init` blocks once, when they enter the viewport.
 * Hero entrance styles are separate and are not touched here.
 * Blocks that wrap smaller reveal targets are left visible so those targets
 * can fade in on their own further down the page.
 */
export const useScrollReveal = (dependency = null) => {
  const { pathname } = useLocation();

  useEffect(() => {
    let frame = 0;
    let observer = null;

    document.querySelectorAll('.public-footer.reveal-visible, .developer-credit-bar.reveal-visible').forEach((el) => {
      el.classList.remove('reveal-visible');
    });

    const attach = () => {
      const nodes = leafNodes();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
        nodes.forEach((el) => el.classList.add('reveal-visible'));
        return;
      }
      if (!observer) return;
      nodes.forEach((el) => {
        if (isClearlyOnScreen(el)) {
          revealElement(el, observer);
        } else {
          observer.observe(el);
        }
      });
    };

    const schedule = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(attach);
    };

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) revealElement(entry.target, obs);
          });
        },
        { root: null, rootMargin: '0px 0px -24px 0px', threshold: 0.08 },
      );
    }

    schedule();
    const timer = window.setTimeout(schedule, 180);

    const root = document.querySelector('.public-layout');
    const mutations = root
      ? new MutationObserver(schedule)
      : null;
    mutations?.observe(root, { childList: true, subtree: true });

    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      observer?.disconnect();
      mutations?.disconnect();
    };
  }, [dependency, pathname]);
};
