import db from '../../../../lib/db';
import { success, error, notFound, methodNotAllowed } from '../../../../lib/response';
import { formatDate } from '../../../../lib/validators';

export default function handler(req, res) {
  const { id } = req.query;

  const accountIndex = db.accounts.findIndex(a => a.id === id.toUpperCase());
  const account = db.accounts[accountIndex];

  if (!account) return notFound(res, `Account ${id} not found.`);

  const customer = db.customers.find(c => c.id === account.customerId);

  // GET — get account details + balance
  if (req.method === 'GET') {
    const txns = db.transactions.filter(t => t.accountId === account.id)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    return success(res, {
      id: account.id,
      customerId: account.customerId,
      customerName: customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown',
      type: account.type,
      balance: account.balance,
      formattedBalance: `₹${account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
      branchCode: account.branchCode,
      openDate: formatDate(account.openDate),
      status: account.status,
      nominee: account.nominee,
      relation: account.relation,
      recentTransactions: txns.map(t => ({
        id: t.id,
        type: t.type,
        amount: t.amount,
        description: t.description,
        date: formatDate(t.date),
        balanceAfter: t.balanceAfter,
        status: t.status,
      })),
    }, 'Account retrieved.');
  }

  // DELETE — close account
  if (req.method === 'DELETE') {
    if (account.status === 'closed') {
      return error(res, 'Account already closed.', [{ field: 'accountId', message: `Account ${id} is already closed.` }], 400);
    }
    if (account.balance > 0) {
      return error(res, 'Cannot close account.', [{ field: 'balance', message: `Account has a balance of ₹${account.balance.toLocaleString('en-IN')}. Withdraw all funds before closing.` }], 400);
    }
    db.accounts[accountIndex].status = 'closed';
    return success(res, { accountId: id, status: 'closed' }, `Account ${id} closed successfully.`);
  }

  return methodNotAllowed(res);
}