const express = require('express');
const Assignment = require('../models/Assignment'); // Import the Assignment model
const router = express.Router();

// POST a new assignment (for CreateAssignments.jsx)
router.post('/', async (req, res) => {
    try {
        const newAssignment = new Assignment(req.body);
        const savedAssignment = await newAssignment.save();
        res.status(201).json(savedAssignment); // 201 Created
    } catch (error) {
        console.error('Error creating assignment:', error);
        res.status(500).json({ message: 'Failed to create assignment', error: error.message });
    }
});

// ⭐ IMPORTANT: Place specific routes before general ones ⭐
// GET assignments created by a specific user (for My Posted Assignments)
router.get('/my-posted-assignments', async (req, res) => {
    const creatorEmail = req.query.email; // Get the creator's email from query parameters

    if (!creatorEmail) {
        return res.status(400).json({ message: 'Creator email is required to fetch posted assignments.' });
    }

    try {
        const postedAssignments = await Assignment.find({ creatorEmail: creatorEmail });
        res.status(200).json(postedAssignments);
    } catch (error) {
        console.error('Error fetching posted assignments:', error);
        res.status(500).json({ message: 'Failed to fetch posted assignments', error: error.message });
    }
});


// GET a single assignment by ID (for AssignmentDetails page)
router.get('/:id', async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }
        res.status(200).json(assignment);
    } catch (error) {
        console.error('Error fetching single assignment:', error);
        // Check for invalid MongoDB ID format error
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid assignment ID format' });
        }
        res.status(500).json({ message: 'Failed to fetch assignment', error: error.message });
    }
});

// GET all assignments (for Assignments page) - This should generally be last if you have specific GETs
router.get('/', async (req, res) => {
    try {
        const assignments = await Assignment.find({});
        res.status(200).json(assignments);
    } catch (error) {
        console.error('Error fetching assignments:', error);
        res.status(500).json({ message: 'Failed to fetch assignments', error: error.message });
    }
});

// PUT/PATCH route to update an assignment by ID
router.put('/:id', async (req, res) => { // Use PUT for full replacement, PATCH for partial. PUT is common for updates.
    const { id } = req.params;
    const { title, description, marks, thumbnail, difficulty, dueDate, creatorEmail, creatorName } = req.body;

    try {
        // Find the existing assignment
        const assignment = await Assignment.findById(id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Optional: Implement creator email check on the backend for added security
        // This prevents users from updating assignments they didn't create, even if the frontend check is bypassed.
        if (assignment.creatorEmail !== creatorEmail) { // Assume creatorEmail is sent in req.body for verification
             return res.status(403).json({ message: 'Permission denied: You can only update assignments you created.' });
        }

        // Update assignment fields
        assignment.title = title;
        assignment.description = description;
        assignment.marks = marks;
        assignment.thumbnail = thumbnail;
        assignment.difficulty = difficulty;
        assignment.dueDate = dueDate;
        // creatorEmail and creatorName typically shouldn't be updated after creation,
        // but if your design allows, they would be updated here too.
        // For now, let's assume they are static.

        const updatedAssignment = await assignment.save(); // Save the updated assignment
        res.status(200).json(updatedAssignment); // 200 OK
    } catch (error) {
        console.error('Error updating assignment:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid assignment ID format' });
        }
        if (error.name === 'ValidationError') {
            return res.status(400).json({ message: error.message });
        }
        res.status(500).json({ message: 'Failed to update assignment', error: error.message });
    }
});

// DELETE route to delete an assignment by ID
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { creatorEmail } = req.query; // Or req.body, or from a JWT if you implement authentication middleware

    try {
        const assignment = await Assignment.findById(id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }

        // Server-side permission check (HIGHLY RECOMMENDED)
        if (assignment.creatorEmail !== creatorEmail) { // Requires creatorEmail to be sent from frontend
             return res.status(403).json({ message: 'Permission denied: You can only delete assignments you created.' });
        }

        await Assignment.findByIdAndDelete(id);
        res.status(200).json({ message: 'Assignment deleted successfully' }); // 200 OK
    } catch (error) {
        console.error('Error deleting assignment:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid assignment ID format' });
        }
        res.status(500).json({ message: 'Failed to delete assignment', error: error.message });
    }
});

module.exports = router;


