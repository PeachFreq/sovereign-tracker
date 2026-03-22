#!/usr/bin/env python3
"""
Daily log entry parser for the 10-question sovereign work tracker.

Usage:
    python log_entry.py "2026-03-21" "1,1,1,0,1,0,1,1,0,1"
    python log_entry.py "2026-03-21" "yes,yes,yes,no,yes,no,yes,yes,no,yes"

Questions:
    1. Wake by 6am?
    2. Sit down at 6:00am?
    3. Work 6:00–7:00?
    4. Work 6:00–8:00?
    5. Work 1 hour total?
    6. Work 2 hours total?
    7. Meditate 20+ min?
    8. No caffeine after 12pm?
    9. Asleep by 10pm?
    10. Asleep by 11pm?
"""

import csv
import sys
import os
from datetime import date

CSV_PATH = os.path.join(os.path.dirname(__file__), "tracker.csv")
FIELDNAMES = [
    "date", "q1_wake_by_6", "q2_sit_by_6", "q3_work_6_to_7", "q4_work_6_to_8",
    "q5_1hr_total", "q6_2hr_total", "q7_meditate_20min", "q8_no_caffeine_after_12",
    "q9_asleep_by_10", "q10_asleep_by_11", "score", "highest_q_morning"
]

def parse_answers(raw: str) -> list[int]:
    parts = [p.strip().lower() for p in raw.split(",")]
    result = []
    for p in parts:
        if p in ("1", "yes", "y", "true", "✓", "x"):
            result.append(1)
        elif p in ("0", "no", "n", "false", "-", "?"):
            result.append(0)
        else:
            raise ValueError(f"Unrecognized answer value: '{p}'")
    if len(result) != 10:
        raise ValueError(f"Expected 10 answers, got {len(result)}")
    return result

def highest_morning_q(answers: list[int]) -> int:
    """Returns the highest morning question (1-6) that was hit."""
    for q in range(6, 0, -1):
        if answers[q - 1] == 1:
            return q
    return 0

def log_entry(entry_date: str, answers: list[int]):
    score = sum(answers)
    hq = highest_morning_q(answers)

    row = {"date": entry_date}
    for i, val in enumerate(answers):
        row[FIELDNAMES[i + 1]] = val
    row["score"] = score
    row["highest_q_morning"] = hq

    # Check for existing entry
    rows = []
    updated = False
    if os.path.exists(CSV_PATH):
        with open(CSV_PATH, newline="") as f:
            reader = csv.DictReader(f)
            for existing in reader:
                if existing["date"] == entry_date:
                    rows.append(row)
                    updated = True
                else:
                    rows.append(existing)

    if not updated:
        rows.append(row)

    rows.sort(key=lambda r: r["date"])

    with open(CSV_PATH, "w", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=FIELDNAMES)
        writer.writeheader()
        writer.writerows(rows)

    action = "Updated" if updated else "Logged"
    print(f"{action} {entry_date}: score={score}/10, highest morning Q={hq}")
    return score, hq

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python log_entry.py <date YYYY-MM-DD> <10 comma-separated answers>")
        sys.exit(1)
    entry_date = sys.argv[1]
    answers = parse_answers(sys.argv[2])
    log_entry(entry_date, answers)
