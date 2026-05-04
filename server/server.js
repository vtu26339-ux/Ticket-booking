const express = require("express");
const cors = require("cors");
const db = require("./db");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

// Email configuration (using Gmail as example - you can use any email service)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "chandralasya24@gmail.com", // Replace with your email
    pass: "toym lcvz hxnc tysj", // Replace with your app password (not regular password)
  },
});

// Store OTPs temporarily (in production, use Redis or database)
const otpStore = new Map(); // Key: email_eventId, Value: { otp, expiresAt }

/* ---------------- USERS ---------------- */
let users = []; 
// { id, name, email, password, department }

/* ---------------- EVENTS ---------------- */
let events = [
  {
    id: 1,
    name: "Tech Fest",
    department: "CSE",
    date: "2026-05-10",
    venue: "Auditorium",
    price: 100,
    tickets: 50,
  },
];

/* ---------------- BOOKINGS ---------------- */
let bookings = [];

/* ================= AUTH ================= */

// Register
app.post("/register", (req, res) => {
  const { name, email, password, department } = req.body;

  if (!name || !email || !password || !department) {
    return res.status(400).json({ msg: "All fields required" });
  }

  const exists = users.find(u => u.email === email);
  if (exists) {
    return res.status(400).json({ msg: "User already exists" });
  }

  const sql = "INSERT INTO users (name, email, password, department) VALUES (?, ?, ?, ?)";

  db.query(sql, [name, email, password, department], (err, result) => {
    if (err) {
      console.error("DB ERROR:", err);
      return res.status(500).json({ msg: "Database error" });
    }

    res.json({ msg: "User registered successfully" });
  });
});

//delete
app.delete("/events/:id", (req, res) => {
  const id = req.params.id;

  db.query("DELETE FROM events WHERE id = ?", [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ msg: "Delete failed" });
    }
    res.json({ msg: "Event deleted" });
  });
});

// Login
app.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ msg: "All fields required" });
  }

  db.query(
    "SELECT * FROM users WHERE email = ? AND password = ?",
    [email, password],
    (err, result) => {
      if (err) {
        console.error("LOGIN ERROR:", err);
        return res.status(500).json({ msg: "Database error" });
      }

      if (result.length === 0) {
        return res.status(401).json({ msg: "Invalid email or password" });
      }

      res.json({
        msg: "Login successful",
        user: result[0],
      });
    }
  );
});

/* ================= EVENTS ================= */
function authMiddleware(req, res, next) {
  const email = req.headers.email;
  const admin = req.headers.admin;

  if (!email && !admin) {
    return res.status(401).json({ msg: "Unauthorized" });
  }

  next();
}

// Get events
app.get("/events", authMiddleware, (req, res) => {
  db.query("SELECT * FROM events", (err, result) => {
    if (err) return res.status(500).send(err);
    res.json(result);
  });
});

// Add event (Admin)
app.post("/events", (req, res) => {
  const { name, department, date, venue, price, tickets } = req.body;

  db.query(
    "INSERT INTO events (name, department, date, venue, price, tickets) VALUES (?, ?, ?, ?, ?, ?)",
    [name, department, date, venue, price, tickets],
    (err) => {
      if (err) return res.status(500).send(err);
      res.json({ msg: "Event added" });
    }
  );
});

/* ================= OTP FUNCTIONS ================= */

// Generate 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Send OTP email
async function sendOTPEmail(email, otp, eventName) {
  const mailOptions = {
    from: '"Event Booking System" <your-email@gmail.com>',
    to: email,
    subject: "OTP for Ticket Booking Verification",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">Event Ticket Booking OTP</h2>
        <p>Dear User,</p>
        <p>You are trying to book tickets for <strong>${eventName}</strong>.</p>
        <p>Your One-Time Password (OTP) for verification is:</p>
        <div style="background-color: #F3F4F6; padding: 15px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; margin: 20px 0;">
          ${otp}
        </div>
        <p>This OTP is valid for <strong>5 minutes</strong>.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <hr style="margin: 20px 0;" />
        <p style="color: #6B7280; font-size: 12px;">This is an automated message, please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error("Email sending failed:", error);
    return false;
  }
}

// Send OTP endpoint
app.post("/send-otp", async (req, res) => {
  const { email, eventId, eventName } = req.body;

  if (!email || !eventId) {
    return res.status(400).json({ msg: "Email and event ID required" });
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

  const key = `${email}_${eventId}`;
  otpStore.set(key, { otp, expiresAt });

  // Clean up old OTPs periodically (optional)
  setTimeout(() => {
    if (otpStore.get(key)?.expiresAt === expiresAt) {
      otpStore.delete(key);
    }
  }, 5 * 60 * 1000);

  const emailSent = await sendOTPEmail(email, otp, eventName);

  if (emailSent) {
    res.json({ msg: "OTP sent successfully to your email" });
  } else {
    res.status(500).json({ msg: "Failed to send OTP. Please try again." });
  }
});

// Verify OTP endpoint
app.post("/verify-otp", (req, res) => {
  const { email, eventId, otp } = req.body;

  if (!email || !eventId || !otp) {
    return res.status(400).json({ msg: "All fields required" });
  }

  const key = `${email}_${eventId}`;
  const storedData = otpStore.get(key);

  if (!storedData) {
    return res.status(400).json({ msg: "OTP expired or not found. Please request a new OTP." });
  }

  if (Date.now() > storedData.expiresAt) {
    otpStore.delete(key);
    return res.status(400).json({ msg: "OTP has expired. Please request a new one." });
  }

  if (storedData.otp !== otp) {
    return res.status(400).json({ msg: "Invalid OTP. Please try again." });
  }

  // OTP verified successfully
  otpStore.delete(key); // Remove OTP after successful verification
  res.json({ msg: "OTP verified successfully", verified: true });
});

/* ================= BOOKINGS ================= */

// Book ticket (now requires OTP verification flag)
// Book ticket endpoint with better error handling
app.post("/book", (req, res) => {
  const { userName, userEmail, eventId, tickets, otpVerified } = req.body;

  console.log("Booking request received:", { userName, userEmail, eventId, tickets, otpVerified });

  if (!userName || !eventId || !tickets || !userEmail) {
    console.log("Missing fields:", { userName, eventId, tickets, userEmail });
    return res.status(400).json({ msg: "All fields required" });
  }

  // Check if OTP was verified
  if (!otpVerified) {
    console.log("OTP not verified");
    return res.status(400).json({ msg: "OTP verification required" });
  }

  const ticketCount = Number(tickets);

  if (ticketCount <= 0) {
    return res.status(400).json({ msg: "Invalid ticket count" });
  }

  db.query("SELECT * FROM events WHERE id = ?", [eventId], (err, result) => {
    if (err) {
      console.error("SELECT ERROR:", err);
      return res.status(500).json({ msg: "Database error: " + err.message });
    }

    const event = result[0];

    if (!event) {
      return res.status(404).json({ msg: "Event not found" });
    }

    if (ticketCount > event.tickets) {
      return res.status(400).json({ msg: "Not enough tickets" });
    }

    const total = ticketCount * event.price;

    // Check if bookings table has userEmail column, if not, alter it
    db.query(
      "INSERT INTO bookings (userName, userEmail, eventName, tickets, total) VALUES (?, ?, ?, ?, ?)",
      [userName, userEmail, event.name, ticketCount, total],
      (err) => {
        if (err) {
          console.error("INSERT ERROR:", err);
          // Try without userEmail if column doesn't exist
          if (err.code === 'ER_BAD_FIELD_ERROR') {
            console.log("userEmail column missing, trying without it...");
            db.query(
              "INSERT INTO bookings (userName, eventName, tickets, total) VALUES (?, ?, ?, ?)",
              [userName, event.name, ticketCount, total],
              (err2) => {
                if (err2) {
                  console.error("INSERT ERROR (fallback):", err2);
                  return res.status(500).json({ msg: "Booking failed: " + err2.message });
                }
                
                db.query(
                  "UPDATE events SET tickets = tickets - ? WHERE id = ?",
                  [ticketCount, eventId],
                  (err3) => {
                    if (err3) {
                      console.error("UPDATE ERROR:", err3);
                      return res.status(500).json({ msg: "Update failed" });
                    }
                    
                    console.log("Booking successful (fallback)");
                    res.json({ msg: "Booked successfully", total });
                  }
                );
              }
            );
          } else {
            return res.status(500).json({ msg: "Booking failed: " + err.message });
          }
        } else {
          db.query(
            "UPDATE events SET tickets = tickets - ? WHERE id = ?",
            [ticketCount, eventId],
            (err2) => {
              if (err2) {
                console.error("UPDATE ERROR:", err2);
                return res.status(500).json({ msg: "Update failed" });
              }
              
              console.log("Booking successful!");
              res.json({ msg: "Booked successfully", total });
            }
          );
        }
      }
    );
  });
});

// Booking history (Admin)
app.get("/bookings", (req, res) => {
  db.query("SELECT * FROM bookings", (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send(err);
    }
    res.json(result);
  });
});



/* ================= SERVER ================= */

app.listen(5000, () => console.log("Server running on port 5000"));