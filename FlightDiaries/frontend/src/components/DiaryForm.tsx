import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    NewEntryZod,
    type NewEntryInput,
    Weather,
    Visibility,
    type NewDiaryEntry,
    type DiaryEntry,
} from "../schema/schema";
import { postDiary } from "../services/diaryService";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function DiaryForm() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<NewEntryInput>({
        resolver: zodResolver(NewEntryZod),
        defaultValues: {
            date: new Date().toISOString().slice(0, 10),
            weather: Weather.Sunny,
            visibility: Visibility.Great,
        },
    });

    const queryClient = useQueryClient();

    const mutation = useMutation<DiaryEntry, Error, NewDiaryEntry>({
        mutationFn: postDiary,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["diaries"] });
            reset();
        },
    });

    const onSubmit = (data: NewEntryInput) => {
        mutation.mutate(data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <h3>Add new diary</h3>

            <label>
                Date
                <input {...register("date")} type="date" />
            </label>
            {errors.date && <div>{errors.date.message}</div>}

            <label>
                Weather
                <select {...register("weather")}>
                    {Object.values(Weather).map((w) => (
                        <option key={w} value={w}>
                            {w}
                        </option>
                    ))}
                </select>
            </label>
            {errors.weather && <div>{errors.weather.message}</div>}

            <label>
                Visibility
                <select {...register("visibility")}>
                    {Object.values(Visibility).map((v) => (
                        <option key={v} value={v}>
                            {v}
                        </option>
                    ))}
                </select>
            </label>
            {errors.visibility && <div>{errors.visibility.message}</div>}

            <label>
                Comment
                <textarea {...register("comment")} rows={3} />
            </label>

            <button type="submit" disabled={isSubmitting || mutation.status === "pending"}>
                {mutation.status === "pending" ? "Saving..." : "Add"}
            </button>

            {mutation.isError && <div>Error: {mutation.error.message}</div>}
            {mutation.isSuccess && <div>Saved ✅</div>}
        </form>
    );
}