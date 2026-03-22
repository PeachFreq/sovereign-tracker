# Sovereign Work Tracker

10-question daily accountability system. Tex manages the log. Cody initiates check-ins.

## The 10 Questions

| # | Question | Category |
|---|----------|----------|
| Q1 | Wake by 6am? | Morning |
| Q2 | Sit down at 6:00am? | Morning |
| Q3 | Work 6:00–7:00? | Morning |
| Q4 | Work 6:00–8:00? | Morning |
| Q5 | 1 hour creative writing total? | Morning |
| Q6 | 2 hours creative writing total? | Morning ← **The One Thing** |
| Q7 | Meditate 20+ min? | Foundations |
| Q8 | No caffeine after 12pm? | Foundations |
| Q9 | Asleep by 10pm? | Evening |
| Q10 | Asleep by 11pm? | Evening |

Q1–Q6 are hierarchical. You can't hit Q4 without Q3, etc.  
The sovereign block is Q6: two full hours of creative writing before work.

## Check-in Format

Send Tex your 10 answers in any of these formats:

```
1,1,1,0,1,0,1,1,0,1
yes,yes,yes,no,yes,no,yes,yes,no,yes
6/10: hit 1,2,3,5,7,8
```

Tex will parse, log, and confirm score + streak.

## Commands

```bash
# Log an entry
python log_entry.py "2026-03-21" "1,1,1,0,1,0,1,1,0,1"

# This week's report
python report.py

# Full history
python report.py --all

# Specific week
python report.py --week 2026-03-17
```

## Architecture

- `tracker.csv` — the source of truth. One row per day.
- `log_entry.py` — parse + write entries
- `report.py` — generate visual grid + stats

**Future:** REST API → React frontend → iPhone home screen tile.  
The CSV is the data layer everything else will plug into.
