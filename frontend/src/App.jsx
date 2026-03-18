import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Landing from './pages/Landing';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Dashboard from './pages/Dashboard';
import Calendar from './pages/Calendar';
import Community from './pages/Community';
import Social from './pages/Social';
import Profile from './pages/Profile';
import Leaderboard from './pages/Leaderboard';
import Statistics from './pages/Statistics';
import Prizes from './pages/Prizes';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
      <div className="spinner" />
    </div>
  );
  return user ? children : <Navigate to="/signin" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return user ? <Navigate to="/dashboard" replace /> : children;
};

const P = ({ children }) => (
  <PrivateRoute><Layout>{children}</Layout></PrivateRoute>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/"            element={<Landing />} />
          <Route path="/signin"      element={<PublicRoute><SignIn /></PublicRoute>} />
          <Route path="/signup"      element={<PublicRoute><SignUp /></PublicRoute>} />
          <Route path="/dashboard"   element={<P><Dashboard /></P>} />
          <Route path="/calendar"    element={<P><Calendar /></P>} />
          <Route path="/statistics"  element={<P><Statistics /></P>} />
          <Route path="/community"   element={<P><Community /></P>} />
          <Route path="/social"      element={<P><Social /></P>} />
          <Route path="/leaderboard" element={<P><Leaderboard /></P>} />
          <Route path="/prizes"      element={<P><Prizes /></P>} />
          <Route path="/profile"     element={<P><Profile /></P>} />
          <Route path="*"            element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
