import { Link } from 'react-router-dom';
import { TEAM_MEMBERS } from '../config/siteConfig';

export function TeamPage() {
  return (
    <div className="container stack-lg">
      <section className="page-hero">
        <div className="page-hero-copy">
          <span className="eyebrow">Leadership &amp; Educators</span>
          <h1 className="serif-heading">
            Meet the <span className="aqua-text">POGI Academy</span> Team
          </h1>
          <p className="lead">
            Our licensed Registered Nurses, IELTS instructors, and global licensing &amp; travel
            advisors bring real bedside expertise and proven international relocation guidance.
          </p>
        </div>
        <div className="page-hero-media">
          <img
            src="/images/pathway-exam.svg"
            alt="POGI Academy nursing education and mentorship"
          />
        </div>
      </section>

      <section className="team-bio-grid" aria-label="Team members and biographies">
        {TEAM_MEMBERS.map((member) => (
          <article key={member.id} className="card team-bio-card">
            <div className="team-bio-photo-wrap">
              <img src={member.photo} alt={member.name} className="team-photo" />
            </div>
            <div className="team-bio-content stack-sm">
              <div>
                <div className="team-creds">{member.credentials}</div>
                <h2>{member.name}</h2>
                <div className="team-role">{member.role}</div>
              </div>
              <span className="tag" style={{ alignSelf: 'flex-start' }}>
                {member.specialty}
              </span>
              <p className="team-bio">{member.bio}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="card cta-banner cta-rich">
        <div>
          <h2>Ready to prepare with our team?</h2>
          <p>
            Enroll in a paid NCLEX-RN subscription plan or book a consultation for IELTS, nursing
            board registration, visas, or travel.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/enroll" className="btn btn-gold btn-lg">
            View NCLEX-RN Plans
          </Link>
          <Link to="/services" className="btn btn-outline-light btn-lg">
            Explore Services
          </Link>
        </div>
      </section>
    </div>
  );
}
