const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Import your User model

// Load environment variables for JWT secret
require('dotenv').config();

// JWT Secret from .env
const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET;

// --- Helper function to create JWT token ---
const createToken = (user) => {
    return jwt.sign(
        { email: user.email, firebaseUid: user.firebaseUid, userId: user._id }, // Payload
        JWT_SECRET, // Secret key
        { expiresIn: '1h' } // Token expiration time (e.g., 1 hour)
    );
};

// --- Route for user login (for both email/password & social login) ---
// This endpoint will be hit by your frontend after a successful Firebase login
// or if you implement a direct email/password login on your backend.
router.post('/login', async (req, res) => {
    const { email, firebaseUid } = req.body; // Expecting email and Firebase UID from frontend

    if (!email || !firebaseUid) {
        return res.status(400).json({ message: 'Email and Firebase UID are required for login.' });
    }

    try {
        let user = await User.findOne({ email });

        if (!user) {
            // If user doesn't exist, create a new one (for social sign-ups)
            // Or you might want to force registration first for traditional login.
            user = new User({ email, firebaseUid });
            await user.save();
            console.log(`New user registered and logged in: ${email}`);
            // res.status(201).json({ message: 'User registered and logged in successfully.' }); // Not sending this as we need to proceed to token creation
        } else if (user.firebaseUid !== firebaseUid) {
            // Optional: If email exists but firebaseUid doesn't match,
            // it means someone is trying to log in with different social accounts
            // or an existing email/password account using social.
            // You might want to merge accounts or prompt user.
            // For simplicity, we'll update the firebaseUid if it's different and not already set.
            if (!user.firebaseUid) {
                 user.firebaseUid = firebaseUid;
                 await user.save();
                 console.log(`Existing user ${email} linked with new Firebase UID.`);
            } else {
                 // If Firebase UID exists and doesn't match, it could be an issue.
                 // For now, we'll just log and proceed assuming the email is the primary identifier.
                 // In a real app, you might want stricter handling.
                 console.warn(`Mismatch Firebase UID for user ${email}. Existing: ${user.firebaseUid}, New: ${firebaseUid}`);
            }
        }
        // User found or created, now generate JWT
        const token = createToken(user);
        res.status(200).json({ success: true, token, email: user.email, displayName: user.displayName, photoURL: user.photoURL });

    } catch (error) {
        console.error('Error during login/user creation:', error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});

// --- Route for user logout (client-side token removal) ---
// JWTs are stateless. Logout typically means deleting the token on the client.
// This backend endpoint is often not strictly necessary for JWT logout,
// but can be used for things like token blacklisting (more advanced).
router.post('/logout', (req, res) => {
    // In a stateless JWT system, logout is primarily handled client-side
    // by simply removing the token.
    // If you implement a token blacklist, this is where you'd add the token.
    res.status(200).json({ message: 'Logout successful (client-side token removal recommended).' });
});

module.exports = router;