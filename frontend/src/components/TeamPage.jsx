import React from "react";
import { ArrowLeft } from "lucide-react";

const MEMBERS = [
  { name: "A", nim: "p", photo: "" },
  { name: "B", nim: "q", photo: "" },
  { name: "C", nim: "r", photo: "" },
  { name: "D", nim: "s", photo: "" },
];

const GROUP_NAME = "Group 7";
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
          </article>
        ))}
      </div>
    </section>
  );
}
