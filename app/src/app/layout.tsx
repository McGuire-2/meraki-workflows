import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Meraki Workflow Builder',
  description: 'AI-Powered Network Automation - Generate Meraki Workflow JSON from natural language',
  keywords: 'Meraki, Network, Automation, Workflow, AI, Cisco',
  authors: [{ name: 'Meraki Workflow Builder' }],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0f172a',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-950 text-white min-h-screen">
        {children}
      </body>
    </html>
  );
}
