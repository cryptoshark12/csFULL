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
    date,
    total_profit_usd,
    daily_profit_usd,
    total_trades,
    win_trades,
    loss_trades,
    notes,
  } = req.body;

  if (!date) {
    return res.status(400).json({ error: 'date is required (YYYY-MM-DD)' });
  }

  const { data, error } = await supabaseAdmin
    .from('bot_performance_daily')
    .upsert(
      {
        date,
        total_profit_usd,
        daily_profit_usd,
        total_trades,
        win_trades,
        loss_trades,
        notes,
      },
      { onConflict: 'date' }
    )
    .select()
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ success: true, data });
}
