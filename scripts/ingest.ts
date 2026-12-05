import { ingestGithub } from './ingest-github';
import { scanLocalFolders } from './scan-local';
import { matchProjects } from './match-projects';

async function main(): Promise<void> {
  const force = process.argv.includes('--refresh');
  const gh = await ingestGithub(force);
  const local = scanLocalFolders();
  const matched = matchProjects();

  console.log(`GitHub (${gh.source}): ${gh.repos.length} repos`);
  console.log(`Local scan: ${local.folders.length} folders`);
  console.log(
    `Matched: ${matched.matched.length} | GitHub-only: ${matched.githubOnly.length} | Local-only: ${Object.values(matched.localOnlyBySemester).flat().length}`,
  );
}

main().catch((err) => {
  console.error('Ingest failed:', (err as Error).message);
  process.exit(1);
});
