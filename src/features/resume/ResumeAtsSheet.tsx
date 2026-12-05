import type {
  AchievementsFile,
  Profile,
  ProjectFrontmatter,
  Semester,
} from '@/content/schemas';

interface ResumeAtsSheetProps {
  profile: Profile;
  projects: ProjectFrontmatter[];
  semesters: Semester[];
  achievements: AchievementsFile;
}

export function ResumeAtsSheet({
  profile,
  projects,
  semesters,
  achievements,
}: ResumeAtsSheetProps) {
  const flagships = projects.filter((p) => p.tier === 'FLAGSHIP');
  const courses = semesters.flatMap((s) =>
    s.courses.map((c) => c.replace(/\s+in C:\/[^\s)]+/gi, '')),
  );
  const github = profile.contact.links.find((l) => l.platform === 'github');
  const linkedin = profile.contact.links.find((l) => l.platform === 'linkedin');
  const leetcode = profile.contact.links.find((l) => l.platform === 'leetcode');

  return (
    <article
      aria-label="ATS-friendly printable resume generated from portfolio content"
      className="mx-auto max-w-[820px] space-y-5 bg-white p-6 font-sans text-sm leading-relaxed text-neutral-900 shadow-sm sm:p-10 print:max-w-none print:p-0 print:shadow-none"
    >
      {/* Header */}
      <div className="border-b-2 border-neutral-900 pb-3">
        <h2 className="text-2xl font-bold tracking-tight text-neutral-950">
          {profile.identity.displayName}
        </h2>
        <p className="mt-1 text-xs text-neutral-700">
          {profile.contact.email}
          {github && ` · ${github.url}`}
          {linkedin && ` · ${linkedin.url}`}
          {leetcode && ` · ${leetcode.url}`}
        </p>
        <p className="mt-0.5 text-xs text-neutral-600">
          {profile.purpose.availabilityBadge} · {profile.purpose.workPreference} · Target:{' '}
          {profile.purpose.targetRoles.join(', ')}
        </p>
      </div>

      {/* Summary */}
      <section className="space-y-1">
        <h3 className="border-b border-neutral-300 pb-0.5 text-xs font-bold tracking-wider text-neutral-900 uppercase">
          Summary
        </h3>
        <p className="text-xs leading-relaxed text-neutral-800">{profile.identity.bio}</p>
      </section>

      {/* Education */}
      <section className="space-y-1.5">
        <h3 className="border-b border-neutral-300 pb-0.5 text-xs font-bold tracking-wider text-neutral-900 uppercase">
          Education
        </h3>
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
          <p className="font-semibold text-neutral-950">
            {profile.education.institution} — {profile.education.degree}
          </p>
          <span className="text-neutral-600">
            Semester {profile.education.currentSemester} · Expected{' '}
            {profile.education.expectedGraduationYear}
          </span>
        </div>
        {courses.length > 0 && (
          <p className="text-xs text-neutral-700">
            <strong>Selected Coursework:</strong> {courses.join(' · ')}
          </p>
        )}
      </section>

      {/* Technical Skills */}
      <section className="space-y-1">
        <h3 className="border-b border-neutral-300 pb-0.5 text-xs font-bold tracking-wider text-neutral-900 uppercase">
          Technical Skills
        </h3>
        <ul className="space-y-0.5 text-xs text-neutral-800">
          <li>
            <strong>Languages:</strong> {profile.skills.languages.join(', ')}
          </li>
          <li>
            <strong>Strong Areas:</strong> Frontend, Backend, Cloud Architecture
          </li>
          <li>
            <strong>Comfortable Areas:</strong> AI / ML, Relational &amp; Local Databases (SQL / SQLite)
          </li>
          <li>
            <strong>Currently Studying:</strong> {profile.skills.currentlyLearning.join(', ')} ·{' '}
            <strong>Spoken Languages:</strong> {profile.identity.languages.join(', ')}
          </li>
        </ul>
      </section>

      {/* Selected Projects */}
      <section className="space-y-2.5">
        <h3 className="border-b border-neutral-300 pb-0.5 text-xs font-bold tracking-wider text-neutral-900 uppercase">
          Flagship Engineering Projects
        </h3>
        {flagships.map((proj) => (
          <div key={proj.slug} className="space-y-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
              <p className="font-bold text-neutral-950">
                {proj.title}{' '}
                <span className="font-normal text-neutral-600">({proj.stack.slice(0, 5).join(', ')})</span>
              </p>
              <span className="text-neutral-600">{proj.dates.updated}</span>
            </div>
            <p className="text-xs text-neutral-800">{proj.summary}</p>
            <ul className="list-disc space-y-0.5 pl-4 text-xs text-neutral-700">
              {proj.highlights.slice(0, 2).map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      {/* Activities & Hackathons */}
      <section className="space-y-1">
        <h3 className="border-b border-neutral-300 pb-0.5 text-xs font-bold tracking-wider text-neutral-900 uppercase">
          Clubs &amp; Hackathons
        </h3>
        <ul className="list-disc space-y-0.5 pl-4 text-xs text-neutral-800">
          {achievements.items.map((item) => (
            <li key={item.id}>
              <strong>{item.title}</strong> ({item.issuer}
              {item.date ? `, ${item.date}` : ''})
              {item.summary ? ` — ${item.summary}` : ''}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
