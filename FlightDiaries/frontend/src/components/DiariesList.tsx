import { useQuery } from "@tanstack/react-query";
import { fetchDiaries } from "../services/diaryService";
import type { DiaryEntry } from "../schema/schema";

export function DiariesList() {
    const { data, isLoading, isError, error } = useQuery({
        queryKey: ["diaries"],
        queryFn: fetchDiaries,
        refetchOnWindowFocus: false,
    });

    if (isLoading) return <div>Loading diaries…</div>;
    if (isError) return <div>Error: {error.message}</div>;

    const diaries = data ?? [];

    const grouped = diaries.reduce<Record<string, DiaryEntry[]>>((acc, item) => {
        (acc[item.date] ||= []).push(item);
        return acc;
    }, {});

    const sortedDates = Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1));

    return (
        <div>
            {sortedDates.map((date) => (
                <section key={date}>
                    <h2>{new Date(date).toLocaleDateString()}</h2>
                    <ul>
                        {grouped[date].map((d) => (
                            <li key={d.id}>
                                <div>
                                    <strong>Weather:</strong> {d.weather}
                                </div>
                                <div>
                                    <strong>Visibility:</strong> {d.visibility}
                                </div>
                                {d.comment && <div>{d.comment}</div>}
                            </li>
                        ))}
                    </ul>
                </section>
            ))}

            {diaries.length === 0 && <div>No diary entries yet.</div>}
        </div>
    );
}