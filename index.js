
// require('dotenv').config();
// const express = require('express');
// const cors = require('cors');
// const mongoose = require('mongoose');
// const app = express();
// const port = process.env.PORT || 5000;


// app.use(cors());
// app.use(express.json());


// const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@paul56.15ncfnv.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Paul56`;


// mongoose.connect(uri)
//     .then(() => console.log('taskDB connected successfully using Mongoose!'))
//     .catch(err => console.error('MongoDB connection error:', err));


// const assignmentRoutes = require('./routes/assignments');
// const submittedAssignmentRoutes = require('./routes/submittedAssignments');
// const authRoutes = require('./routes/auth'); 

// app.use('/assignments', assignmentRoutes);
// app.use('/submitted-assignments', submittedAssignmentRoutes);
// app.use('/auth', authRoutes); 


// app.get('/', (req, res) => {
//     res.send('TaskTogether Backend Server is Running and API routes are active!');
// });


// app.listen(port, () => {
//     console.log(`Server is running on port: ${port}`);
// });





//new  index.js  //// 
// backend/index.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 5000;

const dbConnect = require('./db/connect'); 

// Middleware
app.use(cors());
app.use(express.json());


app.use(async (req, res, next) => {
    try {
        await dbConnect(); 
        next(); // Proceed to the next middleware/route handler
    } catch (error) {
        console.error("Database connection error in middleware:", error);
        // Respond with an error if database connection fails
        res.status(500).json({ message: "Database connection failed. Please try again later." });
    }
});

// Define routes
const assignmentRoutes = require('./routes/assignments');
const submittedAssignmentRoutes = require('./routes/submittedAssignments');
const authRoutes = require('./routes/auth');

app.use('/assignments', assignmentRoutes);
app.use('/submitted-assignments', submittedAssignmentRoutes);
app.use('/auth', authRoutes);

// Base route for server status
app.get('/', (req, res) => {
    res.send('TaskTogether Backend Server is Running and API routes are active!');
});


// IMPORTANT FOR VERCEL DEPLOYMENT:
// For Vercel, you typically export the app instance rather than calling app.listen().
// Vercel then manages the server lifecycle.
module.exports = app;

// Keep app.listen for local development only, inside a conditional block
// This allows you to run 'node index.js' locally and have it listen on a port.
if (process.env.NODE_ENV !== 'production') {
    app.listen(port, () => {
        console.log(`Server is running on port: ${port}`);
    });
}