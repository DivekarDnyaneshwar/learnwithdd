import { success, methodNotAllowed } from '../../../../lib/response';

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);
  return success(res, null, 'Logged out successfully.');
}