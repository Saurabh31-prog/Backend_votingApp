// Import the mongoose library to interact with MongoDB
const mongoose = require('mongoose');

require('dotenv').config();

// Define the MongoDB connection URL (local MongoDB instance with database named 'Hotels')
//const mongoURL = 'mongodb://localhost:27017/Hotels';
const mongoURL = process.env.MONGO_URL_LOCAL;



// Connect to MongoDB using mongoose with specified options
mongoose.connect(mongoURL);

// Store the connection object in a variable for easier access
const db = mongoose.connection;



//define event listeners for db connection
db.on('connected',() =>{
  console.log('connected to Mongodb database');
})

db.on('error',() => {
  console.log('error connecting to database');
})

db.on('disconnected',() => {
  console.log('disconnected from database');
})


//export
module.exports = db;