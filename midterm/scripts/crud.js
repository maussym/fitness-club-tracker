// Run in the practice database after setup.py.
// Q01 to Q16 only read data. Q17 to Q24 use temporary demo records.
function show(label, result) {
  print("\n" + label);
  printjson(result);
}

// Q01. Display one daily progress card without _id.
show("Q01 Daily progress", db.dailyActivity.findOne(
  { memberId: "M1042", day: "2026-12-01" },
  { _id: 0, steps: 1, goal: 1 }
));

// Q02. Show one member's saved plan IDs.
show("Q02 Saved plans", db.members.findOne(
  { _id: "M1042" }, { _id: 0, name: 1, planIds: 1 }
));

// Q03. Read the complete embedded routine.
show("Q03 Routine", db.plans.findOne(
  { _id: "P0084" }, { _id: 0, title: 1, exercises: 1 }
));

// Q04. List three high goals. $gte includes 10000.
show("Q04 High goals", db.members.find(
  { stepGoal: { $gte: 10000 } }, { _id: 0, name: 1, stepGoal: 1 }
).sort({ stepGoal: -1, name: 1 }).limit(3).toArray());

// Q05. Use two conditions on one numeric field.
show("Q05 Sessions of 30 to 45 minutes", db.workouts.find(
  { durationMin: { $gte: 30, $lte: 45 } }, { _id: 1, durationMin: 1 }
).sort({ _id: 1 }).limit(3).toArray());

// Q06. Find long sessions that also felt hard.
show("Q06 Hard sessions", db.workouts.find(
  { $and: [{ durationMin: { $gt: 45 } }, { effort: { $gte: 8 } }] },
  { _id: 1, durationMin: 1, effort: 1 }
).sort({ _id: 1 }).limit(3).toArray());

// Q07. Either condition is sufficient.
show("Q07 Starter or mobility plans", db.plans.find(
  { $or: [{ level: "beginner" }, { title: /^Mobility/ }] },
  { _id: 0, title: 1, level: 1 }
).sort({ title: 1, _id: 1 }).limit(3).toArray());

// Q08. Choose from a list of specialties and require active status.
show("Q08 Trainers", db.trainers.find(
  { active: true, specialty: { $in: ["mobility", "strength"] } },
  { _id: 0, name: 1, specialty: 1 }
).sort({ name: 1 }).toArray());

// Q09. Exclude the advanced level.
show("Q09 Other levels", db.plans.countDocuments({ level: { $ne: "advanced" } }));

// Q10. Match a value inside an array. Return the matching ID only.
show("Q10 Saved P0084", db.members.find(
  { planIds: "P0084" }, { _id: 0, name: 1, "planIds.$": 1 }
).sort({ name: 1 }).limit(3).toArray());

// Q11. Both conditions must apply to the same exercise.
show("Q11 Squat prescriptions", db.plans.find(
  { exercises: { $elemMatch: { name: "Goblet squat", sets: { $gte: 3 } } } },
  { _id: 0, title: 1, "exercises.$": 1 }
).sort({ _id: 1 }).limit(3).toArray());

// Q12. Show the second page of workout history, two items per page.
show("Q12 Workout history", db.workouts.find(
  { memberId: "M1042" }, { _id: 0, "plan.title": 1, finishedAt: 1 }
).sort({ finishedAt: -1, _id: 1 }).skip(2).limit(2).toArray());

// Q13. Read a nested reference and count sessions.
show("Q13 Sessions for P0084", db.workouts.countDocuments({ "plan.id": "P0084" }));

// Q14. Compare two fields in the same document.
show("Q14 Days above or at goal", db.dailyActivity.countDocuments(
  { memberId: "M1042", $expr: { $gte: ["$steps", "$goal"] } }
));

// Q15. Filter on BSON dates. The end boundary is exclusive.
show("Q15 First week", db.workouts.countDocuments({
  finishedAt: { $gte: new Date("2026-12-01T00:00:00Z"), $lt: new Date("2026-12-08T00:00:00Z") }
}));

// Q16. Find members below the 6500-step target and hide contact details.
show("Q16 Lower goals", db.members.find(
  { stepGoal: { $lt: 6500 } }, { email: 0, _id: 0 }
).sort({ name: 1 }).limit(3).toArray());

// Refuse to overwrite or delete existing records on a second or interrupted run.
const demoIds = ["M9901", "M9902", "M9903"];
if (db.members.findOne({ _id: { $in: demoIds } })) {
  throw new Error("A demo ID is already in use. No writes started.");
}

// Q17. Add a new member.
show("Q17 Create one", db.members.insertOne({
  _id: "M9901", name: "Assem Askar", email: "demo1@example.org",
  stepGoal: 6000, planIds: []
}));

// Q18. Register two more members in one command.
show("Q18 Create two", db.members.insertMany([
  { _id: "M9902", name: "Adil Bek", email: "demo2@example.org", stepGoal: 7000, planIds: [] },
  { _id: "M9903", name: "Aida Aman", email: "demo3@example.org", stepGoal: 7000, planIds: [] }
]));

// Q19. Change only the first member's goal.
show("Q19 Change goal", db.members.updateOne(
  { _id: "M9901" }, { $set: { stepGoal: 8000 } }
));

// Q20. Raise the other two goals by 500 steps.
show("Q20 Raise two goals", db.members.updateMany(
  { _id: { $in: ["M9902", "M9903"] } }, { $inc: { stepGoal: 500 } }
));

// Q21. Add an existing plan once, without a duplicate.
show("Q21 Save plan", db.members.updateOne(
  { _id: "M9901" }, { $addToSet: { planIds: "P0084" } }
));

// Q22. Inspect the changes before deleting the demo members.
show("Q22 Updated profiles", db.members.find(
  { _id: { $in: demoIds } }, { stepGoal: 1, planIds: 1 }
).sort({ _id: 1 }).toArray());

// Q23. Remove the single temporary profile.
show("Q23 Delete one", db.members.deleteOne({ _id: "M9901", email: "demo1@example.org" }));

// Q24. Remove only the remaining two temporary profiles.
show("Q24 Delete two", db.members.deleteMany({
  _id: { $in: ["M9902", "M9903"] }, email: { $in: ["demo2@example.org", "demo3@example.org"] }
}));
