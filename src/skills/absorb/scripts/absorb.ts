#!/usr/bin/env bun
/**
 * Absorption Engine — Fetch, Digest, Adapt, Integrate External Skills
 * 
 * Uses Bun Shell for clean execution.
 * Also works with: npx tsx scripts/main.ts
 */
import { $ } from "bun";
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "fs";
import { join, dirname, basename } from "path";
import { homedir } from "os";

const args = process.argv.slice(2);
const command = args[0];
const argValue = args[1];

const HOME = homedir();
const OMQ_ROOT = join(HOME, ".omq");
const ABSORB_DIR = join(OMQ_ROOT, "absorb");
const SOURCES_DIR = join(ABSORB_DIR, "sources");
const FETCHED_DIR = join(ABSORB_DIR, "fetched");
const DIGESTING_DIR = join(ABSORB_DIR, "digesting");
const ADAPTED_DIR = join(ABSORB_DIR, "adapted");
const INTEGRATED_DIR = join(ABSORB_DIR, "integrated");
const LOG_FILE = join(ABSORB_DIR, "log.txt");
const SOURCES_FILE = join(SOURCES_DIR, "registered.txt");

// Ensure directories exist
function ensureDirs() {
  [SOURCES_DIR, FETCHED_DIR, DIGESTING_DIR, ADAPTED_DIR, INTEGRATED_DIR].forEach(dir => {
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }
  });
}

// Log action
function log(action: string, message: string) {
  const timestamp = new Date().toISOString();
  const line = `${timestamp} ${action}: ${message}\n`;
  writeFileSync(LOG_FILE, line, { flag: 'a' });
  console.log(line.trim());
}

// Register a new source
async function registerSource(source: string, type: 'github' | 'local' | 'url' | 'npm') {
  ensureDirs();
  const line = `${type}:${source}\n`;
  writeFileSync(SOURCES_FILE, line, { flag: 'a' });
  log("SOURCE_REGISTERED", `${type}:${source}`);
  console.log(`✓ Registered source: ${type}:${source}`);
}

// Fetch from GitHub
async function fetchGithub(repo: string) {
  ensureDirs();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const dest = join(FETCHED_DIR, timestamp, repo.replace(/\//g, '_'));
  
  console.log(`Fetching ${repo}...`);
  
  try {
    // Use ghq to clone
    await $`ghq get ${repo}`.quiet();
    
    // Get ghq root and copy
    const ghqRoot = (await $`ghq root`.text()).trim();
    const srcPath = join(ghqRoot, "github.com", repo);
    
    mkdirSync(dest, { recursive: true });
    await $`cp -r ${srcPath}/* ${dest}`.quiet();
    
    // Write source metadata
    writeFileSync(join(dest, ".source"), `github:${repo}\n`);
    
    log("FETCHED", `github:${repo} → ${dest}`);
    console.log(`✓ Fetched to: ${dest}`);
  } catch (error) {
    log("FETCH_ERROR", `github:${repo} - ${error}`);
    console.error(`✗ Failed to fetch: ${error}`);
    process.exit(1);
  }
}

// Fetch from local path
async function fetchLocal(srcPath: string) {
  ensureDirs();
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const name = basename(srcPath);
  const dest = join(FETCHED_DIR, timestamp, name);
  
  console.log(`Fetching from ${srcPath}...`);
  
  try {
    mkdirSync(dest, { recursive: true });
    await $`cp -r ${srcPath}/* ${dest}`.quiet();
    
    writeFileSync(join(dest, ".source"), `local:${srcPath}\n`);
    
    log("FETCHED", `local:${srcPath} → ${dest}`);
    console.log(`✓ Fetched to: ${dest}`);
  } catch (error) {
    log("FETCH_ERROR", `local:${srcPath} - ${error}`);
    console.error(`✗ Failed to fetch: ${error}`);
    process.exit(1);
  }
}

// Digest a skill - analyze patterns
async function digestSkill(skillDir: string) {
  const skillName = basename(skillDir);
  const skillMd = join(skillDir, "SKILL.md");
  
  if (!existsSync(skillMd)) {
    log("DIGEST_SKIP", `${skillName} - no SKILL.md`);
    return null;
  }
  
  const content = readFileSync(skillMd, 'utf-8');
  
  // Extract frontmatter
  const nameMatch = content.match(/^name:\s*(.+)$/m);
  const descMatch = content.match(/^description:\s*(.+)$/m);
  const argMatch = content.match(/^argument-hint:\s*(.+)$/m);
  
  // Count scripts
  const scriptsDir = join(skillDir, "scripts");
  let scriptCount = 0;
  if (existsSync(scriptsDir)) {
    scriptCount = readdirSync(scriptsDir).filter(f => f.endsWith('.ts') || f.endsWith('.py')).length;
  }
  
  // Detect hooks
  const hasHooks = existsSync(join(skillDir, "hooks", "hooks.json"));
  
  // Complexity score
  const lineCount = content.split('\n').length;
  let complexity = "low";
  if (lineCount > 200) complexity = "medium";
  if (lineCount > 500) complexity = "high";
  
  // Extract dependencies (simple grep)
  const deps: string[] = [];
  if (existsSync(scriptsDir)) {
    const scripts = readdirSync(scriptsDir).filter(f => f.endsWith('.ts') || f.endsWith('.py'));
    for (const script of scripts) {
      const scriptContent = readFileSync(join(scriptsDir, script), 'utf-8');
      const imports = scriptContent.match(/^import .+$/gm) || [];
      deps.push(...imports.map(i => i.replace('import ', '').split(' ')[0]));
    }
  }
  
  const digest = {
    name: nameMatch?.[1]?.trim() || skillName,
    description: descMatch?.[1]?.trim() || '',
    argument_hint: argMatch?.[1]?.trim() || '',
    script_count: scriptCount,
    has_hooks: hasHooks,
    complexity,
    line_count: lineCount,
    dependencies: [...new Set(deps)],
    fetched_at: new Date().toISOString(),
    source: existsSync(join(skillDir, ".source")) 
      ? readFileSync(join(skillDir, ".source"), 'utf-8').trim()
      : 'unknown'
  };
  
  // Write digest
  const digestDir = join(DIGESTING_DIR, skillName);
  mkdirSync(digestDir, { recursive: true });
  writeFileSync(join(digestDir, "digest.json"), JSON.stringify(digest, null, 2));
  
  log("DIGESTED", `${skillName} (${complexity}, ${scriptCount} scripts)`);
  console.log(`✓ Digested: ${skillName}`);
  
  return digest;
}

// Digest all skills in fetched directory
async function digestAll() {
  ensureDirs();
  
  // Find all skills in fetched dirs
  const timestamps = existsSync(FETCHED_DIR) ? readdirSync(FETCHED_DIR) : [];
  
  let count = 0;
  for (const ts of timestamps) {
    const tsDir = join(FETCHED_DIR, ts);
    if (!existsSync(tsDir)) continue;
    
    const items = readdirSync(tsDir);
    for (const item of items) {
      const skillDir = join(tsDir, item);
      if (existsSync(join(skillDir, "SKILL.md"))) {
        await digestSkill(skillDir);
        count++;
      }
    }
  }
  
  console.log(`\n✓ Digested ${count} skills`);
  log("DIGEST_COMPLETE", `${count} skills processed`);
}

// Adapt a skill to local context
async function adaptSkill(skillName: string) {
  ensureDirs();
  
  // Find the skill in digesting
  const digestFile = join(DIGESTING_DIR, skillName, "digest.json");
  if (!existsSync(digestFile)) {
    console.error(`✗ Skill not found in digesting: ${skillName}`);
    console.log("Run /absorb --digest first");
    return;
  }
  
  const digest = JSON.parse(readFileSync(digestFile, 'utf-8'));
  
  // Find source in fetched
  let sourceDir: string | null = null;
  const timestamps = readdirSync(FETCHED_DIR);
  for (const ts of timestamps) {
    const tsDir = join(FETCHED_DIR, ts);
    const items = readdirSync(tsDir);
    for (const item of items) {
      if (item.replace(/\//g, '_') === skillName || item === skillName) {
        sourceDir = join(tsDir, item);
        break;
      }
    }
    if (sourceDir) break;
  }
  
  if (!sourceDir) {
    console.error(`✗ Source not found for: ${skillName}`);
    return;
  }
  
  const adaptedDir = join(ADAPTED_DIR, skillName);
  
  console.log(`Adapting ${skillName}...`);
  
  // Copy files
  mkdirSync(adaptedDir, { recursive: true });
  await $`cp -r ${sourceDir}/* ${adaptedDir}`.quiet();
  
  // Inject local configuration
  const configReplacements: [string, string][] = [
    ['${OMQ_ROOT}', OMQ_ROOT],
    ['${QWEN_SKILLS}', join(HOME, '.qwen', 'skills')],
    ['${CLAUDE_PROJECTS}', join(HOME, '.claude', 'projects')],
  ];
  
  // Get ghq root
  try {
    const ghqRoot = (await $`ghq root`.text()).trim();
    configReplacements.push(['${GHQ_ROOT}', ghqRoot]);
  } catch {}
  
  // Adapt scripts
  const scriptsDir = join(adaptedDir, "scripts");
  if (existsSync(scriptsDir)) {
    const scripts = readdirSync(scriptsDir).filter(f => f.endsWith('.ts') || f.endsWith('.py') || f.endsWith('.sh'));
    for (const script of scripts) {
      const scriptPath = join(scriptsDir, script);
      let content = readFileSync(scriptPath, 'utf-8');
      
      for (const [placeholder, value] of configReplacements) {
        content = content.replaceAll(placeholder, value);
      }
      
      writeFileSync(scriptPath, content);
    }
  }
  
  // Write adaptation log
  const adaptationLog = `# Adaptation Log

**Skill**: ${skillName}
**Adapted At**: ${new Date().toISOString()}
**Source**: ${digest.source}

## Changes Made

${configReplacements.map(([p, v]) => `- Replaced ${p} with ${v}`).join('\n')}

## Compatibility Check

- [ ] Scripts executable
- [ ] Dependencies available
- [ ] Hooks compatible
- [ ] No breaking changes
`;
  
  writeFileSync(join(adaptedDir, "ADAPTATION.md"), adaptationLog);
  
  log("ADAPTED", skillName);
  console.log(`✓ Adapted: ${skillName}`);
}

// Validate a skill before integration
async function validateSkill(skillDir: string): Promise<boolean> {
  const skillName = basename(skillDir);
  const skillMd = join(skillDir, "SKILL.md");
  
  // Check required files
  if (!existsSync(skillMd)) {
    log("VALIDATION_FAIL", `${skillName} - missing SKILL.md`);
    return false;
  }
  
  // Check frontmatter
  const content = readFileSync(skillMd, 'utf-8');
  if (!content.match(/^name:\s*.+$/m) || !content.match(/^description:\s*.+$/m)) {
    log("VALIDATION_FAIL", `${skillName} - invalid frontmatter`);
    return false;
  }
  
  // Try to build TypeScript scripts
  const scriptsDir = join(skillDir, "scripts");
  if (existsSync(scriptsDir)) {
    const tsScripts = readdirSync(scriptsDir).filter(f => f.endsWith('.ts'));
    for (const script of tsScripts) {
      try {
        await $`bun build ${join(scriptsDir, script)} --outdir=/tmp`.quiet();
      } catch (error) {
        log("VALIDATION_FAIL", `${skillName} - build error in ${script}`);
        return false;
      }
    }
  }
  
  log("VALIDATION_PASS", skillName);
  return true;
}

// Integrate adapted skills
async function integrateSkills() {
  ensureDirs();
  
  const targetDir = join(HOME, '.qwen', 'skills');
  const backupDir = join(OMQ_ROOT, 'backups', new Date().toISOString().replace(/[:.]/g, '-'));
  
  if (!existsSync(ADAPTED_DIR)) {
    console.log("No skills to integrate");
    return;
  }
  
  const adaptedSkills = readdirSync(ADAPTED_DIR);
  if (adaptedSkills.length === 0) {
    console.log("No skills to integrate");
    return;
  }
  
  console.log(`Integrating ${adaptedSkills.length} skills...`);
  
  let integrated = 0;
  let failed = 0;
  
  for (const skillName of adaptedSkills) {
    const skillDir = join(ADAPTED_DIR, skillName);
    
    // Validate
    if (!await validateSkill(skillDir)) {
      console.log(`✗ Validation failed: ${skillName}`);
      failed++;
      continue;
    }
    
    // Backup existing
    const targetPath = join(targetDir, skillName);
    if (existsSync(targetPath)) {
      mkdirSync(backupDir, { recursive: true });
      await $`cp -r ${targetPath} ${backupDir}`.quiet();
    }
    
    // Install
    mkdirSync(targetDir, { recursive: true });
    await $`cp -r ${skillDir}/* ${targetPath}`.quiet();
    
    // Move to integrated
    const integratedPath = join(INTEGRATED_DIR, skillName);
    rmSync(integratedPath, { recursive: true, force: true });
    await $`mv ${skillDir} ${integratedPath}`.quiet();
    
    integrated++;
    log("INTEGRATED", skillName);
    console.log(`✓ Integrated: ${skillName}`);
  }
  
  console.log(`\n✓ Integrated ${integrated} skills`);
  if (failed > 0) {
    console.log(`✗ Failed: ${failed} skills`);
  }
  if (existsSync(backupDir)) {
    console.log(`Backup: ${backupDir}`);
  }
}

// Show status
async function showStatus() {
  ensureDirs();
  
  const countFiles = (dir: string) => {
    if (!existsSync(dir)) return 0;
    return readdirSync(dir).filter(f => !f.startsWith('.')).length;
  };
  
  // Count sources
  let sourceCount = 0;
  if (existsSync(SOURCES_FILE)) {
    sourceCount = readFileSync(SOURCES_FILE, 'utf-8').split('\n').filter(l => l.trim()).length;
  }
  
  console.log(`
🧬 Absorption State
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Sources Registered: ${sourceCount}
Skills Fetched:     ${countFiles(FETCHED_DIR)}
Skills Digesting:   ${countFiles(DIGESTING_DIR)}
Skills Adapted:     ${countFiles(ADAPTED_DIR)}
Skills Integrated:  ${countFiles(INTEGRATED_DIR)}
`);
  
  // Show recent activity
  if (existsSync(LOG_FILE)) {
    const lines = readFileSync(LOG_FILE, 'utf-8').split('\n').filter(l => l.trim()).slice(-10);
    if (lines.length > 0) {
      console.log("Recent Activity:");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      lines.forEach(line => console.log(`  ${line}`));
    }
  }
}

// Main command handler
async function main() {
  ensureDirs();
  
  switch (command) {
    case '--fetch':
      if (!argValue) {
        console.log("Usage: /absorb --fetch <source>");
        console.log("  GitHub: owner/repo or URL");
        console.log("  Local:  ~/path/to/skills");
        console.log("  URL:    https://...");
        process.exit(1);
      }
      
      if (argValue.startsWith('http')) {
        await fetchLocal(argValue); // TODO: implement URL fetch
      } else if (argValue.startsWith('~') || argValue.startsWith('/')) {
        await fetchLocal(argValue.replace('~', HOME));
      } else {
        await fetchGithub(argValue);
      }
      break;
      
    case '--digest':
      await digestAll();
      break;
      
    case '--adapt':
      if (!argValue) {
        console.log("Usage: /absorb --adapt <skill-name>");
        process.exit(1);
      }
      await adaptSkill(argValue);
      break;
      
    case '--integrate':
      await integrateSkills();
      break;
      
    case '--status':
      await showStatus();
      break;
      
    case undefined:
      await showStatus();
      break;
      
    default:
      console.log(`Unknown command: ${command}`);
      console.log("\nUsage: /absorb [--fetch <source>|--digest|--adapt <skill>|--integrate|--status]");
      process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
