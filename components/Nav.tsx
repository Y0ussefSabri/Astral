"use client";

import Link from "next/link";
import { Bell, ChevronDown, Search, ShoppingCart } from "lucide-react";
import { useState } from "react";

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="nav-wrap">
      <nav className="nav shell" aria-label="Main navigation">
        <Link href="/" className="brand"><span className="brand-star">✦</span> astral</Link>
        <button className="browse-button" onClick={() => setOpen(!open)}>Browse <ChevronDown size={15} /></button>
        {open && <div className="browse-menu"><Link href="/catalog">Development</Link><Link href="/catalog">Design</Link><Link href="/catalog">Business</Link><Link href="/catalog">Cybersecurity</Link></div>}
        <label className="search"><Search size={18}/><input aria-label="Search courses" placeholder="What do you want to learn?" /></label>
        <div className="nav-actions">
          <Link href="/instructor" className="instructor-link">Teach on Astral</Link>
          <button aria-label="Notifications" className="icon-button"><Bell size={19}/></button>
          <button aria-label="Shopping cart" className="icon-button"><ShoppingCart size={20}/></button>
          <Link href="/my-learning" className="avatar" aria-label="Your learning">YS</Link>
        </div>
      </nav>
    </header>
  );
}
