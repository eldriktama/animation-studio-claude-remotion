import type { Metadata, Viewport } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Animation Studio', description: 'Claude-directed animation production with Remotion', manifest: '/manifest.webmanifest', appleWebApp: { capable: true, title: 'Animation Studio', statusBarStyle: 'black-translucent' } };
export const viewport: Viewport = { themeColor: '#101522', width: 'device-width', initialScale: 1 };
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="id"><body>{children}</body></html>; }
