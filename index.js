//  const express = require('express');
// const cors = require('cors');
// const mongoose = require('mongoose'); 
// const app = express();
// const port = process.env.PORT || 5000;
// require('dotenv').config();


// app.use(cors());
// app.use(express.json());

// const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@paul56.15ncfnv.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Paul56`; 

// mongoose.connect(uri)
//     .then(() => console.log('taskDB connected successfully using Mongoose!'))
//     .catch(err => console.error('MongoDB connection error:', err));


// const assignmentRoutes = require('./routes/assignments');
// const submittedAssignmentRoutes = require('./routes/submittedAssignments');


// app.use('/assignments', assignmentRoutes); 
// app.use('/submitted-assignments', submittedAssignmentRoutes); 


// app.get('/', (req, res) => {
//     res.send('TaskTogether Backend Server is Running and API routes are active!');
// });

// app.listen(port, () => {
//     console.log(`Server is running on port: ${port}`);
// });

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
const port = process.env.PORT || 5000;
require('dotenv').config();

// Middleware to parse JSON and enable CORS
app.use(cors());
app.use(express.json());

// MongoDB connection URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@paul56.15ncfnv.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Paul56`;

// Connect to MongoDB
mongoose.connect(uri)
    .then(() => console.log('taskDB connected successfully using Mongoose!'))
    .catch(err => console.error('MongoDB connection error:', err));

// Import routes
const assignmentRoutes = require('./routes/assignments');
const submittedAssignmentRoutes = require('./routes/submittedAssignments');
const authRoutes = require('./routes/auth'); // NEW: Import the auth routes

// Use routes
app.use('/assignments', assignmentRoutes);
app.use('/submitted-assignments', submittedAssignmentRoutes);
app.use('/auth', authRoutes); // NEW: Use the auth routes, e.g., /auth/login

// Root route
app.get('/', (req, res) => {
    res.send('TaskTogether Backend Server is Running and API routes are active!');
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on port: ${port}`);
});