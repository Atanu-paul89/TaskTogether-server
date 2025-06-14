const mongoose = require('mongoose');

const submittedAssignmentSchema = new mongoose.Schema({
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    assignmentTitle: { type: String, required: true }, // Redundant but useful for quick display
    originalMarks: { type: Number, required: true }, // Original marks of the assignment
    submitterEmail: { type: String, required: true }, // Email of the user who submitted it
    submitterName: { type: String, required: true }, // Name of the user who submitted it
    submissionLink: { type: String, required: true }, // Google Docs link
    quickNote: { type: String },
    status: { type: String, required: true, enum: ['pending', 'completed'], default: 'pending' },
    obtainedMarks: { type: Number, default: null }, // Marks given by the examiner
    feedback: { type: String, default: null }, // Feedback from the examiner
    submittedAt: { type: Date, default: Date.now },
    gradedBy: { type: String, default: null }, // Email of the examiner
    gradedAt: { type: Date, default: null }
});

const SubmittedAssignment = mongoose.model('SubmittedAssignment', submittedAssignmentSchema);

module.exports = SubmittedAssignment;