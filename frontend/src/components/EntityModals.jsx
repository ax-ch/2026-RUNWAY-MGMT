import React, { useState } from "react";
import { X } from "lucide-react";

export function AngelModal({ initial, onClose, onSave }) {
  const [name, setName] = useState(initial?.name || "");
  const [status, setStatus] = useState(initial?.status || "Ready");
  const [experienceYears, setExperienceYears] = useState(initial?.experience_years ?? 3);
  const [wingsQualified, setWingsQualified] = useState(initial?.wings_qualified ?? true);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      name: name.trim(),
      status,
      experience_years: Number(experienceYears),
      wings_qualified: wingsQualified,
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>{initial ? "Edit Angel Profile" : "Add New Angel"}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Angel Name</label>
              <input className="input" required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Taylor Hill" />
            </div>
            <div className="form-group">
              <label>Backstage Status</label>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Ready">Ready</option>
                <option value="Dressing">Dressing</option>
                <option value="On Runway">On Runway</option>
                <option value="Finished">Finished</option>
              </select>
            </div>
            <div className="form-group">
              <label>Experience (Years)</label>
              <input className="input" type="number" min="0" value={experienceYears} onChange={(e) => setExperienceYears(e.target.value)} />
            </div>
            <label className="role-radio">
              <input type="checkbox" checked={wingsQualified} onChange={(e) => setWingsQualified(e.target.checked)} />
              Certified for Heavy Structural Wings (&gt;15 lbs)
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{initial ? "Save Changes" : "Add Angel"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function WingsModal({ initial, onClose, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [themeCollection, setThemeCollection] = useState(initial?.theme_collection || "Gilded Angels");
  const [weightLbs, setWeightLbs] = useState(initial?.weight_lbs ?? 18);
  const [isAssigned, setIsAssigned] = useState(initial?.is_assigned ?? false);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      title: title.trim(),
      theme_collection: themeCollection.trim(),
      weight_lbs: Number(weightLbs),
      is_assigned: isAssigned,
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>{initial ? "Edit Wings Entry" : "Add New Wings Set"}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Wing Name</label>
              <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Swarovski Crystal Peacock" />
            </div>
            <div className="form-group">
              <label>Theme Collection</label>
              <input className="input" required value={themeCollection} onChange={(e) => setThemeCollection(e.target.value)} placeholder="e.g. Gilded Angels" />
            </div>
            <div className="form-group">
              <label>Weight (lbs)</label>
              <input className="input" type="number" step="0.5" min="1" required value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} />
            </div>
            <label className="role-radio">
              <input type="checkbox" checked={isAssigned} onChange={(e) => setIsAssigned(e.target.checked)} />
              Currently In Use / Assigned
            </label>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{initial ? "Save Changes" : "Add Wings"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function SegmentModal({ initial, onClose, onSave }) {
  const [title, setTitle] = useState(initial?.title || "");
  const [musicalArtist, setMusicalArtist] = useState(initial?.musical_artist || "");
  const [orderSequence, setOrderSequence] = useState(initial?.order_sequence ?? 1);
  const [status, setStatus] = useState(initial?.status || "Upcoming");

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      title: title.trim(),
      musical_artist: musicalArtist.trim(),
      order_sequence: Number(orderSequence),
      status,
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>{initial ? "Edit Runway Segment" : "Add New Segment"}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Segment / Act Name</label>
              <input className="input" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Act V - Celestial" />
            </div>
            <div className="form-group">
              <label>Musical Guest</label>
              <input className="input" required value={musicalArtist} onChange={(e) => setMusicalArtist(e.target.value)} placeholder="e.g. Sabrina Carpenter" />
            </div>
            <div className="form-group">
              <label>Show Sequence Order</label>
              <input className="input" type="number" min="1" required value={orderSequence} onChange={(e) => setOrderSequence(e.target.value)} />
            </div>
            <div className="form-group">
              <label>Segment Status</label>
              <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="Upcoming">Upcoming</option>
                <option value="Live">Live</option>
                <option value="Done">Done</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{initial ? "Save Changes" : "Add Segment"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function CueModal({ initial, angels, wings, segments, onClose, onSave }) {
  const [segmentId, setSegmentId] = useState(initial?.segment_id || segments[0]?.id || "");
  const [angelId, setAngelId] = useState(initial?.angel_id || angels[0]?.id || "");
  const [wingsId, setWingsId] = useState(initial?.wings_id ?? "");
  const [walkOrder, setWalkOrder] = useState(initial?.walk_order ?? 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      segment_id: Number(segmentId),
      angel_id: Number(angelId),
      wings_id: wingsId === "" ? null : Number(wingsId),
      walk_order: Number(walkOrder),
      walk_status: initial?.walk_status || "Queued",
    });
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-box">
        <div className="modal-header">
          <h3>{initial ? "Edit Runway Cue" : "Add New Runway Cue"}</h3>
          <button className="btn btn-secondary btn-sm" onClick={onClose}><X size={16} /></button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="form-group">
              <label>Runway Segment</label>
              <select className="select" value={segmentId} onChange={(e) => setSegmentId(e.target.value)}>
                {segments.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.status})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Angel (Model)</label>
              <select className="select" value={angelId} onChange={(e) => setAngelId(e.target.value)}>
                {angels.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.wings_qualified ? "Wing-Qualified" : "No Heavy Wings"})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Assigned Wings (Optional)</label>
              <select className="select" value={wingsId} onChange={(e) => setWingsId(e.target.value)}>
                <option value="">Wingless Look (No Wings)</option>
                {wings.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title} ({w.weight_lbs} lbs) {w.is_assigned ? "[In Use]" : "[Free]"}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Walk Order</label>
              <input className="input" type="number" min="1" required value={walkOrder} onChange={(e) => setWalkOrder(e.target.value)} />
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{initial ? "Save Cue" : "Create Cue"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
