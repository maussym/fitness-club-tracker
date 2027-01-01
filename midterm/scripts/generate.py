"""Rebuild the synthetic data files. No database connection is needed."""
import json
import random
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

rng = random.Random(2527)
folder = Path(__file__).resolve().parents[1] / "data"
folder.mkdir(exist_ok=True)


def save(name, rows):
    with (folder / (name + ".json")).open("w", encoding="utf-8") as out:
        for row in rows:
            out.write(json.dumps(row, separators=(",", ":")) + "\n")
    print(name, len(rows))


coaches = ["Aida Nurlan", "Amir Kosan", "Dana Malik", "Arman Akim",
           "Mira Kairat", "Dias Karimov", "Daniyar Omar", "Marat Isa",
           "Kamila Toleu", "Aru Baimukhan", "Aliya Bek", "Askar Rakhim"]
routines = {
    "strength": ["Goblet squat", "Dumbbell row", "Incline push-up", "Floor press", "Deadlift", "Split squat"],
    "endurance": ["Jumping jack", "Step-up", "Mountain climber", "High knee", "Skater hop", "Squat jump"],
    "mobility": ["Hip circle", "Arm circle", "Shoulder roll", "Ankle rotation", "Cat-cow", "Hip hinge"]
}
trainers = []
plans = []
for i, name in enumerate(coaches):
    trainer_id = f"T{i + 1:04}"
    specialty = list(routines)[i % 3]
    if name == "Dias Karimov":
        trainer_id = "T0012"
        specialty = "strength"
    elif i == 11:
        trainer_id = "T0006"
    trainers.append({"_id": trainer_id, "name": name, "specialty": specialty, "active": i != 10})
    for j, focus in enumerate(["Basics", "Circuit", "Morning", "Challenge"]):
        code = 64 + i * 4 + j
        level = ["beginner", "intermediate", "beginner", "advanced"][j]
        title = f"{specialty.title()} {focus} with {name.split()[0]}"
        moves = rng.sample(routines[specialty], 3 + j)
        exercises = [{"name": move, "sets": 2+j, "reps": rng.choice([8,10,12])} for move in moves]
        if code == 84:
            title = "Full body foundations"
            exercises = [{"name": "Goblet squat", "sets": 3, "reps": 10},
                         {"name": "Dumbbell row", "sets": 3, "reps": 12},
                         {"name": "Incline push-up", "sets": 2, "reps": 8}]
        plans.append({"_id": f"P{code:04}", "trainerId": trainer_id, "title": title,
                      "level": level, "exercises": exercises})

first = ["Aigerim", "Alina", "Amina", "Dana", "Aruzhan", "Malika", "Leila", "Asiya", "Alua", "Madina"]
last = ["Omarova", "Akhmetova", "Bekova", "Sadykova", "Nurgalieva", "Abisheva", "Karimova", "Zhaksylyk", "Amangeldi", "Sultanova"]
members = []
workouts = []
days = []
start = date(2026, 12, 1)
for index in range(100):
    member = f"M{1042 + index:04}"
    name = first[index // 10] + " " + last[index % 10]
    goal = rng.choice([5000, 6500, 8000, 10000, 12000])
    chosen = rng.sample(plans, rng.randint(1, 3))
    if index == 0:
        goal = 8000
        chosen = [plans[20]]
    members.append({"_id": member, "name": name, "email": name.lower().replace(" ", ".")+"@example.org",
                    "stepGoal": goal, "planIds": [p["_id"] for p in chosen]})

    # Each person trains on six different dates in the same two-week period.
    session_days = rng.sample(range(14), 6)
    for offset in range(14):
        day = start + timedelta(days=offset)
        hours = [0] * 24
        for hour in range(6, 23):
            hours[hour] = rng.randint(30, 900)
        if offset in session_days:
            plan = rng.choice(chosen)
            hours[18] += rng.randint(400, 2200)
            # 18:00 local time in Astana is 13:00 UTC.
            end = datetime(day.year, day.month, day.day, 13, rng.randrange(60), tzinfo=timezone.utc)
            workouts.append({"_id": f"W{18264 + len(workouts):06}", "memberId": member,
                             "plan": {"id": plan["_id"], "title": plan["title"]},
                             "finishedAt": {"$date": end.strftime("%Y-%m-%dT%H:%M:%SZ")},
                             "durationMin": rng.choice([20,30,35,40,45,50,60]), "effort": rng.randint(2, 10)})
        key = day.isoformat()
        days.append({"_id": member+"/"+key, "memberId": member, "day": key, "goal": goal,
                     "hours": hours, "steps": sum(hours), "revision": 4})

save("trainers", trainers)
save("plans", plans)
save("members", members)
save("workouts", workouts)
save("dailyActivity", days)
