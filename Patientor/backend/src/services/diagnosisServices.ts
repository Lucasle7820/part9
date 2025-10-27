import { DiagnosisModel } from '../models/types.js';
import type { Diagnosis } from '../schemas/schemas.js';

// Service to fetch all diagnoses
export const getAll = async (): Promise<Diagnosis[]> => {
    try {
        console.log('Fetching all diagnoses from MongoDB');
        const diagnoses = await DiagnosisModel.find({}).lean();
        return diagnoses as Diagnosis[];
    } catch (error) {
        console.error('Error fetching diagnoses:', error);
        throw new Error('Failed to fetch diagnoses');
    }
};

// Service to create a new diagnosis (optional, if you want to move it from patientService)
export const createDiagnosis = async (newDiagnosisData: Diagnosis): Promise<Diagnosis> => {
    try {
        const diagnosis = new DiagnosisModel(newDiagnosisData);
        await diagnosis.save();
        console.log(`Created diagnosis with code: ${newDiagnosisData.code}`);
        return diagnosis as Diagnosis;
    } catch (error) {
        console.error('Error creating diagnosis:', error);
        throw new Error(`Failed to create diagnosis: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
};

export default {
    getAll,
    createDiagnosis,
};