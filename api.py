#!/usr/bin/env python3
"""FastAPI backend for the Sovereign Work Tracker PWA."""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from datetime import date, timedelta
from typing import Optional
import os

# Import directly from existing modules
from log_entry import log_entry, CSV_PATH, FIELDNAMES
from report import load_data, week_start, weekly_stats, streak, Q_COLS, QUESTIONS

app = FastAPI(title="Sovereign Work Tracker")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class EntryRequest(BaseModel):
    date: str
    answers: list[bool]


class EntryResponse(BaseModel):
    date: str
    answers: list[bool]
    score: int
    highest_q_morning: int


@app.post("/entry", response_model=EntryResponse)
def create_entry(req: EntryRequest):
    if len(req.answers) != 10:
        raise HTTPException(400, "Expected exactly 10 answers")
    int_answers = [1 if a else 0 for a in req.answers]
    score, hq = log_entry(req.date, int_answers)
    return EntryResponse(
        date=req.date,
        answers=req.answers,
        score=score,
        highest_q_morning=hq,
    )


@app.get("/today")
def get_today():
    today_str = date.today().isoformat()
    rows = load_data()
    for row in rows:
        if row["date"] == today_str:
            answers = [bool(int(row[col])) for col in Q_COLS]
            return {
                "date": today_str,
                "answers": answers,
                "score": int(row["score"]),
                "highest_q_morning": int(row["highest_q_morning"]),
                "exists": True,
            }
    return {"date": today_str, "answers": None, "score": None, "exists": False}


@app.get("/report/week")
def report_week(target: Optional[str] = None):
    rows = load_data()
    target_date = date.fromisoformat(target) if target else date.today()
    ws = week_start(target_date)
    row_map = {r["date"]: r for r in rows}

    week_rows = {}
    for i in range(7):
        day_str = (ws + timedelta(days=i)).isoformat()
        if day_str in row_map:
            week_rows[day_str] = row_map[day_str]

    stats = weekly_stats(week_rows, ws)

    # Build grid data: 7 days x 10 questions
    grid = []
    for i in range(7):
        day = ws + timedelta(days=i)
        day_str = day.isoformat()
        if day_str in week_rows:
            grid.append({
                "date": day_str,
                "day": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
                "answers": [bool(int(week_rows[day_str].get(col, 0))) for col in Q_COLS],
                "score": int(week_rows[day_str].get("score", 0)),
            })
        else:
            grid.append({
                "date": day_str,
                "day": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
                "answers": None,
                "score": None,
            })

    current_streak = streak(rows)

    return {
        "week_start": ws.isoformat(),
        "grid": grid,
        "stats": stats,
        "streak": current_streak,
        "questions": QUESTIONS,
    }


@app.get("/report/history")
def report_history():
    rows = load_data()
    if not rows:
        return {"weeks": [], "streak": 0}

    from collections import defaultdict
    weeks = defaultdict(list)
    for row in rows:
        d = date.fromisoformat(row["date"])
        ws = week_start(d)
        weeks[ws].append(row)

    result = []
    for ws in sorted(weeks.keys()):
        row_map = {r["date"]: r for r in weeks[ws]}
        stats = weekly_stats(row_map, ws)
        if stats:
            result.append({
                "week_start": ws.isoformat(),
                "stats": stats,
            })

    return {
        "weeks": result,
        "streak": streak(rows),
    }
