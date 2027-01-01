import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AppLayout } from './components/layout/AppLayout';
import { LoginPage } from './pages/LoginPage';

const EmployeeDashboard = lazy(() =>
  import('./pages/EmployeeDashboard').then((m) => ({ default: m.EmployeeDashboard })),
);
const RecruiterDashboard = lazy(() =>
  import('./pages/RecruiterDashboard').then((m) => ({ default: m.RecruiterDashboard })),
);
const JobsOffersPage = lazy(() =>
  import('./pages/JobsOffersPage').then((m) => ({ default: m.JobsOffersPage })),
);
const ReferCandidatePage = lazy(() =>
  import('./pages/ReferCandidatePage').then((m) => ({ default: m.ReferCandidatePage })),
);
const CandidateTrackerPage = lazy(() =>
  import('./pages/CandidateTrackerPage').then((m) => ({ default: m.CandidateTrackerPage })),
);
const PayoutsPage = lazy(() =>
  import('./pages/PayoutsPage').then((m) => ({ default: m.PayoutsPage })),
);
const LeaderboardPage = lazy(() =>
  import('./pages/LeaderboardPage').then((m) => ({ default: m.LeaderboardPage })),
);
const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((m) => ({ default: m.AdminPage })),
);

function RouteLoader() {
  return (
    <div className="flex items-center justify-center py-24 text-sm text-ink-muted">
      Loading workspace...
    </div>
  );
}

function ProtectedRoutes() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <AppLayout />;
}

export function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<RouteLoader />}>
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
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}

export default App;
