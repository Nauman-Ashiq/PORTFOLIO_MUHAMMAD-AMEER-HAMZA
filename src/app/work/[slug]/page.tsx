import Image from "next/image";
import { notFound } from "next/navigation";
import { projects } from "../../../lib/projects";
import { CurtainLink } from "../../../components/MotionProvider";
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  return { title: p ? p.title + " | Ameer Hamza" : "Project not found" };
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();
  const p = projects[index],
    next = projects[(index + 1) % projects.length];
  return (
    <main className="caseStudy">
      <div className="caseNav">
        <CurtainLink href="/" className="textLink">
          ← Portfolio
        </CurtainLink>
        <span>AMEER HAMZA / PROJECT FILE</span>
      </div>
      <div className="kicker">{p.type}</div>
      <h1>
        {p.title}
        <span>.</span>
      </h1>
      <Image
        width={1500}
        height={1000}
        sizes="100vw"
        className="caseImage"
        src={"/media/" + p.image}
        alt={p.title + " portfolio presentation"}
      />
      <div className="caseDescription">
        <div className="kicker">PROJECT OVERVIEW</div>
        <p>{p.detail}</p>
      </div>
      <CurtainLink href={"/work/" + next.slug} className="primary">
        Next project ↗
      </CurtainLink>
    </main>
  );
}
