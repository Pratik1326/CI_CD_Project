import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ToastProvider } from "./components/Shared/Toast";
import Navbar from "./components/Shared/Navbar";
import LoadingSpinner from "./components/Shared/LoadingSpinner";
import ErrorBoundary from "./components/Shared/ErrorBoundary";

// Auth Components
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";

// Student Components
import StudentDashboard from "./components/Student/Dashboard";
import ProjectList from "./components/Student/ProjectList";
import ProjectUpload from "./components/Student/ProjectUpload";
import Achievements from "./components/Student/Achievements";
import LogsViewer from "./components/Student/LogsViewer";
import Evaluations from "./components/Student/Evaluations";

// Teacher Components
import TeacherDashboard from "./components/Teacher/Dashboard";
import StudentProjects from "./components/Teacher/StudentProjects";
import StudentDetails from "./components/Teacher/StudentDetails";
import Analytics from "./components/Teacher/Analytics";
import EvaluationManagement from "./components/Teacher/EvaluationManagement";
import EvaluationGrading from "./components/Teacher/EvaluationGrading";

// Admin Components
import AdminDashboard from "./components/Admin/Dashboard";
import UserManagement from "./components/Admin/UserManagement";

// Shared Components
import NotFound from "./components/Shared/NotFound";
import Unauthorized from "./components/Shared/Unauthorized";
import Profile from "./components/Shared/Profile";
import Settings from "./components/Shared/Settings";

// ==================== PROTECTED ROUTE COMPONENT ====================
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <LoadingSpinner size="large" text="Verifying access..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  }

  if (allowedRoles. length > 0 && !allowedRoles.includes(user. role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

// ==================== PUBLIC ROUTE COMPONENT ====================
const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <LoadingSpinner size="large" text="Loading..." />
      </div>
    );
  }

  if (user) {
    // Redirect logged-in users to their dashboard
    if (user.role === "student") return <Navigate to="/dashboard" replace />;
    if (user.role === "staff") return <Navigate to="/teacher/dashboard" replace />;
    if (user.role === "admin") return <Navigate to="/admin/dashboard" replace />;
  }

  return children;
};

// ==================== MAIN ROUTES COMPONENT ====================
const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="text-center">
          <LoadingSpinner size="xlarge" />
          <p className="mt-4 text-lg font-semibold text-gray-700 animate-pulse">Loading CI/CD Platform...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {user && <Navbar />}

      <Routes>
        {/* ==================== PUBLIC ROUTES ==================== */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* ==================== HOME ROUTE (Role-based redirect) ==================== */}
        <Route
          path="/"
          element={
            user ? (
              user.role === "student" ? (
                <Navigate to="/dashboard" replace />
              ) : user.role === "staff" ?  (
                <Navigate to="/teacher/dashboard" replace />
              ) : user.role === "admin" ? (
                <Navigate to="/admin/dashboard" replace />
              ) : (
                <Navigate to="/unauthorized" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* ==================== STUDENT ROUTES ==================== */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <ProjectList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/upload"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <ProjectUpload />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <LogsViewer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:id/logs"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <LogsViewer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/achievements"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <Achievements />
            </ProtectedRoute>
          }
        />

        <Route
          path="/student/evaluations"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <Evaluations />
            </ProtectedRoute>
          }
        />

        {/* ==================== TEACHER/STAFF ROUTES ==================== */}
        <Route
          path="/teacher/dashboard"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <TeacherDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher/students"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <StudentProjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher/students/: id"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <StudentDetails />
            </ProtectedRoute>
          }
        />

        <Route          path="/teacher/analytics"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <Analytics />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher/evaluations"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <EvaluationManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacher/evaluations/:id/grade"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <EvaluationGrading />
            </ProtectedRoute>
          }
        />

        <Route          path="/teacher/projects/:id/logs"
          element={
            <ProtectedRoute allowedRoles={["staff", "admin"]}>
              <LogsViewer />
            </ProtectedRoute>
          }
        />

        {/* ==================== ADMIN ROUTES ==================== */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/users"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <UserManagement />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/projects"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <StudentProjects />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/projects/:id/logs"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <LogsViewer />
            </ProtectedRoute>
          }
        />

        {/* ==================== SHARED ROUTES (All Authenticated Users) ==================== */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["student", "staff", "admin"]}>
              <Profile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute allowedRoles={["student", "staff", "admin"]}>
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* ==================== ERROR ROUTES ==================== */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
};

// ==================== MAIN APP COMPONENT ====================
function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <Router>
            <AppRoutes />
          </Router>
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;