const pool =  require("../config/db"); // PostgreSQL connection

// ✅ Create Booking
exports.createBooking = async (req, res) => {
  try {
    const { user_id, event_id, seats_booked } = req.body;

    // Fetch event details
    const event = await pool.query("SELECT * FROM events WHERE event_id = $1", [event_id]);
    if (event.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    const eventData = event.rows[0];

    // Check seat availability
    if (eventData.available_seats < seats_booked) {
      return res.status(400).json({ message: "Not enough seats available" });
    }

    // Calculate total price
    const total_price = eventData.price * seats_booked;

    // Create booking
    const result = await pool.query(
      `INSERT INTO bookings (user_id, event_id, seats_booked, total_price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [user_id, event_id, seats_booked, total_price]
    );

    // Update available seats in event
    await pool.query(
      `UPDATE events SET available_seats = available_seats - $1 WHERE event_id = $2`,
      [seats_booked, event_id]
    );

    res.status(201).json({ message: "Booking created successfully", booking: result.rows[0] });
  } catch (err) {
    console.error("❌ Create Booking Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get All Bookings
exports.getAllBookings = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT b.*, u.name, e.name AS event_name
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN events e ON b.event_id = e.event_id
       ORDER BY b.booking_date DESC`
    );

    res.json(result.rows);
  } catch (err) {
    console.error("❌ Get All Bookings Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get Booking by ID
exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT b.*, u.name, e.name AS event_name
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN events e ON b.event_id = e.event_id
       WHERE b.booking_id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    res.json({message: "DATA for single booking fetched by id sucessfully",booking_result : result.rows[0]});
  } catch (err) {
    console.error("❌ Get Booking Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update Booking (PATCH)
exports.updateBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const { seats_booked, status } = req.body;

    const existing = await pool.query("SELECT * FROM bookings WHERE booking_id = $1", [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    const booking = existing.rows[0];

    // If seats are updated, adjust event availability
    if (seats_booked && seats_booked !== booking.seats_booked) {
      const seatDiff = seats_booked - booking.seats_booked;
      await pool.query(
        `UPDATE events SET available_seats = available_seats - $1 WHERE event_id = $2`,
        [seatDiff, booking.event_id]
      );
    }

    const result = await pool.query(
      `UPDATE bookings
       SET seats_booked = COALESCE($1, seats_booked),
           status = COALESCE($2, status),
           updated_at = NOW()
       WHERE booking_id = $3
       RETURNING *`,
      [seats_booked, status, id]
    );

    res.json({ message: "Booking updated successfully", booking: result.rows[0] });
  } catch (err) {
    console.error("❌ Update Booking Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete Booking
exports.deleteBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await pool.query("SELECT * FROM bookings WHERE booking_id = $1", [id]);
    if (booking.rows.length === 0) {
      return res.status(404).json({ message: "Booking not found" });
    }

    // Return seats to event
    await pool.query(
      `UPDATE events SET available_seats = available_seats + $1 WHERE event_id = $2`,
      [booking.rows[0].seats_booked, booking.rows[0].event_id]
    );

    await pool.query("DELETE FROM bookings WHERE booking_id = $1", [id]);

    res.json({ message: "Booking deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Booking Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
