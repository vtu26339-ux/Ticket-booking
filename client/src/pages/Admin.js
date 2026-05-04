import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Admin() {
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState({
    name: "",
    department: "",
    date: "",
    venue: "",
    price: "",
    tickets: "",
  });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // 🔐 guard (simple)
  useEffect(() => {
    const isAdmin = localStorage.getItem("admin");
    if (!isAdmin) navigate("/admin-login");
  }, [navigate]);

  const adminHeaders = { headers: { admin: "true" } };

  const fetchData = async () => {
    try {
      setError("");
      const [evRes, bkRes] = await Promise.all([
        axios.get("http://localhost:5000/events", adminHeaders),
        axios.get("http://localhost:5000/bookings", adminHeaders),
      ]);
      setEvents(evRes.data);
      setBookings(bkRes.data);
    } catch (err) {
      setError(err.response?.data?.msg || "Failed to load data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addEvent = async () => {
    try {
      setError("");
      await axios.post(
        "http://localhost:5000/events",
        {
          ...form,
          price: Number(form.price),
          tickets: Number(form.tickets),
        },
        adminHeaders
      );

      // reset form
      setForm({
        name: "",
        department: "",
        date: "",
        venue: "",
        price: "",
        tickets: "",
      });

      fetchData();
    } catch (err) {
      setError(err.response?.data?.msg || "Add event failed");
    }
  };

  // 🗑 delete event
  const deleteEvent = async (id) => {
    try {
      setError("");
      await axios.delete(
        `http://localhost:5000/events/${id}`,
        adminHeaders
      );
      fetchData();
    } catch (err) {
      setError(err.response?.data?.msg || "Delete failed");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin");
    navigate("/admin-login");
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {error && <p className="text-red-600 mb-3">{error}</p>}

      {/* Add Event */}
      <div className="bg-white p-4 rounded-xl shadow mb-6">
        <h3 className="font-semibold mb-2">Add Event</h3>

        {["name", "department", "date", "venue", "price", "tickets"].map(
          (f) => (
            <input
              key={f}
              placeholder={f}
              value={form[f]}
              className="border p-2 m-1 rounded"
              onChange={(e) =>
                setForm({ ...form, [f]: e.target.value })
              }
            />
          )
        )}

        <button
          onClick={addEvent}
          className="bg-indigo-600 text-white px-4 py-2 rounded mt-2"
        >
          Add Event
        </button>
      </div>

      {/* Events */}
      <h3 className="font-semibold mb-2">Events</h3>
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        {events.map((e) => (
          <div key={e.id} className="bg-white p-3 rounded shadow">
            <p className="font-semibold">{e.name}</p>
            <p className="text-sm text-gray-500">{e.department}</p>
            <p>🎟 {e.tickets}</p>

            <button
              onClick={() => deleteEvent(e.id)}
              className="mt-2 bg-red-500 text-white px-3 py-1 rounded"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      {/* Bookings */}
      <h3 className="font-semibold mb-2">Bookings</h3>
      {bookings.map((b) => (
        <div key={b.id} className="bg-white p-3 rounded shadow mb-2">
          {b.userName} → {b.eventName} ({b.tickets})
        </div>
      ))}
    </div>
  );
}