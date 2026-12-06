import { Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ComingSoonModulePage } from './pages/ComingSoonModulePage';
import { DashboardPage } from './pages/DashboardPage';
import { EditProfilePage } from './pages/EditProfilePage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { RegisterPage } from './pages/RegisterPage';

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/onboarding"
              element={
                <ProtectedRoute allowPreOnboarding>
                  <OnboardingPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings/profile"
              element={
                <ProtectedRoute>
                  <EditProfilePage />
                </ProtectedRoute>
              }
            />
            <Route path="/u/:handle" element={<PublicProfilePage />} />

            {/* Upcoming module routes replaced as each milestone lands */}
            <Route
              path="/learning-path"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="Career & Learning Path"
                    description="Prerequisite-ordered learning paths and progress tracking land in Milestone 6."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/matches"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="Peer Skill Matches"
                    description="Complementary skill matching lands next in Milestone 4."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/requests"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="Swap Requests"
                    description="Received and sent swap requests land next in Milestone 4."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inbox"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="In-System Messaging Inbox"
                    description="1-to-1 and group conversations land in Milestone 5."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/opportunities"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="Opportunities & Job Fit"
                    description="Matched Africa & remote opportunities and peer referrals land in Milestone 7."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/groups"
              element={
                <ProtectedRoute>
                  <ComingSoonModulePage
                    title="Peer Study Groups"
                    description="Community groups and discussions land in Milestone 9."
                  />
                </ProtectedRoute>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <ComingSoonModulePage
                  title="Password Reset"
                  description="Single-use hashed password reset tokens land in Milestone 10."
                />
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
