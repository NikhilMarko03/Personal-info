import "./styles/Career.css";

const Career = () => {
  return (
    <div className="career-section section-container">
      <div className="career-container">
        <h2>
          My journey <span>&</span>
          <br /> craft
        </h2>
        <div className="career-info">
          <div className="career-timeline">
            <div className="career-dot"></div>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>MSc Computer Science</h4>
                <h5>Postgraduate Degree</h5>
              </div>
              <h3>MSc CS</h3>
            </div>
            <p>
              Completed my Master of Science in Computer Science, building a
              strong foundation in software engineering, algorithms, and modern
              web systems.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Web & AI Product Builder</h4>
                <h5>Open Model Hub & Pure Note</h5>
              </div>
              <h3>SHIPPED</h3>
            </div>
            <p>
              Designed and launched live web products including Open Model Hub
              and Pure Note, combining clean UI with practical utility.
            </p>
          </div>
          <div className="career-info-box">
            <div className="career-info-in">
              <div className="career-role">
                <h4>Sketch Artist, Poet & Songwriter</h4>
                <h5>@id.nikhil.0622 · @Nikhil__music</h5>
              </div>
              <h3>NOW</h3>
            </div>
            <p>
              Creating original portrait sketches, poetry, and music on
              Instagram and YouTube while engineering interactive digital
              experiences.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Career;
