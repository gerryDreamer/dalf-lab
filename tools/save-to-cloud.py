#!/usr/bin/env python3
"""Sauvegarde la progression utilisateur dans user_data/ (simulation cloud)."""
import json
from pathlib import Path
from datetime import datetime

ROOT = Path(__file__).parent.parent
USER_DATA = ROOT / "user_data"
USER_DATA.mkdir(exist_ok=True)

def save_progression(xp, completed):
    data = {
        "last_save": datetime.now().isoformat(),
        "xp": xp,
        "completed": completed
    }
    (USER_DATA / "progression.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2),
        encoding="utf-8"
    )
    print(f"💾 Progression sauvegardée à {data['last_save']}")

if __name__ == "__main__":
    save_progression(150, {"T1-cahier-0": True, "T1-cahier-1": True})
