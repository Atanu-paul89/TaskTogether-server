const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    marks: { type: Number, required: true },
    thumbnail: { type: String, required: true }, 
    difficulty: { type: String, required: true, enum: ['easy', 'medium', 'hard'] },
    dueDate: { type: Date, required: true },
    creatorEmail: { type: String, required: true }, 
    creatorName: { type: String, required: true }, 
    createdAt: { type: Date, default: Date.now }
});

const Assignment = mongoose.model('Assignment', assignmentSchema);

module.exports = Assignment;