#!/usr/bin/env python3
"""
Weekly report + visual grid generator for the sovereign work tracker.

Usage:
    python report.py              # Report for current week
    python report.py --all        # Full history report
    python report.py --week 2026-03-17  # Report for week containing this date
"""

import csv
import os
import sys
from datetime import date, timedelta
from collections import defaultdict

CSV_PATH = os.path.join(os.path.dirname(__file__), "tracker.csv")

QUESTIONS = [
    "Wake by 6am",
    "Sit by 6:00am",
    "Work 6–7am",
    "Work 6–8am",
    "1hr total",
    "2hr total",
    "Meditate 20min",
    "No caffeine after 12",
    "Asleep by 10pm",
    "Asleep by 11pm",
]

Q_COLS = [
    "q1_wake_by_6", "q2_sit_by_6", "q3_work_6_to_7", "q4_work_6_to_8",
    "q5_1hr_total", "q6_2hr_total", "q7_meditate_20min", "q8_no_caffeine_after_12",
    "q9_asleep_by_10", "q10_asleep_by_11"
]

DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


def load_data():
    rows = []
    if not os.path.exists(CSV_PATH):
        return rows
    with open(CSV_PATH, newline="") as f:
        reader = csv.DictReader(f)
        for row in reader:
            rows.append(row)
    return rows


def week_start(d: date) -> date:
    return d - timedelta(days=d.weekday())


def render_grid(week_rows: dict, week_start_date: date) -> str:
    lines = []
    header = f"  {'':18}" + "  ".join(DAY_LABELS)
    lines.append(header)
    lines.append("  " + "─" * (18 + 5 * 7))

    for i, (col, label) in enumerate(zip(Q_COLS, QUESTIONS)):
        q_num = f"Q{i+1:02d}"
        row_str = f"  {q_num} {label[:15]:15}"
        for day_offset in range(7):
            day = week_start_date + timedelta(days=day_offset)
            day_str = day.isoformat()
            if day_str in week_rows:
                val = int(week_rows[day_str].get(col, 0))
                row_str += "  " + ("●" if val else "○")
            else:
                row_str += "  " + "·"
        lines.append(row_str)

    return "\n".join(lines)


def weekly_stats(week_rows: dict, week_start_date: date) -> dict:
    scores = []
    for day_offset in range(7):
        day = (week_start_date + timedelta(days=day_offset)).isoformat()
        if day in week_rows:
            scores.append(int(week_rows[day].get("score", 0)))

    if not scores:
        return {}

    hit_rates = {}
    for col, label in zip(Q_COLS, QUESTIONS):
        vals = [int(week_rows[(week_start_date + timedelta(days=d)).isoformat()].get(col, 0))
                for d in range(7)
                if (week_start_date + timedelta(days=d)).isoformat() in week_rows]
        hit_rates[label] = sum(vals) / len(vals) * 100 if vals else 0

    sovereign_hits = sum(
        1 for day_offset in range(7)
        if (week_start_date + timedelta(days=day_offset)).isoformat() in week_rows
        and int(week_rows[(week_start_date + timedelta(days=day_offset)).isoformat()].get("q6_2hr_total", 0)) == 1
    )

    return {
        "days_logged": len(scores),
        "avg_score": sum(scores) / len(scores),
        "max_score": max(scores),
        "sovereign_blocks": sovereign_hits,
        "hit_rates": hit_rates,
    }


def streak(rows: list, col: str = "q6_2hr_total") -> int:
    """Current streak of consecutive days hitting a given question."""
    today = date.today()
    streak_count = 0
    d = today
    row_map = {r["date"]: r for r in rows}
    while True:
        day_str = d.isoformat()
        if day_str not in row_map:
            break
        if int(row_map[day_str].get(col, 0)) == 1:
            streak_count += 1
            d -= timedelta(days=1)
        else:
            break
    return streak_count


def report_week(rows: list, target_date: date = None):
    if target_date is None:
        target_date = date.today()
    ws = week_start(target_date)
    row_map = {r["date"]: r for r in rows}

    week_rows = {
        (ws + timedelta(days=i)).isoformat(): row_map[(ws + timedelta(days=i)).isoformat()]
        for i in range(7)
        if (ws + timedelta(days=i)).isoformat() in row_map
    }

    print(f"\n{'═'*60}")
    print(f"  SOVEREIGN WORK TRACKER — Week of {ws.strftime('%b %d, %Y')}")
    print(f"{'═'*60}\n")

    if not week_rows:
        print("  No data for this week yet.\n")
        return

    print(render_grid(week_rows, ws))
    print()

    stats = weekly_stats(week_rows, ws)
    if stats:
        print(f"  Days logged:      {stats['days_logged']}/7")
        print(f"  Avg score:        {stats['avg_score']:.1f}/10")
        print(f"  Best day:         {stats['max_score']}/10")
        print(f"  Sovereign blocks: {stats['sovereign_blocks']}/7  (2hr writing sessions)")
        print()
        print("  Hit rates:")
        for label, rate in stats["hit_rates"].items():
            bar = "█" * int(rate / 10) + "░" * (10 - int(rate / 10))
            print(f"    {label[:22]:22} {bar} {rate:.0f}%")

    current_streak = streak(rows)
    print(f"\n  🔥 Current 2hr writing streak: {current_streak} day(s)")
    print(f"\n{'═'*60}\n")


def report_all(rows: list):
    if not rows:
        print("No data yet.")
        return

    weeks = defaultdict(list)
    for row in rows:
        d = date.fromisoformat(row["date"])
        ws = week_start(d)
        weeks[ws].append(row)

    print(f"\n{'═'*60}")
    print(f"  SOVEREIGN WORK TRACKER — Full History")
    print(f"{'═'*60}")

    weekly_avgs = []
    for ws in sorted(weeks.keys()):
        week_rows_list = weeks[ws]
        row_map = {r["date"]: r for r in week_rows_list}
        stats = weekly_stats(row_map, ws)
        if stats:
            weekly_avgs.append((ws, stats["avg_score"], stats["sovereign_blocks"]))
            print(f"\n  Week {ws.strftime('%b %d')}: avg {stats['avg_score']:.1f}/10  |  "
                  f"{stats['sovereign_blocks']} sovereign block(s)  |  {stats['days_logged']} days logged")

    if weekly_avgs:
        print(f"\n  {'─'*40}")
        all_avgs = [a[1] for a in weekly_avgs]
        print(f"  Overall avg score: {sum(all_avgs)/len(all_avgs):.1f}/10")
        total_sovereign = sum(a[2] for a in weekly_avgs)
        total_possible = len(rows)
        print(f"  Total sovereign blocks: {total_sovereign}/{total_possible} days ({total_sovereign/total_possible*100:.0f}%)")

    current_streak = streak(rows)
    print(f"  Current 2hr writing streak: {current_streak} day(s)")
    print(f"\n{'═'*60}\n")


if __name__ == "__main__":
    rows = load_data()

    if "--all" in sys.argv:
        report_all(rows)
    elif "--week" in sys.argv:
        idx = sys.argv.index("--week")
        target = date.fromisoformat(sys.argv[idx + 1])
        report_week(rows, target)
    else:
        report_week(rows)
