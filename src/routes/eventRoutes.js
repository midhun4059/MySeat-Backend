const express = require("express");
const router = express.Router();
const eventController = require("../controllers/eventController");

// CRUD routes
router.post("/create", eventController.createEvent);
router.get("/getallevents", eventController.getAllEvents);
router.get("/getevent/:id", eventController.getEventById);
router.patch("/update/:id", eventController.updateEvent);
router.delete("/delete/:id", eventController.deleteEvent);

module.exports = router;
