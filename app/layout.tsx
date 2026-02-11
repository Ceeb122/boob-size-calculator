import './globals.css';
import type { ReactNode } from 'react';

export const metadata = {
  title: 'Wedding Card Wholesale Management',
  description: 'Internal wholesale ERP built for future SaaS multi-tenancy.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
