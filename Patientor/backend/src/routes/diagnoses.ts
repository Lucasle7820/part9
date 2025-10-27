import express from 'express';
import { z, ZodError } from 'zod';
import {
    NewDiagnosisSchema,
    DiagnosisSchema,
} from '../schemas/schemas.js';
import { getAll, createDiagnosis } from '../services/diagnosisServices.js';

const router = express.Router();

router.get('/', async (_req, res) => {
    try {
        console.log('Handling GET /api/diagnoses');
        const diagnoses = await getAll();
        const validatedDiagnoses = diagnoses.map((diagnosis) => {
            const parsed = DiagnosisSchema.safeParse(diagnosis);
            if (!parsed.success) {
                throw new Error(`Invalid diagnosis data: ${parsed.error.issues.map((e) => e.message).join(', ')}`);
            }
            return parsed.data;
        });
        res.status(200).json(validatedDiagnoses);
    } catch (error) {
        console.error('Error in GET /api/diagnoses:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'An error occurred while fetching diagnoses',
        });
    }
});




// POST /api/diagnoses (add a new diagnosis, for completeness)
router.post('/', async (req, res) => {
    try {
        // Validate the request body
        const parsedData = NewDiagnosisSchema.safeParse(req.body);
        if (!parsedData.success) {
            return res.status(400).json({
                error: 'Invalid diagnosis data',
                details: parsedData.error.issues.map((e) => e.message),
            });
        }

        // Create diagnosis via service
        const diagnosis = await createDiagnosis(parsedData.data);

        // Validate the output
        const validatedDiagnosis = DiagnosisSchema.safeParse(diagnosis);
        if (!validatedDiagnosis.success) {
            return res.status(500).json({
                error: 'Invalid diagnosis data after creation',
                details: validatedDiagnosis.error.issues,
            });
        }

        res.status(201).json(validatedDiagnosis.data);
    } catch (error) {
        res.status(400).json({
            error: error instanceof Error ? error.message : 'An error occurred',
        });
    }
});

export default router;