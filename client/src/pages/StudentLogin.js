import { useNavigate } from "react-router-dom";
import { useState } from "react";
import axios from "axios";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://localhost:5000/login", form);

      // save user
      localStorage.setItem("user", JSON.stringify(res.data.user));

      navigate("/student"); // only after success
    } catch (err) {
      setError(err.response?.data?.msg || "Invalid login");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-80">
        <h2 className="text-xl font-bold text-center mb-4">Login</h2>

        <input
          name="email"
          placeholder="Email"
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
          className="w-full bg-indigo-600 text-white py-2 rounded"
        >
          Login
        </button>
        <p
  onClick={() => navigate("/register")}
  className="text-sm text-blue-600 mt-3 cursor-pointer text-center"
>
  No account? Register
</p>

        <p className="text-red-500 text-sm mt-2">{error}</p>
      </div>
    </div>
  );
}