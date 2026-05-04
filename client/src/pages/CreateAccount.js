import { useState } from "react";
import axios from "axios";

export default function CreateAccount() {
  const [form, setForm] = useState({});
  const [msg, setMsg] = useState("");

  const handleSubmit = async () => {
    try {
      await axios.post("http://localhost:5000/register", form);
      setMsg("Account created!");
    } catch {
      setMsg("Error creating account");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow w-96">
        <h2 className="text-xl font-bold mb-4 text-center">Register</h2>

        {["name", "email", "password", "department"].map(f => (
          <input
            key={f}
            placeholder={f}
            className="w-full border p-2 mb-3 rounded"
            onChange={e => setForm({ ...form, [f]: e.target.value })}
          />
        ))}

        <button
          onClick={handleSubmit}
          className="w-full bg-indigo-600 text-white py-2 rounded"
        >
          Register
        </button>

        <p className="text-center mt-2 text-sm">{msg}</p>
      </div>
    </div>
  );
}