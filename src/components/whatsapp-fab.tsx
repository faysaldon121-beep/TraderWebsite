import { whatsappLink } from '@/lib/format';

export default function WhatsAppFab() {
  return (
    <a
      className="fixed bottom-5 right-5 z-[70] flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-2xl shadow-emerald-600/40 transition hover:scale-105 hover:bg-emerald-500"
      href={whatsappLink('Assalam-o-Alaikum! I have a question about a product.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
    >
      <svg width="24" height="24" viewBox="0 0 32 32" fill="currentColor" aria-hidden>
        <path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.2 1.7 6L4 29l8.2-1.6c1.2.4 2.5.6 3.8.6 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 22c-1.2 0-2.3-.2-3.4-.6l-.5-.2-4.9 1 1-4.7-.3-.5A9.9 9.9 0 0 1 6 15c0-5.5 4.5-10 10-10s10 4.5 10 10-4.5 10-10 10zm5.5-7.5c-.3-.2-1.8-.9-2-1s-.5-.2-.8.1-.9 1-1.1 1.2-.4.2-.7.1a8 8 0 0 1-2.4-1.5 8.8 8.8 0 0 1-1.6-2c-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6s0-.5 0-.6l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4a3.9 3.9 0 0 0-1.2 2.9c0 1.7 1.2 3.3 1.4 3.5s2.4 3.7 5.9 5.2c.8.4 1.5.6 2 .7.8.3 1.6.2 2.2.1.7-.1 1.8-.7 2-1.5.3-.7.3-1.3.2-1.5s-.3-.2-.6-.4z" />
      </svg>
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
