const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");

router.post("/createbooking", bookingController.createBooking);
router.get("/getallbooking", bookingController.getAllBookings);
router.get("/getbookingbyid/:id", bookingController.getBookingById);
router.patch("/updatebooking/:id", bookingController.updateBooking);
router.delete("/deletebooking/:id", bookingController.deleteBooking);

module.exports = router;
