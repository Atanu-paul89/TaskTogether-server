require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;

const dbConnect = require('./db/connect'); 

app.use(cors());
app.use(express.json());


app.use(async (req, res, next) => {
    try {
        await dbConnect(); 
        next(); 
    } catch (error) {
        console.error("Database connection error in middleware:", error);

        res.status(500).json({ message: "Database connection failed. Please try again later." });
    }
});

const assignmentRoutes = require('./routes/assignments');
const submittedAssignmentRoutes = require('./routes/submittedAssignments');
const authRoutes = require('./routes/auth');

app.use('/assignments', assignmentRoutes);
app.use('/submitted-assignments', submittedAssignmentRoutes);
app.use('/auth', authRoutes);

app.get('/', (req, res) => {
    res.send('TaskTogether Backend Server is Running and API routes are active!');
});


module.exports = app;

if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
    });
}