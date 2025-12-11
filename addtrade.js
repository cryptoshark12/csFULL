import { supabaseAdmin } from '../../../lib/supabaseAdmin';
import { isAdminRequest } from '../../../lib/checkAdmin';

export default async function handler(req, res) {
  if (!isAdminRequest(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST' });
  }

  const {
    opened_at,
    closed_at,
    pair,
    direction,
    size_usd,
    profit_usd,
    status,
    note,
  } = req.body;

  const { data, error } = await supabaseAdmin
    .from('bot_trades')
    .insert({
      opened_at,
      closed_at,
      pair,
      direction,
      size_usd,
      profit_usd,
      status,
      note,
    })
    .select()
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ success: true, data });
}
