import { useState, useRef, useEffect } from "react";
import axios from "axios";

export default function ChatBot({ user }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Hello! I'm your booking assistant. How can I help you today?", sender: "bot", timestamp: new Date() }
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [welcomeSent, setWelcomeSent] = useState(false); // ✅ Add this flag
  const messagesEndRef = useRef(null);

  // Auto-scroll to bottom of messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ✅ Fixed: Only send welcome message ONCE when chatbot opens
  useEffect(() => {
    if (isOpen && !welcomeSent && user?.name) {
      setWelcomeSent(true); // Mark as sent immediately to prevent duplicates
      setTimeout(() => {
        setMessages(prev => [...prev, {
          text: `Hi ${user.name}! 👋 I see you're logged in. Need help finding or booking events?`,
          sender: "bot",
          timestamp: new Date()
        }]);
      }, 500);
    }
  }, [isOpen, welcomeSent, user?.name]); // ✅ Removed messages.length dependency

  // Function to get bot response (Rule-based)
  const getBotResponse = async (userMessage) => {
    const msg = userMessage.toLowerCase();
    
    // Check event availability
    if (msg.includes("event") || msg.includes("available") || msg.includes("upcoming") || msg === "show events") {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        if (events.length === 0) {
          return "No events are currently available. Please check back later!";
        }
        
        let eventList = "📅 **Upcoming Events:**\n\n";
        events.forEach((event, index) => {
          eventList += `${index + 1}. 🎫 **${event.name}** (${event.department})\n   📅 Date: ${event.date}\n   📍 Venue: ${event.venue}\n   💰 Price: ₹${event.price}\n   🎟️ Tickets left: ${event.tickets}\n\n`;
        });
        return eventList;
      } catch (error) {
        return "Sorry, I couldn't fetch events right now. Please try again later.";
      }
    }
    
    // Check ticket availability
    if (msg.includes("ticket") || msg.includes("available") || msg.includes("left") || msg === "ticket availability") {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        if (events.length === 0) {
          return "No events with tickets available at the moment.";
        }
        
        let ticketInfo = "🎟️ **Ticket Availability:**\n\n";
        events.forEach(event => {
          const status = event.tickets > 10 ? "✅ Available" : event.tickets > 0 ? "⚠️ Limited" : "❌ Sold Out";
          ticketInfo += `• **${event.name}**: ${event.tickets} tickets left ${status}\n`;
        });
        return ticketInfo;
      } catch (error) {
        return "Unable to fetch ticket information right now.";
      }
    }
    
    // Help with booking
    if (msg.includes("how to book") || msg.includes("booking process") || msg === "how to book?") {
      return "📖 **Booking Process:**\n\n1. Browse available events on your dashboard\n2. Click 'Book Now' on your chosen event\n3. Enter your name and number of tickets\n4. Click 'Send OTP' - you'll receive a code on your email\n5. Enter the OTP to verify\n6. Click 'Confirm Booking' to complete\n\n✨ That's it! You'll receive a confirmation email with your booking details.";
    }
    
    // Cancel booking
    if (msg.includes("cancel") || msg.includes("refund")) {
      return "❌ **Cancellation Policy:**\n\nTo cancel a booking, please contact the event coordinator directly. You can find their contact information on the event page. Refunds are handled on a case-by-case basis.";
    }
    
    // Price information
    if (msg.includes("price") || msg.includes("cost") || msg.includes("₹") || msg === "event prices") {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        if (events.length === 0) return "No events available.";
        
        let priceInfo = "💰 **Event Prices:**\n\n";
        events.forEach(event => {
          priceInfo += `• **${event.name}**: ₹${event.price} per ticket\n`;
        });
        return priceInfo;
      } catch (error) {
        return "Unable to fetch price information.";
      }
    }
    
    // Department events
    if (msg.includes("cse") || msg.includes("it") || msg.includes("mech") || msg.includes("ece") || msg.includes("eee") || msg.includes("department")) {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        // Extract department from message
        let dept = "";
        if (msg.includes("cse")) dept = "CSE";
        else if (msg.includes("it")) dept = "IT";
        else if (msg.includes("mech")) dept = "MECH";
        else if (msg.includes("ece")) dept = "ECE";
        else if (msg.includes("eee")) dept = "EEE";
        
        const deptEvents = dept ? events.filter(e => e.department === dept) : events;
        
        if (deptEvents.length === 0) {
          return dept ? `No events found for ${dept} department.` : "No events found for that department.";
        }
        
        let deptInfo = `📚 **${dept || "Department"} Events:**\n\n`;
        deptEvents.forEach(event => {
          deptInfo += `• **${event.name}**\n   📅 ${event.date} | 📍 ${event.venue}\n   🎟️ ${event.tickets} tickets left\n\n`;
        });
        return deptInfo;
      } catch (error) {
        return "Unable to fetch department events.";
      }
    }
    
    // Venue information
    if (msg.includes("venue") || msg.includes("where") || msg.includes("location")) {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        if (events.length === 0) return "No events scheduled.";
        
        let venueInfo = "📍 **Event Venues:**\n\n";
        events.forEach(event => {
          venueInfo += `• **${event.name}**: ${event.venue}\n`;
        });
        return venueInfo;
      } catch (error) {
        return "Unable to fetch venue information.";
      }
    }
    
    // Date/time questions
    if (msg.includes("date") || msg.includes("when") || msg.includes("schedule")) {
      try {
        const response = await axios.get("http://localhost:5000/events", {
          headers: { email: user?.email || "guest" }
        });
        const events = response.data;
        
        if (events.length === 0) return "No events scheduled.";
        
        let dateInfo = "📅 **Event Schedule:**\n\n";
        events.forEach(event => {
          dateInfo += `• **${event.name}**: ${event.date}\n`;
        });
        return dateInfo;
      } catch (error) {
        return "Unable to fetch event dates.";
      }
    }
    
    // My bookings
    if (msg.includes("my booking") || msg.includes("my ticket") || msg.includes("my events")) {
      if (!user) {
        return "Please log in to view your bookings.";
      }
      return "To view your bookings, go to your dashboard. Currently, you can see all booked events there. For detailed history, check your email for confirmation messages.";
    }
    
    // Contact support
    if (msg.includes("contact") || msg.includes("help") || msg.includes("support")) {
      return "📞 **Contact Support:**\n\n📧 Email: support@eventsystem.com\n💬 Or continue asking me - I'm here to help!";
    }
    
    // Greetings
    if (msg.includes("hello") || msg.includes("hi") || msg.includes("hey") || msg.includes("greetings")) {
      return "Hello! 👋 How can I assist you with event bookings today? You can ask me about events, ticket availability, pricing, or how to book.";
    }
    
    // Thank you
    if (msg.includes("thank")) {
      return "You're welcome! 😊 Is there anything else I can help you with?";
    }
    
    // Default response with suggestions
    return "I can help you with:\n\n• 📅 View all events\n• 🎟️ Check ticket availability\n• 📖 Booking process guidance\n• 💰 Ticket prices\n• 📍 Event venues and dates\n• 🏫 Department-specific events\n\n**Try asking:**\n- \"Show events\"\n- \"Ticket availability\"\n- \"How to book?\"\n- \"Event prices\"";
  };

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    // Add user message
    const userMessage = { 
      text: input, 
      sender: "user", 
      timestamp: new Date() 
    };
    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    
    // Get bot response
    setTimeout(async () => {
      const response = await getBotResponse(input);
      const botMessage = { 
        text: response, 
        sender: "bot", 
        timestamp: new Date() 
      };
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 500);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Reset welcome flag when chatbot is closed and reopened
  const handleOpen = () => {
    setIsOpen(true);
    setWelcomeSent(false); // Reset so welcome message appears again when reopened
  };

  return (
    <>
      {/* Chat Button */}
      {!isOpen && (
        <button
          onClick={handleOpen} // ✅ Use handleOpen instead of inline function
          className="fixed bottom-6 right-6 bg-indigo-600 text-white p-4 rounded-full shadow-lg hover:bg-indigo-700 transition-all z-50 group"
        >
          <div className="relative">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-pulse"></span>
          </div>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-96 h-[600px] bg-white rounded-xl shadow-2xl flex flex-col z-50 border border-gray-200 animate-slide-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-t-xl flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="bg-white bg-opacity-20 p-2 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold">Event Assistant</h3>
                <p className="text-xs text-white text-opacity-80">Online • Ready to help</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="hover:bg-white hover:bg-opacity-20 p-1 rounded transition"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex ${message.sender === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
              >
                <div className={`max-w-[85%]`}>
                  <div
                    className={`p-3 rounded-lg ${
                      message.sender === "user"
                        ? "bg-indigo-600 text-white rounded-br-none"
                        : "bg-white text-gray-800 rounded-bl-none shadow-sm border border-gray-200"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-line">{message.text}</p>
                  </div>
                  <p className="text-xs text-gray-400 mt-1 ml-1">
                    {formatTime(message.timestamp)}
                  </p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-white p-3 rounded-lg rounded-bl-none shadow-sm border border-gray-200">
                  <div className="flex gap-1">
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.1s" }}></span>
                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0.2s" }}></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions */}
          <div className="px-4 py-2 border-t border-gray-200 bg-white">
            <p className="text-xs text-gray-500 mb-2">Quick questions:</p>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {["Show events", "Ticket availability", "How to book?", "Event prices", "Contact support"].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => setInput(suggestion)}
                  className="text-xs bg-gray-100 border border-gray-200 rounded-full px-3 py-1.5 hover:bg-indigo-50 hover:border-indigo-300 transition whitespace-nowrap"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white rounded-b-xl">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Type your message..."
                className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim()}
                className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add custom CSS for animations */}
      <style jsx>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
        
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </>
  );
}