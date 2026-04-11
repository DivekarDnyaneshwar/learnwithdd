import db from '../../../../lib/db';
import { success, error, notFound, methodNotAllowed } from '../../../../lib/response';
import { isBlank, formatDate } from '../../../../lib/validators';

const SINGLE_TRANSFER_LIMIT = 200000;

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { fromAccountId, toAccountId, amount, description } = req.body;
  const errors = [];

  if (isBlank(fromAccountId)) errors.push({ field: 'fromAccountId', message: 'Source account number is required.' });
  if (isBlank(toAccountId))   errors.push({ field: 'toAccountId',   message: 'Destination account number is required.' });
  if (isBlank(amount))        errors.push({ field: 'amount',        message: 'Transfer amount is required.' });

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  const fromId = fromAccountId.trim().toUpperCase();
  const toId = toAccountId.trim().toUpperCase();

  // Self-transfer check
  if (fromId === toId) {
    return error(res, 'Invalid transfer.', [{ field: 'toAccountId', message: 'Source and destination accounts cannot be the same.' }], 400);
  }

  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) {
    errors.push({ field: 'amount', message: 'Transfer amount must be a positive number.' });
  } else if (amt < 1) {
    errors.push({ field: 'amount', message: 'Minimum transfer amount is ₹1.' });
  } else if (amt > SINGLE_TRANSFER_LIMIT) {
    errors.push({ field: 'amount', message: `Single transfer limit is ₹${SINGLE_TRANSFER_LIMIT.toLocaleString('en-IN')}.` });
  }

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  // Account checks
  const fromIndex = db.accounts.findIndex(a => a.id === fromId);
  if (fromIndex === -1) return notFound(res, `Source account ${fromAccountId} not found.`);

  const toIndex = db.accounts.findIndex(a => a.id === toId);
  if (toIndex === -1) return notFound(res, `Destination account ${toAccountId} not found.`);

  const fromAccount = db.accounts[fromIndex];
  const toAccount = db.accounts[toIndex];

  if (fromAccount.status !== 'active') {
    return error(res, 'Source account not active.', [{ field: 'fromAccountId', message: `Source account ${fromId} is ${fromAccount.status}.` }], 400);
  }
  if (toAccount.status !== 'active') {
    return error(res, 'Destination account not active.', [{ field: 'toAccountId', message: `Destination account ${toId} is ${toAccount.status}.` }], 400);
  }

  // Balance check
  if (amt > fromAccount.balance) {
    return error(res, 'Insufficient balance.', [{
      field: 'amount',
      message: `Insufficient balance. Available: ₹${fromAccount.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`,
    }], 400);
  }

  // Minimum balance check for savings
  if (fromAccount.type === 'savings' && (fromAccount.balance - amt) < 500) {
    return error(res, 'Minimum balance breach.', [{
      field: 'amount',
      message: `Savings account must maintain ₹500 minimum balance. Max transferable: ₹${(fromAccount.balance - 500).toLocaleString('en-IN')}.`,
    }], 400);
  }

  // Process transfer
  const today = new Date().toISOString().split('T')[0];
  const desc = description ? description.trim() : 'Fund Transfer';

  const prevFromBalance = fromAccount.balance;
  const prevToBalance = toAccount.balance;

  db.accounts[fromIndex].balance -= amt;
  db.accounts[toIndex].balance += amt;

  const txnId = db.nextTransactionId();

  const debitTxn = {
    id: txnId,
    accountId: fromId,
    type: 'debit',
    amount: amt,
    description: `${desc} to ${toId}`,
    date: today,
    balanceAfter: db.accounts[fromIndex].balance,
    mode: 'neft',
    status: 'success',
    linkedTransactionId: txnId + '_CR',
  };

  const creditTxn = {
    id: txnId + '_CR',
    accountId: toId,
    type: 'credit',
    amount: amt,
    description: `${desc} from ${fromId}`,
    date: today,
    balanceAfter: db.accounts[toIndex].balance,
    mode: 'neft',
    status: 'success',
    linkedTransactionId: txnId,
  };

  db.transactions.push(debitTxn);
  db.transactions.push(creditTxn);

  return success(res, {
    transactionId: txnId,
    from: {
      accountId: fromId,
      previousBalance: prevFromBalance,
      newBalance: db.accounts[fromIndex].balance,
    },
    to: {
      accountId: toId,
      previousBalance: prevToBalance,
      newBalance: db.accounts[toIndex].balance,
    },
    amount: amt,
    formattedAmount: `₹${amt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    date: formatDate(today),
    description: desc,
    status: 'success',
  }, `Transfer of ₹${amt.toLocaleString('en-IN')} from ${fromId} to ${toId} successful.`, 201);
}