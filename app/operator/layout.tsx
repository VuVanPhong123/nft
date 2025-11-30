import React from 'react';
import { OperatorSidebar } from '../../src/components/OperatorSidebar';

export default function OperatorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <OperatorSidebar />
      <main className="flex-1 ml-64">
        {children}
      </main>
    </div>
  );
}