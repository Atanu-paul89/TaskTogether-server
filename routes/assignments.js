const express = require('express');
const Assignment = require('../models/Assignment'); 
const router = express.Router();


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


router.get('/my-posted-assignments', async (req, res) => {
    const creatorEmail = req.query.email; 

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



router.get('/:id', async (req, res) => {
    try {
        const assignment = await Assignment.findById(req.params.id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }
        res.status(200).json(assignment);
    } catch (error) {
        console.error('Error fetching single assignment:', error);
  
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid assignment ID format' });
        }
        res.status(500).json({ message: 'Failed to fetch assignment', error: error.message });
    }
});


router.get('/', async (req, res) => {
    try {
        const assignments = await Assignment.find({});
        res.status(200).json(assignments);
    } catch (error) {
        console.error('Error fetching assignments:', error);
        res.status(500).json({ message: 'Failed to fetch assignments', error: error.message });
    }
});


router.put('/:id', async (req, res) => { 
    const { id } = req.params;
    const { title, description, marks, thumbnail, difficulty, dueDate, creatorEmail, creatorName } = req.body;

    try {
        // Find the existing assignment
        const assignment = await Assignment.findById(id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }


        if (assignment.creatorEmail !== creatorEmail) { 
             return res.status(403).json({ message: 'Permission denied: You can only update assignments you created.' });
        }

 
        assignment.title = title;
        assignment.description = description;
        assignment.marks = marks;
        assignment.thumbnail = thumbnail;
        assignment.difficulty = difficulty;
        assignment.dueDate = dueDate;


        const updatedAssignment = await assignment.save(); 
        res.status(200).json(updatedAssignment); 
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


router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const { creatorEmail } = req.query; 

    try {
        const assignment = await Assignment.findById(id);
        if (!assignment) {
            return res.status(404).json({ message: 'Assignment not found' });
        }


        if (assignment.creatorEmail !== creatorEmail) { 
             return res.status(403).json({ message: 'Permission denied: You can only delete assignments you created.' });
        }

        await Assignment.findByIdAndDelete(id);
        res.status(200).json({ message: 'Assignment deleted successfully' }); 
    } catch (error) {
        console.error('Error deleting assignment:', error);
        if (error.name === 'CastError') {
            return res.status(400).json({ message: 'Invalid assignment ID format' });
        }
        res.status(500).json({ message: 'Failed to delete assignment', error: error.message });
    }
});

module.exports = router;


