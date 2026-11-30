import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import { CityProvider } from '@/context/CityContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { NotificationProvider } from '@/context/NotificationContext';

import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

// Pages
import { LandingPage } from '@/pages/LandingPage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { CitizenDashboard } from '@/pages/CitizenDashboard';
import { ExplorePage } from '@/pages/ExplorePage';
import { ReportProblemPage } from '@/pages/ReportProblemPage';
import { ProblemDetailsPage } from '@/pages/ProblemDetailsPage';
import { MyReportsPage } from '@/pages/MyReportsPage';
import { NewsPage } from '@/pages/NewsPage';
import { NotificationsPage } from '@/pages/NotificationsPage';
import { WorkerDashboard } from '@/pages/WorkerDashboard';
import { OfficerDashboard } from '@/pages/OfficerDashboard';
import { AdminDashboard } from '@/pages/AdminDashboard';
import { SupervisorDashboard } from '@/pages/SupervisorDashboard';
import { AdminHierarchyPage } from '@/pages/AdminHierarchyPage';
import { PublicAnalyticsPage } from '@/pages/PublicAnalyticsPage';
import { IdeasFeedPage } from '@/pages/IdeasFeedPage';
import { SuggestImprovementPage } from '@/pages/SuggestImprovementPage';
import { IdeaDetailsPage } from '@/pages/IdeaDetailsPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { AccessDeniedPage } from '@/pages/AccessDeniedPage';
import { SessionExpiredPage } from '@/pages/SessionExpiredPage';

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <CityProvider>
          <AuthProvider>
            <NotificationProvider>
              <BrowserRouter>
                <Routes>
                  {/* Main App Layout Shell */}
                  <Route element={<AppLayout />}>
                    {/* Public & Citizen Routes */}
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/reports/:id" element={<ProblemDetailsPage />} />
                    <Route path="/news" element={<NewsPage />} />
                    <Route path="/analytics" element={<PublicAnalyticsPage />} />
                    <Route path="/ideas" element={<IdeasFeedPage />} />
                    <Route path="/ideas/:id" element={<IdeaDetailsPage />} />

                    {/* Authentication Routes */}
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/session-expired" element={<SessionExpiredPage />} />
                    <Route path="/access-denied" element={<AccessDeniedPage />} />

                    {/* Protected Citizen & General Routes */}
                    <Route
                      path="/dashboard"
                      element={
                        <ProtectedRoute>
                          <CitizenDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/report/new"
                      element={
                        <ProtectedRoute>
                          <ReportProblemPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/ideas/new"
                      element={
                        <ProtectedRoute>
                          <SuggestImprovementPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-reports"
                      element={
                        <ProtectedRoute>
                          <MyReportsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/notifications"
                      element={
                        <ProtectedRoute>
                          <NotificationsPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/settings"
                      element={
                        <ProtectedRoute>
                          <SettingsPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Role-Specific Guarded Portals */}
                    <Route
                      path="/worker/dashboard"
                      element={
                        <ProtectedRoute allowedRoles={['worker', 'admin']}>
                          <WorkerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/officer/dashboard"
                      element={
                        <ProtectedRoute allowedRoles={['officer', 'admin']}>
                          <OfficerDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/supervisor/dashboard"
                      element={
                        <ProtectedRoute allowedRoles={['worker', 'officer', 'admin']}>
                          <SupervisorDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/dashboard"
                      element={
                        <ProtectedRoute allowedRoles={['admin']}>
                          <AdminDashboard />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin/hierarchy"
                      element={
                        <ProtectedRoute allowedRoles={['admin', 'officer']}>
                          <AdminHierarchyPage />
                        </ProtectedRoute>
                      }
                    />

                    {/* Fallback wildcard */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </NotificationProvider>
          </AuthProvider>
        </CityProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
