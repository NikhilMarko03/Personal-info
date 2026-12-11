import { MdArrowOutward, MdCopyright } from "react-icons/md";
import "./styles/Contact.css";

const Contact = () => {
  return (
    <div className="contact-section section-container" id="contact">
      <div className="contact-container">
        <h3>Contact</h3>
        <div className="contact-flex">
          <div className="contact-box">
            <h4>Creators & Studio</h4>
            <p>
              <a
                href="https://www.instagram.com/id.nikhil.0622?igsh=MTY1cWJyeHhyZjVwdA=="
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                Instagram · @id.nikhil.0622
              </a>
            </p>
            <p>
              <a
                href="https://www.instagram.com/trying_2206?igsh=aW9rZDkxaW8xN2pv"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                Instagram · @trying_2206
              </a>
            </p>
            <h4>Music</h4>
            <p>
              <a
                href="https://youtube.com/@nikhilmarko22?si=w4tf1Dn7_XQm8YBk"
                target="_blank"
                rel="noreferrer"
                data-cursor="disable"
              >
                YouTube · @Nikhil__music
              </a>
            </p>
          </div>
          <div className="contact-box">
            <h4>Social & Code</h4>
            <a
              href="https://github.com/NikhilMarko03"
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              GitHub · NikhilMarko03 <MdArrowOutward />
            </a>
            <a
              href="https://www.linkedin.com/in/nikhil-marko-609a421a6?utm_source=share_via&utm_content=profile&utm_medium=member_android"
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              LinkedIn · Nikhil Marko <MdArrowOutward />
            </a>
            <a
              href="https://openmodel-hub.ai.studio"
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Open Model Hub <MdArrowOutward />
            </a>
            <a
              href="https://pure-note-rosy.vercel.app"
              target="_blank"
              rel="noreferrer"
              data-cursor="disable"
              className="contact-social"
            >
              Pure Note <MdArrowOutward />
            </a>
          </div>
          <div className="contact-box">
            <h2>
              Designed and Developed <br /> by <span>Nikhil Marko</span>
            </h2>
            <h5>
              <MdCopyright /> 2026
            </h5>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
