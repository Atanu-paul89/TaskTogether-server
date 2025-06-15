
const express = require('express');
const SubmittedAssignment = require('../models/SubmittedAssignment'); 
const Assignment = require('../models/Assignment');

const router = express.Router();


router.post('/', async (req, res) => {
    try {
        const { assignmentId, submitterEmail, submitterName, submissionLink, quickNote } = req.body;

        if (!assignmentId || !submitterEmail || !submitterName || !submissionLink) {
            return res.status(400).send({ message: "Missing required submission fields: assignmentId, submitterEmail, submitterName, submissionLink." });
        }

        const originalAssignment = await Assignment.findById(assignmentId);
        if (!originalAssignment) {
            return res.status(404).send({ message: "Original assignment not found." });
        }

        const existingSubmission = await SubmittedAssignment.findOne({
            assignmentId: originalAssignment._id,
            submitterEmail: submitterEmail
        });
        if (existingSubmission) {
            return res.status(409).send({ message: "You have already submitted this assignment." });
        }

        const newSubmittedAssignment = new SubmittedAssignment({
            assignmentId: originalAssignment._id,
            assignmentTitle: originalAssignment.title, 
            originalMarks: originalAssignment.marks,   
            submitterEmail: submitterEmail,
            submitterName: submitterName, 
            submissionLink: submissionLink,
            quickNote: quickNote,
            status: 'pending', 
        });

        await newSubmittedAssignment.save();
        res.status(201).send({ message: "Assignment submitted successfully!", submission: newSubmittedAssignment });

    } catch (error) {
        console.error("Error submitting assignment:", error);
        res.status(500).send({ message: "Failed to submit assignment.", error: error.message });
    }
});


router.get('/my-submitted-assignments', async (req, res) => {
    const userEmail = req.query.email; 

    if (!userEmail) {
        return res.status(400).json({ message: 'User email is required to fetch submissions.' });
    }

    try {
        const submissions = await SubmittedAssignment.find({ submitterEmail: userEmail });
        res.status(200).json(submissions);
    } catch (error) {
        console.error('Error fetching user submissions:', error);
        res.status(500).json({ message: 'Failed to fetch your submitted assignments', error: error.message });
    }
});


router.get('/pending-assignments', async (req, res) => {
    const graderEmail = req.query.graderEmail; 

    if (!graderEmail) {
        return res.status(400).json({ message: 'Grader email is required to fetch pending assignments.' });
    }

    try {

        const pending = await SubmittedAssignment.find({
            status: 'pending',
            submitterEmail: { $ne: graderEmail } 
        });
        res.status(200).json(pending);
    } catch (error) {
        console.error('Error fetching pending assignments:', error);
        res.status(500).json({ message: 'Failed to fetch pending assignments', error: error.message });
    }
});


router.put('/:id/grade', async (req, res) => {
    const submissionId = req.params.id;
    const { obtainedMarks, feedback, status, gradedBy, gradedAt } = req.body;

    if (!obtainedMarks || !feedback || !status || !gradedBy) {
        return res.status(400).json({ message: 'Missing required grading fields.' });
    }

    try {
        const submission = await SubmittedAssignment.findById(submissionId);

        if (!submission) {
            return res.status(404).json({ message: 'Submission not found.' });
        }

        if (submission.submitterEmail === gradedBy) {
            return res.status(403).json({ message: 'You cannot grade your own submitted assignment.' });
        }

        submission.obtainedMarks = obtainedMarks;
        submission.feedback = feedback;
        submission.status = status; '
        submission.gradedBy = gradedBy;
        submission.gradedAt = gradedAt;

        const updatedSubmission = await submission.save();
        res.status(200).json(updatedSubmission);
    } catch (error) {
        console.error('Error grading assignment:', error);
        res.status(500).json({ message: 'Failed to grade assignment', error: error.message });
    }
});


module.exports = router;



