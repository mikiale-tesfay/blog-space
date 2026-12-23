import dotenv from "dotenv";
import mongoose from "mongoose";
import Class from "./models/class.js";
import Department from "./models/curricullum/Department.js";
import School from "./models/curricullum/SchoolModel.js";
import Subject from "./models/curricullum/Subject.js";
import User from "./models/userModel.js";

dotenv.config();

// One-time backfill: stamp schoolId on Class and Subject documents
// created before the field existed. (Student/Teacher profiles were merged
// into User by migrateUserProfiles.js — their schoolId lives on User now.)
// Run with: node migrateSchoolIds.js
const backfill = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const userSchoolMap = new Map(
    (await User.find({ schoolId: { $ne: null } }).select("schoolId")).map((u) => [u._id.toString(), u.schoolId]),
  );
  const deptSchoolMap = new Map(
    (await Department.find({ schoolId: { $ne: null } }).select("schoolId")).map((d) => [d._id.toString(), d.schoolId]),
  );

  // Subjects: via department -> Department.schoolId
  {
    const docs = await Subject.find({ schoolId: null }).select("department");
    let updated = 0;
    for (const doc of docs) {
      const sid = deptSchoolMap.get(doc.department?.toString());
      if (sid) {
        doc.schoolId = sid;
        await doc.save();
        updated++;
      }
    }
    console.log(`Subject: ${updated}/${docs.length} backfilled`);
  }

  // Classes: class.teacher stores a User id (see createClass)
  {
    const docs = await Class.find({ schoolId: null }).select("teacher");
    let updated = 0;
    for (const doc of docs) {
      const sid = userSchoolMap.get(doc.teacher?.toString());
      if (sid) {
        doc.schoolId = sid;
        await doc.save();
        updated++;
      }
    }
    console.log(`Class schoolId: ${updated}/${docs.length} backfilled`);
  }

  // Classes: departmentId from the legacy `department` name string, matched
  // within the class's school
  {
    const deptByName = new Map(
      (await Department.find({ schoolId: { $ne: null } }).select("name schoolId")).map((d) => [
        `${d.schoolId}_${d.name}`,
        d._id,
      ]),
    );
    const docs = await Class.find({ departmentId: null, department: { $ne: null }, schoolId: { $ne: null } }).select(
      "department schoolId",
    );
    let updated = 0;
    for (const doc of docs) {
      const deptId = deptByName.get(`${doc.schoolId}_${doc.department}`);
      if (deptId) {
        doc.departmentId = deptId;
        await doc.save();
        updated++;
      }
    }
    console.log(`Class departmentId: ${updated}/${docs.length} backfilled`);
  }

  const schoolCount = await School.countDocuments();
  console.log(`Done. (${schoolCount} schools in database)`);
  await mongoose.disconnect();
};

backfill().catch((err) => {
  console.error("Backfill failed:", err);
  process.exit(1);
});
