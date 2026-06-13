const jwt = require("jsonwebtoken");

exports.protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];
console.log("AUTH HEADER:", req.headers.authorization);
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log("USER FROM TOKEN:", decoded);
    req.user = decoded;
    next();
  } catch (err) {
     console.log("JWT ERROR:", err.message);
    return res.status(401).json({ message: "Invalid token" });
  }
};

exports.adminOnly = (req, res, next) => {
  if (req.user.role !== "ADMIN") {
    return res.status(403).json({ message: "Admin access only" });
  }
  next();
};
