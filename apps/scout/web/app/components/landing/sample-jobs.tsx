import type { Job } from "@scout/shared";
import { Card } from "@foundry/ui";
import { JobRow } from "../jobs/job-row";

const HOUR = 60 * 60 * 1000;

/** Made up. The app's own rows show them, so this changes with the app. */
const sample: (Omit<Job, "id" | "postedAt" | "site" | "url"> & { hoursAgo: number })[] = [
  { title: "Senior Backend Engineer, Payments", company: "Paper Kite", location: "Remote, India", places: ["IN"], field: "backend", level: "senior", skills: ["go", "postgres", "kafka"], hoursAgo: 2 },
  { title: "Frontend Engineer", company: "Lantern Labs", location: "Remote, Europe", places: ["europe"], field: "frontend", level: "unstated", skills: ["typescript", "react"], hoursAgo: 9 },
  { title: "Staff Platform Engineer", company: "Tidewater", location: "Remote, Worldwide", places: ["worldwide"], field: "infrastructure", level: "staff", skills: ["kubernetes", "terraform", "aws"], hoursAgo: 30 },
];

export function SampleJobs() {
  return (
    <Card flush>
      <ul className="divide-y divide-line">
        {sample.map(({ hoursAgo, ...job }, id) => (
          <JobRow key={job.title} job={{ ...job, id, site: "greenhouse", url: "#", postedAt: Date.now() - hoursAgo * HOUR }} />
        ))}
      </ul>
    </Card>
  );
}
