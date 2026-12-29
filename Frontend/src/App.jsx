import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from "./context/react/AuthContext";
import { ToastProvider } from "./context/react/ToastContext";
import AppRouter from "./routes/react/AppRouter";

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRouter />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;