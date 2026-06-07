import './globals.css';

export const metadata = {
  title: 'June Challenge Tracker',
  description: '30-day personal habit tracker for June 2026',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-dark-900">
        {children}
      </body>
    </html>
  );
}
