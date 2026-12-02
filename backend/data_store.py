import copy
from typing import Any, Dict

INITIAL_DATA: Dict[str, Dict[Any, Dict[str, Any]]] = {
    "angels": {
        101: {
            "id": 101,
            "name": "Barbara Palvin",
            "status": "On Runway",
            "experience_years": 10,
            "wings_qualified": True,
        },
        102: {
            "id": 102,
            "name": "Gigi Hadid",
            "status": "Ready",
            "experience_years": 8,
            "wings_qualified": True,
        },
        103: {
            "id": 103,
            "name": "Adriana Lima",
            "status": "Dressing",
            "experience_years": 18,
            "wings_qualified": True,
        },
        104: {
            "id": 104,
            "name": "Yasmin Wijnaldum",
            "status": "Ready",
            "experience_years": 4,
            "wings_qualified": False,
        },
        105: {
            "id": 105,
            "name": "Candice Swanepoel",
            "status": "Ready",
            "experience_years": 14,
            "wings_qualified": True,
        },
        106: {
            "id": 106,
            "name": "Alessandra Ambrosio",
            "status": "Ready",
            "experience_years": 17,
            "wings_qualified": True,
        },
        107: {
            "id": 107,
            "name": "Behati Prinsloo",
            "status": "Dressing",
            "experience_years": 12,
            "wings_qualified": True,
        },
        108: {
            "id": 108,
            "name": "Bella Hadid",
            "status": "Ready",
            "experience_years": 6,
            "wings_qualified": True,
        },
        109: {
            "id": 109,
            "name": "Jasmine Tookes",
            "status": "Ready",
            "experience_years": 9,
            "wings_qualified": True,
        },
        110: {
            "id": 110,
            "name": "Taylor Hill",
            "status": "Dressing",
            "experience_years": 7,
            "wings_qualified": True,
        },
        111: {
            "id": 111,
            "name": "Josephine Skriver",
            "status": "Ready",
            "experience_years": 8,
            "wings_qualified": True,
        },
        112: {
            "id": 112,
            "name": "Alex Consani",
            "status": "Ready",
            "experience_years": 2,
            "wings_qualified": False,
        },
        113: {
            "id": 113,
            "name": "Romee Strijd",
            "status": "Ready",
            "experience_years": 7,
            "wings_qualified": True,
        },
    },
    "wings": {
        201: {
            "id": 201,
            "title": "Golden Archangel Wings",
            "weight_lbs": 32.0,
            "theme_collection": "Gilded Angels",
            "is_assigned": True,
        },
        202: {
            "id": 202,
            "title": "Feathered Butterfly",
            "weight_lbs": 14.0,
            "theme_collection": "Gilded Angels",
            "is_assigned": False,
        },
        203: {
            "id": 203,
            "title": "Crystal Seraphim",
            "weight_lbs": 18.0,
            "theme_collection": "Ice Palace",
            "is_assigned": False,
        },
        204: {
            "id": 204,
            "title": "Crimson Velvet Plume",
            "weight_lbs": 18.0,
            "theme_collection": "Moulin Rouge",
            "is_assigned": False,
        },
    },
    "segments": {
        301: {
            "id": 301,
            "title": "Act I - Gilded Angels",
            "musical_artist": "Cher",
            "order_sequence": 1,
            "status": "Live",
        },
        302: {
            "id": 302,
            "title": "Act II - Pink Mirage",
            "musical_artist": "Lisa",
            "order_sequence": 2,
            "status": "Upcoming",
        },
        303: {
            "id": 303,
            "title": "Act III - Midnight Velvet",
            "musical_artist": "Tyla",
            "order_sequence": 3,
            "status": "Upcoming",
        },
        304: {
            "id": 304,
            "title": "Act IV - Heavenly Finale",
            "musical_artist": "Full Cast",
            "order_sequence": 4,
            "status": "Upcoming",
        },
    },
    "looks": {
        501: {
            "id": 501,
            "segment_id": 301,
            "angel_id": 101,
            "wings_id": 201,
            "walk_order": 1,
            "walk_status": "Walking",
        },
        502: {
            "id": 502,
            "segment_id": 301,
            "angel_id": 102,
            "wings_id": 203,
            "walk_order": 2,
            "walk_status": "Queued",
        },
        503: {
            "id": 503,
            "segment_id": 301,
            "angel_id": 103,
            "wings_id": 202,
            "walk_order": 3,
            "walk_status": "Queued",
        },
        504: {
            "id": 504,
            "segment_id": 302,
            "angel_id": 104,
            "wings_id": None,
            "walk_order": 1,
            "walk_status": "Queued",
        },
    },
    "crew": {
        "director-sarah": {
            "crew_id": "director-sarah",
            "full_name": "Director Sarah",
            "crew_email": "sarah@vsrunway.com",
            "role": "Show Director",
            "passcode": "runway26",
        },
        "stylist-mia": {
            "crew_id": "stylist-mia",
            "full_name": "Stylist Mia",
            "crew_email": "mia@vsrunway.com",
            "role": "Wardrobe Stylist",
            "passcode": "runway26",
        },
    },
}

show_database: Dict[str, Dict[Any, Dict[str, Any]]] = copy.deepcopy(INITIAL_DATA)


def reset_database() -> Dict[str, Dict[Any, Dict[str, Any]]]:
    global show_database
    show_database.clear()
    fresh = copy.deepcopy(INITIAL_DATA)
    for key, val in fresh.items():
        show_database[key] = val
    return show_database


def next_id(collection_name: str, default_start: int = 100) -> int:
    collection = show_database[collection_name]
    if not collection:
        return default_start + 1
    return max(int(k) for k in collection.keys()) + 1
