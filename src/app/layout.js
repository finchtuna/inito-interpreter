import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata = {
  title: 'Inito Interpreter | Pharmacist-Guided Hormone Chart Analysis',
  description:
    'Upload your Inito fertility chart and get a personalized hormone analysis report guided by a pharmacist specializing in women\'s health. Educational tool for TTC support.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${inter.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
