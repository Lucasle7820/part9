import express from 'express';
import { calculateBmi } from './bmi';
import { calculateExercises } from './exerciseCalculator';
import { getErrorMessage } from './utils/error';
import { BmiQuerySchema } from './schemas/bmi';
import { ExercisesBodySchema } from './schemas/exercises';


const app = express();
app.use(express.json());


const PORT = Number(process.env.PORT) || 3003;


app.get('/bmi', (req, res) => {
    const parsed = BmiQuerySchema.safeParse(req.query);
    if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.format() });
    }


    try {
        const { height, weight } = parsed.data; // typed numbers
        const bmi = calculateBmi(height, weight);
        return res.json({ height, weight, bmi });
    } catch (err) {
        const msg = getErrorMessage(err);
        console.error('GET /bmi error:', err);
        return res.status(500).json({ error: 'internal server error', details: msg });
    }
});


app.post('/exercises', (req, res) => {
    const parsed = ExercisesBodySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.format() });


    try {
        const { daily_exercises, target } = parsed.data;
        const result = calculateExercises(daily_exercises, target);
        return res.json(result);
    } catch (err) {
        const msg = getErrorMessage(err);
        console.error('POST /exercises error:', err);
        return res.status(500).json({ error: 'internal server error', details: msg });
    }
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Try: http://localhost:${PORT}/bmi?height=180&weight=72`)
});