const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true, 
        lowercase: true, 
        trim: true, 
    },

    displayName: {
        type: String,
        required: false, 
    },
    photoURL: {
        type: String,
        required: false, 
    },

    firebaseUid: {
        type: String,
        unique: true,
        sparse: true, 
        required: false
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const User = mongoose.model('User', userSchema);

module.exports = User;