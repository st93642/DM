import React, { useEffect, useRef, useState } from 'react';

// Shows the full text of the chosen option under the <select> right before it,
// but only while that text is too long to fit inside the select (phones).
export function SelectedName() {
  const ref = useRef<HTMLDivElement>(null);
  const [text, setText] = useState('');

  useEffect(() => {
    const note = ref.current;
    const select = note?.previousElementSibling;
    if (!note || !(select instanceof HTMLSelectElement)) return;
    const ctx = document.createElement('canvas').getContext('2d');
    const check = () => {
      const label = select.selectedOptions[0]?.textContent?.trim() ?? '';
      const cs = getComputedStyle(select);
      let cut = false;
      if (ctx && select.clientWidth > 0) {
        ctx.font = cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily;
        // Room for the text: inside the padding, minus the dropdown arrow.
        const room = select.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 20;
        cut = ctx.measureText(label).width > room + 1;
      }
      setText(cut ? label : '');
    };
    check();
    document.fonts?.ready.then(check);
    const observer = new ResizeObserver(check);
    observer.observe(select);
    // React updates the options without a change event when the value is set from code.
    const mutations = new MutationObserver(check);
    mutations.observe(select, { childList: true, subtree: true, attributes: true, characterData: true });
    select.addEventListener('change', check);
    return () => {
      observer.disconnect();
      mutations.disconnect();
      select.removeEventListener('change', check);
    };
  });

  return (
    <div
      ref={ref}
      hidden={!text}
      className="mt-2 rounded-lg bg-[var(--bg-subtle)] px-3 py-2 text-sm font-medium break-words text-[var(--text-primary)]"
    >
      {text}
    </div>
  );
}
