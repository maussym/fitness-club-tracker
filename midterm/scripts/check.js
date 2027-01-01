// Read-only checks. A reference must match an existing document.
const expected = { trainers: 12, plans: 48, members: 100, workouts: 600, dailyActivity: 1400 };
let total = 0;
for (const name of Object.keys(expected)) {
  const count = db.getCollection(name).countDocuments({});
  print(name + ": " + count);
  if (count !== expected[name]) throw new Error("Unexpected count in " + name);
  total += count;
}
print("Total: " + total);
const trainers = new Set(db.trainers.distinct("_id"));
const plans = new Set(db.plans.distinct("_id"));
const members = new Set(db.members.distinct("_id"));

db.plans.find().forEach(p => {
  if (!trainers.has(p.trainerId)) throw new Error("Missing trainer for " + p._id);
});
db.members.find().forEach(m => {
  for (const id of m.planIds) {
    if (!plans.has(id)) throw new Error("Missing saved plan for " + m._id);
  }
});
db.workouts.find().forEach(w => {
  if (!members.has(w.memberId) || !plans.has(w.plan.id)) throw new Error("Broken workout " + w._id);
  if (!(w.finishedAt instanceof Date)) throw new Error("Expected a BSON date");
});
db.dailyActivity.find().forEach(d => {
  if (!members.has(d.memberId)) throw new Error("Unknown member for " + d._id);
  let sum = 0;
  for (const count of d.hours) sum += count;
  if (d.hours.length !== 24 || sum !== d.steps) throw new Error("Bad step count for " + d._id);
});
print("PASS: references, workout dates and daily totals");
