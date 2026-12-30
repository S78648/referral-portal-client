import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { RecruiterDashboard } from './pages/RecruiterDashboard';
import { JobsOffersPage } from './pages/JobsOffersPage';
import { ReferCandidatePage } from './pages/ReferCandidatePage';
import { CandidateTrackerPage } from './pages/CandidateTrackerPage';
import { PayoutsPage } from './pages/PayoutsPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AdminPage } from './pages/AdminPage';

function ProtectedRoutes() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoutes />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<EmployeeDashboard />} />
            <Route path="/recruiter" element={<RecruiterDashboard />} />
            <Route path="/jobs-offers" element={<JobsOffersPage />} />
            <Route path="/refer" element={<ReferCandidatePage />} />
            <Route path="/candidates" element={<CandidateTrackerPage />} />
            <Route path="/payouts" element={<PayoutsPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
