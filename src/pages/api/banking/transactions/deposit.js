import db from '../../../../lib/db';
import { success, error, notFound, methodNotAllowed } from '../../../../lib/response';
import { isBlank, isValidAmount, formatDate } from '../../../../lib/validators';

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { accountId, amount, mode, description } = req.body;
  const errors = [];

  // Required validation
  if (isBlank(accountId)) errors.push({ field: 'accountId', message: 'Account number is required.' });
  if (isBlank(amount))    errors.push({ field: 'amount',    message: 'Amount is required.' });
  if (isBlank(mode))      errors.push({ field: 'mode',      message: 'Transaction mode is required.' });

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  // Amount validation
  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) {
    errors.push({ field: 'amount', message: 'Amount must be a positive number.' });
  } else if (amt < 1) {
    errors.push({ field: 'amount', message: 'Minimum deposit amount is ₹1.' });
  } else if (amt > 1000000) {
    errors.push({ field: 'amount', message: 'Maximum single deposit limit is ₹10,00,000.' });
  }

  // Mode validation
  const validModes = ['cash', 'cheque', 'neft', 'rtgs', 'imps'];
  if (!validModes.includes(mode.toLowerCase())) {
    errors.push({ field: 'mode', message: `Invalid mode. Must be one of: ${validModes.join(', ')}.` });
  }

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  // Account check
  const accountIndex = db.accounts.findIndex(a => a.id === accountId.trim().toUpperCase());
  if (accountIndex === -1) return notFound(res, `Account ${accountId} not found.`);

  const account = db.accounts[accountIndex];

  if (account.status !== 'active') {
    return error(res, 'Account not active.', [{ field: 'accountId', message: `Account ${accountId} is ${account.status}. Transactions not allowed.` }], 400);
  }

  // Process deposit
  const prevBalance = account.balance;
  db.accounts[accountIndex].balance += amt;
  const newBalance = db.accounts[accountIndex].balance;

  const txn = {
    id: db.nextTransactionId(),
    accountId: account.id,
    type: 'credit',
    amount: amt,
    description: description ? description.trim() : 'Deposit',
    date: new Date().toISOString().split('T')[0],
    balanceAfter: newBalance,
    mode: mode.toLowerCase(),
    status: 'success',
  };

  db.transactions.push(txn);

  return success(res, {
    transactionId: txn.id,
    accountId: account.id,
    type: 'credit',
    amount: amt,
    formattedAmount: `₹${amt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    previousBalance: prevBalance,
    newBalance,
    formattedBalance: `₹${newBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    date: formatDate(txn.date),
    mode: txn.mode,
    description: txn.description,
    status: 'success',
  }, `Deposit of ₹${amt.toLocaleString('en-IN')} successful.`, 201);
}