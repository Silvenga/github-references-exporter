import { $, argv } from "bun";

interface Repo {
  name: string;
  url: string;
}

const defaultOwners = ["Silvenga", "silvenga-docker", "filameta"];
const owners = argv.slice(2).length > 0 ? argv.slice(2) : defaultOwners;
const outputFile = "references.md";

async function listRepos(owner: string): Promise<Repo[]> {
  let stdout: string;
  try {
    stdout =
      await $`gh repo list ${owner} --source --limit 1000 --json name,url`.quiet().text();
  } catch (error) {
    throw new Error(`Failed to list repos for ${owner}: ${(error as Error).message}`);
  }
  return JSON.parse(stdout) as Repo[];
}

const reposByOwner = await Promise.all(owners.map(listRepos));
const repos = reposByOwner.flat();

repos.sort((a, b) => a.name.localeCompare(b.name));

const lines = repos.map(
  (repo) => `- ${repo.name}: ${repo.url}.git`,
);

const markdown = `${lines.join("\n")}\n`;

await Bun.write(outputFile, markdown);

console.log(`Wrote ${repos.length} repos to ${outputFile}`);
