const jwt = require('jsonwebtoken');

const jwtAuthMiddleware = (req, res, next) => {


  //first check request headers has authorization header
  const authorization = req.headers.authorization;
  if(!authorization) return res.status(401).json({error: 'Token not found'});


  const token  = req.headers.authorization.split(' ')[1];
  if(!token) return res.status(401).json({error: 'No token provided'});

  try {
    //verify the token
    const decoded =  jwt.verify(token, process.env.JWT_SECRET);

    //attach user info to the rquest object
    req.user = decoded;
    next(); //move to the next middleware or route

    
  } catch (error) {
    console.log(error);
    res.status(401).json({ error: 'Invalid token'})
  }

};

  //funciton to generate token.
  const generateToken = (userData) => {
    //generate token using usre data
    return jwt.sign(userData, process.env.JWT_SECRET, { expiresIn: '24h' }); //1 hour expiry time
  }

module.exports = {jwtAuthMiddleware, generateToken};