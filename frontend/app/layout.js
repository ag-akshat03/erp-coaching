'use client';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from '../lib/AuthContext';

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <title>ERP – Coaching Institute</title>
        <meta name="description" content="Coaching Institute ERP System" />
      </head>
      <body>
        <AuthProvider>
          {children}
          <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
        </AuthProvider>
      </body>
    </html>
  );
}
