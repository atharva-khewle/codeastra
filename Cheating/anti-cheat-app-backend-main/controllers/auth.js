const { handleError, handleSuccess } = require("../utils/handleResponse");
const { check, validationResult } = require("express-validator");
const expressJwt = require("express-jwt");
const jwt = require("jsonwebtoken");
const Student = require("../models/student");

exports.login = async (req, res) => {
  try {
    const errors = validationResult(req);
    const { id, password } = req.body;

    if (!errors.isEmpty()) {
      return res.json({
        err: errors.errors[0].msg,
      });
    }

    console.log("Attempting to find student with ID:", id); // Debug log

    const student = await Student.findById(id);
    
    console.log("Found student:", student); // Debug log

    if (!student) {
      return handleError(res, "Student does not exist!", 400);
    }

    if (!student.authenticate(password)) {
      return handleError(res, "Incorrect username or password!", 401);
    }

    const { _id, fname, lname, assignedExams } = student;

    // TODO: Set expiry to 1d
    const token = jwt.sign({ id: _id }, process.env.JWT_SECRET, {
      algorithm: "HS256",
    });

    return res.json({ id: _id, fname, lname, assignedExams, token });
  } catch (err) {
    console.error("Login error:", err); // Debug log
    return handleError(res, "Database error, please try again!", 400);
  }
};

exports.isSignedIn = expressJwt({
  secret: process.env.JWT_SECRET,
  userProperty: "auth",
  algorithms: ["HS256"],
});

exports.isAuthenticated = (req, res, next) => {
  // Consistent "id"

  const isAuthenticated =
    req.student && req.auth && req.student._id === req.auth.id;

  if (!isAuthenticated) {
    return handleError(res, "Access denied, please login!", 403);
  }

  next();
};
