
import React from "react";

const sections = [
  "Academic Qualifications",
  "Professional Experience",
  "Certificates and Training",
  "Research Grants",
  "Awards and Recognition",
  "Publications",
  "Research Projects",
  "PhD and MSc Supervision",
  "Conferences and Presentations"
];

export default function App() {
  return (
    <div style={{
      fontFamily: "Arial, sans-serif",
      color: "#183047",
      margin: 0
    }}>
      <header style={{
        background: "#102C46",
        color: "white",
        padding: "45px 8%"
      }}>
        <h1>MEGBAR WONDIE BIRHAN, PhD</h1>
        <h2>Academic and Research Portfolio</h2>
        <p>
          Associate Professor of Atmospheric Physics |
          Researcher | Project Leader
        </p>
        <p>
          Debre Markos University, Ethiopia
        </p>
        <button onClick={() =>
          document.getElementById("cv").scrollIntoView({
            behavior: "smooth"
          })
        }>
          Explore My Portfolio
        </button>
      </header>

      <nav style={{
        padding: "18px 8%",
        background: "#f1f5f9"
      }}>
        <a href="#about">About</a> &nbsp; | &nbsp;
        <a href="#cv">CV</a> &nbsp; | &nbsp;
        <a href="#academic">Academic Profile</a> &nbsp; | &nbsp;
        <a href="#research">Research</a>
      </nav>

      <main style={{ padding: "35px 8%" }}>
        <section id="about">
          <h2>About Me</h2>
          <p>
            I am an Associate Professor of Atmospheric Physics
            with research interests in atmospheric science,
            climate change, weather radar, drought prediction,
            remote sensing and artificial intelligence.
          </p>
        </section>

        <section id="cv">
          <h2>Academic CV</h2>
          <p>
            Access my academic qualifications, professional
            experience, research achievements and publications.
          </p>
          <p>My downloadable academic CV will be available here.</p>
        </section>

        <section id="academic">
          <h2>Academic and Professional Profile</h2>
          {sections.slice(0, 3).map(item => (
            <div key={item}>
              <h3>{item}</h3>
              <p>Academic information will be displayed here.</p>
            </div>
          ))}
        </section>

        <section id="research">
          <h2>Research and Achievements</h2>
          {sections.slice(3).map(item => (
            <div key={item}>
              <h3>{item}</h3>
              <p>Research information and supporting documents
                will be displayed here.</p>
            </div>
          ))}
        </section>
      </main>

      <footer style={{
        background: "#102C46",
        color: "white",
        padding: "25px 8%",
        textAlign: "center"
      }}>
        <p>© {new Date().getFullYear()} Megbar Wondie Birhan</p>
        <p>Academic Portfolio | Debre Markos University</p>
      </footer>
    </div>
  );
}
