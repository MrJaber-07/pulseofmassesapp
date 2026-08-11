import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import HomeMenu from './components/HomeMenu';
import VoterDashboard from './components/VoterDashboard';
import AdvancedSearch from './components/AdvancedSearch';
import VoterLists from './components/VoterLists';
import FieldSurveys from './components/FieldSurveys';
import DataDashboard from './components/DataDashboard';
import AppSettings from './components/AppSettings';
import AdminManagement from './components/AdminManagement';
import BoothInCharge from './components/BoothInCharge';
import LiveTurnoutTracker from './components/LiveTurnoutTracker';

// Helper to decode JWT payload and verify expiration
const isTokenValid = (token) => {
  if (!token || token === 'undefined' || token === 'null') return false;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // payload.exp is in seconds, convert to milliseconds
    return payload.exp * 1000 > Date.now();
  } catch (e) {
    return false;
  }
};

// Strict Authentication Guard
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!isTokenValid(token)) {
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Default Root Route */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />

        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomeMenu />
            </ProtectedRoute>
          }
        />

        <Route
          path="/advanced-search"
          element={
            <ProtectedRoute>
              <AdvancedSearch />
            </ProtectedRoute>
          }
        />
        <Route
  path="/booth-marking"
  element={
    <ProtectedRoute>
      <BoothInCharge />
    </ProtectedRoute>
  }
/>

<Route
  path="/live-turnout"
  element={
    <ProtectedRoute>
      <LiveTurnoutTracker />
    </ProtectedRoute>
  }
/>

        <Route
          path="/voter-lists"
          element={
            <ProtectedRoute>
              <VoterLists />
            </ProtectedRoute>
          }
        />

        <Route
          path="/field-surveys"
          element={
            <ProtectedRoute>
              <FieldSurveys />
            </ProtectedRoute>
          }
        />

        <Route
          path="/data-dashboard"
          element={
            <ProtectedRoute>
              <DataDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin-management"
          element={
            <ProtectedRoute>
              <AdminManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/voters"
          element={
            <ProtectedRoute>
              <VoterDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <AppSettings />
            </ProtectedRoute>
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;