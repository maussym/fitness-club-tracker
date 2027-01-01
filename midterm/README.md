# Fitness club and tracker

Midterm project for Advanced Databases (NoSQL), Topic 9, SE-2527

[Midterm report (PDF)](docs/Midterm_Makazhan_Maussymzhan_SE-2527.pdf) | [Editable report (Word)](docs/Midterm_Makazhan_Maussymzhan_SE-2527.docx)

This project tracks workout plans, completed workouts and daily steps. It uses five [linked collections](docs/CRD.png). All 2,160 sample records are in this folder.

## Set up the database once

Install MongoDB Community Server, MongoDB Shell, MongoDB Database Tools and Python 3.10 or later. Start the local MongoDB service. Open PowerShell in this folder, next to setup.py. The commands below are terminal commands. If the prompt ends in `test>`, type `exit` to leave mongosh first.

```powershell
mongosh --version
mongoimport --version
python --version
python setup.py
```

On Windows, use `py` if Python was installed with the Python launcher. On macOS or Linux use `python3` in a virtual environment. The setup itself uses only Python's standard library.

Setup creates the five collections in `fitness_midterm` and calls mongoimport once for each included JSON file. It stops if any project collection already exists. The setup never drops a database. You need to run it only once.

## Try one query

Run `mongosh fitness_midterm` in your terminal. In the MongoDB shell, count the days when member M1042 reached her daily goal.

```js
db.dailyActivity.countDocuments({ memberId: "M1042", $expr: { $gte: ["$steps", "$goal"] } })
```

The answer is **8 out of 14 days**. Each document covers one day. The filter selects one member. `$expr` lets MongoDB compare two fields, and `$gte` counts days when the member reached or passed the goal.

Type `exit` to return to your terminal.

## Check the database and demonstrate CRUD

```powershell
mongosh fitness_midterm --quiet --file scripts/check.js
mongosh fitness_midterm --quiet --file scripts/validation.js
mongosh fitness_midterm --quiet --file scripts/crud.js
mongosh fitness_midterm --quiet --file scripts/check.js
```

The check should show 2,160 documents both times. The validation script tries ten bad inserts. MongoDB returns 121 for an invalid document and 11000 for a duplicate email. The script prints PASS only when the expected error is received.

Queries 1 to 16 are read-only. Queries 17 to 24 create three temporary profiles, update them, display the changes and remove only those profiles. If the demo stops partway through, check IDs M9901, M9902 and M9903 before trying again. The script refuses to start writes if those IDs already exist.

For a second clean run, use `python setup.py --db fitness_practice` and replace `fitness_midterm` with `fitness_practice` in subsequent commands. Use `--port` with setup.py if your local MongoDB runs on a different port.

## Python driver

```powershell
python -m pip install -r requirements.txt
python scripts/driver.py
```

The [driver](scripts/driver.py) uses PyMongo to ping the server and read one member, their first saved plan and three daily step counts. An alternative local URI can be passed as its first argument.

## Explore one member

Start `mongosh fitness_midterm` and run these queries one at a time.

```js
db.members.findOne({ _id: "M1042" })
db.plans.findOne({ _id: "P0084" })
db.dailyActivity.findOne({ memberId: "M1042", day: "2026-12-01" }, { _id: 0, goal: 1, steps: 1 })
db.workouts.countDocuments({ memberId: "M1042" })
```

Aigerim saved Full body foundations. On December 1 she walked 8,774 steps against an 8,000 goal. She completed six sessions during the two weeks.

## Data and evidence

| Collection | Documents | Purpose |
| --- | ---: | --- |
| trainers | 12 | Staff profiles |
| plans | 48 | Four plans per trainer with embedded exercises |
| members | 100 | Profiles with up to three distinct saved plan IDs |
| workouts | 600 | Six completed sessions per member |
| dailyActivity | 1,400 | Fourteen days per member, 24 counts per day |

All records are synthetic. The data files contain one Extended JSON document per line. Dates in workouts import as BSON dates. To rebuild the files from seed 2527 use `python scripts/generate.py` with Python 3.12. This replaces the local JSON files only. You can skip this step if you use the included files.

For example, setup runs this command for the members file after creating the schema. Do not repeat it on an already populated database.

```sh
mongoimport --uri mongodb://127.0.0.1:27017/fitness_midterm --collection members --file data/members.json --stopOnError
```

- [Schema](scripts/schema.js) and [negative tests](scripts/validation.js)
- [24 queries](scripts/crud.js) and [complete output](docs/results.txt)
- [Import](docs/setup.png), [validation](docs/validation.png), [driver](docs/driver.png), [query output](docs/queries.png) and [final check](docs/check.png)
- [Conceptual diagram](docs/ERD.png) and [MongoDB model](docs/CRD.png)

Tested locally with MongoDB 8.0.40, mongosh 2.14.4, Database Tools 100.20.1 and PyMongo 4.13.2. The schema validates document contents. The separate check script detects broken references across collections. Unique indexes protect member emails and member-day pairs.

## Team responsibilities

| Team member | Area | Files and demonstration |
| --- | --- | --- |
| Baubek Serikbay | Schema and validation | Explain the [diagram](docs/CRD.png) and [five schemas](scripts/schema.js). Run [ten rejection tests](scripts/validation.js) and distinguish schema errors from duplicate keys. |
| Maussymzhan Makazhan | CRUD and testing | Run [24 queries](scripts/crud.js), compare the [results](docs/results.txt) and verify that the demo removes only its three temporary members. |
| Kuralay Bekbolatkyzy | Data and integration | Review the [generator](scripts/generate.py), [import](setup.py) 2,160 documents, [check references](scripts/check.js) and demonstrate the [Python driver](scripts/driver.py). |
