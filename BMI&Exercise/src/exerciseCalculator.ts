export type ExerciseResult = {
    periodLength: number;
    trainingDays: number;
    success: boolean;
    rating: number;
    ratingDescription: string;
    target: number;
    average: number;
};


export function calculateExercises(dailyHours: number[], target: number): ExerciseResult {
    if (!Array.isArray(dailyHours)) throw new Error('dailyHours must be an array');
    if (dailyHours.length === 0) throw new Error('dailyHours must not be empty');


    const periodLength = dailyHours.length;
    const trainingDays = dailyHours.filter(h => h > 0).length;
    const sum = dailyHours.reduce((s, h) => s + h, 0);
    const average = sum / periodLength;
    const success = average >= target;


    // simple rating logic:
    let rating: number;
    let ratingDescription: string;


    if (success) {
        rating = 3;
        ratingDescription = 'Great job, target was reached!';
    } else if (average >= 0.8 * target) {
        rating = 2;
        ratingDescription = 'Not too bad but could be better';
    } else {
        rating = 1;
        ratingDescription = 'You need to work harder';
    }


    return {
        periodLength,
        trainingDays,
        success,
        rating,
        ratingDescription,
        target,
        average
    };
}