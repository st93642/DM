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
// With matrix, a matrix or transition table keeps its grid look on phones and tablets:
// each row becomes a block, and the cells of the row sit side by side and wrap.
export function TableScroll({
  className = '',
  hintClassName = 'mt-1.5',
  stack = false,
  matrix = false,
  children,
}: {
  className?: string;
  hintClassName?: string;
  stack?: boolean;
  matrix?: boolean;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    const check = () => {
      // Look up the table each time: switching tabs can replace it.
      const table = box.querySelector('table');
      if ((stack || matrix) && table) labelCells(table);
      setWide(box.scrollWidth > box.clientWidth + 1);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    if (box.firstElementChild) observer.observe(box.firstElementChild);
    const mutations = new MutationObserver(check);
    mutations.observe(box, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [stack, matrix]);

  return (
    <>
      <div
        ref={ref}
        className={`table-scroll overflow-x-auto ${stack ? 'stack-phone' : ''} ${matrix ? 'stack-phone matrix-phone' : ''} ${className}`}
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
