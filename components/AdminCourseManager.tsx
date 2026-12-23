"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import styles from "./AdminCourseManager.module.css";

type Course = { id: number; title: string; instructor: string; category: string; description: string; price_cents: number; published: number };
type FormValues = { title: string; instructor: string; category: string; description: string; price: string; published: boolean };
const blank: FormValues = { title: "", instructor: "", category: "", description: "", price: "12.99", published: true };

export default function AdminCourseManager({ initialCourses }: { initialCourses: Course[] }) {
  const [courses, setCourses] = useState(initialCourses);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<FormValues>(blank);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const open = (course?: Course) => { setEditing(course || null); setError(""); setForm(course ? { title: course.title, instructor: course.instructor, category: course.category, description: course.description, price: (course.price_cents / 100).toFixed(2), published: Boolean(course.published) } : blank); };
  const change = (name: keyof FormValues, value: string | boolean) => setForm((old) => ({ ...old, [name]: value }));
  async function save(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError("");
    const payload = { title: form.title, instructor: form.instructor, category: form.category, description: form.description, priceCents: Math.round(Number(form.price) * 100), published: form.published };
    const response = await fetch(editing ? `/api/admin/courses/${editing.id}` : "/api/admin/courses", { method: editing ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    const data = await response.json(); setBusy(false);
    if (!response.ok) { setError(data.error || "Could not save the course."); return; }
    setCourses((old) => editing ? old.map((course) => course.id === data.course.id ? data.course : course) : [data.course, ...old]);
    setEditing(null); setForm(blank);
  }
  async function remove(id: number) {
    if (!window.confirm("Delete this course? Its enrollments will also be removed.")) return;
    const response = await fetch(`/api/admin/courses/${id}`, { method: "DELETE" });
    if (response.ok) setCourses((old) => old.filter((course) => course.id !== id));
    else setError("Could not delete the course.");
  }
  return <div className={styles.root}><section className="table-panel course-list"><div className="panel-heading"><div><h2>Course library</h2><p>{courses.length} courses in the database</p></div><button onClick={() => open()}><Plus size={15}/> New course</button></div><div className="course-admin-list">{courses.map((course) => <article key={course.id}><div><p className="course-tag">{course.category} · {course.published ? "PUBLISHED" : "DRAFT"}</p><h3>{course.title}</h3><p>{course.instructor} · ${(course.price_cents / 100).toFixed(2)}</p></div><div><button aria-label={`Edit ${course.title}`} onClick={() => open(course)}><Pencil size={16}/></button><button aria-label={`Delete ${course.title}`} onClick={() => remove(course.id)}><Trash2 size={16}/></button></div></article>)}</div></section>
    <aside className="course-form-wrap"><div className="form-heading"><h2>{editing ? "Edit course" : "Add a course"}</h2><button aria-label="Close course form" onClick={() => { setEditing(null); setForm(blank); }}><X size={18}/></button></div><form onSubmit={save} className="course-form"><label>Course title<input value={form.title} onChange={(e) => change("title", e.target.value)} required minLength={3}/></label><label>Instructor<input value={form.instructor} onChange={(e) => change("instructor", e.target.value)} required minLength={2}/></label><label>Category<input value={form.category} onChange={(e) => change("category", e.target.value)} required minLength={2}/></label><label>Price (USD)<input type="number" min="0" step="0.01" value={form.price} onChange={(e) => change("price", e.target.value)} required/></label><label>Description<textarea value={form.description} onChange={(e) => change("description", e.target.value)} required minLength={10}/></label><label className="published"><input type="checkbox" checked={form.published} onChange={(e) => change("published", e.target.checked)}/> Publish immediately</label>{error && <p className="form-error">{error}</p>}<button className="button primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create course"}</button></form></aside>
  </div>;
}
