/**
 * Vercel Serverless Function: GET /api/ip-info
 * Returns the caller's IP address and approximate geo-location (country, region, city)
 * using Vercel's built-in edge headers. Maps 1:1 to a Laravel controller in Phase 2.
 */

interface ReqLike {
  headers: Record<string, string | string[] | undefined>;
}

interface ResLike {
  status: (code: number) => ResLike;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

function firstHeader(headers: ReqLike['headers'], name: string): string {
  const val = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

export default function handler(req: ReqLike, res: ResLike) {
  const forwarded = firstHeader(req.headers, 'x-forwarded-for');
  const ip =
    forwarded.split(',')[0]?.trim() ||
    firstHeader(req.headers, 'x-real-ip') ||
    'unknown';

  const country = firstHeader(req.headers, 'x-vercel-ip-country') || 'Unknown';
  const region = firstHeader(req.headers, 'x-vercel-ip-country-region') || 'Unknown';
  const rawCity = firstHeader(req.headers, 'x-vercel-ip-city') || 'Unknown';
  const city = decodeURIComponent(rawCity);

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ip,
    country,
    region,
    city,
    regionKey: `${country}:${region}`,
    regionLabel:
      city !== 'Unknown' && country !== 'Unknown'
        ? `${city}, ${region !== 'Unknown' ? `${region}, ` : ''}${country}`
        : country,
    detectedAt: new Date().toISOString(),
  });
}
