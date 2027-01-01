import { lessons } from "../lib/learning-path-lessons";
import { learningPathBankVersion } from "../lib/learning-path-feature";
import { writeFileSync } from "node:fs";
const sql = (value:string)=>"'"+value.replace(/'/g,"''")+"'";
const rows=Object.entries(lessons).sort(([a],[b])=>a.localeCompare(b)).map(([id,l])=>"("+[sql(id),learningPathBankVersion(id),sql(JSON.stringify(l.check))+"::jsonb",sql(JSON.stringify(l.retry))+"::jsonb"].join(",")+")");
const generated="-- Generated from lib/learning-path-lessons.ts. Bump bank_version for changed published assessments.\ninsert into public.learning_path_v2_lessons(lesson_id,bank_version,check_questions,retry_questions) values\n"+rows.join(",\n")+"\non conflict (lesson_id) do update set bank_version=excluded.bank_version, check_questions=excluded.check_questions,retry_questions=excluded.retry_questions;\n";
writeFileSync("supabase/schema_learning_path_v2_seed.sql",generated,"utf8");
console.log(rows.length+" versioned lesson banks generated.");
