import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import ChatBot from "../pages/ChatBot";

export default function Student() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    // 🔐 Redirect if not logged in
    if (!user) {
      navigate("/student-login");
      return;
    }

    // 📡 Fetch events
    axios
      .get("http://localhost:5000/events", {
        headers: {
          email: user.email,
        },
      })
      .then((res) => {
        setEvents(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, [navigate, user]);

  // 🚪 Logout
  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/student-login");
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-indigo-500 to-purple-600 p-6">
      
      {/* Header */}
      <div className="flex justify-between items-center mb-6 text-white">
        <h2 className="text-2xl font-bold">🎓 Student Dashboard</h2>

        <button
          onClick={handleLogout}
          className="bg-red-500 px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* Welcome */}
      <p className="text-white mb-4">
        Welcome, <b>{user?.name}</b> ({user?.email})
      </p>

      {/* Loading */}
      {loading ? (
        <p className="text-white">Loading events...</p>
      ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {events.length === 0 ? (
            <p className="text-white">No events available</p>
          ) : (
            events.map((e) => (
              <div
                key={e.id}
                className="bg-white p-5 rounded-xl shadow hover:scale-105 transition"
              >
                <h3 className="text-lg font-semibold">{e.name}</h3>
                <p className="text-sm text-gray-500">{e.department}</p>
                <p>📅 {e.date}</p>
                <p>📍 {e.venue}</p>
                <p>💰 ₹{e.price}</p>
                <p className="text-indigo-600 font-semibold">
                  🎟 {e.tickets} tickets left
                </p>

                <button
                  onClick={() =>
                    navigate("/booking", { 
                      state: { 
                        ...e,
                        userEmail: user.email,  // ← Pass user email
                        userName: user.name      // ← Pass user name
                      } 
                    })
                  }
                  className="mt-4 w-full bg-indigo-600 text-white py-2 rounded"
                >
                  Book Now
                </button>
              </div>
            ))
          )}
        </div>
      )}

      <ChatBot user={user} />
    </div>
  );
}