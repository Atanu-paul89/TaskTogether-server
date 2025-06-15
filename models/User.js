const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true, // Ensures each email is unique
        lowercase: true, // Stores emails in lowercase
        trim: true, // Removes whitespace from both ends
    },
    // If you plan to implement traditional email/password login on the backend,
    // you would add a 'password' field here and hash it before saving.
    // For now, if you're relying solely on Firebase for auth, this might be optional
    // or handled differently (e.g., storing Firebase UID if needed).
    // password: {
    //     type: String,
    //     required: function() { return this.authType === 'email_password'; } // Example: required only for email/password users
    // },
    displayName: {
        type: String,
        required: false, // Optional, can be fetched from Firebase or set by user
    },
    photoURL: {
        type: String,
        required: false, // Optional, can be fetched from Firebase or set by user
    },
    // Optional: Store the Firebase UID if you want to link external auth to your internal user
    firebaseUid: {
        type: String,
        unique: true,
        sparse: true, // Allows null values, so it's not strictly unique if not present
        required: false
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const User = mongoose.model('User', userSchema);

module.exports = User;