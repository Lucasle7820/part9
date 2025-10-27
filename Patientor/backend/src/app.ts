import express from "express";
import cors from "cors";
import patientsRouter from "./routes/patients.js";
import diagnosesRouter from "./routes/diagnoses.js";

const app = express();

app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/ping', (_req, res) => {
    res.send('pong');
});

app.use('/api/diagnoses', diagnosesRouter);
app.use('/api/patients', patientsRouter);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('Error:', err);
    res.status(500).json({
        error: err.message || 'An unexpected error occurred',
    });
});

export default app;
