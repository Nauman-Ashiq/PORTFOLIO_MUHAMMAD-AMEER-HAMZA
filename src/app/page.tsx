"use client";
import Image from "next/image";

import dynamic from "next/dynamic";
import Header from "../components/Header";
import { MagneticLink } from "../components/MotionProvider";
import ProjectStory from "../components/ProjectStory";
import ProjectGallery from "../components/ProjectGallery";
import { VelocityMarquee } from "../components/VelocityType";

const Scene = dynamic(() => import("../components/Scene"), {
  ssr: false,
  loading: () => <div className="sceneFallback" />,
});
const awards = [
  {
    name: "Employee Appreciation",
    date: "2024 · Soft Image Factory",
    img: "award-4.jpg",
  },
  {
    name: "Design Management Head",
    date: "IRC 2025 · University of Chenab",
    img: "award-5.jpg",
  },
  { name: "Head Designer", date: "GMDRC · 2022", img: "award-3.jpg" },
  {
    name: "Certificate of Appreciation",
    date: "Superior University · 2023",
    img: "award-2.jpg",
  },
];
export default function Home() {
  return (
    <>
      <Header />
      <main>
        <section id="home" className="hero">
          <div className="heroGlow" />
          <div className="heroContent">
            <div className="eyebrow">
              <i /> AVAILABLE FOR PROJECTS
            </div>
            <h1>
              Designing
              <br />
              the <em>built</em>
              <br />
              experience<span className="dot">.</span>
            </h1>
            <p>
              Architectural design, exhibition production &amp; 3D visualization
              by Ameer Hamza.
            </p>
            <div className="actions">
              <MagneticLink className="primary" href="#work">
                Explore work <span>↗</span>
              </MagneticLink>
              <MagneticLink className="secondary" href="#about">
                About me <span>↓</span>
              </MagneticLink>
            </div>
          </div>
          <div className="heroVisual">
            <Scene />
            <div className="visualLabel">
              <span className="cross">＋</span> PARAMETRIC STUDY <b> / 01</b>
            </div>
          </div>
          <div className="heroBottom">
            <span>
              <i /> RIYADH, SAUDI ARABIA
            </span>
            <a href="#work">
              SCROLL TO EXPLORE <b>↓</b>
            </a>
            <span>PORTFOLIO / 2025</span>
          </div>
        </section>
        <ProjectGallery />
        <VelocityMarquee />
        <div id="process">
          <ProjectStory />
        </div>
        <section id="about" className="section about">
          <div className="kicker">03 / PROFILE</div>
          <div className="aboutGrid">
            <h2>
              From concept
              <br />
              to <em>construction.</em>
            </h2>
            <div>
              <p>
                I’m Ameer Hamza, a Riyadh-based design and production
                professional working across technical drafting, exhibition
                fabrication and architectural visualization.
              </p>
              <p>
                My experience spans CAD documentation, CNC preparation,
                production coordination and planning for built environments.
              </p>
              <a
                className="textLink"
                href="/media/cv.pdf"
                target="_blank"
                rel="noreferrer"
              >
                View CV ↗
              </a>
            </div>
          </div>
        </section>
        <section id="experience" className="section">
          <div className="kicker">04 / EXPERIENCE</div>
          <h2>
            Practice &amp; recognition<span>.</span>
          </h2>
          <div className="timeline">
            {[
              [
                "2025 — Present",
                "Planning Department",
                "Must Bee Exhibition & Events · Riyadh",
              ],
              [
                "2022 — 2025",
                "Technical Draftsman & Production Director",
                "Must Bee Exhibition & Advertising · Riyadh",
              ],
              [
                "2022",
                "Draftsman",
                "Saudi Lebanese Factory Architectural Wood · Riyadh",
              ],
              [
                "2020 — 2021",
                "CAD Operator",
                "Mahr Construction Company · Islamabad",
              ],
            ].map(([date, title, place]) => (
              <div className="timelineRow" key={title}>
                <small>{date}</small>
                <div>
                  <h3>{title}</h3>
                  <p>{place}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="awards">
            {awards.map((a) => (
              <a
                key={a.name}
                href={"/media/" + a.img}
                target="_blank"
                rel="noreferrer"
              >
                <Image
                  width={1500}
                  height={1000}
                  sizes="(max-width: 800px) 45vw, 25vw"
                  src={"/media/" + a.img}
                  alt=""
                  loading="lazy"
                />
                <div>
                  <h3>{a.name}</h3>
                  <small>{a.date}</small>
                </div>
              </a>
            ))}
          </div>
        </section>
        <section id="contact" className="section contact">
          <div className="kicker">05 / CONTACT</div>
          <h2>
            Have a project in mind<span>?</span>
          </h2>
          <MagneticLink
            className="primary"
            href="mailto:Hamzaashiq22@gmail.com"
          >
            Email Ameer ↗
          </MagneticLink>
          <p>
            <a href="tel:+966580919407">+966 58 091 9407</a> · Riyadh, Saudi
            Arabia
          </p>
        </section>
      </main>
      <footer>
        © Ameer Hamza <a href="#home">Back to top ↑</a>
      </footer>
    </>
  );
}
