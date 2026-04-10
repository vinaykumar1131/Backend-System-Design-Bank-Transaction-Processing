import express from 'express';
import rateLimit from 'express-rate-limit';

const app = express();
const PORT = 4000;

const limiter = rateLimit({
    windowMs: 1000, // 1 second
    max: 50, // max 50 requests per IP per second
    message: {
        success: false,
        message: 'Too many requests, try again after a second',
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Apply rate limit globally
app.use(limiter);

app.get('/data', (req, res) => {
    console.log("getting the data into this ", new Date().toISOString());
    res.status(200).json({
        success: true,
        message: 'Data fetched successfully',
        data: {
            name: 'Vinay',
            role: 'Backend Developer',
            timestamp: new Date().toISOString(),
        },
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});