import React, { useEffect, useRef, useState } from 'react';

// Copies the column titles into data-label on each body cell,
// so the phone layout can show them next to the values.
function labelCells(table: HTMLTableElement) {
  const head = table.tHead?.rows[0];
  if (!head) return;
  const titles = Array.from(head.cells).map((th) => th.textContent?.trim() ?? '');
  for (const body of Array.from(table.tBodies)) {
    for (const row of Array.from(body.rows)) {
      let col = 0;
      for (const cell of Array.from(row.cells)) {
        // A cell that spans columns (for example an empty-state message) gets no title.
        if (cell.colSpan > 1) cell.removeAttribute('data-label');
        else cell.setAttribute('data-label', titles[col] ?? '');
        col += cell.colSpan;
      }
    }
  }
}

// A table box that scrolls sideways on narrow screens and says so when it does.
// With stack, the table is shown as stacked labelled rows on phones and tablets.
export function TableScroll({
  className = '',
  hintClassName = 'mt-1.5',
  stack = false,
  children,
}: {
  className?: string;
  hintClassName?: string;
  stack?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const table = box.querySelector('table');
    const check = () => {
      if (stack && table) labelCells(table);
      setWide(box.scrollWidth > box.clientWidth + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    return () => observer.disconnect();
  }, [stack]);

  return (
    <>
      <div
        ref={ref}
        className={`table-scroll overflow-x-auto ${stack ? 'stack-phone' : ''} ${className}`}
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
