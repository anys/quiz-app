// Admin mode is turned on by the URL:  http://localhost:5173/?admin=true
// Without it, the app runs in public mode (no theme menu, timer or reset).
// NOTE: front-end only, so anyone who knows the URL can open admin mode.
export function useAdmin() {
  const params = new URLSearchParams(window.location.search);
  const isAdmin = params.get('admin') === 'true';

  const logout = () => {
    params.delete('admin');
    const qs = params.toString();
    window.location.href = window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash;
  };

  return { isAdmin, logout };
}
