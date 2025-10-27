import { z } from "zod";

export const Weather = {
    Sunny: "sunny",
    Rainy: "rainy",
    Cloudy: "cloudy",
    Stormy: "stormy",
    Windy: "windy",
} as const;

export type Weather = typeof Weather[keyof typeof Weather];


export const Visibility = {
    Great: "great",
    Good: "good",
    Ok: "ok",
    Poor: "poor",
} as const;

export type Visibility = typeof Visibility[keyof typeof Visibility];


export type DiaryEntry = {
    id: number;
    date: string; // yyyy-mm-dd
    weather: Weather;
    visibility: Visibility;
    comment?: string;
};


export type NewDiaryEntry = Omit<DiaryEntry, "id">;


export const NewEntryZod = z.object({
    date: z.string().min(1, "Date is required"),
    weather: z.nativeEnum(Weather),
    visibility: z.nativeEnum(Visibility),
    comment: z.string().optional(),
});


export type NewEntryInput = z.infer<typeof NewEntryZod>;