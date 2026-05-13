const express = require("express");

const router = express.Router();

const authController = require("../controllers/authController");

const verifyToken = require("../middleware/authMiddleware");

router.post("/register", authController.register);

router.post("/login", authController.login);

router.get("/profile", verifyToken, authController.getProfile);

router.put("/update", verifyToken, authController.updateProfile);

router.post("/logout", verifyToken, authController.logout);
router.post("/forgot-password", authController.forgotPassword);

module.exports = router;