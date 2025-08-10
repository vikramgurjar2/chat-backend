const mongoose = require("mongoose");
//connect to MongoDB

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");
  } catch (error) {
    console.error(`Error: ${error.message}`);
    console.log("MongoDB connection failed");
    process.exit(1); //exit process with failure
  }
};
module.exports = connectDB;
