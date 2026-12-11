import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  RotateCcw,
  Plus,
  Search,
  Rocket,
  Check,
  Pencil,
  Trash2,
  UserCheck,
  Feather,
  Calendar,
  LayoutList,
  LogOut,
  Users,
} from "lucide-react";
import { api } from "./api";
import LoginScreen from "./components/LoginScreen";
import DispatchModal from "./components/DispatchModal";
import ResetModal from "./components/ResetModal";
import TeamPage from "./components/TeamPage";
import { AngelModal, WingsModal, SegmentModal, CueModal } from "./components/EntityModals";

function badgeClass(status) {
  const key = String(status || "").toLowerCase().replace(/\s+/g, "-");
  return `badge badge-${key}`;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [showPublicTeam, setShowPublicTeam] = useState(false);
  const [activeTab, setActiveTab] = useState("cues"); // cues | angels | wings | segments

  const [angels, setAngels] = useState([]);
  const [wings, setWings] = useState([]);
  const [segments, setSegments] = useState([]);
  const [looks, setLooks] = useState([]);

  const [cueFilter, setCueFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [subFilter, setSubFilter] = useState("All");

  const [dispatchLook, setDispatchLook] = useState(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);

  const [angelModal, setAngelModal] = useState(null); // null | { mode: 'create'|'edit', item? }
  const [wingsModal, setWingsModal] = useState(null);
  const [segmentModal, setSegmentModal] = useState(null);
  const [cueModal, setCueModal] = useState(null);

  const [toast, setToast] = useState(null);

  const notify = (message, isError = false) => {
    setToast({ message, isError });
    setTimeout(() => setToast(null), 3400);
  };

  const loadAll = useCallback(async () => {
    try {
      const [a, w, s, l] = await Promise.all([
        api.getAngels(),
        api.getWings(),
        api.getSegments(),
        api.getLooks(),
      ]);
      setAngels(a);
      setWings(w);
      setSegments(s);
      setLooks(l);
    } catch (err) {
      notify(err.message, true);
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadAll();
    }
  }, [user, loadAll]);

  const liveSegment = useMemo(
    () => segments.find((s) => s.status === "Live") || segments[0],
    [segments]
  );

  const readyAngelsCount = useMemo(
    () => angels.filter((a) => a.status === "Ready" || a.status === "On Runway").length,
    [angels]
  );
  const wingsInUseCount = useMemo(
    () => wings.filter((w) => w.is_assigned).length,
    [wings]
  );

  const filteredLooks = useMemo(() => {
    return looks.filter((l) => {
      if (cueFilter !== "All" && l.walk_status !== cueFilter) return false;
      return true;
    });
  }, [looks, cueFilter]);

  const filteredAngels = useMemo(() => {
    return angels.filter((a) => {
      const matchSearch =
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(a.id).includes(searchQuery);
      if (!matchSearch) return false;
      if (subFilter === "Qualified") return a.wings_qualified;
      return true;
    });
  }, [angels, searchQuery, subFilter]);

  const filteredWings = useMemo(() => {
    return wings.filter((w) => {
      const matchSearch =
        w.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        w.theme_collection.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(w.id).includes(searchQuery);
      if (!matchSearch) return false;
      if (subFilter === "Free") return !w.is_assigned;
      if (subFilter === "In Use") return w.is_assigned;
      return true;
    });
  }, [wings, searchQuery, subFilter]);

  const filteredSegments = useMemo(() => {
    return segments.filter((s) => {
      const matchSearch =
        s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.musical_artist.toLowerCase().includes(searchQuery.toLowerCase()) ||
        String(s.id).includes(searchQuery);
      if (!matchSearch) return false;
      if (subFilter !== "All" && s.status !== subFilter) return false;
      return true;
    });
  }, [segments, searchQuery, subFilter]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchQuery("");
    setSubFilter("All");
  };

  const handleDispatchConfirm = async (lookId) => {
    try {
      const res = await api.dispatchLook(lookId);
      setDispatchLook(null);
      notify(res.message);
      await loadAll();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleCompleteWalk = async (lookId) => {
    try {
      const res = await api.completeLook(lookId);
      notify(res.message);
      await loadAll();
    } catch (err) {
      notify(err.message, true);
    }
  };

  const handleResetSession = async () => {
    setResetBusy(true);
    try {
      const res = await api.resetSession();
      setShowResetModal(false);
      notify(res.message);
      await loadAll();
    } catch (err) {
      notify(err.message, true);
    } finally {
      setResetBusy(false);
    }
  };

  if (!user) {
    if (showPublicTeam) {
      return (
        <div>
          <div className="vs-stripe-bar" />
          <div className="app-shell">
            <TeamPage onBack={() => setShowPublicTeam(false)} />
          </div>
        </div>
      );
    }
    return (
      <LoginScreen
        onAuthenticated={setUser}
        onShowTeam={() => setShowPublicTeam(true)}
      />
    );
  }

  return (
    <div>
      <div className="vs-stripe-bar" />
      <div className="app-shell">
        {/* Persistent Top Header */}
        <header className="top-header">
          <div className="top-inspired brand-serif">Victoria&apos;s Secret (inspired)</div>
          <div className="header-row">
            <div className="brand-title">
              <h1 className="brand-serif">Backstage Runway Management</h1>
            </div>

            <div className="header-actions">
              <span className="crew-pill">
                <UserCheck size={15} color="#a84b73" />
                {user.full_name} · {user.role}
              </span>
              <button className="btn btn-secondary btn-sm" onClick={() => setShowResetModal(true)}>
                <RotateCcw size={14} /> Reset Session
              </button>
              <button className="btn btn-secondary btn-sm" onClick={() => setUser(null)} title="Sign out">
                <LogOut size={14} />
              </button>
            </div>
          </div>
        </header>

        {/* Standalone Current Act Widget */}
        {liveSegment && (
          <div className="act-banner">
            <div>
              <strong>Current Act:</strong> {liveSegment.title} &nbsp;|&nbsp;{" "}
              <strong>Musical Guest:</strong>{" "}
              <span className="gold-text">{liveSegment.musical_artist}</span>
            </div>
            <span
              style={{
                color: "var(--status-live)",
                fontWeight: 700,
                fontSize: "0.85rem",
                letterSpacing: "0.06em",
                textTransform: "uppercase",
              }}
            >
              {liveSegment.status}
            </span>
          </div>
        )}

        {/* Navigation Tabs */}
        <nav className="nav-tabs">
          <button
            className={`tab-btn ${activeTab === "cues" ? "active" : ""}`}
            onClick={() => handleTabChange("cues")}
          >
            <LayoutList size={16} /> Live Cue Board
          </button>
          <button
            className={`tab-btn ${activeTab === "angels" ? "active" : ""}`}
            onClick={() => handleTabChange("angels")}
          >
            <UserCheck size={16} /> Angels
          </button>
          <button
            className={`tab-btn ${activeTab === "wings" ? "active" : ""}`}
            onClick={() => handleTabChange("wings")}
          >
            <Feather size={16} /> Wings
          </button>
          <button
            className={`tab-btn ${activeTab === "segments" ? "active" : ""}`}
            onClick={() => handleTabChange("segments")}
          >
            <Calendar size={16} /> Segments
          </button>
          <button
            className={`tab-btn ${activeTab === "team" ? "active" : ""}`}
            onClick={() => handleTabChange("team")}
          >
            <Users size={16} /> Our Team
          </button>
        </nav>

        {/* TAB 5: TEAM / MEMBER PROFILES (Assignment 12) */}
        {activeTab === "team" && <TeamPage />}

        {/* TAB 1: LIVE CUE BOARD (SCREEN 2) */}
        {activeTab === "cues" && (
          <section>
            <div className="toolbar">
              <button
                className="btn btn-primary"
                onClick={() => setCueModal({ mode: "create" })}
              >
                <Plus size={16} /> Add New Cue
              </button>
              <select
                className="select select-inline"
                value={cueFilter}
                onChange={(e) => setCueFilter(e.target.value)}
              >
                <option value="All">Filter: All Cues</option>
                <option value="Queued">Queued</option>
                <option value="Walking">Walking</option>
                <option value="Done">Done</option>
              </select>
            </div>

            <div className="cue-list">
              {filteredLooks.map((look) => (
                <div
                  key={look.id}
                  className={`cue-card ${look.walk_status === "Walking" ? "is-walking" : ""}`}
                >
                  <div className="cue-order">#{look.walk_order}</div>
                  <div>
                    <div style={{ fontWeight: 700 }}>{look.angel_name}</div>
                    <div className="cue-sub">
                      {look.segment_title} · Angel Status: {look.angel_status}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontWeight: 500, color: "var(--vs-blush)" }}>
                      {look.wings_title}
                    </div>
                    <div className="cue-sub">
                      {look.wings_id ? `${look.wings_weight_lbs} lbs` : "Wingless Look"}
                    </div>
                  </div>
                  <div>
                    <span className={badgeClass(look.walk_status)}>{look.walk_status}</span>
                  </div>
                  <div className="cue-actions">
                    {look.walk_status === "Walking" ? (
                      <button
                        className="btn btn-gold btn-sm"
                        onClick={() => handleCompleteWalk(look.id)}
                      >
                        <Check size={14} /> Complete Walk
                      </button>
                    ) : look.walk_status === "Queued" ? (
                      <button
                        className="btn btn-primary btn-sm"
                        onClick={() => setDispatchLook(look)}
                      >
                        <Rocket size={14} /> DISPATCH
                      </button>
                    ) : (
                      <span className="cue-sub">Completed</span>
                    )}
                    <button
                      className="btn btn-secondary btn-sm"
                      onClick={() => setCueModal({ mode: "edit", item: look })}
                      title="Edit Cue"
                    >
                      <Pencil size={13} />
                    </button>
                    {look.walk_status !== "Walking" && (
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={async () => {
                          try {
                            await api.deleteLook(look.id);
                            notify("Cue removed.");
                            loadAll();
                          } catch (err) {
                            notify(err.message, true);
                          }
                        }}
                        title="Delete Cue"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Angels Ready / Active</span>
                <span className="kpi-value">
                  {readyAngelsCount} / {angels.length}
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Wings in Use</span>
                <span className="kpi-value" style={{ color: "var(--vs-pink)" }}>
                  {wingsInUseCount} / {wings.length}
                </span>
              </div>
            </div>
          </section>
        )}

        {/* TAB 2: ANGELS ROSTER (SCREEN 5) */}
        {activeTab === "angels" && (
          <section>
            <div className="toolbar">
              <div className="toolbar-left">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    className="input"
                    placeholder="Search angels, ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select select-inline"
                  value={subFilter}
                  onChange={(e) => setSubFilter(e.target.value)}
                >
                  <option value="All">Filter: All Angels</option>
                  <option value="Qualified">Wings Qualified Only</option>
                </select>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setAngelModal({ mode: "create" })}
              >
                <Plus size={16} /> Add New Angel
              </button>
            </div>

            <div className="table-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Angel Name</th>
                    <th>Wings Qualified</th>
                    <th>Experience</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAngels.map((a) => (
                    <tr key={a.id}>
                      <td>{a.id}</td>
                      <td style={{ fontWeight: 600 }}>{a.name}</td>
                      <td>{a.wings_qualified ? "Yes (>15 lbs)" : "No (Light/Wingless)"}</td>
                      <td>{a.experience_years} yrs</td>
                      <td>
                        <span className={badgeClass(a.status)}>{a.status}</span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setAngelModal({ mode: "edit", item: a })}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={async () => {
                              try {
                                await api.deleteAngel(a.id);
                                notify(`Removed ${a.name}`);
                                loadAll();
                              } catch (err) {
                                notify(err.message, true);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 3: WINGS INVENTORY VAULT (SCREEN 4) */}
        {activeTab === "wings" && (
          <section>
            <div className="toolbar">
              <div className="toolbar-left">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    className="input"
                    placeholder="Search wings, themes, ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select select-inline"
                  value={subFilter}
                  onChange={(e) => setSubFilter(e.target.value)}
                >
                  <option value="All">Filter: All Wings</option>
                  <option value="Free">Free Only</option>
                  <option value="In Use">In Use Only</option>
                </select>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setWingsModal({ mode: "create" })}
              >
                <Plus size={16} /> Add New Entry
              </button>
            </div>

            <div className="table-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Wing Name</th>
                    <th>Theme Collection</th>
                    <th>Weight (lbs)</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWings.map((w) => (
                    <tr key={w.id}>
                      <td>{w.id}</td>
                      <td style={{ fontWeight: 600 }}>{w.title}</td>
                      <td style={{ color: "var(--vs-blush)" }}>{w.theme_collection}</td>
                      <td>{w.weight_lbs} lbs</td>
                      <td>
                        <span className={badgeClass(w.is_assigned ? "In Use" : "Free")}>
                          {w.is_assigned ? "In Use" : "Free"}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setWingsModal({ mode: "edit", item: w })}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={async () => {
                              try {
                                await api.deleteWings(w.id);
                                notify(`Removed ${w.title}`);
                                loadAll();
                              } catch (err) {
                                notify(err.message, true);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* TAB 4: RUNWAY SEGMENTS (SCREEN 6) */}
        {activeTab === "segments" && (
          <section>
            <div className="toolbar">
              <div className="toolbar-left">
                <div className="search-box">
                  <Search size={16} />
                  <input
                    className="input"
                    placeholder="Search segments, performers, ID..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <select
                  className="select select-inline"
                  value={subFilter}
                  onChange={(e) => setSubFilter(e.target.value)}
                >
                  <option value="All">Filter: All Segments</option>
                  <option value="Live">Live</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Done">Done</option>
                </select>
              </div>
              <button
                className="btn btn-primary"
                onClick={() => setSegmentModal({ mode: "create" })}
              >
                <Plus size={16} /> Add New Segment
              </button>
            </div>

            <div className="table-card">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Seq</th>
                    <th>Segment / Act Name</th>
                    <th>Musical Guest</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSegments.map((s) => (
                    <tr key={s.id}>
                      <td>{s.id}</td>
                      <td style={{ color: "var(--vs-gold)", fontWeight: 700 }}>#{s.order_sequence}</td>
                      <td style={{ fontWeight: 600 }}>{s.title}</td>
                      <td>{s.musical_artist}</td>
                      <td>
                        <span className={badgeClass(s.status)}>{s.status}</span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSegmentModal({ mode: "edit", item: s })}
                          >
                            Edit
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={async () => {
                              try {
                                await api.deleteSegment(s.id);
                                notify(`Removed ${s.title}`);
                                loadAll();
                              } catch (err) {
                                notify(err.message, true);
                              }
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>

      {/* MODALS */}
      {dispatchLook && (
        <DispatchModal
          look={dispatchLook}
          onClose={() => setDispatchLook(null)}
          onConfirm={handleDispatchConfirm}
        />
      )}

      {showResetModal && (
        <ResetModal
          onClose={() => setShowResetModal(false)}
          onConfirm={handleResetSession}
          busy={resetBusy}
        />
      )}

      {angelModal && (
        <AngelModal
          initial={angelModal.item}
          onClose={() => setAngelModal(null)}
          onSave={async (payload) => {
            try {
              if (angelModal.mode === "edit") {
                await api.updateAngel(angelModal.item.id, payload);
                notify("Angel updated.");
              } else {
                await api.createAngel(payload);
                notify("New Angel added.");
              }
              setAngelModal(null);
              loadAll();
            } catch (err) {
              notify(err.message, true);
            }
          }}
        />
      )}

      {wingsModal && (
        <WingsModal
          initial={wingsModal.item}
          onClose={() => setWingsModal(null)}
          onSave={async (payload) => {
            try {
              if (wingsModal.mode === "edit") {
                await api.updateWings(wingsModal.item.id, payload);
                notify("Wings entry updated.");
              } else {
                await api.createWings(payload);
                notify("New wings set added.");
              }
              setWingsModal(null);
              loadAll();
            } catch (err) {
              notify(err.message, true);
            }
          }}
        />
      )}

      {segmentModal && (
        <SegmentModal
          initial={segmentModal.item}
          onClose={() => setSegmentModal(null)}
          onSave={async (payload) => {
            try {
              if (segmentModal.mode === "edit") {
                await api.updateSegment(segmentModal.item.id, payload);
                notify("Segment updated.");
              } else {
                await api.createSegment(payload);
                notify("New segment scheduled.");
              }
              setSegmentModal(null);
              loadAll();
            } catch (err) {
              notify(err.message, true);
            }
          }}
        />
      )}

      {cueModal && (
        <CueModal
          initial={cueModal.item}
          angels={angels}
          wings={wings}
          segments={segments}
          onClose={() => setCueModal(null)}
          onSave={async (payload) => {
            try {
              if (cueModal.mode === "edit") {
                await api.updateLook(cueModal.item.id, payload);
                notify("Runway cue updated.");
              } else {
                await api.createLook(payload);
                notify("New runway cue created.");
              }
              setCueModal(null);
              loadAll();
            } catch (err) {
              notify(err.message, true);
            }
          }}
        />
      )}

      {toast && (
        <div className={`toast ${toast.isError ? "error" : ""}`}>{toast.message}</div>
      )}
    </div>
  );
}
