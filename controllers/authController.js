const db = require("../config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");



// ================= REGISTER =================

exports.register = async (req, res) => {

    try {

        const { name, email, password } = req.body;

        // Check empty fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check existing user
        const checkUser = "SELECT * FROM users WHERE email = ?";

        db.query(checkUser, [email], async (err, result) => {

            if (result.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: "User already exists"
                });
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(password, 10);

            // Insert user
            const sql = `
                INSERT INTO users (name, email, password)
                VALUES (?, ?, ?)
            `;

            db.query(sql, [name, email, hashedPassword], (err, data) => {

                if (err) {
                    return res.status(500).json({
                        success: false,
                        message: "Database Error",
                        error: err
                    });
                }

                res.status(201).json({
                    success: true,
                    message: "User Registered Successfully"
                });

            });

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error",
            error: error.message
        });

    }

};



// ================= LOGIN =================

exports.login = (req, res) => {

    try {

        const { email, password } = req.body;

        // Check email
        const sql = "SELECT * FROM users WHERE email = ?";

        db.query(sql, [email], async (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            // User not found
            if (result.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Email"
                });
            }

            const user = result[0];

            // Compare password
            const isMatch = await bcrypt.compare(password, user.password);

            if (!isMatch) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid Password"
                });
            }

            // Create JWT token
            const token = jwt.sign(
                { id: user.id },
                "secretkey",
                { expiresIn: "1d" }
            );

            res.status(200).json({
                success: true,
                message: "Login Successful",
                token: token
            });

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};



// ================= FETCH PROFILE =================

exports.getProfile = (req, res) => {

    try {

        const sql = `
            SELECT id, name, email, created_at
            FROM users
            WHERE id = ?
        `;

        db.query(sql, [req.user.id], (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Database Error"
                });
            }

            res.status(200).json({
                success: true,
                user: result[0]
            });

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};



// ================= UPDATE PROFILE =================

exports.updateProfile = (req, res) => {

    try {

        const { name, email } = req.body;

        const sql = `
            UPDATE users
            SET name = ?, email = ?
            WHERE id = ?
        `;

        db.query(sql, [name, email, req.user.id], (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Update Failed"
                });
            }

            res.status(200).json({
                success: true,
                message: "Profile Updated Successfully"
            });

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};



// ================= LOGOUT =================

exports.logout = (req, res) => {

    try {

        res.status(200).json({
            success: true,
            message: "Logout Successful"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};



// ================= FORGOT PASSWORD =================

exports.forgotPassword = async (req, res) => {

    try {

        const { email, newPassword } = req.body;

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const sql = `
            UPDATE users
            SET password = ?
            WHERE email = ?
        `;

        db.query(sql, [hashedPassword, email], (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: "Password Reset Failed"
                });
            }

            res.status(200).json({
                success: true,
                message: "Password Updated Successfully"
            });

        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: "Server Error"
        });

    }

};