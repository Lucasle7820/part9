import { DiaryForm } from "./components/DiaryForm";
import { DiariesList } from "./components/DiariesList";

export default function App() {
  return (
    <div>
      <h1>Diary — Vite + TS</h1>
      <DiaryForm />
      <DiariesList />
    </div>
  );
}
