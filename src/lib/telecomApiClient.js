const BASE = '/api/telecom';

function getToken() {
  if (typeof window === 'undefined') return '';
  return sessionStorage.getItem('learnwithdd_telecom_token') || '';
}

async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'x-auth-token': getToken(),
    },
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(`${BASE}${path}`, options);
  const data = await res.json();
  return { ok: res.ok, status: res.status, data };
}

export const telecomApi = {
  // Auth
  login:  (body)  => request('POST', '/auth/login',  body),
  logout: (token) => request('POST', '/auth/logout', { token }),
  verify: (token) => request('POST', '/auth/verify', { token }),

  // Customers
  getCustomers:   ()          => request('GET',  '/customers'),
  getCustomer:    (id)        => request('GET',  `/customers/${id}`),
  createCustomer: (body)      => request('POST', '/customers', body),
  updatePlan:     (id, body)  => request('PUT',  `/customers/${id}`, body),

  // Plans
  getPlans: () => request('GET', '/plans'),

  // Tariffs
  getTariffs:    ()     => request('GET', '/plans/tariff'),
  updateTariff:  (body) => request('PUT', '/plans/tariff', body),

  // Bills
  getBills:      (customerId) => request('GET',  `/bills${customerId ? `?customerId=${customerId}` : ''}`),
  generateBill:  (body)       => request('POST', '/bills', body),

  // Usage
  getUsage: (customerId, from, to) => {
    let path = `/usage?customerId=${customerId}`;
    if (from) path += `&from=${from}`;
    if (to)   path += `&to=${to}`;
    return request('GET', path);
  },
};