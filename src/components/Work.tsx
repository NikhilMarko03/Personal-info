import "./styles/Work.css";
import WorkImage from "./WorkImage";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

const PROJECTS = [
  {
    title: "Open Model Hub",
    category: "AI & Model Discovery Platform",
    tools: "React, TypeScript, AI Studio, Modern Web",
    image: "/images/char-dev.jpg",
    link: "https://openmodel-hub.ai.studio",
  },
  {
    title: "Pure Note",
    category: "Minimalist Notes & Writing App",
    tools: "React, TypeScript, Vercel, Clean UI",
    image: "/images/char-poet.jpg",
    link: "https://pure-note-rosy.vercel.app",
  },
  {
    title: "Nikhil Music",
    category: "Original Songwriting & Music",
    tools: "Songwriting, Composition, Audio Production",
    image: "/images/char-music.jpg",
    link: "https://youtube.com/@nikhilmarko22?si=w4tf1Dn7_XQm8YBk",
  },
  {
    title: "Sketch & Poetry Studio",
    category: "Portrait Sketch Art & Original Verse",
    tools: "Pencil Art, Portrait Sketching, Poetry",
    image: "/images/char-sketch.jpg",
    link: "https://www.instagram.com/id.nikhil.0622?igsh=MTY1cWJyeHhyZjVwdA==",
  },
  {
    title: "GitHub Open Source",
    category: "Code Repositories & Experiments",
    tools: "TypeScript, Python, Three.js, Git",
    image: "/images/char-github.jpg",
    link: "https://github.com/NikhilMarko03",
  },
];

const Work = () => {
  useGSAP(() => {
  let translateX: number = 0;

  function setTranslateX() {
    const box = document.getElementsByClassName("work-box");
    const rectLeft = document
      .querySelector(".work-container")!
      .getBoundingClientRect().left;
    const rect = box[0].getBoundingClientRect();
    const parentWidth = box[0].parentElement!.getBoundingClientRect().width;
    let padding: number =
      parseInt(window.getComputedStyle(box[0]).padding) / 2;
    translateX = rect.width * box.length - (rectLeft + parentWidth) + padding;
  }

  setTranslateX();

  let timeline = gsap.timeline({
    scrollTrigger: {
      trigger: ".work-section",
      start: "top top",
      end: `+=${translateX}`, // Use actual scroll width
      scrub: true,
      pin: true,
      id: "work",
    },
  });

  timeline.to(".work-flex", {
    x: -translateX,
    ease: "none",
  });

  // Clean up (optional, good practice)
  return () => {
    timeline.kill();
    ScrollTrigger.getById("work")?.kill();
  };
}, []);
  return (
    <div className="work-section" id="work">
      <div className="work-container section-container">
        <h2>
          My <span>Work</span>
        </h2>
        <div className="work-flex">
          {PROJECTS.map((project, index) => (
            <div className="work-box" key={project.title}>
              <div className="work-info">
                <div className="work-title">
                  <h3>0{index + 1}</h3>

                  <div>
                    <h4>{project.title}</h4>
                    <p>{project.category}</p>
                  </div>
                </div>
                <h4>Tools and features</h4>
                <p>{project.tools}</p>
              </div>
              <WorkImage
                image={project.image}
                alt={project.title}
                link={project.link}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Work;
