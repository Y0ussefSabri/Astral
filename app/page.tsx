import Link from "next/link";
import { ArrowRight, Check, ChevronRight, CirclePlay, Code2, Globe2, Layers3, ShieldCheck, Sparkles, UsersRound } from "lucide-react";
import Nav from "@/components/Nav";
import { CourseCard, courses } from "@/components/CourseCard";
import styles from "./home.module.css";

const topics = ["Python", "Web Development", "Data Science", "Digital Marketing", "Graphic Design", "Cybersecurity", "Business", "Photography"];

export default function Home() {
  return <>
    <Nav />
    <main className={styles.home}>
      <section className="hero shell">
        <div className="hero-copy">
          <p className="eyebrow"><Sparkles size={15}/> THE FUTURE OF LEARNING</p>
          <h1>Meet your next <em>big</em> idea.</h1>
          <p className="hero-text">Learn from world-class teachers, build real skills, and turn curiosity into momentum.</p>
          <div className="hero-ctas"><Link className="button primary" href="/catalog">Explore courses <ArrowRight size={18}/></Link><Link className="button text-button" href="/learn"><CirclePlay size={20}/> Watch how it works</Link></div>
          <div className="trust-line"><span className="avatars"><i>J</i><i>M</i><i>L</i></span><span><b>40,000+</b> learners started this week</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract learning dashboard illustration">
          <div className="star star-a">✦</div><div className="star star-b">✦</div>
          <div className="hero-card main-card"><div className="mini-head"><span className="dot"/><span className="line"/><span className="mini-avatar">A</span></div><div className="mock-code"><span>const</span> potential =<br/><b>limitless;</b><br/><small>start.learning()</small></div><div className="mock-progress"><i/><i/><i/></div></div>
          <div className="hero-card progress-card"><span>YOUR PROGRESS</span><strong>72<span>%</span></strong><div className="progress-ring"/></div>
          <div className="hero-card tiny-card"><span className="tiny-icon"><Code2 size={18}/></span><b>12.5k</b><small>active lessons</small></div>
          <div className="swoosh"/>
        </div>
      </section>

      <section className="social-proof"><div className="shell"><p>Learning is better when it’s built for people.</p><div><span><UsersRound/> 40M learners</span><span><Globe2/> 180+ countries</span><span><Layers3/> 15,000+ courses</span><span><ShieldCheck/> Trusted by teams</span></div></div></section>

      <section className="section shell"><div className="section-heading"><div><p className="eyebrow dark">CURATED FOR YOU</p><h2>Popular with learners right now.</h2></div><Link href="/catalog" className="all-link">View all courses <ChevronRight size={17}/></Link></div><div className="course-grid">{courses.map((course, index) => <CourseCard course={course} index={index} key={course.title}/>)}</div></section>

      <section className="category-section"><div className="shell"><p className="eyebrow dark">EXPLORE YOUR PATH</p><h2>Skills for every kind of future.</h2><div className="topic-grid">{topics.map((topic, i) => <Link href="/catalog" className={`topic topic-${i}`} key={topic}><span>{["⌘", "✦", "◈", "↗", "◒", "◉", "◫", "◌"][i]}</span>{topic}<ArrowRight size={17}/></Link>)}</div></div></section>

      <section className="learning shell"><div className="learning-art"><div className="learning-window"><div className="window-bar"><i/><i/><i/></div><div className="window-body"><div className="lesson-thumb">✺</div><p>Design systems for<br/><b>humans.</b></p><div className="audio"><span>▶</span><i/><i/><i/><i/><i/><i/><i/><i/></div></div></div><div className="floating-note"><Check size={16}/> Lesson complete!</div></div><div className="learning-copy"><p className="eyebrow dark">LEARNING, REIMAGINED</p><h2>Build skills that stay with you.</h2><p>Short, focused lessons. Projects that make it real. A learning experience designed around your life — not the other way around.</p><ul><li><Check/> Learn at your own pace</li><li><Check/> Practice with hands-on projects</li><li><Check/> Earn shareable certificates</li></ul><Link href="/catalog" className="button dark-button">Start learning today <ArrowRight size={18}/></Link></div></section>

      <section className="callout"><div className="shell"><div><p className="eyebrow">TEACH ON ASTRAL</p><h2>Have something worth sharing?</h2><p>Join a community of instructors helping millions learn, grow, and build what’s next.</p></div><Link className="button light-button" href="/instructor">Become an instructor <ArrowRight size={18}/></Link></div></section>
    </main>
    <footer><div className="shell"><span className="brand"><span className="brand-star">✦</span> astral</span><p>© 2026 Astral Learning, Inc. Built for curious minds.</p><div><Link href="/admin">Admin</Link><Link href="/auth">Sign in</Link></div></div></footer>
  </>;
}
