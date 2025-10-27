import { z } from 'zod';

export const HealthCheckRatingSchema = z.enum(['Healthy', 'LowRisk', 'HighRisk', 'CriticalRisk']);

// Diagnosis schema
export const DiagnosisSchema = z.object({
    code: z.string().min(1, 'Code is required'),
    name: z.string().min(1, 'Name is required'),
    latin: z.string().optional(),
});

// Schema for creating a new diagnosis (same as DiagnosisSchema since id is generated)
export const NewDiagnosisSchema = DiagnosisSchema;


const genderValues = ['male', 'female', 'other'] as const;

// Base patient schema (for response)
export const PatientSchema = z.object({
    id: z.string(),
    name: z.string().min(1, 'Name is required'),
    dateOfBirth: z.string().min(1, 'Date of birth is required'),
    ssn: z.string().min(1, 'SSN is required'),
    gender: z.enum(['male', 'female', 'other'], {
        message: 'Gender must be male, female, or other',
    }),
    occupation: z.string().min(1, 'Occupation is required'),
    entries: z.array(z.string()).default([]), // Array of entry IDs
});

// Schema for creating a new patient (no id, entries optional with default)
export const NewPatientSchema = PatientSchema.omit({ id: true }).extend({
    entries: z.array(z.string()).optional().default([]),
});

// Schema for non-sensitive patient data
export const NonSensitivePatientSchema = PatientSchema.omit({ ssn: true });

// Base entry schema (common fields)
const BaseEntrySchema = z.object({
    id: z.string(),
    date: z.string().min(1, 'Date is required'),
    specialist: z.string().min(1, 'Specialist is required'),
    description: z.string().min(1, 'Description is required'),
    diagnosisCodes: z.array(z.string()).optional(),
});

// Specific entry schemas
const HospitalEntrySchema = BaseEntrySchema.extend({
    type: z.literal('Hospital'),
    discharge: z.object({
        date: z.string().min(1, 'Discharge date is required'),
        criteria: z.string().min(1, 'Discharge criteria is required'),
    }),
});

const OccupationalHealthcareEntrySchema = BaseEntrySchema.extend({
    type: z.literal('OccupationalHealthcare'),
    employerName: z.string().min(1, 'Employer name is required'),
    sickLeave: z
        .object({
            startDate: z.string().min(1, 'Sick leave start date is required'),
            endDate: z.string().min(1, 'Sick leave end date is required'),
        })
        .optional(),
});

const HealthCheckEntrySchema = BaseEntrySchema.extend({
    type: z.literal('HealthCheck'),
    healthCheckRating: HealthCheckRatingSchema,
});

// Omit 'id' from each entry schema for new entries
const NewHospitalEntrySchema = HospitalEntrySchema.omit({ id: true });
const NewOccupationalHealthcareEntrySchema = OccupationalHealthcareEntrySchema.omit({ id: true });
const NewHealthCheckEntrySchema = HealthCheckEntrySchema.omit({ id: true });

// Discriminated union for Entry
export const EntrySchema = z.discriminatedUnion('type', [
    HospitalEntrySchema,
    OccupationalHealthcareEntrySchema,
    HealthCheckEntrySchema,
]);

// Schema for creating a new entry (no id)
export const NewEntrySchema = z.discriminatedUnion('type', [
    NewHospitalEntrySchema,
    NewOccupationalHealthcareEntrySchema,
    NewHealthCheckEntrySchema,
]);

// Inferred types
export type Patient = z.infer<typeof PatientSchema>;
export type NewPatient = z.infer<typeof NewPatientSchema>;
export type NonSensitivePatient = z.infer<typeof NonSensitivePatientSchema>;
export type Entry = z.infer<typeof EntrySchema>;
export type NewEntry = z.infer<typeof NewEntrySchema>;
export type Diagnosis = z.infer<typeof DiagnosisSchema>;
export type NewDiagnosis = z.infer<typeof NewDiagnosisSchema>;