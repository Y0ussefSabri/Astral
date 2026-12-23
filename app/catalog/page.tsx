import Link from "next/link";
import { Filter, Search } from "lucide-react";
import Nav from "@/components/Nav";
import { CourseCard, courses } from "@/components/CourseCard";

export default function Catalog() {
  return <><Nav/><main className="catalog shell"><p className="eyebrow dark">COURSE LIBRARY</p><h1>Find your next skill.</h1><div className="catalog-tools"><label className="catalog-search"><Search size={18}/><input placeholder="Search 15,000+ courses"/></label><button className="filter"><Filter size={17}/> Filters</button></div><div className="catalog-layout"><aside><b>Topics</b>{["Development", "Design", "Business", "Marketing", "IT & Software", "Personal Development"].map((x, i)=><label key={x}><input type="checkbox" defaultChecked={i===0}/>{x}</label>)}<hr/><b>Level</b><label><input type="checkbox"/> Beginner</label><label><input type="checkbox"/> Intermediate</label><label><input type="checkbox"/> Advanced</label></aside><section><div className="results-heading"><b>12,645 courses</b><span>Sort by <select defaultValue="popular"><option value="popular">Most popular</option><option>Newest</option><option>Highest rated</option></select></span></div><div className="course-grid catalog-grid">{[...courses, ...courses, ...courses].map((c,i)=><CourseCard course={c} index={i%4} key={c.title+i}/>)}</div></section></div></main><footer><div className="shell"><span className="brand"><span className="brand-star">✦</span> astral</span><p>Learn without limits.</p><Link href="/">Home</Link></div></footer></>;
}
