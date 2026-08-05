const httpClient = (url, options = {}) => {
  // Chuẩn hóa headers thành instance của Headers để đảm bảo các phương thức set/has hoạt động đúng
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  
  // LUÔN đặt Content-Type là application/json nếu có body (POST/PUT)
  if (options.body) {
    headers.set('Content-Type', 'application/json');
  }
  
  const token = localStorage.getItem('token');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(url, { ...options, headers }).then((response) => {
    if (response.status === 401) {
      // 401 duoc xu ly boi authProvider.checkError -> khong dung window.location de tranh reload loop
      return Promise.reject({ status: 401 });
    }
    return response;
  });
};

const dataProvider = {
  getList: async (resource, params) => {
    const { page, perPage } = params.pagination;
    const { field, order } = params.sort;
    
    let url = `/api/${resource}`;
    const queryParams = new URLSearchParams();
    
    if (resource === 'orders' && params.filter) {
      if (params.filter.source) queryParams.append('source', params.filter.source);
      if (params.filter.type) queryParams.append('type', params.filter.type);
      if (params.filter.status) queryParams.append('status', params.filter.status);
    }
    
    if (queryParams.toString()) {
      url += `?${queryParams.toString()}`;
    }

    const response = await httpClient(url);
    const json = await response.json();
    
    let data = Array.isArray(json) ? json : (json.data || []);
    
    // Client-side sorting
    if (field && order) {
      data.sort((a, b) => {
        if (a[field] < b[field]) return order === 'ASC' ? -1 : 1;
        if (a[field] > b[field]) return order === 'ASC' ? 1 : -1;
        return 0;
      });
    }

    // Client-side pagination
    const total = data.length;
    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedData = data.slice(start, end);

    return { data: paginatedData, total };
  },

  getOne: async (resource, params) => {
    const response = await httpClient(`/api/${resource}/${params.id}`);
    const json = await response.json();
    return { data: json };
  },

  getMany: async (resource, params) => {
    const response = await httpClient(`/api/${resource}`);
    const json = await response.json();
    const data = Array.isArray(json) ? json : (json.data || []);
    const filtered = data.filter(item => params.ids.includes(item.id));
    return { data: filtered };
  },

  getManyReference: async (resource, params) => {
    const response = await httpClient(`/api/${resource}`);
    const json = await response.json();
    const data = Array.isArray(json) ? json : (json.data || []);
    const filtered = data.filter(item => item[params.target] === params.id);
    return { data: filtered, total: filtered.length };
  },

  update: async (resource, params) => {
    const response = await httpClient(`/api/${resource}/${params.id}`, {
      method: 'PUT',
      body: JSON.stringify(params.data),
    });
    const json = await response.json();
    return { data: { ...params.data, id: params.id } };
  },

  updateMany: async (resource, params) => {
    const results = await Promise.all(
      params.ids.map(id =>
        httpClient(`/api/${resource}/${id}`, {
          method: 'PUT',
          body: JSON.stringify(params.data),
        }).then(() => id)
      )
    );
    return { data: results };
  },

  create: async (resource, params) => {
    const response = await httpClient(`/api/${resource}`, {
      method: 'POST',
      body: JSON.stringify(params.data),
    });
    const json = await response.json();
    return { data: { ...params.data, id: json.id || json.id } };
  },

  delete: async (resource, params) => {
    await httpClient(`/api/${resource}/${params.id}`, {
      method: 'DELETE',
    });
    return { data: params.previousData };
  },

  deleteMany: async (resource, params) => {
    await Promise.all(
      params.ids.map(id =>
        httpClient(`/api/${resource}/${id}`, {
          method: 'DELETE',
        })
      )
    );
    return { data: params.ids };
  },
};

export default dataProvider;
