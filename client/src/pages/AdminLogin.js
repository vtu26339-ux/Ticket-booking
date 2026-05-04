import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = () => {
    // 🔴 SIMPLE ADMIN CHECK (for now)
    if (form.email === "admin@gmail.com" && form.password === "admin123") {
      localStorage.setItem("admin", "true");
      navigate("/admin");
    } else {
      setError("Invalid admin credentials");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900">
      <div className="bg-white p-8 rounded-xl shadow w-80">
        <h2 className="text-xl font-bold text-center mb-4">Admin Login</h2>

        <input
          name="email"
          placeholder="Admin Email"
          className="w-full p-2 border mb-3 rounded"
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          className="w-full p-2 border mb-3 rounded"
          onChange={handleChange}
        />

        <button
          onClick={handleLogin}
          className="w-full bg-gray-800 text-white py-2 rounded"
        >
          Login
        </button>

        <p className="text-red-500 text-sm mt-2">{error}</p>
      </div>
    </div>
  );
}