import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { GoogleOAuthProvider } from '@react-oauth/google';
import './index.css';
import AppRoutes from './routes/AppRoutes';
import { store } from './store/store';

const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId={googleClientId}>
      <Provider store={store}>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ style: { borderRadius: '999px', background: '#222', color: '#fff' } }} />
      </Provider>
    </GoogleOAuthProvider>
  </StrictMode>
);
