import { CATALOG_SIZE } from '@/lib/orders';

export const dynamic = 'force-dynamic';

export async function GET() {
  return Response.json({
    ok: true,
    service: 'almasoom-trader',
    catalog: CATALOG_SIZE,
    time: new Date().toISOString(),
  });
}
