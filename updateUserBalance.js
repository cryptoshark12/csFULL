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
    email,
    balance_usd,
    total_deposited_usd,
    total_profit_usd,
  } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'email is required' });
  }

  const { data: userRow, error: userErr } = await supabaseAdmin
    .from('auth.users')
    .select('id, email')
    .eq('email', email)
    .single();

  if (userErr || !userRow) {
    console.error(userErr);
    return res.status(404).json({ error: 'User not found for that email' });
  }

  const userId = userRow.id;

  const { data, error } = await supabaseAdmin
    .from('user_balances')
    .upsert(
      {
        user_id: userId,
        balance_usd: balance_usd ?? 0,
        total_deposited_usd: total_deposited_usd ?? 0,
        total_profit_usd: total_profit_usd ?? 0,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single();

  if (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(200).json({ success: true, data });
}
