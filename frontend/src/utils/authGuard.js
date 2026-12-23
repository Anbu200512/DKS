import toast from 'react-hot-toast';

export const requireLogin = (user, navigate, message = 'Please login to continue') => {
  if (user) return true;
  toast.error(message);
  if (navigate) {
    const from = `${window.location.pathname}${window.location.search}`;
    navigate('/login', { state: { from } });
  }
  return false;
};
