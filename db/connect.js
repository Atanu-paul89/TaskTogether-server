// backend/db/connect.js
// const mongoose = require('mongoose'); // Changed from import

// let cached = global.mongoose;

// if (!cached) {
//   cached = global.mongoose = { conn: null, promise: null };
// }

// async function dbConnect() {
//   if (cached.conn) {
//     console.log('Using cached database connection');
//     return cached.conn;
//   }

//   if (!cached.promise) {
//     console.log('Establishing new database connection...');

//     const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@paul56.15ncfnv.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Paul56`;

//     if (!process.env.DB_USER || !process.env.DB_PASS) {
//       console.error('Error: DB_USER or DB_PASS environment variables are not set.');
//       throw new Error('MongoDB credentials missing.');
//     }

//     const opts = {
//       bufferCommands: false,
//     };

//     cached.promise = mongoose.connect(uri, opts)
//       .then((m) => {
//         console.log('Database connection established!');
//         return m;
//       })
//       .catch(error => {
//         console.error('Database connection failed:', error);
//         cached.promise = null;
//         throw error;
//       });
//   }
//   cached.conn = await cached.promise;
//   return cached.conn;
// }

// module.exports = dbConnect; // Changed from export default



// new code // 
// backend/db/connect.js (Your current code based on previous turns)
const mongoose = require('mongoose');

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    console.log('Using cached database connection');
    return cached.conn;
  }

  if (!cached.promise) { // <-- This condition is where we expect to see 'Establishing...'
    console.log('Establishing new database connection...'); // <-- This is the missing log

    const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@paul56.15ncfnv.mongodb.net/taskDB?retryWrites=true&w=majority&appName=Paul56`;

    if (!process.env.DB_USER || !process.env.DB_PASS) {
      console.error('Error: DB_USER or DB_PASS environment variables are not set.');
      throw new Error('MongoDB credentials missing.');
    }

    const opts = {
      bufferCommands: false,
    };

    cached.promise = mongoose.connect(uri, opts)
      .then((m) => {
        console.log('Database connection established!');
        return m;
      })
      .catch(error => {
        console.error('Database connection failed - Reason:', error.message); // This should appear
        console.error('Full MongoDB connection error object:', error);       // This should appear
        cached.promise = null;
        throw error;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
}

module.exports = dbConnect;