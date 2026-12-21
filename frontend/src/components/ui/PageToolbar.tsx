import React from 'react';

interface PageToolbarProps {
  left?: React.ReactNode;
  right?: React.ReactNode;
}

export default function PageToolbar({ left, right }: PageToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex flex-1 items-center gap-2">{left}</div>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </div>
  );
}
