const express = require("express");
const router = express.Router();
const User = require("../models/user");
const { jwtAuthMiddleware, generateToken } = require("../jwt");

router.post("/signup", async (req, res) => {
  try {
    const data = req.body;

    //check if user already exists 
    if(data.role === "admin") {
      const existingUser = await User.findOne({ role: "admin" });
      if(existingUser) {
        return res.status(403).json({ error: "Admin already exists. Only one admin is allowed" });
      }
    }

    const newUser = new User(data);
    const response = await newUser.save();
    console.log("data saved");

    const payload = {
      id: response.id,
    };
    console.log(JSON.stringify(payload));
    const token = generateToken(payload);
    console.log("Token is: ", token);

    res.status(200).json({ response: response, token: token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

//login route
router.post("/login", async (req, res) => {
  try {
    //extract aadharCardNumber and password from the request body
    const { aadharCardNumber, password } = req.body;

    //find the user document in the database using the aadharCardNumber
    const user = await User.findOne({ aadharCardNumber: aadharCardNumber });

    //if user does not exits or password does not match the hashed password, return error
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    //generate a JWT token for the authenticated user
    const payload = {
      id: user.id,
    };
    const token = generateToken(payload);

    //return the token as response
    res.json({ token });
  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/profile", jwtAuthMiddleware, async (req, res) => {
  try {
    const userData = req.user;
    const userId = userData.id;
    const user = await User.findById(userId);
    res.status(200).json(user);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

//update user password route
router.put('/profile/password', jwtAuthMiddleware, async (req, res) => {
  try {
    //extract id from token
    const userId = req.user.id;
    //extract current and new password from the request body
    const { currentPassword, newPassword } = req.body;

    //find user by userId
    const user = await User.findById(userId);

    //if password does not match , return error
    if( !(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ error: "Invalid password" });
    }

    //update password
    user.password = newPassword;
    await user.save();
    console.log("Password updated");
    res.status(200).json({ message: "Password updated successfully" });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: "Internal server error" });
  }
})

module.exports = router;