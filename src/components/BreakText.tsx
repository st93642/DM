import React from 'react';

// Lets a long formula break after an operator or bracket, but never inside a word.
const BREAK_AFTER = /([↑↓∧∨⊕→↔¬=(),])(?=[^\s])(?!$)/g;

export function BreakText({ text }: { text: string }) {
  const parts = text.split(BREAK_AFTER);
  return (
    <>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          {part}
          {i % 2 === 1 && <wbr />}
        </React.Fragment>
      ))}
    </>
  );
}
