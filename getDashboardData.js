import { supabaseAdmin } from '../../../lib/supabaseAdmin';

export default async function handler(req, res) {
  const { data: perf, error: perfErr } = await supabaseAdmin
    .from('bot_performance_daily')
    .select('*')
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (perfErr) {
    console.error(perfErr);
  }

  const { data: trades, error: tradesErr } = await supabaseAdmin
    .from('bot_trades')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  if (tradesErr) {
    console.error(tradesErr);
  }

  const { data: statusRows, error: statusErr } = await supabaseAdmin
    .from('bot_status')
    .select('*')
    .limit(1);

  if (statusErr) {
    console.error(statusErr);
  }

  const status = statusRows && statusRows.length > 0 ? statusRows[0] : null;

  res.status(200).json({
    performance: perf,
    trades: trades || [],
    status,
  });
}
