import type { NextApiRequest, NextApiResponse } from 'next';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL as string,
  process.env.SUPABASE_SERVICE_ROLE_KEY as string // server-only is fine here
);

export default async function handler(_req: NextApiRequest, res: NextApiResponse) {
  const { data, error } = await supabase
    .from('vin_history')
    .select('vin, vehicle_type, checked_at')
    .order('checked_at', { ascending: false })
    .limit(50);

  if (error) return res.status(500).json({ error: error.message });
  res.status(200).json({ rows: data ?? [] });
}
