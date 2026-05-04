import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-indigo-500 to-purple-600">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-80">
        <h2 className="text-xl font-bold text-center mb-6">
          Event Booking Portal
        </h2>

        {/* Student */}
        <button
          onClick={() => navigate("/student-login")}
          className="w-full bg-indigo-600 text-white py-2 rounded mb-3"
        >
          Student Login
        </button>

        {/* Admin */}
        <button
  onClick={() => navigate("/admin-login")}
  className="w-full bg-gray-800 text-white py-2 rounded"
>
  Admin Panel
</button>
      </div>
    </div>
  );
}