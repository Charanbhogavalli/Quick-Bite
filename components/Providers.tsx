'use client';

import React from 'react';
import { ActiveOrderProvider } from './ActiveOrderProvider';

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ActiveOrderProvider>
      {children}
    </ActiveOrderProvider>
  );
}
