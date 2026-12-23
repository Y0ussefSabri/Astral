import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { listEnrollments } from "@/lib/db";
export default async function AdminEnrollmentsPage() { if (!await requireRole("ADMIN")) redirect("/auth?reason=admin"); const enrollments = listEnrollments(); return <main className="admin-page"><header className="subpage-header"><div><Link href="/admin">← Admin overview</Link><h1>Enrollments</h1><p>Every course registration in Astral.</p></div></header><section className="table-panel"><table><thead><tr><th>STUDENT</th><th>EMAIL</th><th>COURSE</th><th>PROGRESS</th><th>ENROLLED</th></tr></thead><tbody>{enrollments.map((enrollment) => <tr key={enrollment.id}><td>{enrollment.student_name}</td><td>{enrollment.student_email}</td><td>{enrollment.course_title}</td><td>{enrollment.progress}%</td><td>{new Date(`${enrollment.enrolled_at}Z`).toLocaleDateString()}</td></tr>)}</tbody></table></section></main>; }
