"""Read a member's progress with the official MongoDB driver."""
import sys
from pymongo import MongoClient

uri = sys.argv[1] if len(sys.argv) > 1 else "mongodb://127.0.0.1:27017/fitness_midterm"
with MongoClient(uri, serverSelectionTimeoutMS=5000) as client:
    db = client.get_default_database()
    print("Ping:", client.admin.command("ping")["ok"])
    print("MongoDB", client.server_info()["version"], "|", db.name)
    member = db.members.find_one({"_id": "M1042"})
    if member is None:
        raise SystemExit("Run setup.py first.")
    plan = db.plans.find_one({"_id": member["planIds"][0]})
    print(member["name"], "|", plan["title"])
    for day in db.dailyActivity.find({"memberId": member["_id"]}).sort("day", 1).limit(3):
        print(day["day"], day["steps"], "steps | goal", day["goal"])
