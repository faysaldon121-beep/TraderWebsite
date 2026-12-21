import {
  AtSign,
  Bitcoin,
  CalendarDays,
  ContactRound,
  Link2,
  Mail,
  MapPin,
  MessageCircle,
  MessageSquare,
  Phone,
  Type,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import type { QrType } from "@/lib/qr-data";

/**
 * One icon per QR type.
 *
 * Kept out of `qr-data.ts` on purpose: that module is the payload formatter and is
 * imported by tests and Node scripts, none of which should pull in a React icon set.
 * Emoji were used here originally and rendered differently on every OS.
 */
const ICONS: Record<QrType, LucideIcon> = {
  url: Link2,
  text: Type,
  email: Mail,
  phone: Phone,
  sms: MessageSquare,
  whatsapp: MessageCircle,
  wifi: Wifi,
  vcard: ContactRound,
  location: MapPin,
  social: AtSign,
  event: CalendarDays,
  payment: Bitcoin,
};

export default function QrTypeIcon({ type, className }: { type: QrType; className?: string }) {
  const Icon = ICONS[type] ?? Link2;
  return <Icon className={className} aria-hidden strokeWidth={1.75} />;
}
