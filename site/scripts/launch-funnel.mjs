// Produce a GA4 Data API runReport request, or summarize its tab-separated output.
import { readFileSync } from "node:fs";
import { duplicateGuide, guides } from "../src/lib/launch-plan.ts";

const paths = [...Object.keys(guides), duplicateGuide].map((slug) => "/routes/" + slug);
const stages = {
  js_page_view: "Guide views",
  launch_plan_built: "Plans",
  launch_plan_dialog_opened: "Dialogs",
  launch_plan_requested: "Queued",
  launch_plan_opt_in_requested: "Opt-ins requested",
  launch_plan_confirmed: "Confirmed",
  launch_plan_unsubscribed: "Unsubscribed",
};
const columns = ["eventName", "customEvent:path", "customEvent:traffic_class"];
if (process.argv[2] === "--query") {
  console.log(
    JSON.stringify({
      dateRanges: [{ startDate: process.argv[3] || "7daysAgo", endDate: process.argv[4] || "yesterday" }],
      dimensions: columns.map((name) => ({ name })),
      metrics: [{ name: "eventCount" }],
      dimensionFilter: {
        andGroup: {
          expressions: [
            ["eventName", Object.keys(stages)],
            ["customEvent:path", paths],
          ].map(([fieldName, values]) => ({ filter: { fieldName, inListFilter: { values } } })),
        },
      },
    }),
  );
  process.exit(0);
}
const [header, ...rows] = readFileSync(0, "utf8").trim().split(/\r?\n/);
if (header !== [...columns, "eventCount"].join("\t"))
  throw Error("Expected GA4 TSV with eventName, path, traffic_class and eventCount");
const counts = Object.fromEntries(
  [...paths, "Total"].map((path) => [path, Object.fromEntries(Object.keys(stages).map((event) => [event, 0]))]),
);
for (const row of rows) {
  const [event, path, traffic, value] = row.split("\t");
  if (traffic !== "browser" || !paths.includes(path) || !Object.hasOwn(stages, event)) continue;
  if (!/^\d+$/.test(value)) throw Error("Invalid event count");
  counts[path][event] += Number(value);
  counts.Total[event] += Number(value);
}
const ratio = (a, b) => (b ? ((100 * a) / b).toFixed(1) + "%" : "—");
console.log(["Guide", ...Object.values(stages), "Plans/views", "Queued/plans", "Confirmed/opt-ins"].join("\t"));
for (const [path, c] of Object.entries(counts)) {
  console.log(
    [
      path,
      ...Object.values(c),
      ratio(c.launch_plan_built, c.js_page_view),
      ratio(c.launch_plan_requested, c.launch_plan_built),
      ratio(c.launch_plan_confirmed, c.launch_plan_opt_in_requested),
    ].join("\t"),
  );
}
