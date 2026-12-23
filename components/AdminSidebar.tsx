"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import styles from "./AdminSidebar.module.css";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Learners" },
  { href: "/admin/courses", label: "Courses" },
  { href: "/admin/enrollments", label: "Orders" }
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  async function signOut() {
    setSigningOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/auth");
    router.refresh();
  }
  return <aside className={styles.sidebar}>
    <Link href="/" className={styles.brand}><span className={styles.brandStar}>✦</span> astral</Link>
    <span className={styles.label}>ADMIN CONSOLE</span>
    {links.map((link) => <Link key={link.href} href={link.href} className={`${styles.link} ${pathname === link.href ? styles.active : ""}`}>{link.label}</Link>)}
    <div className={styles.bottom}><Link href="/" className={styles.link}>← Back to Astral</Link><button className={styles.signOut} disabled={signingOut} onClick={signOut}>{signingOut ? "Signing out…" : "Sign out"}</button></div>
  </aside>;
}
