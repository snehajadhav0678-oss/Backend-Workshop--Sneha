const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoUrl = process.env.MONGO_URL;
  if (!mongoUrl) {
    throw new Error("MONGO_URL is not defined in .env");
  }

  await mongoose.connect(mongoUrl);

  console.log("MongoDB connected successfully");
};

module.exports = connectDB;