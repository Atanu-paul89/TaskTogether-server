const jwt = require('jsonwebtoken');

require('dotenv').config();

const JWT_SECRET = process.env.ACCESS_TOKEN_SECRET;

const verifyToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: 'Authorization header missing' });
    }

    const token = authHeader.split(' ')[1]; 

    if (!token) {
        return res.status(401).json({ message: 'Token missing in Authorization header' });
    }

    try {

        const decoded = jwt.verify(token, JWT_SECRET);


        req.user = decoded; 
        
        next(); 
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(403).json({ message: 'Token expired', expired: true });
        }
        return res.status(403).json({ message: 'Invalid token' });
    }
};

module.exports = verifyToken;