import { BrowserRouter, Routes, Route } from "react-router-dom";
import StudentLogin from "./pages/StudentLogin";
import Student from "./pages/Student";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import CreateAccount from "./pages/CreateAccount";
import Booking from "./pages/Booking";
import ProtectedRoute from "./pages/ProtectedRoute";
import AdminLogin from "./pages/AdminLogin";
import AdminProtectedRoute from "./pages/AdminProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<StudentLogin />} />
        <Route path="/student" element={<Student />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/register" element={<CreateAccount />} />
        <Route path="/booking" element={<Booking />} />
        <Route path="/student-login" element={<StudentLogin />} />
<Route path="/admin-login" element={<AdminLogin />} />

<Route
  path="/admin"
  element={
    <AdminProtectedRoute>
      <Admin />
    </AdminProtectedRoute>
  }
/>
<Route
  path="/student"
  element={
    <ProtectedRoute>
      <Student />
    </ProtectedRoute>
  }
/>

<Route
  path="/booking"
  element={
    <ProtectedRoute>
      <Booking />
    </ProtectedRoute>
  }
/>
      </Routes>
    </BrowserRouter>
  );
}

export default App;