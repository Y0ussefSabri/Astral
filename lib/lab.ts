import bcrypt from "bcryptjs";
import { getDb, getUserByEmail, getUserById } from "@/lib/db";

/**
 * This module is for the coursework demonstration only.
 * It must remain disabled outside local development.
 */
export function labEnabled() {
  return process.env.NODE_ENV !== "production" && process.env.LAB_MODE === "true";
}

export function idorLabMode() {
  return process.env.LAB_IDOR_MODE === "vulnerable" ? "vulnerable" : "secure";
}

export function seedLabData() {
  const db = getDb();
  const addStudent = (name: string, email: string, password: string) => {
    const existing = getUserByEmail(email);
    if (existing) return existing.id;
    const result = db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'STUDENT')")
      .run(name, email, bcrypt.hashSync(password, 12));
    return Number(result.lastInsertRowid);
  };
  const studentAId = addStudent("Lab Student A", "lab.student.a@astral.local", "StudentA!2026");
  const studentBId = addStudent("Lab Student B", "lab.student.b@astral.local", "StudentB!2026");
  const courses = db.prepare("SELECT id FROM courses WHERE published = 1 ORDER BY id LIMIT 2").all() as Array<{ id: number }>;
  if (courses.length >= 2) {
    db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id, progress) VALUES (?, ?, ?)").run(studentAId, courses[0].id, 25);
    db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id, progress) VALUES (?, ?, ?)").run(studentBId, courses[1].id, 70);
  }
  return { studentAId, studentBId };
}

export function getLabStudent(as: "studentA" | "studentB") {
  const { studentAId, studentBId } = seedLabData();
  return getUserById(as === "studentA" ? studentAId : studentBId)!;
}
