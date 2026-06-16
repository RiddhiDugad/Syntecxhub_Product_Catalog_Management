const protect = (req, res, next) => {
  const apiKey = req.headers["x-api-key"];

  if (apiKey === "mysecretkey") {
    next();
  } else {
    res.status(401).json({ message: "Not authorized" });
  }
};

module.exports = protect;