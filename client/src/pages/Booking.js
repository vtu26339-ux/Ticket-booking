import { useLocation } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import axios from "axios";

export default function Booking() {
  const { state } = useLocation();
  
  // Get user info from both location state AND localStorage
  const userFromStorage = JSON.parse(localStorage.getItem("user"));
  
  // Use email from either source
  const userEmail = state?.userEmail || userFromStorage?.email;
  const userName = state?.userName || userFromStorage?.name || "";

  const [name, setName] = useState(userName);
  const [tickets, setTickets] = useState(1);
  const [msg, setMsg] = useState("");
  const [msgType, setMsgType] = useState(""); // "success", "error", "info"
  const [loading, setLoading] = useState(false);
  
  // OTP states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpVerified, setOtpVerified] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [bookingComplete, setBookingComplete] = useState(false);
  
  const otpInputs = useRef([]);

  // Auto-focus first OTP input when modal opens
  useEffect(() => {
    if (showOtpModal && otpInputs.current[0]) {
      otpInputs.current[0].focus();
    }
  }, [showOtpModal]);

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;
    
    const newOtp = [...otp];
    newOtp[index] = value.slice(0, 1); // Only take first character
    setOtp(newOtp);
    
    // Auto-focus next input
    if (value && index < 5) {
      otpInputs.current[index + 1].focus();
    }
  };

  // Handle backspace
  const handleOtpKeyDown = (index, e) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputs.current[index - 1].focus();
    }
  };

  // Get full OTP string
  const getFullOtp = () => {
    return otp.join("");
  };

  // Clear OTP inputs
  const clearOtp = () => {
    setOtp(["", "", "", "", "", ""]);
    if (otpInputs.current[0]) {
      otpInputs.current[0].focus();
    }
  };

  // Validate email exists
  if (!userEmail && !bookingComplete) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100">
        <div className="bg-white p-6 rounded-xl shadow w-96 text-center">
          <h2 className="text-xl font-bold text-red-600 mb-3">Error</h2>
          <p>User email not found. Please login again.</p>
          <button 
            onClick={() => window.location.href = "/student-login"}
            className="mt-4 bg-indigo-600 text-white px-4 py-2 rounded"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  const handleSendOtp = async () => {
    if (!name || tickets <= 0) {
      setMsgType("error");
      setMsg("Please enter valid details");
      return;
    }

    if (tickets > state.tickets) {
      setMsgType("error");
      setMsg(`Only ${state.tickets} tickets available`);
      return;
    }

    setLoading(true);
    setMsg("");
    
    try {
      await axios.post("http://localhost:5000/send-otp", {
        email: userEmail,
        eventId: state.id,
        eventName: state.name
      });
      
      setShowOtpModal(true);
      clearOtp();
      setMsgType("success");
      setMsg("✓ OTP sent to your email!");
      
      // Start cooldown for resend button
      setResendCooldown(60);
      const interval = setInterval(() => {
        setResendCooldown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      
    } catch (err) {
      setMsgType("error");
      setMsg(err.response?.data?.msg || "Failed to send OTP");
    }
    setLoading(false);
  };

  const handleVerifyOtp = async () => {
    const fullOtp = getFullOtp();
    
    if (fullOtp.length !== 6) {
      setMsgType("error");
      setMsg("Please enter complete 6-digit OTP");
      return;
    }

    setLoading(true);
    setMsg("");
    
    try {
      const res = await axios.post("http://localhost:5000/verify-otp", {
        email: userEmail,
        eventId: state.id,
        otp: fullOtp
      });
      
      if (res.data.verified) {
        setOtpVerified(true);
        setShowOtpModal(false);
        setMsgType("success");
        setMsg("✓ OTP verified! You can now confirm your booking.");
      }
    } catch (err) {
      setMsgType("error");
      setMsg(err.response?.data?.msg || "OTP verification failed");
      clearOtp();
    }
    setLoading(false);
  };

  const handleBooking = async () => {
    if (!name || tickets <= 0) {
      setMsgType("error");
      setMsg("Please enter valid details");
      return;
    }

    if (!otpVerified) {
      setMsgType("error");
      setMsg("Please verify OTP first");
      return;
    }

    if (loading || bookingComplete) return;

    setLoading(true);
    setMsg("");

    try {
      const res = await axios.post("http://localhost:5000/book", {
        userName: name,
        userEmail: userEmail,
        eventId: state.id,
        tickets: Number(tickets),
        otpVerified: true
      });

      setBookingComplete(true);
      setMsgType("success");
      setMsg(`✅ Ticket Booked Successfully! Total: ₹${res.data.total}`);
      
      // Show alert and redirect
      alert(`🎉 Ticket Booked Successfully!\n\nEvent: ${state.name}\nTickets: ${tickets}\nTotal: ₹${res.data.total}\n\nThank you for booking!`);
      
      // Redirect after 2 seconds
      setTimeout(() => {
        window.location.href = "/student";
      }, 2000);
      
    } catch (err) {
      setMsgType("error");
      setMsg(err.response?.data?.msg || "Booking failed. Please try again.");
    }

    setLoading(false);
  };

  // OTP Modal Component
  const OtpModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={() => {}}>
      <div className="bg-white p-6 rounded-xl shadow-xl w-96" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-xl font-bold mb-2">Verify OTP</h3>
        <p className="text-sm text-gray-600 mb-2">
          OTP sent to: <strong>{userEmail}</strong>
        </p>
        <p className="text-sm text-gray-600 mb-4">
          Enter the 6-digit code
        </p>
        
        {/* 6-digit OTP inputs */}
        <div className="flex justify-center gap-2 mb-4">
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => otpInputs.current[index] = el}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleOtpChange(index, e.target.value)}
              onKeyDown={(e) => handleOtpKeyDown(index, e)}
              className="w-12 h-12 text-center text-2xl border-2 rounded-lg focus:border-indigo-500 focus:outline-none"
            />
          ))}
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={handleVerifyOtp}
            disabled={loading}
            className="flex-1 bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-gray-400"
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
          
          <button
            onClick={() => {
              setShowOtpModal(false);
              clearOtp();
            }}
            className="flex-1 bg-gray-300 text-gray-700 py-2 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
        
        <button
          onClick={handleSendOtp}
          disabled={resendCooldown > 0}
          className={`w-full mt-3 text-sm ${
            resendCooldown > 0 ? "text-gray-400" : "text-indigo-600 hover:text-indigo-700"
          }`}
        >
          {resendCooldown > 0 ? `Resend OTP in ${resendCooldown}s` : "Resend OTP"}
        </button>
      </div>
    </div>
  );

  // Success message after booking
  if (bookingComplete) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-100">
        <div className="bg-white p-6 rounded-xl shadow w-96 text-center">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-2xl font-bold text-green-600 mb-3">Booking Successful!</h2>
          <p className="text-gray-600 mb-2">Event: {state.name}</p>
          <p className="text-gray-600 mb-2">Tickets: {tickets}</p>
          <p className="text-gray-600 mb-4">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex justify-center items-center bg-gray-100">
      <div className="bg-white p-6 rounded-xl shadow w-96">
        <h2 className="text-xl font-bold mb-2">{state.name}</h2>
        <p className="text-sm text-gray-600 mb-1">📧 Booking for: {userEmail}</p>
        <p className="text-sm text-gray-600 mb-3">💰 Price: ₹{state.price}</p>

        <input
          placeholder="Your Name"
          className="w-full border p-2 mb-3 rounded focus:outline-none focus:border-indigo-500"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={otpVerified}
        />

        <input
          type="number"
          className="w-full border p-2 mb-3 rounded focus:outline-none focus:border-indigo-500"
          value={tickets}
          min="1"
          max={state.tickets}
          onChange={(e) => setTickets(Math.min(Number(e.target.value), state.tickets))}
          disabled={otpVerified}
        />
        
        {state.tickets < tickets && (
          <p className="text-red-500 text-sm mb-2">⚠️ Only {state.tickets} tickets available</p>
        )}

        {!otpVerified ? (
          <button
            onClick={handleSendOtp}
            disabled={loading || !name || tickets <= 0 || tickets > state.tickets}
            className={`w-full py-2 rounded text-white transition ${
              loading || !name || tickets <= 0 || tickets > state.tickets
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Sending OTP..." : "📧 Send OTP for Verification"}
          </button>
        ) : (
          <button
            onClick={handleBooking}
            disabled={loading}
            className="w-full bg-green-600 hover:bg-green-700 text-white py-2 rounded transition"
          >
            {loading ? "Processing..." : "✅ Confirm Booking"}
          </button>
        )}

        {msg && (
          <div className={`mt-3 p-2 rounded text-center text-sm ${
            msgType === "success" ? "bg-green-50 text-green-600" : 
            msgType === "error" ? "bg-red-50 text-red-600" :
            "bg-blue-50 text-blue-600"
          }`}>
            {msg}
          </div>
        )}
        
        {otpVerified && (
          <p className="text-green-600 text-sm text-center mt-2">
            ✓ OTP verified! Click "Confirm Booking" to complete.
          </p>
        )}
      </div>

      {showOtpModal && <OtpModal />}
    </div>
  );
}