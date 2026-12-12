import { whatsappLink } from '@/lib/whatsapp';

export default function FloatingWhatsApp({ number, businessName }) {
  const href = whatsappLink(number, `Hello ${businessName}, I would like to know more about your collection.`);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform duration-300 hover:scale-105"
    >
      <svg width="28" height="28" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">
        <path d="M16.03 3C9.4 3 4 8.38 4 15.01c0 2.12.55 4.19 1.6 6.02L4 29l8.17-1.57a12 12 0 0 0 3.86.64C22.66 28.07 28 22.69 28 16.06 28 9.38 22.66 3 16.03 3Zm0 22.03c-1.2 0-2.38-.24-3.48-.7l-.5-.2-4.85.93.97-4.72-.22-.5a9.97 9.97 0 0 1-1.5-5.23c0-5.5 4.5-9.97 10.06-9.97 5.53 0 9.96 4.47 9.96 9.98 0 5.5-4.5 10.4-9.94 10.4Zm5.47-7.46c-.3-.15-1.78-.88-2.05-.98-.28-.1-.48-.15-.68.15-.2.3-.78.98-.95 1.18-.17.2-.35.23-.65.08-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.24-.25-.58-.5-.5-.68-.5h-.58c-.2 0-.52.08-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.7.3 1.26.48 1.69.62.7.22 1.35.2 1.86.12.57-.08 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.12-.28-.2-.58-.35Z" />
      </svg>
    </a>
  );
}
