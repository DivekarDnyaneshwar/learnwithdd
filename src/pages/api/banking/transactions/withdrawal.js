import db from '../../../../lib/db';
import { success, error, notFound, methodNotAllowed } from '../../../../lib/response';
import { isBlank, formatDate } from '../../../../lib/validators';

const DAILY_WITHDRAWAL_LIMIT = 100000;
const SINGLE_WITHDRAWAL_LIMIT = 50000;

export default function handler(req, res) {
  if (req.method !== 'POST') return methodNotAllowed(res);

  const { accountId, amount, mode, description } = req.body;
  const errors = [];

  if (isBlank(accountId)) errors.push({ field: 'accountId', message: 'Account number is required.' });
  if (isBlank(amount))    errors.push({ field: 'amount',    message: 'Amount is required.' });
  if (isBlank(mode))      errors.push({ field: 'mode',      message: 'Transaction mode is required.' });

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  const amt = parseFloat(amount);
  if (isNaN(amt) || amt <= 0) {
    errors.push({ field: 'amount', message: 'Amount must be a positive number.' });
  } else if (amt < 100) {
    errors.push({ field: 'amount', message: 'Minimum withdrawal amount is ₹100.' });
  } else if (amt > SINGLE_WITHDRAWAL_LIMIT) {
    errors.push({ field: 'amount', message: `Single withdrawal limit is ₹${SINGLE_WITHDRAWAL_LIMIT.toLocaleString('en-IN')}.` });
  }

  const validModes = ['cash', 'cheque', 'atm'];
  if (!validModes.includes(mode.toLowerCase())) {
    errors.push({ field: 'mode', message: `Invalid mode. Must be one of: ${validModes.join(', ')}.` });
  }

  if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

  // Account check
  const accountIndex = db.accounts.findIndex(a => a.id === accountId.trim().toUpperCase());
  if (accountIndex === -1) return notFound(res, `Account ${accountId} not found.`);

  const account = db.accounts[accountIndex];

  if (account.status !== 'active') {
    return error(res, 'Account not active.', [{ field: 'accountId', message: `Account ${accountId} is ${account.status}.` }], 400);
  }

  // Balance check
  if (amt > account.balance) {
    return error(res, 'Insufficient balance.', [{
      field: 'amount',
      message: `Insufficient balance. Available balance: ₹${account.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}.`,
    }], 400);
  }

  // Minimum balance check (savings accounts must maintain ₹500)
  if (account.type === 'savings' && (account.balance - amt) < 500) {
    return error(res, 'Minimum balance breach.', [{
      field: 'amount',
      message: `Savings account must maintain minimum balance of ₹500. Max withdrawable: ₹${(account.balance - 500).toLocaleString('en-IN')}.`,
    }], 400);
  }

  // Daily withdrawal limit check
  const today = new Date().toISOString().split('T')[0];
  const todayWithdrawals = db.transactions
    .filter(t => t.accountId === account.id && t.type === 'debit' && t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);

  if (todayWithdrawals + amt > DAILY_WITHDRAWAL_LIMIT) {
    const remaining = DAILY_WITHDRAWAL_LIMIT - todayWithdrawals;
    return error(res, 'Daily limit exceeded.', [{
      field: 'amount',
      message: `Daily withdrawal limit of ₹${DAILY_WITHDRAWAL_LIMIT.toLocaleString('en-IN')} exceeded. Remaining limit today: ₹${remaining.toLocaleString('en-IN')}.`,
    }], 400);
  }

  // Process withdrawal
  const prevBalance = account.balance;
  db.accounts[accountIndex].balance -= amt;
  const newBalance = db.accounts[accountIndex].balance;

  const txn = {
    id: db.nextTransactionId(),
    accountId: account.id,
    type: 'debit',
    amount: amt,
    description: description ? description.trim() : 'Withdrawal',
    date: today,
    balanceAfter: newBalance,
    mode: mode.toLowerCase(),
    status: 'success',
  };

  db.transactions.push(txn);

  return success(res, {
    transactionId: txn.id,
    accountId: account.id,
    type: 'debit',
    amount: amt,
    formattedAmount: `₹${amt.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    previousBalance: prevBalance,
    newBalance,
    formattedBalance: `₹${newBalance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    date: formatDate(txn.date),
    mode: txn.mode,
    description: txn.description,
    status: 'success',
  }, `Withdrawal of ₹${amt.toLocaleString('en-IN')} successful.`, 201);
}