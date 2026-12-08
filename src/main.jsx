import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { MediatorProvider } from './context/MediatorContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <MediatorProvider>
        <App />
      </MediatorProvider>
    </AuthProvider>
  </StrictMode>
);
