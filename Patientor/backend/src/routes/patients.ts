import express from 'express';
import { z } from 'zod';
import {
    createOrUpdatePatient,
    getPatientById,
    addEntryToPatient,
    getAllPatients,
} from '../services/patientServices.js';
import {
    NewPatientSchema,
    PatientSchema,
    NewEntrySchema,
    EntrySchema,
    NonSensitivePatientSchema,
} from '../schemas/schemas.js';

const router = express.Router();


router.get('/', async (_req, res) => {
    try {
        const patients = await getAllPatients();
        if (!patients.length) {
            return res.status(200).json([]); // Return empty array if no patients
        }

        // Validate and transform to non-sensitive data
        const validatedPatients = patients.map((patient) => {
            const parsed = NonSensitivePatientSchema.extend({
                entries: z.array(EntrySchema),
            }).safeParse(patient);
            if (!parsed.success) {
                throw new Error(`Invalid patient data for ID ${patient.id}: ${parsed.error.issues.map((e) => e.message).join(', ')}`);
            }
            return parsed.data;
        });

        res.status(200).json(validatedPatients);
    } catch (error) {
        console.error('Error in GET /api/patients:', error);
        res.status(500).json({
            error: error instanceof Error ? error.message : 'An error occurred while fetching patients',
        });
    }
});


// POST /api/patients/:id
router.post('/:id', async (req, res) => {
    try {
        // Validate the ID
        const idSchema = z.string().min(1, 'Patient ID is required');
        const parsedId = idSchema.safeParse(req.params.id);
        if (!parsedId.success) {
            return res.status(400).json({
                error: parsedId.error.issues[0]?.message || 'Invalid patient ID',
            });
        }

        // Validate the request body
        const parsedData = NewPatientSchema.safeParse(req.body);
        if (!parsedData.success) {
            return res.status(400).json({
                error: 'Invalid patient data',
                details: parsedData.error.issues.map((e) => e.message),
            });
        }

        // Create or update patient via service
        const patient = await createOrUpdatePatient(parsedId.data, parsedData.data);

        // Validate the output
        const validatedPatient = PatientSchema.safeParse(patient);
        if (!validatedPatient.success) {
            return res.status(500).json({
                error: 'Invalid patient data after creation',
                details: validatedPatient.error.issues,
            });
        }

        res.status(201).json(validatedPatient.data);
    } catch (error) {
        res.status(400).json({
            error: error instanceof Error ? error.message : 'An error occurred',
        });
    }
});

// GET /api/patients/:id (returns patient with populated entries)
router.get('/:id', async (req, res) => {
    try {
        // Validate the ID
        const idSchema = z.string().min(1, 'Patient ID is required');
        const parsedId = idSchema.safeParse(req.params.id);
        if (!parsedId.success) {
            return res.status(400).json({
                error: parsedId.error.issues[0]?.message || 'Invalid patient ID',
            });
        }

        // Get patient via service (with populated entries)
        const patient = await getPatientById(parsedId.data);
        if (!patient) {
            return res.status(404).json({ error: 'Patient not found' });
        }

        // Validate the output
        const validatedPatient = PatientSchema.extend({
            entries: z.array(EntrySchema),
        }).safeParse(patient);
        if (!validatedPatient.success) {
            return res.status(500).json({
                error: 'Invalid patient data',
                details: validatedPatient.error.issues,
            });
        }

        res.json(validatedPatient.data);
    } catch (error) {
        res.status(400).json({
            error: error instanceof Error ? error.message : 'An error occurred',
        });
    }
});

// POST /api/patients/:id/entries (add a new entry)
router.post('/:id/entries', async (req, res) => {
    try {
        // Validate the patient ID
        const idSchema = z.string().min(1, 'Patient ID is required');
        const parsedPatientId = idSchema.safeParse(req.params.id);
        if (!parsedPatientId.success) {
            return res.status(400).json({
                error: parsedPatientId.error.issues[0]?.message || 'Invalid patient ID'
            });
        }

        // Validate the request body (new entry)
        const parsedEntryData = NewEntrySchema.safeParse(req.body);
        if (!parsedEntryData.success) {
            return res.status(400).json({
                error: 'Invalid entry data',
                details: parsedEntryData.error.issues.map((e) => e.message),
            });
        }

        // Add entry via service
        const entry = await addEntryToPatient(parsedPatientId.data, parsedEntryData.data);

        // Validate the output
        const validatedEntry = EntrySchema.safeParse(entry);
        if (!validatedEntry.success) {
            return res.status(500).json({
                error: 'Invalid entry data after creation',
                details: validatedEntry.error.issues,
            });
        }

        res.status(201).json(validatedEntry.data);
    } catch (error) {
        res.status(400).json({
            error: error instanceof Error ? error.message : 'An error occurred',
        });
    }
});

export default router;