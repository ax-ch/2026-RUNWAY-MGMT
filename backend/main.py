import hmac
import re
from typing import Any, Dict, List
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from data_store import next_id, reset_database, show_database
from models import (
    AngelCreate,
    AngelUpdate,
    LoginRequest,
    LookCreate,
    LookUpdate,
    RegisterRequest,
    SegmentCreate,
    SegmentUpdate,
    WingsCreate,
    WingsUpdate,
)

app = FastAPI(
    title=settings.app_name,
    description=settings.app_description,
    version=settings.app_version,
    debug=settings.debug,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check() -> Dict[str, str]:
    return {
        "status": "ok",
        "service": "vs-runway-director",
        "environment": settings.app_env,
        "version": settings.app_version,
    }


# ---------------- AUTH (CREW VALIDATION) ----------------
@app.post("/api/auth/login")
def login(payload: LoginRequest) -> Dict[str, Any]:
    identifier = payload.crew_id.strip().lower()
    if not identifier or not payload.passcode:
        raise HTTPException(status_code=400, detail="Crew ID and passcode are required.")

    user = show_database["crew"].get(identifier)
    if not user:
        user = next(
            (u for u in show_database["crew"].values() if u["crew_email"].lower() == identifier),
            None,
        )

    if not user or not hmac.compare_digest(user["passcode"], payload.passcode):
        raise HTTPException(status_code=401, detail="Invalid Crew ID or passcode.")

    if payload.role and user["role"] != payload.role:
        raise HTTPException(
            status_code=403,
            detail=f"Role mismatch: {user['full_name']} is registered as {user['role']}.",
        )

    return {
        "crew_id": user["crew_id"],
        "full_name": user["full_name"],
        "role": user["role"],
    }


EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@app.post("/api/auth/register", status_code=201)
def register(payload: RegisterRequest) -> Dict[str, Any]:
    full_name = payload.full_name.strip()
    crew_email = payload.crew_email.strip().lower()
    if not full_name:
        raise HTTPException(status_code=400, detail="Full name is required.")
    if not EMAIL_REGEX.match(crew_email):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address containing '@' and a domain.",
        )
    if len(payload.passcode) < settings.min_passcode_length:
        raise HTTPException(
            status_code=400,
            detail=f"Passcode must be at least {settings.min_passcode_length} characters long.",
        )

    crew_id = full_name.lower().replace(" ", "-")
    if crew_id in show_database["crew"] or any(
        u["crew_email"].lower() == crew_email for u in show_database["crew"].values()
    ):
        raise HTTPException(status_code=409, detail="Crew profile already exists.")

    record = {
        "crew_id": crew_id,
        "full_name": full_name,
        "crew_email": crew_email,
        "role": payload.role,
        "passcode": payload.passcode,
    }
    show_database["crew"][crew_id] = record
    return {
        "crew_id": record["crew_id"],
        "full_name": record["full_name"],
        "role": record["role"],
    }


# ---------------- ANGELS (MODELS) ----------------
@app.get("/api/angels")
def list_angels() -> List[Dict[str, Any]]:
    return sorted(show_database["angels"].values(), key=lambda x: x["id"])


@app.get("/api/angels/{angel_id}")
def get_angel(angel_id: int) -> Dict[str, Any]:
    angel = show_database["angels"].get(angel_id)
    if not angel:
        raise HTTPException(status_code=404, detail="Angel not found")
    return angel


@app.post("/api/angels", status_code=201)
def create_angel(payload: AngelCreate) -> Dict[str, Any]:
    new_id = next_id("angels", 100)
    angel = {"id": new_id, **payload.model_dump()}
    show_database["angels"][new_id] = angel
    return angel


@app.put("/api/angels/{angel_id}")
def update_angel(angel_id: int, payload: AngelUpdate) -> Dict[str, Any]:
    angel = show_database["angels"].get(angel_id)
    if not angel:
        raise HTTPException(status_code=404, detail="Angel not found")
    updates = payload.model_dump(exclude_unset=True)
    angel.update(updates)
    return angel


@app.delete("/api/angels/{angel_id}")
def delete_angel(angel_id: int) -> Dict[str, Any]:
    if angel_id not in show_database["angels"]:
        raise HTTPException(status_code=404, detail="Angel not found")
    assigned_looks = [
        look for look in show_database["looks"].values()
        if look["angel_id"] == angel_id and look["walk_status"] != "Done"
    ]
    if assigned_looks:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete angel assigned to an active or queued runway cue.",
        )
    deleted = show_database["angels"].pop(angel_id)
    return {"deleted": deleted}


# ---------------- WINGS INVENTORY ----------------
@app.get("/api/wings")
def list_wings(available_only: bool = False) -> List[Dict[str, Any]]:
    items = list(show_database["wings"].values())
    if available_only:
        items = [w for w in items if not w["is_assigned"]]
    return sorted(items, key=lambda x: x["id"])


@app.get("/api/wings/{wings_id}")
def get_wings(wings_id: int) -> Dict[str, Any]:
    wings = show_database["wings"].get(wings_id)
    if not wings:
        raise HTTPException(status_code=404, detail="Wings set not found")
    return wings


@app.post("/api/wings", status_code=201)
def create_wings(payload: WingsCreate) -> Dict[str, Any]:
    new_id = next_id("wings", 200)
    wings = {"id": new_id, **payload.model_dump()}
    show_database["wings"][new_id] = wings
    return wings


@app.put("/api/wings/{wings_id}")
def update_wings(wings_id: int, payload: WingsUpdate) -> Dict[str, Any]:
    wings = show_database["wings"].get(wings_id)
    if not wings:
        raise HTTPException(status_code=404, detail="Wings set not found")
    updates = payload.model_dump(exclude_unset=True)
    wings.update(updates)
    return wings


@app.delete("/api/wings/{wings_id}")
def delete_wings(wings_id: int) -> Dict[str, Any]:
    wings = show_database["wings"].get(wings_id)
    if not wings:
        raise HTTPException(status_code=404, detail="Wings set not found")
    if wings["is_assigned"]:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete wings currently in use on the runway.",
        )
    assigned_looks = [
        look for look in show_database["looks"].values()
        if look["wings_id"] == wings_id and look["walk_status"] != "Done"
    ]
    if assigned_looks:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete wings assigned to an active or queued runway cue.",
        )
    deleted = show_database["wings"].pop(wings_id)
    return {"deleted": deleted}


# ---------------- RUNWAY SEGMENTS ----------------
@app.get("/api/segments")
def list_segments() -> List[Dict[str, Any]]:
    return sorted(show_database["segments"].values(), key=lambda x: x["order_sequence"])


@app.get("/api/segments/{segment_id}")
def get_segment(segment_id: int) -> Dict[str, Any]:
    segment = show_database["segments"].get(segment_id)
    if not segment:
        raise HTTPException(status_code=404, detail="Segment not found")
    return segment


@app.post("/api/segments", status_code=201)
def create_segment(payload: SegmentCreate) -> Dict[str, Any]:
    new_id = next_id("segments", 300)
    segment = {"id": new_id, **payload.model_dump()}
    show_database["segments"][new_id] = segment
    return segment


@app.put("/api/segments/{segment_id}")
def update_segment(segment_id: int, payload: SegmentUpdate) -> Dict[str, Any]:
    segment = show_database["segments"].get(segment_id)
    if not segment:
        raise HTTPException(status_code=404, detail="Segment not found")
    updates = payload.model_dump(exclude_unset=True)
    segment.update(updates)
    return segment


@app.delete("/api/segments/{segment_id}")
def delete_segment(segment_id: int) -> Dict[str, Any]:
    if segment_id not in show_database["segments"]:
        raise HTTPException(status_code=404, detail="Segment not found")
    assigned_looks = [
        look for look in show_database["looks"].values()
        if look["segment_id"] == segment_id and look["walk_status"] != "Done"
    ]
    if assigned_looks:
        raise HTTPException(
            status_code=409,
            detail="Cannot delete segment that has active or queued cues.",
        )
    deleted = show_database["segments"].pop(segment_id)
    return {"deleted": deleted}


# ---------------- RUNWAY LOOKS (CUES) ----------------
def _enrich_look(look: Dict[str, Any]) -> Dict[str, Any]:
    angel = show_database["angels"].get(look["angel_id"])
    segment = show_database["segments"].get(look["segment_id"])
    wings = show_database["wings"].get(look["wings_id"]) if look["wings_id"] else None
    return {
        **look,
        "angel_name": angel["name"] if angel else "Unknown Angel",
        "angel_status": angel["status"] if angel else "Unknown",
        "angel_wings_qualified": angel["wings_qualified"] if angel else False,
        "segment_title": segment["title"] if segment else "Unknown Segment",
        "segment_status": segment["status"] if segment else "Unknown",
        "wings_title": wings["title"] if wings else "Wingless Look",
        "wings_weight_lbs": wings["weight_lbs"] if wings else 0.0,
        "wings_assigned": wings["is_assigned"] if wings else False,
    }


@app.get("/api/looks")
def list_looks(segment_id: int | None = None) -> List[Dict[str, Any]]:
    looks = list(show_database["looks"].values())
    if segment_id is not None:
        looks = [l for l in looks if l["segment_id"] == segment_id]
    looks.sort(key=lambda x: (x["segment_id"], x["walk_order"]))
    return [_enrich_look(l) for l in looks]


@app.post("/api/looks", status_code=201)
def create_look(payload: LookCreate) -> Dict[str, Any]:
    if payload.segment_id not in show_database["segments"]:
        raise HTTPException(status_code=404, detail="Referenced segment not found")
    if payload.angel_id not in show_database["angels"]:
        raise HTTPException(status_code=404, detail="Referenced angel not found")
    if payload.wings_id is not None and payload.wings_id not in show_database["wings"]:
        raise HTTPException(status_code=404, detail="Referenced wings set not found")
    new_id = next_id("looks", 500)
    look = {"id": new_id, **payload.model_dump()}
    show_database["looks"][new_id] = look
    return _enrich_look(look)


@app.put("/api/looks/{look_id}")
def update_look(look_id: int, payload: LookUpdate) -> Dict[str, Any]:
    look = show_database["looks"].get(look_id)
    if not look:
        raise HTTPException(status_code=404, detail="Runway cue not found")
    updates = payload.model_dump(exclude_unset=True)
    if "segment_id" in updates and updates["segment_id"] not in show_database["segments"]:
        raise HTTPException(status_code=404, detail="Referenced segment not found")
    if "angel_id" in updates and updates["angel_id"] not in show_database["angels"]:
        raise HTTPException(status_code=404, detail="Referenced angel not found")
    if "wings_id" in updates and updates["wings_id"] is not None and updates["wings_id"] not in show_database["wings"]:
        raise HTTPException(status_code=404, detail="Referenced wings set not found")
    look.update(updates)
    return _enrich_look(look)


@app.delete("/api/looks/{look_id}")
def delete_look(look_id: int) -> Dict[str, Any]:
    look = show_database["looks"].get(look_id)
    if not look:
        raise HTTPException(status_code=404, detail="Runway cue not found")
    if look["walk_status"] == "Walking":
        raise HTTPException(
            status_code=409,
            detail="Cannot delete a cue while the angel is currently walking.",
        )
    deleted = show_database["looks"].pop(look_id)
    return {"deleted": deleted}


# ---------------- MULTI-ENTITY ACTIONS ----------------
def _evaluate_dispatch_checks(look: Dict[str, Any]) -> Dict[str, Any]:
    segment = show_database["segments"].get(look["segment_id"])
    angel = show_database["angels"].get(look["angel_id"])
    wings = show_database["wings"].get(look["wings_id"]) if look["wings_id"] else None

    segment_ok = bool(segment and segment["status"] == "Live")
    wings_ok = True if wings is None else (not wings["is_assigned"])
    angel_ok = bool(angel) and (True if wings is None else bool(angel["wings_qualified"]))

    checks = [
        {
            "key": "segment_live",
            "label": f"Act Status: {segment['title'] if segment else 'Unknown'} is currently LIVE.",
            "passed": segment_ok,
        },
        {
            "key": "wings_free",
            "label": (
                f"Wings Availability: {wings['title']} ({wings['weight_lbs']} lbs) is FREE (Not assigned to another active walk)."
                if wings
                else "Wings Availability: Wingless look (No wings required)."
            ),
            "passed": wings_ok,
        },
        {
            "key": "angel_qualified",
            "label": (
                f"Angel Certification: {angel['name'] if angel else 'Unknown'} holds wings_qualified == True."
                if wings
                else f"Angel Certification: {angel['name'] if angel else 'Unknown'} cleared for wingless look."
            ),
            "passed": angel_ok,
        },
    ]
    return {
        "can_dispatch": segment_ok and wings_ok and angel_ok and look["walk_status"] == "Queued",
        "checks": checks,
    }


@app.get("/api/looks/{look_id}/dispatch-check")
def check_dispatch(look_id: int) -> Dict[str, Any]:
    look = show_database["looks"].get(look_id)
    if not look:
        raise HTTPException(status_code=404, detail="Runway cue not found")
    return _evaluate_dispatch_checks(look)


@app.post("/api/looks/{look_id}/dispatch")
def dispatch_look(look_id: int) -> Dict[str, Any]:
    look = show_database["looks"].get(look_id)
    if not look:
        raise HTTPException(status_code=404, detail="Runway cue not found")

    evaluation = _evaluate_dispatch_checks(look)
    if not evaluation["can_dispatch"]:
        failed = [c["label"] for c in evaluation["checks"] if not c["passed"]]
        if look["walk_status"] != "Queued":
            failed.append(f"Cue status must be Queued (currently {look['walk_status']}).")
        raise HTTPException(status_code=400, detail=" | ".join(failed))

    angel = show_database["angels"][look["angel_id"]]
    wings = show_database["wings"].get(look["wings_id"]) if look["wings_id"] else None

    look["walk_status"] = "Walking"
    angel["status"] = "On Runway"
    if wings:
        wings["is_assigned"] = True

    return {
        "message": f"{angel['name']} dispatched to runway!",
        "look": _enrich_look(look),
    }


@app.post("/api/looks/{look_id}/complete")
def complete_look(look_id: int) -> Dict[str, Any]:
    look = show_database["looks"].get(look_id)
    if not look:
        raise HTTPException(status_code=404, detail="Runway cue not found")
    if look["walk_status"] != "Walking":
        raise HTTPException(
            status_code=400,
            detail="Only a cue currently in 'Walking' status can be completed.",
        )

    angel = show_database["angels"][look["angel_id"]]
    wings = show_database["wings"].get(look["wings_id"]) if look["wings_id"] else None

    look["walk_status"] = "Done"
    angel["status"] = "Finished"
    if wings:
        wings["is_assigned"] = False

    return {
        "message": f"{angel['name']} walk completed. Wings freed.",
        "look": _enrich_look(look),
    }


# ---------------- SESSION RESET ----------------
@app.post("/api/session/reset")
def reset_session() -> Dict[str, Any]:
    reset_database()
    return {
        "message": "Live show session reset to starting presets.",
        "angels_count": len(show_database["angels"]),
        "wings_count": len(show_database["wings"]),
        "segments_count": len(show_database["segments"]),
        "looks_count": len(show_database["looks"]),
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "main:app",
        host=settings.host,
        port=settings.port,
        reload=settings.debug,
    )
