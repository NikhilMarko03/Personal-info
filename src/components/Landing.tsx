import { PropsWithChildren } from "react";
import "./styles/Landing.css";

const Landing = ({ children }: PropsWithChildren) => {
  return (
    <>
      <div className="landing-section" id="landingDiv">
        <div className="landing-container">
          <div className="landing-intro">
            <h2>Hello! I'm</h2>
            <h1>
              NIKHIL
              <br />
              <span>MARKO</span>
            </h1>
          </div>
          <div className="landing-info">
            <h3>MSc CS & Creative</h3>
            <h2 className="landing-info-h2">
              <div className="landing-h2-1">Poet</div>
              <div className="landing-h2-2">Artist</div>
            </h2>
            <h2>
              <div className="landing-h2-info">Developer</div>
              <div className="landing-h2-info-1">Songwriter</div>
            </h2>
          </div>
        </div>
        {children}
      </div>
    </>
  );
};

export default Landing;
