import db from '../../../../lib/db';
import { success, error, methodNotAllowed } from '../../../../lib/response';
import { isBlank, isValidDate, isFutureDate, isValidAmount, formatDate } from '../../../../lib/validators';

export default function handler(req, res) {

  // GET — list all accounts
  if (req.method === 'GET') {
    const { customerId } = req.query;
    let accounts = db.accounts;
    if (customerId) accounts = accounts.filter(a => a.customerId === customerId.toUpperCase());

    return success(res, {
      accounts: accounts.map(a => {
        const customer = db.customers.find(c => c.id === a.customerId);
        return {
          id: a.id,
          customerId: a.customerId,
          customerName: customer ? `${customer.firstName} ${customer.lastName}` : 'Unknown',
          type: a.type,
          balance: a.balance,
          branchCode: a.branchCode,
          openDate: formatDate(a.openDate),
          status: a.status,
        };
      }),
      total: accounts.length,
    }, 'Accounts retrieved.');
  }

  // POST — open new account
  if (req.method === 'POST') {
    const { customerId, accountType, branchCode, initialDeposit, nomineeNName, relation, openDate } = req.body;
    const errors = [];

    // Required validation
    if (isBlank(customerId))     errors.push({ field: 'customerId',     message: 'Customer ID is required.' });
    if (isBlank(accountType))    errors.push({ field: 'accountType',    message: 'Account type is required.' });
    if (isBlank(branchCode))     errors.push({ field: 'branchCode',     message: 'Branch code is required.' });
    if (isBlank(initialDeposit)) errors.push({ field: 'initialDeposit', message: 'Initial deposit is required.' });
    if (isBlank(openDate))       errors.push({ field: 'openDate',       message: 'Date of opening is required.' });

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // Business logic validation
    const validTypes = ['savings', 'current', 'fixed'];
    if (!validTypes.includes(accountType)) {
      errors.push({ field: 'accountType', message: 'Account type must be savings, current, or fixed.' });
    }

    const depositAmt = parseFloat(initialDeposit);
    if (isNaN(depositAmt) || depositAmt <= 0) {
      errors.push({ field: 'initialDeposit', message: 'Initial deposit must be a positive amount.' });
    } else if (depositAmt < 500) {
      errors.push({ field: 'initialDeposit', message: 'Minimum initial deposit is ₹500.' });
    } else if (depositAmt > 10000000) {
      errors.push({ field: 'initialDeposit', message: 'Initial deposit cannot exceed ₹1,00,00,000.' });
    }

    if (!isValidDate(openDate)) {
      errors.push({ field: 'openDate', message: 'Invalid date format.' });
    } else if (isFutureDate(openDate)) {
      errors.push({ field: 'openDate', message: 'Account opening date cannot be a future date.' });
    }

    if (errors.length > 0) return error(res, 'Validation failed.', errors, 400);

    // Customer must exist
    const customer = db.customers.find(c => c.id === customerId.trim().toUpperCase());
    if (!customer) {
      return error(res, 'Customer not found.', [{ field: 'customerId', message: `Customer ${customerId} does not exist. Register the customer first.` }], 404);
    }

    // Savings account: max 2 per customer
    if (accountType === 'savings') {
      const existingSavings = db.accounts.filter(a => a.customerId === customer.id && a.type === 'savings' && a.status === 'active');
      if (existingSavings.length >= 2) {
        return error(res, 'Limit exceeded.', [{ field: 'accountType', message: 'A customer cannot have more than 2 active savings accounts.' }], 400);
      }
    }

    const newAccount = {
      id: db.nextAccountId(),
      customerId: customer.id,
      type: accountType,
      balance: depositAmt,
      branchCode: branchCode.trim().toUpperCase(),
      openDate,
      status: 'active',
      nominee: nomineeNName ? nomineeNName.trim() : '',
      relation: relation || '',
    };

    // Record opening transaction
    const openTxn = {
      id: db.nextTransactionId(),
      accountId: newAccount.id,
      type: 'credit',
      amount: depositAmt,
      description: 'Account Opening Deposit',
      date: openDate,
      balanceAfter: depositAmt,
      mode: 'cash',
      status: 'success',
    };

    db.accounts.push(newAccount);
    db.transactions.push(openTxn);

    return success(res, {
      accountId: newAccount.id,
      customerId: newAccount.customerId,
      customerName: `${customer.firstName} ${customer.lastName}`,
      type: newAccount.type,
      balance: newAccount.balance,
      openDate: formatDate(newAccount.openDate),
      openingTransactionId: openTxn.id,
    }, `Account ${newAccount.id} opened successfully.`, 201);
  }

  return methodNotAllowed(res);
}