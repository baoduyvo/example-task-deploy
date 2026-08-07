"use client";

import { FormEvent, useEffect, useState } from "react";

type Task = { id: number; title: string; completed: boolean };
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      const response = await fetch(`${apiUrl}/api/tasks`);
      if (!response.ok) throw new Error("Không thể tải dữ liệu");
      setTasks(await response.json());
      setError("");
    } catch {
      setError("Không thể kết nối backend. Hãy chạy Spring Boot tại cổng 8080.");
    }
  }

  useEffect(() => { void loadTasks(); }, []);

  async function createTask(event: FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    const response = await fetch(`${apiUrl}/api/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim() })
    });
    if (!response.ok) return setError("Không thể tạo công việc.");
    setTitle("");
    await loadTasks();
  }

  async function toggleTask(task: Task) {
    const response = await fetch(`${apiUrl}/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ completed: !task.completed })
    });
    if (!response.ok) return setError("Không thể cập nhật công việc.");
    await loadTasks();
  }

  return <main>
    <section className="card">
      <p className="eyebrow">Next.js + Spring Boot</p>
      <h1>Task Board</h1>
      <p className="subtitle">Một API mẫu đã được kết nối sẵn.</p>
      <form onSubmit={createTask}>
        <input aria-label="Tên công việc" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Thêm công việc mới" />
        <button type="submit">Thêm</button>
      </form>
      {error && <p className="error">{error}</p>}
      <ul>
        {tasks.map((task) => <li key={task.id}>
          <label><input type="checkbox" checked={task.completed} onChange={() => void toggleTask(task)} /> <span className={task.completed ? "done" : ""}>{task.title}</span></label>
        </li>)}
      </ul>
    </section>
  </main>;
}
