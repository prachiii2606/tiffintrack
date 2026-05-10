import React from 'react';
import { UserProvider, useUser } from './context/UserContext';
import AuthPage from './pages/AuthPage';
import StudentApp from './pages/StudentApp';
import VendorApp from './pages/VendorApp';
import './App.css';

function AppContent() {
  const { user, login, logout } = useUser();
  if (!user) return <AuthPage onLogin={login} />;
  if (user.role === 'vendor') return <VendorApp onLogout={logout} />;
  return <StudentApp onLogout={logout} />;
}

export default function App() {
  return (
    <UserProvider>
      <AppContent />
    </UserProvider>
  );
}