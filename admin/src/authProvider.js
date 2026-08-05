export const authProvider = {
  login: async ({ username, password }) => {
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) {
      const err = await res.json();
      return { success: false, error: { name: "Đăng nhập thất bại", message: err.error || "Sai tên đăng nhập hoặc mật khẩu" } };
    }
    const { token, name } = await res.json();
    localStorage.setItem("token", token);
    localStorage.setItem("name", name);
    return { success: true, redirectTo: "/" };
  },
  logout: async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("name");
    return { success: true, redirectTo: "/login" };
  },
  check: async () => {
    const token = localStorage.getItem("token");
    if (!token) return { authenticated: false, redirectTo: "/login" };
    try {
      const res = await fetch("/api/admin/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("name");
        return { authenticated: false, redirectTo: "/login" };
      }
      return { authenticated: true };
    } catch {
      // Error mang / cold start -> giu session
      return { authenticated: true };
    }
  },
  onError: async (error) => {
    if (error?.status === 401 || error?.statusCode === 401) {
      localStorage.removeItem("token");
      return { logout: true, redirectTo: "/login" };
    }
    return { error };
  },
  getIdentity: async () => {
    const name = localStorage.getItem("name");
    return { id: "admin", name: name || "Quản trị viên", avatar: "https://api.dicebear.com/7.x/initials/svg?seed=Admin" };
  },
};
