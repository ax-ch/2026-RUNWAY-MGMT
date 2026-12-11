import React from "react";
import { ArrowLeft } from "lucide-react";

// ✏️ EDIT THIS LIST with your real group members.
// For photos: put images in frontend/public/team/ (e.g. public/team/andi.jpg)
// and set photo: "/team/andi.jpg". Leave photo empty to show initials instead.
const MEMBERS = [
  { name: "Amalina Mukhsis", nim: "103012340448", role: "Project Lead & Backend", photo: "" },
  { name: "Muhammad Rayhan Zaky", nim: "103012440016", role: "Frontend Developer", photo: "" },
  { name: "Axella Negyacahya Hartono", nim: "103012440018", role: "UI/UX Designer", photo: "" },
  { name: "Anita Wahyuningsih Mardiana", nim: "103012440022", role: "Cloud Deployment", photo: "" },
];

const GROUP_NAME = "Group X";
const COURSE = "Cloud and Distributed Computing";

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
}

export default function TeamPage({ onBack }) {
  return (
    <section className="team-page">
      {onBack && (
        <button className="btn btn-secondary btn-sm team-back" onClick={onBack}>
          <ArrowLeft size={14} /> Back to login
        </button>
      )}

      <div className="team-intro">
        <h2 className="brand-serif">The crew behind the runway</h2>
        <p>
          {GROUP_NAME} · {COURSE}
        </p>
      </div>

      <div className="team-grid">
        {MEMBERS.map((m) => (
          <article className="team-card" key={m.nim}>
            {m.photo ? (
              <img className="team-avatar" src={m.photo} alt={m.name} />
            ) : (
              <div className="team-avatar team-initials" aria-hidden="true">
                {initials(m.name)}
              </div>
            )}
            <h3 className="team-name">{m.name}</h3>
            <p className="team-nim">{m.nim}</p>
            <p className="team-role">{m.role}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
