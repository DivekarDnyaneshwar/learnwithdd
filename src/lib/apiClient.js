const BASE = '/api/banking';

async function request(method, path, body = null) {
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export const bankingApi = {
  // Auth
  login:    (body) => request('POST', '/auth/login',    body),
  logout:   ()     => request('POST', '/auth/logout'),

  // Customers
  getCustomers:    ()     => request('GET',    '/customers'),
  getCustomer:     (id)   => request('GET',    `/customers/${id}`),
  createCustomer:  (body) => request('POST',   '/customers',    body),
  updateCustomer:  (id, body) => request('PUT', `/customers/${id}`, body),
  deleteCustomer:  (id)   => request('DELETE', `/customers/${id}`),

  // Accounts
  getAccounts:  (customerId) => request('GET',    `/accounts${customerId ? `?customerId=${customerId}` : ''}`),
  getAccount:   (id)         => request('GET',    `/accounts/${id}`),
  createAccount: (body)      => request('POST',   '/accounts', body),
  closeAccount:  (id)        => request('DELETE', `/accounts/${id}`),

  // Transactions
  deposit:      (body) => request('POST', '/transactions/deposit',    body),
  withdraw:     (body) => request('POST', '/transactions/withdrawal', body),
  transfer:     (body) => request('POST', '/transactions/transfer',   body),
  getStatement: (accountId, limit = 5) => request('GET', `/transactions/${accountId}?limit=${limit}`),
};