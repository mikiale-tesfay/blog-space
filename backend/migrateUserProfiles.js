import dotenv from "dotenv";
import mongoose from "mongoose";
import Assessment from "./models/assessmentModel.js";
import Class from "./models/class.js";
import Department from "./models/curricullum/Department.js";
import SubjectClass from "./models/curricullum/subjectClassTeacher.js";
import Group from "./models/groupModel.js";
import Quiz from "./models/quizModel.js";
import User from "./models/userModel.js";

dotenv.config();

// Legacy collections — defined inline so this script still works after
// models/students.js and models/teachers.js are deleted.
const LegacyStudent = mongoose.model(
  "LegacyStudent",
  new mongoose.Schema(
    {
      accountId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      department: String,
      classId: { type: mongoose.Schema.Types.ObjectId, ref: "Class" },
      schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
      group: { type: mongoose.Schema.Types.ObjectId, ref: "Group" },
      isCoordinator: Boolean,
    },
    { timestamps: true },
  ),
  "students",
);

const LegacyTeacher = mongoose.model(
  "LegacyTeacher",
  new mongoose.Schema(
    {
      accountId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      subjectId: { type: mongoose.Schema.Types.ObjectId, ref: "Subject" },
      classes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Class" }],
      schoolId: { type: mongoose.Schema.Types.ObjectId, ref: "School" },
    },
    { timestamps: true },
  ),
  "teachers",
);

// One-time migration: merge Student/Teacher profile docs into User,
// then rewrite every stored reference from profile id -> user id.
// Run with: node migrateUserProfiles.js
// The old "students"/"teachers" collections are LEFT IN PLACE — drop them
// manually after verifying everything works.
const migrate = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const students = await LegacyStudent.find();
  const teachers = await LegacyTeacher.find();
  console.log(`Found ${students.length} student profiles, ${teachers.length} teacher profiles`);

  // studentDocId -> userId, teacherDocId -> userId
  const studentToUser = new Map(students.map((s) => [s._id.toString(), s.accountId]));
  const teacherToUser = new Map(teachers.map((t) => [t._id.toString(), t.accountId]));

  // Department lookup by school+name for converting the legacy `department` string
  const departments = await Department.find({ schoolId: { $ne: null } }).select("name schoolId");
  const deptByName = new Map(departments.map((d) => [`${d.schoolId}_${d.name}`, d._id]));

  // 1. Merge student profiles into User
  let studentsUpdated = 0;
  for (const s of students) {
    if (!s.accountId) continue;
    const departmentId = s.department ? deptByName.get(`${s.schoolId}_${s.department}`) || null : null;
    await User.findByIdAndUpdate(s.accountId, {
      role: "student",
      classId: s.classId || null,
      departmentId,
      schoolId: s.schoolId || null,
      ...(s.group !== undefined ? { group: s.group } : {}),
      ...(s.isCoordinator !== undefined ? { isCoordinator: s.isCoordinator } : {}),
    });
    studentsUpdated++;
  }
  console.log(`Users updated from student profiles: ${studentsUpdated}`);

  // 2. Merge teacher profiles into User
  let teachersUpdated = 0;
  for (const t of teachers) {
    if (!t.accountId) continue;
    await User.findByIdAndUpdate(t.accountId, {
      role: "teacher",
      subjectId: t.subjectId || null,
      classes: t.classes || [],
      schoolId: t.schoolId || null,
    });
    teachersUpdated++;
  }
  console.log(`Users updated from teacher profiles: ${teachersUpdated}`);

  // 3. Rewrite Group.students: student profile ids -> user ids
  {
    const groups = await Group.find({ students: { $exists: true, $ne: [] } });
    let changed = 0;
    for (const g of groups) {
      const mapped = g.students.map((id) => studentToUser.get(id.toString()) || id);
      const deduped = [...new Set(mapped.map(String))].map((id) => new mongoose.Types.ObjectId(id));
      if (deduped.length !== g.students.length || deduped.some((id, i) => id.toString() !== g.students[i]?.toString())) {
        g.students = deduped;
        await g.save();
        changed++;
      }
    }
    console.log(`Groups rewritten: ${changed}/${groups.length}`);
  }

  // 4. Rewrite quiz + assessment submission studentIds
  for (const Model of [Quiz, Assessment]) {
    const docs = await Model.find({ "submissions.0": { $exists: true } });
    let changed = 0;
    for (const doc of docs) {
      let dirty = false;
      for (const sub of doc.submissions) {
        const mapped = studentToUser.get(sub.studentId?.toString());
        if (mapped) {
          sub.studentId = mapped;
          dirty = true;
        }
      }
      if (dirty) {
        await doc.save();
        changed++;
      }
    }
    console.log(`${Model.modelName} submissions rewritten: ${changed}/${docs.length}`);
  }

  // 5. Rewrite SubjectClass.teacherId: teacher profile id -> user id
  {
    const docs = await SubjectClass.find({ teacherId: { $ne: null } });
    let changed = 0;
    for (const doc of docs) {
      const mapped = teacherToUser.get(doc.teacherId?.toString());
      if (mapped) {
        doc.teacherId = mapped;
        await doc.save();
        changed++;
      }
    }
    console.log(`SubjectClass teacherIds rewritten: ${changed}/${docs.length}`);
  }

  console.log("Done. Old 'students'/'teachers' collections left in place — drop them manually after verifying.");
  await mongoose.disconnect();
};

migrate().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
