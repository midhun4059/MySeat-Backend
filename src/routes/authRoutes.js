const express = require("express");
const router = express.Router();
const { register, login,getallusers } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.get("/getallusers", getallusers);

module.exports = router;
