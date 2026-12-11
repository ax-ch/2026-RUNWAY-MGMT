const STORAGE_KEY = "vs_runway_db_v1";
const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const INITIAL_DATA = {
  angels: {
    101: { id: 101, name: "Barbara Palvin", status: "On Runway", experience_years: 10, wings_qualified: true },
    102: { id: 102, name: "Gigi Hadid", status: "Ready", experience_years: 8, wings_qualified: true },
    103: { id: 103, name: "Adriana Lima", status: "Dressing", experience_years: 18, wings_qualified: true },
    104: { id: 104, name: "Yasmin Wijnaldum", status: "Ready", experience_years: 4, wings_qualified: false },
    105: { id: 105, name: "Candice Swanepoel", status: "Ready", experience_years: 14, wings_qualified: true },
    106: { id: 106, name: "Alessandra Ambrosio", status: "Ready", experience_years: 17, wings_qualified: true },
    107: { id: 107, name: "Behati Prinsloo", status: "Dressing", experience_years: 12, wings_qualified: true },
    108: { id: 108, name: "Bella Hadid", status: "Ready", experience_years: 6, wings_qualified: true },
    109: { id: 109, name: "Jasmine Tookes", status: "Ready", experience_years: 9, wings_qualified: true },
    110: { id: 110, name: "Taylor Hill", status: "Dressing", experience_years: 7, wings_qualified: true },
    111: { id: 111, name: "Josephine Skriver", status: "Ready", experience_years: 8, wings_qualified: true },
    112: { id: 112, name: "Alex Consani", status: "Ready", experience_years: 2, wings_qualified: false },
    113: { id: 113, name: "Romee Strijd", status: "Ready", experience_years: 7, wings_qualified: true },
  },
  wings: {
    201: { id: 201, title: "Golden Archangel Wings", weight_lbs: 32.0, theme_collection: "Gilded Angels", is_assigned: true },
    202: { id: 202, title: "Feathered Butterfly", weight_lbs: 14.0, theme_collection: "Gilded Angels", is_assigned: false },
    203: { id: 203, title: "Crystal Seraphim", weight_lbs: 18.0, theme_collection: "Ice Palace", is_assigned: false },
    204: { id: 204, title: "Crimson Velvet Plume", weight_lbs: 18.0, theme_collection: "Moulin Rouge", is_assigned: false },
  },
  segments: {
    301: { id: 301, title: "Act I - Gilded Angels", musical_artist: "Cher", order_sequence: 1, status: "Live" },
    302: { id: 302, title: "Act II - Pink Mirage", musical_artist: "Lisa", order_sequence: 2, status: "Upcoming" },
    303: { id: 303, title: "Act III - Midnight Velvet", musical_artist: "Tyla", order_sequence: 3, status: "Upcoming" },
    304: { id: 304, title: "Act IV - Heavenly Finale", musical_artist: "Full Cast", order_sequence: 4, status: "Upcoming" },
  },
  looks: {
    501: { id: 501, segment_id: 301, angel_id: 101, wings_id: 201, walk_order: 1, walk_status: "Walking" },
    502: { id: 502, segment_id: 301, angel_id: 102, wings_id: 203, walk_order: 2, walk_status: "Queued" },
    503: { id: 503, segment_id: 301, angel_id: 103, wings_id: 202, walk_order: 3, walk_status: "Queued" },
    504: { id: 504, segment_id: 302, angel_id: 104, wings_id: null, walk_order: 1, walk_status: "Queued" },
  },
  crew: {
    "director-sarah": {
      crew_id: "director-sarah",
      full_name: "Director Sarah",
      crew_email: "sarah@vsrunway.com",
      role: "Show Director",
      passcode: "runway26",
    },
    "stylist-mia": {
      crew_id: "stylist-mia",
      full_name: "Stylist Mia",
      crew_email: "mia@vsrunway.com",
      role: "Wardrobe Stylist",
      passcode: "runway26",
    },
  },
};

let memoryDb = null;

function cloneInitial() {
  return JSON.parse(JSON.stringify(INITIAL_DATA));
}

function loadDb() {
  if (memoryDb) return memoryDb;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      memoryDb = JSON.parse(raw);
      return memoryDb;
    }
  } catch {
    // localStorage unavailable; fall through to in-memory copy
  }
  memoryDb = cloneInitial();
  saveDb(memoryDb);
  return memoryDb;
}

function saveDb(db) {
  memoryDb = db;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota/privacy mode errors
  }
}

function nextId(collection, defaultStart) {
  const keys = Object.keys(collection).map(Number).filter((n) => !Number.isNaN(n));
  return keys.length === 0 ? defaultStart + 1 : Math.max(...keys) + 1;
}

function enrichLook(db, look) {
  const angel = db.angels[look.angel_id];
  const segment = db.segments[look.segment_id];
  const wings = look.wings_id ? db.wings[look.wings_id] : null;
  return {
    ...look,
    angel_name: angel ? angel.name : "Unknown Angel",
    angel_status: angel ? angel.status : "Unknown",
    angel_wings_qualified: angel ? Boolean(angel.wings_qualified) : false,
    segment_title: segment ? segment.title : "Unknown Segment",
    segment_status: segment ? segment.status : "Unknown",
    wings_title: wings ? wings.title : "Wingless Look",
    wings_weight_lbs: wings ? wings.weight_lbs : 0.0,
    wings_assigned: wings ? Boolean(wings.is_assigned) : false,
  };
}

function evaluateDispatchChecks(db, look) {
  const segment = db.segments[look.segment_id];
  const angel = db.angels[look.angel_id];
  const wings = look.wings_id ? db.wings[look.wings_id] : null;

  const segmentOk = Boolean(segment && segment.status === "Live");
  const wingsOk = wings === null ? true : !wings.is_assigned;
  const angelOk = Boolean(angel) && (wings === null ? true : Boolean(angel.wings_qualified));

  const checks = [
    {
      key: "segment_live",
      label: `Act Status: ${segment ? segment.title : "Unknown"} is currently LIVE.`,
      passed: segmentOk,
    },
    {
      key: "wings_free",
      label: wings
        ? `Wings Availability: ${wings.title} (${wings.weight_lbs} lbs) is FREE (Not assigned to another active walk).`
        : "Wings Availability: Wingless look (No wings required).",
      passed: wingsOk,
    },
    {
      key: "angel_qualified",
      label: wings
        ? `Angel Certification: ${angel ? angel.name : "Unknown"} holds wings_qualified == True.`
        : `Angel Certification: ${angel ? angel.name : "Unknown"} cleared for wingless look.`,
      passed: angelOk,
    },
  ];

  return {
    can_dispatch: segmentOk && wingsOk && angelOk && look.walk_status === "Queued",
    checks,
  };
}

function requireItem(collection, id, notFoundMessage) {
  const item = collection[id];
  if (!item) throw new Error(notFoundMessage);
  return item;
}

export const mockApi = {
  // Auth
  login: async (payload) => {
    const db = loadDb();
    const identifier = String(payload.crew_id || "").trim().toLowerCase();
    const passcode = String(payload.passcode || "");
    if (!identifier || !passcode) {
      throw new Error("Crew ID and passcode are required.");
    }

    let user = db.crew[identifier];
    if (!user) {
      user = Object.values(db.crew).find(
        (u) => u.crew_email.toLowerCase() === identifier
      );
    }

    if (!user || user.passcode !== passcode) {
      throw new Error("Invalid Crew ID or passcode.");
    }

    if (payload.role && user.role !== payload.role) {
      throw new Error(`Role mismatch: ${user.full_name} is registered as ${user.role}.`);
    }

    return {
      crew_id: user.crew_id,
      full_name: user.full_name,
      role: user.role,
    };
  },

  register: async (payload) => {
    const db = loadDb();
    const fullName = String(payload.full_name || "").trim();
    const crewEmail = String(payload.crew_email || "").trim().toLowerCase();
    const passcode = String(payload.passcode || "");
    const role = payload.role || "Wardrobe Stylist";

    if (!fullName) {
      throw new Error("Full name is required.");
    }
    if (!EMAIL_REGEX.test(crewEmail)) {
      throw new Error("Please enter a valid email address containing '@' and a domain.");
    }
    if (passcode.length < 8) {
      throw new Error("Passcode must be at least 8 characters long.");
    }

    const crewId = fullName.toLowerCase().replace(/\s+/g, "-");
    if (
      db.crew[crewId] ||
      Object.values(db.crew).some((u) => u.crew_email.toLowerCase() === crewEmail)
    ) {
      throw new Error("Crew profile already exists.");
    }

    const record = {
      crew_id: crewId,
      full_name: fullName,
      crew_email: crewEmail,
      role,
      passcode,
    };
    db.crew[crewId] = record;
    saveDb(db);

    return {
      crew_id: record.crew_id,
      full_name: record.full_name,
      role: record.role,
    };
  },

  // Angels
  getAngels: async () => {
    const db = loadDb();
    return Object.values(db.angels).sort((a, b) => a.id - b.id);
  },

  createAngel: async (payload) => {
    const db = loadDb();
    const id = nextId(db.angels, 100);
    const angel = {
      id,
      status: "Ready",
      experience_years: 1,
      wings_qualified: false,
      ...payload,
    };
    db.angels[id] = angel;
    saveDb(db);
    return angel;
  },

  updateAngel: async (id, payload) => {
    const db = loadDb();
    const angel = requireItem(db.angels, id, "Angel not found");
    Object.assign(angel, payload);
    saveDb(db);
    return angel;
  },

  deleteAngel: async (id) => {
    const db = loadDb();
    const angel = requireItem(db.angels, id, "Angel not found");
    const assigned = Object.values(db.looks).some(
      (look) => look.angel_id === Number(id) && look.walk_status !== "Done"
    );
    if (assigned) {
      throw new Error("Cannot delete angel assigned to an active or queued runway cue.");
    }
    delete db.angels[id];
    saveDb(db);
    return { deleted: angel };
  },

  // Wings
  getWings: async () => {
    const db = loadDb();
    return Object.values(db.wings).sort((a, b) => a.id - b.id);
  },

  createWings: async (payload) => {
    const db = loadDb();
    const id = nextId(db.wings, 200);
    const wings = { id, is_assigned: false, ...payload };
    db.wings[id] = wings;
    saveDb(db);
    return wings;
  },

  updateWings: async (id, payload) => {
    const db = loadDb();
    const wings = requireItem(db.wings, id, "Wings set not found");
    Object.assign(wings, payload);
    saveDb(db);
    return wings;
  },

  deleteWings: async (id) => {
    const db = loadDb();
    const wings = requireItem(db.wings, id, "Wings set not found");
    if (wings.is_assigned) {
      throw new Error("Cannot delete wings currently in use on the runway.");
    }
    const assigned = Object.values(db.looks).some(
      (look) => look.wings_id === Number(id) && look.walk_status !== "Done"
    );
    if (assigned) {
      throw new Error("Cannot delete wings assigned to an active or queued runway cue.");
    }
    delete db.wings[id];
    saveDb(db);
    return { deleted: wings };
  },

  // Segments
  getSegments: async () => {
    const db = loadDb();
    return Object.values(db.segments).sort((a, b) => a.order_sequence - b.order_sequence);
  },

  createSegment: async (payload) => {
    const db = loadDb();
    const id = nextId(db.segments, 300);
    const segment = { id, status: "Upcoming", ...payload };
    db.segments[id] = segment;
    saveDb(db);
    return segment;
  },

  updateSegment: async (id, payload) => {
    const db = loadDb();
    const segment = requireItem(db.segments, id, "Segment not found");
    Object.assign(segment, payload);
    saveDb(db);
    return segment;
  },

  deleteSegment: async (id) => {
    const db = loadDb();
    const segment = requireItem(db.segments, id, "Segment not found");
    const assigned = Object.values(db.looks).some(
      (look) => look.segment_id === Number(id) && look.walk_status !== "Done"
    );
    if (assigned) {
      throw new Error("Cannot delete segment that has active or queued cues.");
    }
    delete db.segments[id];
    saveDb(db);
    return { deleted: segment };
  },

  // Looks / Cues
  getLooks: async () => {
    const db = loadDb();
    return Object.values(db.looks)
      .sort((a, b) => a.segment_id - b.segment_id || a.walk_order - b.walk_order)
      .map((look) => enrichLook(db, look));
  },

  createLook: async (payload) => {
    const db = loadDb();
    requireItem(db.segments, payload.segment_id, "Referenced segment not found");
    requireItem(db.angels, payload.angel_id, "Referenced angel not found");
    if (payload.wings_id !== null && payload.wings_id !== undefined) {
      requireItem(db.wings, payload.wings_id, "Referenced wings set not found");
    }
    const id = nextId(db.looks, 500);
    const look = { id, walk_status: "Queued", ...payload };
    db.looks[id] = look;
    saveDb(db);
    return enrichLook(db, look);
  },

  updateLook: async (id, payload) => {
    const db = loadDb();
    const look = requireItem(db.looks, id, "Runway cue not found");
    if ("segment_id" in payload) {
      requireItem(db.segments, payload.segment_id, "Referenced segment not found");
    }
    if ("angel_id" in payload) {
      requireItem(db.angels, payload.angel_id, "Referenced angel not found");
    }
    if ("wings_id" in payload && payload.wings_id !== null && payload.wings_id !== undefined) {
      requireItem(db.wings, payload.wings_id, "Referenced wings set not found");
    }
    Object.assign(look, payload);
    saveDb(db);
    return enrichLook(db, look);
  },

  deleteLook: async (id) => {
    const db = loadDb();
    const look = requireItem(db.looks, id, "Runway cue not found");
    if (look.walk_status === "Walking") {
      throw new Error("Cannot delete a cue while the angel is currently walking.");
    }
    delete db.looks[id];
    saveDb(db);
    return { deleted: look };
  },

  // Multi-Entity Dispatch & Complete
  checkDispatch: async (id) => {
    const db = loadDb();
    const look = requireItem(db.looks, id, "Runway cue not found");
    return evaluateDispatchChecks(db, look);
  },

  dispatchLook: async (id) => {
    const db = loadDb();
    const look = requireItem(db.looks, id, "Runway cue not found");
    const evaluation = evaluateDispatchChecks(db, look);
    if (!evaluation.can_dispatch) {
      const failed = evaluation.checks.filter((c) => !c.passed).map((c) => c.label);
      if (look.walk_status !== "Queued") {
        failed.push(`Cue status must be Queued (currently ${look.walk_status}).`);
      }
      throw new Error(failed.join(" | "));
    }

    const angel = db.angels[look.angel_id];
    const wings = look.wings_id ? db.wings[look.wings_id] : null;
    look.walk_status = "Walking";
    angel.status = "On Runway";
    if (wings) wings.is_assigned = true;
    saveDb(db);

    return {
      message: `${angel.name} dispatched to runway!`,
      look: enrichLook(db, look),
    };
  },

  completeLook: async (id) => {
    const db = loadDb();
    const look = requireItem(db.looks, id, "Runway cue not found");
    if (look.walk_status !== "Walking") {
      throw new Error("Only a cue currently in 'Walking' status can be completed.");
    }

    const angel = db.angels[look.angel_id];
    const wings = look.wings_id ? db.wings[look.wings_id] : null;
    look.walk_status = "Done";
    angel.status = "Finished";
    if (wings) wings.is_assigned = false;
    saveDb(db);

    return {
      message: `${angel.name} walk completed. Wings freed.`,
      look: enrichLook(db, look),
    };
  },

  // Session
  resetSession: async () => {
    const fresh = cloneInitial();
    saveDb(fresh);
    return {
      message: "Live show session reset to starting presets.",
      angels_count: Object.keys(fresh.angels).length,
      wings_count: Object.keys(fresh.wings).length,
      segments_count: Object.keys(fresh.segments).length,
      looks_count: Object.keys(fresh.looks).length,
    };
  },
};
