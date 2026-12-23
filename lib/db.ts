import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

export type Role = "STUDENT" | "ADMIN";

export type User = {
  id: number;
  name: string;
  email: string;
  password_hash: string;
  role: Role;
  created_at: string;
};

export type Course = {
  id: number;
  title: string;
  instructor: string;
  category: string;
  description: string;
  price_cents: number;
  published: number;
  created_at: string;
};

export type Enrollment = {
  id: number;
  progress: number;
  enrolled_at: string;
  student_name: string;
  student_email: string;
  course_title: string;
};

type DatabaseCache = InstanceType<typeof Database>;
const globalDb = globalThis as unknown as { astralDb?: DatabaseCache };

function initialise(db: DatabaseCache) {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 80),
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'STUDENT' CHECK(role IN ('STUDENT', 'ADMIN')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      instructor TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL CHECK(price_cents >= 0),
      published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0, 1)),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS enrollments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      progress INTEGER NOT NULL DEFAULT 0 CHECK(progress BETWEEN 0 AND 100),
      enrolled_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, course_id),
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(course_id) REFERENCES courses(id) ON DELETE CASCADE
    );
    CREATE INDEX IF NOT EXISTS enrollments_user_id_idx ON enrollments(user_id);
    CREATE INDEX IF NOT EXISTS enrollments_course_id_idx ON enrollments(course_id);
  `);

  const hasCourses = db.prepare("SELECT 1 FROM courses LIMIT 1").get();
  if (!hasCourses) {
    const addCourse = db.prepare(`INSERT INTO courses (title, instructor, category, description, price_cents, published)
      VALUES (?, ?, ?, ?, ?, 1)`);
    const seed = db.transaction(() => {
      addCourse.run("The Complete Web Development Bootcamp", "Dr. Angela Yu", "Web Development", "Build modern websites from the ground up.", 1299);
      addCourse.run("UI / UX Design Masterclass", "Sarah Mendez", "Design", "Design products people love to use.", 1299);
      addCourse.run("Python for Data Science & AI", "Jose Portilla", "Data Science", "Learn Python, analysis, and machine learning foundations.", 1299);
      addCourse.run("Digital Marketing: From Zero to Growth", "Amina Hadid", "Marketing", "Create campaigns that grow an audience.", 1299);
    });
    seed();
  }

  const adminEmail = "admin@astral.local";
  const hasAdmin = db.prepare("SELECT 1 FROM users WHERE email = ?").get(adminEmail);
  if (!hasAdmin) {
    // Local demo credential. Change or remove this account before any deployment.
    db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'ADMIN')")
      .run("Astral Admin", adminEmail, bcrypt.hashSync("ChangeMe!2026", 12));
  }
}

export function getDb() {
  if (globalDb.astralDb) return globalDb.astralDb;
  const dataDirectory = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDirectory, { recursive: true });
  const db = new Database(path.join(dataDirectory, "astral.db"));
  initialise(db);
  globalDb.astralDb = db;
  return db;
}

export function getUserByEmail(email: string) {
  return getDb().prepare("SELECT * FROM users WHERE email = ?").get(email) as User | undefined;
}

export function getUserById(id: number) {
  return getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;
}

export function createStudent(name: string, email: string, passwordHash: string) {
  const result = getDb().prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'STUDENT')")
    .run(name, email, passwordHash);
  return getUserById(Number(result.lastInsertRowid))!;
}

export function listPublishedCourses() {
  return getDb().prepare("SELECT id, title, instructor, category, description, price_cents FROM courses WHERE published = 1 ORDER BY id").all() as Omit<Course, "published" | "created_at">[];
}

export function listAdminCourses() {
  return getDb().prepare("SELECT * FROM courses ORDER BY id DESC").all() as Course[];
}

export function createCourse(input: Omit<Course, "id" | "created_at">) {
  const result = getDb().prepare(`INSERT INTO courses (title, instructor, category, description, price_cents, published)
    VALUES (@title, @instructor, @category, @description, @price_cents, @published)`).run(input);
  return getDb().prepare("SELECT * FROM courses WHERE id = ?").get(result.lastInsertRowid) as Course;
}

export function updateCourse(id: number, input: Omit<Course, "id" | "created_at">) {
  const result = getDb().prepare(`UPDATE courses SET title=@title, instructor=@instructor, category=@category,
    description=@description, price_cents=@price_cents, published=@published WHERE id=@id`).run({ ...input, id });
  return result.changes === 1 ? getDb().prepare("SELECT * FROM courses WHERE id = ?").get(id) as Course : null;
}

export function deleteCourse(id: number) {
  return getDb().prepare("DELETE FROM courses WHERE id = ?").run(id).changes === 1;
}

export function listUsers() {
  return getDb().prepare(`SELECT u.id, u.name, u.email, u.role, u.created_at,
    COUNT(e.id) AS enrollment_count FROM users u LEFT JOIN enrollments e ON e.user_id = u.id
    GROUP BY u.id ORDER BY u.created_at DESC`).all() as Array<Pick<User, "id" | "name" | "email" | "role" | "created_at"> & { enrollment_count: number }>;
}

export function listEnrollments() {
  return getDb().prepare(`SELECT e.id, e.progress, e.enrolled_at, u.name AS student_name, u.email AS student_email,
    c.title AS course_title FROM enrollments e JOIN users u ON u.id=e.user_id JOIN courses c ON c.id=e.course_id
    ORDER BY e.enrolled_at DESC`).all() as Enrollment[];
}

export function listStudentEnrollments(userId: number) {
  return getDb().prepare(`SELECT e.id, e.progress, e.enrolled_at, c.id AS course_id, c.title, c.instructor, c.category,
    c.description FROM enrollments e JOIN courses c ON c.id=e.course_id WHERE e.user_id=? ORDER BY e.enrolled_at DESC`).all(userId) as Array<{ id: number; progress: number; enrolled_at: string; course_id: number; title: string; instructor: string; category: string; description: string }>;
}

export function enrollStudent(userId: number, courseId: number) {
  const course = getDb().prepare("SELECT id FROM courses WHERE id = ? AND published = 1").get(courseId);
  if (!course) return "COURSE_NOT_FOUND" as const;
  try {
    getDb().prepare("INSERT INTO enrollments (user_id, course_id) VALUES (?, ?)").run(userId, courseId);
    return "CREATED" as const;
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE")) return "ALREADY_ENROLLED" as const;
    throw error;
  }
}

export function getAdminMetrics() {
  const db = getDb();
  return {
    users: (db.prepare("SELECT COUNT(*) AS count FROM users").get() as { count: number }).count,
    courses: (db.prepare("SELECT COUNT(*) AS count FROM courses").get() as { count: number }).count,
    enrollments: (db.prepare("SELECT COUNT(*) AS count FROM enrollments").get() as { count: number }).count
  };
}
