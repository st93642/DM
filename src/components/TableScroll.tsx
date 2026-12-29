import React, { useEffect, useRef, useState } from 'react';

// A table box that scrolls sideways on narrow screens and says so when it does.
export function TableScroll({
  className = '',
  hintClassName = 'mt-1.5',
  children,
}: {
  className?: string;
  hintClassName?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const check = () => setWide(box.scrollWidth > box.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={ref}
        className={`table-scroll overflow-x-auto ${className}`}
        tabIndex={wide ? 0 : undefined}
        role={wide ? 'region' : undefined}
        aria-label={wide ? 'Scrollable table' : undefined}
      >
        {children}
      </div>
      {wide && (
        <div className={`text-2xs font-semibold text-[var(--text-muted)] print:hidden ${hintClassName}`}>
          Scroll sideways to see the whole table →
        </div>
      )}
    </>
  );
}
