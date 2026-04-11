import db from '../../../../lib/db';
import { success, notFound, methodNotAllowed } from '../../../../lib/response';
import { formatDate } from '../../../../lib/validators';

export default function handler(req, res) {
  if (req.method !== 'GET') return methodNotAllowed(res);

  const { accountId, limit = 10, page = 1 } = req.query;
  const id = accountId.toUpperCase();

  const account = db.accounts.find(a => a.id === id);
  if (!account) return notFound(res, `Account ${accountId} not found.`);

  const customer = db.customers.find(c => c.id === account.customerId);

  const allTxns = db.transactions
    .filter(t => t.accountId === id)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const start = (pageNum - 1) * limitNum;
  const paginated = allTxns.slice(start, start + limitNum);

  return success(res, {
    account: {
      id: account.id,
      customerName: customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown',
      type: account.type,
      balance: account.balance,
      formattedBalance: `₹${account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      status: account.status,
    },
    transactions: paginated.map(t => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      formattedAmount: `₹${t.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      description: t.description,
      date: formatDate(t.date),
      balanceAfter: t.balanceAfter,
      mode: t.mode,
      status: t.status,
    })),
    pagination: {
      total: allTxns.length,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(allTxns.length / limitNum),
    },
  }, 'Transactions retrieved.');
}