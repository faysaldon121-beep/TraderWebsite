import './globals.css';

/**
 * Root layout — deliberately minimal chrome so each section owns its UI:
 * (store)/ carries the storefront header/footer, admin/ has its own shell.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
