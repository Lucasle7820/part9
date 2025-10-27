import axios from "axios";
import type { NewDiaryEntry } from "../schema/schema";
import type { DiaryEntry } from "../schema/schema";

const API_BASE = "http://localhost:3001/api/diaries"

export async function fetchDiaries(): Promise<DiaryEntry[]> {
    const { data } = await axios.get<DiaryEntry[]>(API_BASE);
    return data;
}

export async function postDiary(newEntry: NewDiaryEntry): Promise<DiaryEntry> {
    const { data } = await axios.post<DiaryEntry>(API_BASE, newEntry);
    return data;
}