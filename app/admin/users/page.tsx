import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { listUsers } from "@/lib/db";
export default async function AdminUsersPage() { if (!await requireRole("ADMIN")) redirect("/auth?reason=admin"); const users = listUsers(); return <main className="admin-page"><header className="subpage-header"><div><Link href="/admin">← Admin overview</Link><h1>Users</h1><p>All accounts and their access roles.</p></div></header><section className="table-panel"><table><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>ENROLLMENTS</th><th>CREATED</th></tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td><span className={`role-pill ${user.role.toLowerCase()}`}>{user.role}</span></td><td>{user.enrollment_count}</td><td>{new Date(`${user.created_at}Z`).toLocaleDateString()}</td></tr>)}</tbody></table></section></main>; }
