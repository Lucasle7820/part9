import { PatientModel, DiagnosisModel, BaseEntryModel } from '../models/types.js';
import type { NewPatient, NewEntry, NewDiagnosis, Diagnosis } from '../schemas/schemas.js'; // Use Zod-inferred types for inputs
import type { EntryType, Patient } from '../models/types.js'; // Use Mongoose-inferred types for DB operations

export const getAllPatients = async (): Promise<(Patient & { entries: EntryType[] })[]> => {
    try {
        console.log('Fetching all patients from MongoDB');
        const patients = await PatientModel.find({}).populate('entries').lean();
        return patients as unknown as (Patient & { entries: EntryType[] })[];
    } catch (error) {
        console.error('Error fetching patients:', error);
        throw new Error(`Failed to fetch patients: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};


// Service to create or update a patient
export const createOrUpdatePatient = async (
    id: string,
    newPatientData: NewPatient
): Promise<Patient> => {
    const patientData = {
        name: newPatientData.name,
        dateOfBirth: newPatientData.dateOfBirth,
        ssn: newPatientData.ssn,
        gender: newPatientData.gender,
        occupation: newPatientData.occupation,
        entries: newPatientData.entries || [], // Array of entry IDs (validated as strings by Zod)
    };

    let patient = await PatientModel.findById(id);
    if (patient) {
        // Update existing patient
        patient.set(patientData);
        await patient.save();
    } else {
        // Create new patient
        patient = new PatientModel({ _id: id, ...patientData });
        await patient.save();
    }

    return patient;
};

// Service to get a patient by ID (with populated entries)
export const getPatientById = async (
    id: string
): Promise<(Patient & { entries: EntryType[] }) | null> => {
    const patient = await PatientModel.findById(id).populate('entries');
    if (!patient) {
        return null;
    }

    // Entries are populated as full objects
    return patient as unknown as Patient & { entries: EntryType[] };
};

// Service to add a new entry to a patient
export const addEntryToPatient = async (
    patientId: string,
    newEntryData: NewEntry
): Promise<EntryType> => {
    const patient = await PatientModel.findById(patientId);
    if (!patient) {
        throw new Error('Patient not found');
    }

    // Optionally validate diagnosisCodes exist in Diagnoses collection
    if (newEntryData.diagnosisCodes) {
        const existingCodes = await DiagnosisModel.find({
            code: { $in: newEntryData.diagnosisCodes },
        }).select('code');
        const foundCodes = existingCodes.map((d) => d.code);
        const invalidCodes = newEntryData.diagnosisCodes.filter((code) => !foundCodes.includes(code));
        if (invalidCodes.length > 0) {
            throw new Error(`Invalid diagnosis codes: ${invalidCodes.join(', ')}`);
        }
    }

    // Create entry based on type (Mongoose will use discriminator)
    const entry = new BaseEntryModel(newEntryData);
    await entry.save();

    // Add entry ID to patient's entries array
    patient.entries.push(entry._id as typeof patient.entries[0]);
    await patient.save();

    return entry;
};