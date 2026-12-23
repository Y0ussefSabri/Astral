import Link from "next/link";
import { PlayCircle, Star } from "lucide-react";

type Course = { title: string; author: string; tag: string; rating: string; students: string; tone: string; badge?: string };

export const courses: Course[] = [
  { title: "The Complete Web Development Bootcamp", author: "Dr. Angela Yu", tag: "WEB DEVELOPMENT", rating: "4.8", students: "214,338", tone: "blue", badge: "Bestseller" },
  { title: "UI / UX Design Masterclass", author: "Sarah Mendez", tag: "DESIGN", rating: "4.9", students: "48,127", tone: "coral", badge: "Bestseller" },
  { title: "Python for Data Science & AI", author: "Jose Portilla", tag: "DATA SCIENCE", rating: "4.7", students: "81,945", tone: "lime" },
  { title: "Digital Marketing: From Zero to Growth", author: "Amina Hadid", tag: "MARKETING", rating: "4.8", students: "19,624", tone: "purple" }
];

export function CourseCard({ course, index = 0 }: { course: Course; index?: number }) {
  return <Link href="/learn" className="course-card">
    <div className={`course-visual ${course.tone}`}>
      <span className="visual-orb orb-one"/><span className="visual-orb orb-two"/>
      <span className="visual-code">{index === 1 ? "Figma" : index === 2 ? "Py" : index === 3 ? "GO" : "&lt;/&gt;"}</span>
      {course.badge && <span className="badge">{course.badge}</span>}
      <span className="play"><PlayCircle size={24}/></span>
    </div>
    <div className="course-copy">
      <p className="course-tag">{course.tag}</p>
      <h3>{course.title}</h3>
      <p className="muted">{course.author}</p>
      <p className="rating"><Star size={14} fill="currentColor"/> {course.rating} <span>({course.students})</span></p>
      <strong>$12.99 <del>$74.99</del></strong>
    </div>
  </Link>;
}
