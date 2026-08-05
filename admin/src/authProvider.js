const authProvider = {
  login: async ({ username, password }) => {
    const request = new Request('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
      headers: new Headers({ 'Content-Type': 'application/json' }),
    });
    const response = await fetch(request);
    if (response.status < 200 || response.status >= 300) {
      throw new Error((await response.json()).error || 'Đăng nhập thất bại');
    }
    const { token, name } = await response.json();
    localStorage.setItem('token', token);
    localStorage.setItem('name', name);
    return Promise.resolve();
  },
  checkAuth: async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      return Promise.reject();
    }
    // Chi verify token khi co network tot - neu loi mang hoac server cold start
    // thi giu nguyen session, khong logout nguoi dung
    try {
      const response = await fetch('/api/admin/me', {
        headers: new Headers({
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        }),
      });
      // Chi logout khi server xac nhan ro rang la token sai (401)
      if (response.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('name');
        return Promise.reject();
      }
      // Cac loi khac (5xx, network, cold start...) -> giu session, khong logout
      return Promise.resolve();
    } catch {
      // Loi mang (timeout, serverless cold start...) -> giu session
      return Promise.resolve();
    }
  },
  checkError: (error) => {
    const status = error.status;
    if (status === 401 || status === 403) {
      localStorage.removeItem('token');
      localStorage.removeItem('name');
      return Promise.reject();
    }
    return Promise.resolve();
  },
  getPermissions: () => Promise.resolve(),
  getIdentity: async () => {
    const name = localStorage.getItem('name');
    return { id: 'admin', fullName: name || 'Quan tri vien' };
  },
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('name');
    return Promise.resolve();
  },
};

export default authProvider;
