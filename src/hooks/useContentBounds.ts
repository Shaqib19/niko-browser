import { useEffect, useRef } from 'react';

/** Reports where the content area is so native page views can be placed over it. */
export function useContentBounds() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const report = () => {
      const { x, y, width, height } = element.getBoundingClientRect();
      void window.niko.setLayout({ x, y, width, height });
    };
    // The box can move without resizing (sidebar toggle with a panel), so watch the window too.
    const observer = new ResizeObserver(report);
    observer.observe(element);
    window.addEventListener('resize', report);
    report();
    return () => { observer.disconnect(); window.removeEventListener('resize', report); };
  }, []);
  return ref;
}
