const pool = require("../config/db");

// 🟢 Create Event
exports.createEvent = async (req, res) => {
  try {
    const { name, description, date, location, price, total_seats, available_seats } = req.body;

    // ✅ Validate required fields
    if (!name || !date || !location || !price || !total_seats) {
      return res.status(400).json({ message: "All required fields must be provided" });
    }

    // ✅ If available_seats is not provided, default it to total_seats
    const seatsAvailable = available_seats ?? total_seats;

    // ✅ Insert data into the table
    const result = await pool.query(
      `INSERT INTO events (name, description, date, location, price, total_seats, available_seats)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [name, description, date, location, price, total_seats, seatsAvailable]
    );

    res.status(201).json({
      message: "✅ Event created successfully",
      event: result.rows[0],
    });
  } catch (err) {
    console.error("❌ Create Event Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// 🟡 Get All Events
exports.getAllEvents = async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM events ORDER BY date ASC");
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Get All Events Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔵 Get Event by ID
exports.getEventById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM events WHERE event_id = $1", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("❌ Get Event by ID Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// 🟠 Update Event
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // If body is empty
    if (!updates || Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No data provided for update" });
    }

    // Build dynamic SQL
    const fields = [];
    const values = [];
    let index = 1;

    for (const [key, value] of Object.entries(updates)) {
      fields.push(`${key} = $${index}`);
      values.push(value);
      index++;
    }

    // Add updated_at column
    fields.push(`updated_at = NOW()`);

    const query = `
      UPDATE events
      SET ${fields.join(", ")}
      WHERE event_id = $${index}
      RETURNING *;
    `;

    values.push(id);

    const result = await pool.query(query, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event updated successfully", event: result.rows[0] });
  } catch (err) {
    console.error("❌ Update Event Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};


// 🔴 Delete Event
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("DELETE FROM events WHERE event_id = $1 RETURNING *", [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Event Error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
