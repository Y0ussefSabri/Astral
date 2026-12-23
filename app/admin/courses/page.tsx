import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { listAdminCourses } from "@/lib/db";
import AdminCourseManager from "@/components/AdminCourseManager";
import styles from "./page.module.css";

export default async function AdminCoursesPage() { if (!await requireRole("ADMIN")) redirect("/auth?reason=admin"); return <main className={styles.page}><header className={styles.header}><div><Link className={styles.back} href="/admin">← Admin overview</Link><h1>Manage courses</h1><p>Create, update, publish, or delete courses.</p></div></header><AdminCourseManager initialCourses={listAdminCourses()}/></main>; }
