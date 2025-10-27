export type BmiResult = {
    height: number;
    weight: number;
    bmi: string;
};


// core pure function: accepts numbers and returns category
export function calculateBmi(heightCm: number, weightKg: number): string {
    if (heightCm <= 0 || weightKg <= 0) {
        throw new Error('height and weight must be greater than 0');
    }


    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);


    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Normal range';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
}