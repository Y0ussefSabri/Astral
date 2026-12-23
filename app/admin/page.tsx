import { Activity, BookOpen, CreditCard, MoreHorizontal, Users } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";

const rows = [
  ["Maya Hassan", "UI / UX Design Masterclass", "Today, 09:42", "$12.99"],
  ["Liam Carter", "Python for Data Science & AI", "Today, 08:17", "$12.99"],
  ["Nora Abdullah", "Complete Web Dev Bootcamp", "Yesterday", "$12.99"],
  ["Kai Ross", "Digital Marketing: Growth", "Yesterday", "$12.99"]
];

export default async function Admin() {
  const session = await requireRole("ADMIN");
  if (!session) redirect("/auth?reason=admin");

  return <main className="admin">
    <AdminSidebar />
    <section className="admin-content"><header><div><p>MONDAY, DEC 22</p><h1>Good morning, {session.name}.</h1></div><button className="admin-profile">{session.name.slice(0, 2).toUpperCase()}</button></header>
      <div className="metrics"><article><span><Users/></span><p>NEW LEARNERS</p><b>2,481</b><small>↑ 12.4% from last month</small></article><article><span><BookOpen/></span><p>ACTIVE COURSES</p><b>384</b><small>↑ 8 added this month</small></article><article><span><CreditCard/></span><p>REVENUE</p><b>$42,891</b><small>↑ 18.2% from last month</small></article><article><span><Activity/></span><p>COMPLETION RATE</p><b>68.4%</b><small>↑ 3.1% from last month</small></article></div>
      <div className="admin-panel"><div className="panel-heading"><div><h2>Revenue overview</h2><p>Course sales in the last 7 days</p></div><b>$9,482.00 <small>+18.2%</small></b></div><div className="chart">{[32, 48, 41, 68, 55, 76, 91].map((height, index) => <span key={index} style={{ height: `${height}%` }}><i/></span>)}</div><div className="chart-days"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div></div>
      <div className="table-panel"><div className="panel-heading"><div><h2>Recent enrollments</h2><p>Latest purchases from your learners</p></div><Link href="/admin/enrollments" className="button primary">View all</Link></div><table><thead><tr><th>LEARNER</th><th>COURSE</th><th>DATE</th><th>AMOUNT</th><th/></tr></thead><tbody>{rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => <td key={index}>{index === 0 ? <><i className="table-avatar">{cell[0]}</i>{cell}</> : cell}</td>)}<td><MoreHorizontal size={18}/></td></tr>)}</tbody></table></div>
    </section>
  </main>;
}
