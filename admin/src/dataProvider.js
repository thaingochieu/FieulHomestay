const getToken = () => localStorage.getItem("token");

async function apiCall(method, url, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw { status: 401, statusCode: 401 };
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Lỗi server");
  }
  const text = await res.text();
  return text ? JSON.parse(text) : {};
}

export const dataProvider = {
  getList: async ({ resource, filters, sorters, pagination }) => {
    const params = new URLSearchParams();
    if (filters) {
      filters.forEach(f => { if (f.value) params.append(f.field, f.value); });
    }
    const query = params.toString() ? `?${params.toString()}` : "";
    const data = await apiCall("GET", `/api/${resource}${query}`);
    const list = Array.isArray(data) ? data : (data.data || []);
    // Client-side sort
    if (sorters?.length) {
      const { field, order } = sorters[0];
      list.sort((a, b) => {
        if (a[field] < b[field]) return order === "asc" ? -1 : 1;
        if (a[field] > b[field]) return order === "asc" ? 1 : -1;
        return 0;
      });
    }
    // Client-side paginate
    const { current = 1, pageSize = 20 } = pagination || {};
    const start = (current - 1) * pageSize;
    return { data: list.slice(start, start + pageSize), total: list.length };
  },
  getOne: async ({ resource, id }) => {
    const data = await apiCall("GET", `/api/${resource}/${id}`);
    return { data };
  },
  getMany: async ({ resource, ids }) => {
    const data = await apiCall("GET", `/api/${resource}`);
    const list = Array.isArray(data) ? data : (data.data || []);
    return { data: list.filter(item => ids.includes(item.id)) };
  },
  create: async ({ resource, variables }) => {
    const data = await apiCall("POST", `/api/${resource}`, variables);
    return { data: { ...variables, ...data } };
  },
  update: async ({ resource, id, variables }) => {
    await apiCall("PUT", `/api/${resource}/${id}`, variables);
    return { data: { id, ...variables } };
  },
  updateOne: async ({ resource, id, variables }) => {
    await apiCall("PUT", `/api/${resource}/${id}`, variables);
    return { data: { id, ...variables } };
  },
  deleteOne: async ({ resource, id }) => {
    await apiCall("DELETE", `/api/${resource}/${id}`);
    return { data: { id } };
  },
  custom: async ({ url, method, payload }) => {
    const data = await apiCall(method?.toUpperCase() || "GET", url, payload);
    return { data };
  },
};
