import { BUSINESS } from './content';

/** Format PKR price: ₨ 17,348 */
export function formatPkr(n: number): string {
  return `₨ ${Math.round(n).toLocaleString('en-US')}`;
}

export function whatsappLink(text: string): string {
  return `https://wa.me/${BUSINESS.whatsapp}?text=${encodeURIComponent(text)}`;
}

export function productWhatsAppText(name: string, price: number, slug: string, siteUrl: string): string {
  return `Assalam-o-Alaikum! I want to order:\n\n${name}\nPrice: ${formatPkr(price)}\n${siteUrl}/products/${slug}\n\nPlease confirm availability.`;
}

export function orderWhatsAppText(
  number: string,
  items: { name: string; qty: number; price: number }[],
  total: number,
  shippingFee: number,
): string {
  const lines = items
    .map((i, n) => `${n + 1}. ${i.name} ×${i.qty} — ${formatPkr(i.price * i.qty)}`)
    .join('\n');
  return `New Order ${number} — Al Masoom Trader\n\n${lines}\n\nSubtotal: ${formatPkr(
    total - shippingFee,
  )}\nShipping: ${shippingFee === 0 ? 'FREE' : formatPkr(shippingFee)}\nTotal: ${formatPkr(total)}\n\nPlease confirm my order.`;
}

export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 6) return '••••';
  return `${digits.slice(0, 3)} •••• ${digits.slice(-3)}`;
}
