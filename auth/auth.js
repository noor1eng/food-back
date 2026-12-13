// express-jwt for auth
// const { expressjwt: expresjwt } = require("express-jwt");

// function authJwt() {
//   const secret = process.env.SECRET;
//   return expresjwt({
//     secret,
//     algorithms: ["HS256"],
//   }).unless({
//     path: [
//       { url: "/api/v1/recipe", methods: ["GET", "OPTIONS"] },
//       { url: "/api/v1/recipe:id", methods: ["GET", "OPTIONS"] },
//       { url: "/api/v1/category", methods: ["GET", "OPTIONS"] },
//       "/api/v1/user/register",
//       "/api/v1/user/login",
//       "/api/v1/category",
//     ],
//   });
// }

// async function isRevoked(req, token) {
//   if (token.payload.role != "Admin" || "User") {
//     return true;
//   }
//   return false;
// }

// -----------------------------------------------------------------------------//

//jswonwebtoken for auth most used//
const jwt = require("jsonwebtoken");

const SECRET = process.env.SECRET || "flavoriz-dev-secret-change-me";

async function verfiyToken(req, res, next) {
  let token = req.headers["authorization"];

  if (!token) {
    return res.status(401).json({ message: "Access denied" });
  }

  token = token.split(" ")[1];
  jwt.verify(token, SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "invalid token" });
    } else {
      req.user = decoded;
      next();
    }
  });
}

module.exports = verfiyToken;
