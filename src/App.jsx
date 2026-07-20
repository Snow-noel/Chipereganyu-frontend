import { Routes, Route } from "react-router-dom";
import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import GroupDetail from "./pages/GroupDetail";
import ProtectedRoute from "./ProtectedRoute";
import LoanReadiness from "./pages/LoanReadiness";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/groups/:id"
        element={
          <ProtectedRoute>
            <GroupDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/groups/:id/loan-readiness"
        element={
          <ProtectedRoute>
            <LoanReadiness />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

export default App;
