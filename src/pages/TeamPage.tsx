import { Link } from 'react-router-dom';
import { TEAM_MEMBERS } from '../config/siteConfig';

export function TeamPage() {
  return (
    <div className="container stack-lg">
      <div className="page-head">
        <span className="eyebrow">Leadership & Educators</span>
        <h1>Meet the POGI Academy Team</h1>
        <p className="muted">
          Our educators, licensed nurses, and global mobility advisors combine bedside clinical
          excellence with hands-on international licensure and travel guidance.
        </p>
      </div>

      <section className="team-grid" aria-label="Team members and biographies">
        {TEAM_MEMBERS.map((member) => (
          <article key={member.id} className="card team-card stack-sm">
            <div className="team-card-head">
              <div className="team-avatar" aria-hidden="true">
                {member.initials}
              </div>
              <div>
                <h2>{member.name}</h2>
                <div className="team-creds">{member.credentials}</div>
                <div className="team-role">{member.role}</div>
              </div>
            </div>
            <span className="tag">{member.specialty}</span>
            <p className="team-bio">{member.bio}</p>
          </article>
        ))}
      </section>

      <section className="card cta-banner">
        <div>
          <h2>Ready to work with our team?</h2>
          <p className="muted">
            Enroll in a paid NCLEX-RN subscription plan or book a consultation for IELTS, nursing
            board registration, visas, or travel.
          </p>
        </div>
        <div className="hero-actions">
          <Link to="/enroll" className="btn btn-primary">
            View NCLEX-RN Plans
          </Link>
          <Link to="/services" className="btn btn-secondary">
            Explore Services
          </Link>
        </div>
      </section>
    </div>
  );
}
