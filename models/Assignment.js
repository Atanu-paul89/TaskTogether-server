const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    marks: { type: Number, required: true },
    thumbnail: { type: String, required: true }, // URL for the thumbnail image
    difficulty: { type: String, required: true, enum: ['easy', 'medium', 'hard'] },
    dueDate: { type: Date, required: true },
    creatorEmail: { type: String, required: true }, // Email of the user who created the assignment
    creatorName: { type: String, required: true }, // Name of the user who created the assignment
    createdAt: { type: Date, default: Date.now }
});

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;