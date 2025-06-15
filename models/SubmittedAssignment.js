const mongoose = require('mongoose');

const submittedAssignmentSchema = new mongoose.Schema({
    assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
    assignmentTitle: { type: String, required: true }, 
    originalMarks: { type: Number, required: true }, 
    submitterEmail: { type: String, required: true }, 
    submitterName: { type: String, required: true }, 
    submissionLink: { type: String, required: true }, 
    quickNote: { type: String },
    status: { type: String, required: true, enum: ['pending', 'completed'], default: 'pending' },
    obtainedMarks: { type: Number, default: null }, 
    feedback: { type: String, default: null }, 
    submittedAt: { type: Date, default: Date.now },
    gradedBy: { type: String, default: null }, 
    gradedAt: { type: Date, default: null }
});

const SubmittedAssignment = mongoose.model('SubmittedAssignment', submittedAssignmentSchema);

module.exports = SubmittedAssignment;