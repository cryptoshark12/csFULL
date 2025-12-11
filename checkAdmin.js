export function isAdminRequest(req) {
  const headerKey = req.headers['x-admin-key'] || req.headers['X-Admin-Key'];
  const adminKey = process.env.ADMIN_API_KEY;

  if (!adminKey) {
    console.warn('⚠️ ADMIN_API_KEY not set');
    return false;
  }
  return headerKey === adminKey;
}
