import { Schema, model, Document, Types } from 'mongoose';

export enum Gender {
    Male = 'male',
    Female = 'female',
    Other = 'other',
}

export enum HealthCheckRating {
    Healthy = 'Healthy',
    LowRisk = 'LowRisk',
    HighRisk = 'HighRisk',
    CriticalRisk = 'CriticalRisk',
}

// Diagnosis interface (for TypeScript type safety)
export interface Diagnosis extends Document {
    code: string;
    name: string;
    latin?: string;
}

// Diagnosis Mongoose schema
const diagnosisSchema = new Schema<Diagnosis>({
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    latin: { type: String },
});

// Base entry interface (common fields)
export interface BaseEntry {
    id: string;
    date: string;
    specialist: string;
    description: string;
    diagnosisCodes?: string[]; // Array of diagnosis codes (strings)
}

// Specific entry interfaces
export interface HospitalEntry extends BaseEntry {
    type: 'Hospital';
    discharge: {
        date: string;
        criteria: string;
    };
}

export interface OccupationalHealthcareEntry extends BaseEntry {
    type: 'OccupationalHealthcare';
    employerName: string;
    sickLeave?: {
        startDate: string;
        endDate: string;
    };
}

export interface HealthCheckEntry extends BaseEntry {
    type: 'HealthCheck';
    healthCheckRating: HealthCheckRating;
}

// Union type for Entry
export type EntryType = HospitalEntry | OccupationalHealthcareEntry | HealthCheckEntry;

// Entry Mongoose schema (using discriminator for types)
const baseEntrySchema = new Schema<EntryType & Document>(
    {
        date: { type: String, required: true },
        specialist: { type: String, required: true },
        description: { type: String, required: true },
        diagnosisCodes: [{ type: String }], // References diagnosis codes (validated separately)
        type: { type: String, required: true },
    },
    { discriminatorKey: 'type', _id: true }
);

const EntryModel = model<EntryType & Document>('Entry', baseEntrySchema);

// Discriminators for specific entry types
const HospitalEntryModel = EntryModel.discriminator<HospitalEntry & Document>(
    'Hospital',
    new Schema({
        discharge: {
            date: { type: String, required: true },
            criteria: { type: String, required: true },
        },
    })
);

const OccupationalHealthcareEntryModel = EntryModel.discriminator<OccupationalHealthcareEntry & Document>(
    'OccupationalHealthcare',
    new Schema({
        employerName: { type: String, required: true },
        sickLeave: {
            startDate: { type: String },
            endDate: { type: String },
        },
    })
);

const HealthCheckEntryModel = EntryModel.discriminator<HealthCheckEntry & Document>(
    'HealthCheck',
    new Schema({
        healthCheckRating: {
            type: String,
            enum: Object.values(HealthCheckRating),
            required: true,
        },
    })
);

// Patient interface
export interface Patient extends Document {
    id: string;
    name: string;
    ssn: string;
    occupation: string;
    gender: Gender;
    dateOfBirth: string;
    entries: Types.ObjectId[]; // Array of Entry IDs
}

export type NonSensitivePatient = Omit<Patient, 'ssn' | 'entries'>;

// Patient Mongoose schema
const patientSchema = new Schema<Patient>({
    name: { type: String, required: true },
    dateOfBirth: { type: String, required: true },
    ssn: { type: String, required: true },
    gender: { type: String, enum: Object.values(Gender), required: true },
    occupation: { type: String, required: true },
    entries: [{ type: Schema.Types.ObjectId, ref: 'Entry' }], // References Entry collection
});

// Mongoose models
export const PatientModel = model<Patient>('Patient', patientSchema);
export const DiagnosisModel = model<Diagnosis>('Diagnosis', diagnosisSchema);
export const BaseEntryModel = EntryModel; // For querying all entries