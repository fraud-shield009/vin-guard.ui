import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const vin = (req.query.vin as string)?.trim();
  if (!vin) return res.status(400).json({ error: 'VIN is required' });

  const r = await fetch(`${process.env.VIN_EDGE_URL}/vin-history`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-partner-api-key': process.env.PARTNER_API_KEY as string,
    },
    body: JSON.stringify({ vin }),
  });

  const data = await r.json().catch(() => ({}));
  res.status(r.status).json(data);
}
