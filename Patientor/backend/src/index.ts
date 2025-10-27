import app from "./app.js";
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const PORT = process.env.PORT || 3001;
const mongoUri = process.env.MONGODB_URI;

console.log('MONGODB_URI:', process.env.MONGODB_URI ? '[REDACTED]' : 'undefined'); // Avoid logging sensitive data
console.log('PORT:', PORT);
if (!mongoUri) {
    console.error('Environment variables:', Object.keys(process.env));
    throw new Error('MONGODB_URI is not defined in .env');
}

const connectToMongo = async (): Promise<void> => {
    try {
        console.log('Attempting to connect to MongoDB Atlas...');
        await mongoose.connect(mongoUri, {
            connectTimeoutMS: 5000, // Timeout after 5 seconds
            serverSelectionTimeoutMS: 5000,
        });
        console.log('✅ Connected to MongoDB Atlas');
    } catch (err) {
        console.error('❌ MongoDB connection error:', err);
        throw new Error(`Failed to connect to MongoDB: ${err instanceof Error ? err.message : 'Unknown error'}`);
    }
};

// Centralized async startup
const startServer = async () => {
    try {
        await connectToMongo();
        app.listen(PORT, () => {
            console.log(`✅ Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error('❌ Failed to start server:', err);
        process.exit(1);
    }
};

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception:', err);
    process.exit(1);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    process.exit(1);
});

startServer();
