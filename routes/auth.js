const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User'); 


require('dotenv').config();


const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET;


const createToken = (user) => {
    return jwt.sign(
        { email: user.email, firebaseUid: user.firebaseUid, userId: user._id }, 
        JWT_SECRET, 
        { expiresIn: '1h' } 
    );
};


router.post('/login', async (req, res) => {
    const { email, firebaseUid } = req.body; 

    if (!email || !firebaseUid) {
        return res.status(400).json({ message: 'Email and Firebase UID are required for login.' });
    }

    try {
        let user = await User.findOne({ email });

        if (!user) {

            user = new User({ email, firebaseUid });
            await user.save();
            console.log(`New user registered and logged in: ${email}`);
  
        } else if (user.firebaseUid !== firebaseUid) {

            if (!user.firebaseUid) {
                 user.firebaseUid = firebaseUid;
                 await user.save();
                 console.log(`Existing user ${email} linked with new Firebase UID.`);
            } else {

                 console.warn(`Mismatch Firebase UID for user ${email}. Existing: ${user.firebaseUid}, New: ${firebaseUid}`);
            }
        }

        const token = createToken(user);
        res.status(200).json({ success: true, token, email: user.email, displayName: user.displayName, photoURL: user.photoURL });

    } catch (error) {
        console.error('Error during login/user creation:', error);
        res.status(500).json({ message: 'Server error during login.' });
    }
});


router.post('/logout', (req, res) => {

    res.status(200).json({ message: 'Logout successful (client-side token removal recommended).' });
});

module.exports = router;