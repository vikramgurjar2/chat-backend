const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

//load env variables
dotenv.config();

//cone
connectDB();

//init app
const app = express();

app.use(cors());
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = process.env.PORT || 5000;
//define routes
const User = require("./model/user");

///auth middleware
const auth = async (req, res, next) => {
  const token = await req.headers["authorization"];
  if (!token) return res.json({ message: "token not found" });
  try {
    console.log(token);
    //remove bearer from token
    const decoded = jwt.verify(token.split(" ")[1], process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid token" });
  }
};

app.get("/", (req, res) => {
  res.send("API is running");
});

const Register = async (req, res) => {
  const { email, name, password } = req.body;
  if (!email || !name || !password) {
    return res.status(400).json({
      message: "please enter all fields",
    });
  }
  try {
    const user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({
        message: "user already exists",
      });
    }
    const newUser = new User({ name, email, password });
    await newUser.save();
    res.status(201).json({
      message: "user registered successfully",
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const Login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "please enter all fields",
      });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "user not found",
      });
    } else {
      if (user.password != password) {
        return res.status(401).json({
          message: "invalid credentials",
        });
      } else {
        //generating token
        const token = jwt.sign(
          { id: user._id, email: user.email },
          process.env.JWT_SECRET,
          { expiresIn: "1h" }
        );

        res.json({
          message: "login is successful",
          token,
        });

        ////
      }
    }
  } catch (error) {
    res.status(500).json({ message: "login failed completely" });
  }
};
//
app.get("/users", auth, async (req, res) => {
  //fetching all users
  try {
    const users = await User.find();
    res.json({
      message: "all users list is here",
      users,
    });
  } catch (error) {
    res.json({
      message: "error occured in getting users",
    });
  }
});

//

app.post("/login", Login);
app.post("/register", Register);

app.listen(PORT, () => {
  console.log(
    `server is running on port ${PORT} successfully at localhost:${PORT}`
  ); // eslint-disable-line no-console
});
