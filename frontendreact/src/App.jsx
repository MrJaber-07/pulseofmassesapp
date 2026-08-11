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

// Strict Authentication Guard
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  // Redirect to /login if token is missing, null, or undefined
  if (!token || token === 'undefined' || token === 'null') {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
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

        {/* Default route redirect */}
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;