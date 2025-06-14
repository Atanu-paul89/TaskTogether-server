// const express = require('express');
// const SubmittedAssignment = require('../models/SubmittedAssignment'); // Import the SubmittedAssignment model

// const router = express.Router();

// // POST a new submission (when user 'Takes Assignment' on details page)
// router.post('/', async (req, res) => {
//     try {
//         const newSubmission = new SubmittedAssignment(req.body);
//         const savedSubmission = await newSubmission.save();
//         res.status(201).json(savedSubmission);
//     } catch (error) {
//         console.error('Error submitting assignment:', error);
//         res.status(500).json({ message: 'Failed to submit assignment', error: error.message });
//     }
// });

// // GET all submitted assignments by a specific user (for MySubmission.jsx)
// router.get('/my-submitted-assignments', async (req, res) => {
//     const userEmail = req.query.email; // Get email from query parameter

//     if (!userEmail) {
//         return res.status(400).json({ message: 'User email is required to fetch submissions.' });
//     }

//     try {
//         const submissions = await SubmittedAssignment.find({ submitterEmail: userEmail });
//         res.status(200).json(submissions);
//     } catch (error) {
//         console.error('Error fetching user submissions:', error);
//         res.status(500).json({ message: 'Failed to fetch your submitted assignments', error: error.message });
//     }
// });

// // GET all pending assignments (for Pending.jsx) - EXCLUDING user's own submissions
// router.get('/pending-assignments', async (req, res) => {
//     const graderEmail = req.query.graderEmail; // Email of the current user (grader)

//     if (!graderEmail) {
//         return res.status(400).json({ message: 'Grader email is required to fetch pending assignments.' });
//     }

//     try {
//         // Find all pending assignments where submitterEmail is NOT the current grader's email
//         const pending = await SubmittedAssignment.find({
//             status: 'pending',
//             submitterEmail: { $ne: graderEmail } // $ne means "not equal"
//         });
//         res.status(200).json(pending);
//     } catch (error) {
//         console.error('Error fetching pending assignments:', error);
//         res.status(500).json({ message: 'Failed to fetch pending assignments', error: error.message });
//     }
// });

// // PUT to update a submitted assignment (for grading)
// router.put('/:id/grade', async (req, res) => {
//     const submissionId = req.params.id;
//     const { obtainedMarks, feedback, status, gradedBy, gradedAt } = req.body;

//     if (!obtainedMarks || !feedback || !status || !gradedBy) {
//         return res.status(400).json({ message: 'Missing required grading fields.' });
//     }

//     try {
//         const submission = await SubmittedAssignment.findById(submissionId);

//         if (!submission) {
//             return res.status(404).json({ message: 'Submission not found.' });
//         }

//         // ⭐ IMPORTANT: Backend validation - Grader cannot mark their own assignment ⭐
//         if (submission.submitterEmail === gradedBy) {
//             return res.status(403).json({ message: 'You cannot grade your own submitted assignment.' });
//         }

//         submission.obtainedMarks = obtainedMarks;
//         submission.feedback = feedback;
//         submission.status = status; // Should be 'completed'
//         submission.gradedBy = gradedBy;
//         submission.gradedAt = gradedAt;

//         const updatedSubmission = await submission.save();
//         res.status(200).json(updatedSubmission);
//     } catch (error) {
//         console.error('Error grading assignment:', error);
//         res.status(500).json({ message: 'Failed to grade assignment', error: error.message });
//     }
// });


// module.exports = router;


// new code // 
const express = require('express');
const SubmittedAssignment = require('../models/SubmittedAssignment'); // Import the SubmittedAssignment model
const Assignment = require('../models/Assignment'); // ⭐ NEW: Import Assignment model ⭐

const router = express.Router();

// ⭐ MODIFIED API Endpoint: POST /submitted-assignments ⭐
// This endpoint handles the submission of a new assignment by a user.
router.post('/', async (req, res) => {
    try {
        const { assignmentId, submitterEmail, submitterName, submissionLink, quickNote } = req.body;

        // Basic validation: Ensure required fields are present
        // ⭐ MODIFIED: Added submitterName to validation ⭐
        if (!assignmentId || !submitterEmail || !submitterName || !submissionLink) {
            return res.status(400).send({ message: "Missing required submission fields: assignmentId, submitterEmail, submitterName, submissionLink." });
        }

        // Fetch original assignment details to get title and marks
        const originalAssignment = await Assignment.findById(assignmentId);
        if (!originalAssignment) {
            return res.status(404).send({ message: "Original assignment not found." });
        }

        // ⭐ Optional but recommended: Check if the user has already submitted this assignment ⭐
        const existingSubmission = await SubmittedAssignment.findOne({
            assignmentId: originalAssignment._id,
            submitterEmail: submitterEmail
        });
        if (existingSubmission) {
            // You might want to allow re-submission, but for now, let's prevent it.
            // If you want to allow updates, this logic would change.
            return res.status(409).send({ message: "You have already submitted this assignment." });
        }

        // Create a new submitted assignment instance
        const newSubmittedAssignment = new SubmittedAssignment({
            assignmentId: originalAssignment._id,
            assignmentTitle: originalAssignment.title, // Get title from the original assignment
            originalMarks: originalAssignment.marks,   // Get marks from the original assignment
            submitterEmail: submitterEmail,
            submitterName: submitterName, // Include submitterName
            submissionLink: submissionLink,
            quickNote: quickNote,
            status: 'pending', // Default status for new submissions
        });

        // Save the new submission to the database
        await newSubmittedAssignment.save();
        res.status(201).send({ message: "Assignment submitted successfully!", submission: newSubmittedAssignment });

    } catch (error) {
        console.error("Error submitting assignment:", error);
        res.status(500).send({ message: "Failed to submit assignment.", error: error.message });
    }
});


// ⭐ Keep your existing GET routes as they are! ⭐
// GET all submitted assignments by a specific user (for MySubmission.jsx)
router.get('/my-submitted-assignments', async (req, res) => {
    const userEmail = req.query.email; // Get email from query parameter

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

// GET all pending assignments (for Pending.jsx) - EXCLUDING user's own submissions
router.get('/pending-assignments', async (req, res) => {
    const graderEmail = req.query.graderEmail; // Email of the current user (grader)

    if (!graderEmail) {
        return res.status(400).json({ message: 'Grader email is required to fetch pending assignments.' });
    }

    try {
        // Find all pending assignments where submitterEmail is NOT the current grader's email
        const pending = await SubmittedAssignment.find({
            status: 'pending',
            submitterEmail: { $ne: graderEmail } // $ne means "not equal"
        });
        res.status(200).json(pending);
    } catch (error) {
        console.error('Error fetching pending assignments:', error);
        res.status(500).json({ message: 'Failed to fetch pending assignments', error: error.message });
    }
});

// PUT to update a submitted assignment (for grading)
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

        // ⭐ IMPORTANT: Backend validation - Grader cannot mark their own assignment ⭐
        if (submission.submitterEmail === gradedBy) {
            return res.status(403).json({ message: 'You cannot grade your own submitted assignment.' });
        }

        submission.obtainedMarks = obtainedMarks;
        submission.feedback = feedback;
        submission.status = status; // Should be 'completed'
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