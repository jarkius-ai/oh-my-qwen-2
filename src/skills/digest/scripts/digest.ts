#!/usr/bin/env bun
/**
 * Digestion Engine — Analyze Skills, Extract Patterns, Build Catalog
 * 
 * Uses Bun Shell for clean execution.
 */
import { $ } from "bun";
import { existsSync, mkdirSync, writeFileSync, readFileSync, readdirSync } from "fs";
import { join, basename } from "path";
import { homedir } from "os";

const args = process.argv.slice(2);
const command = args[0];
const argValue = args[1];

const HOME = homedir();
const OMQ_ROOT = join(HOME, ".omq");
const DIGEST_DIR = join(OMQ_ROOT, "digest");
const ANALYZED_DIR = join(DIGEST_DIR, "analyzed");
const PATTERNS_DIR = join(DIGEST_DIR, "patterns");
const CATALOG_DIR = join(DIGEST_DIR, "catalog");
const NUTRIENTS_DIR = join(DIGEST_DIR, "nutrients");
const LOG_FILE = join(DIGEST_DIR, "log.txt");

// Ensure directories exist
function ensureDirs() {
  [ANALYZED_DIR, PATTERNS_DIR, CATALOG_DIR, NUTRIENTS_DIR].forEach(dir => {
    if (!existsSync(dir)) {
      mkdirSync(join(dir, "structure"), { recursive: true });
      mkdirSync(join(dir, "workflow"), { recursive: true });
      mkdirSync(join(dir, "code"), { recursive: true });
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

// Analyze a skill
async function analyzeSkill(skillName: string) {
  const skillsDir = join(HOME, '.qwen', 'skills');
  const skillDir = join(skillsDir, skillName);
  
  if (!existsSync(skillDir)) {
    console.error(`✗ Skill not found: ${skillName}`);
    return;
  }
  
  console.log(`Analyzing ${skillName}...`);
  
  // Structure analysis
  let fileCount = 0, dirCount = 0, scriptCount = 0;
  try {
    const files = await $`find ${skillDir} -type f`.text();
    fileCount = files.trim().split('\n').filter(Boolean).length;
    
    const dirs = await $`find ${skillDir} -type d`.text();
    dirCount = dirs.trim().split('\n').filter(Boolean).length;
    
    const scripts = await $`find ${skillDir}/scripts -name "*.ts" -o -name "*.py" 2>/dev/null`.text();
    scriptCount = scripts.trim().split('\n').filter(Boolean).length;
  } catch {}
  
  // Content analysis
  let markdownLines = 0, codeLines = 0;
  try {
    const mdContent = await $`find ${skillDir} -name "*.md" -exec cat {} \\;`.text();
    markdownLines = mdContent.split('\n').length;
    
    const codeContent = await $`find ${skillDir}/scripts \\( -name "*.ts" -o -name "*.py" \\) -exec cat {} \\; 2>/dev/null`.text();
    codeLines = codeContent.split('\n').length;
  } catch {}
  
  // Complexity rating
  const totalLines = markdownLines + codeLines;
  let complexityRating = "low";
  if (totalLines > 300) complexityRating = "medium";
  if (totalLines > 800) complexityRating = "high";
  
  // Dependencies
  const deps: string[] = [];
  const scriptsDir = join(skillDir, "scripts");
  if (existsSync(scriptsDir)) {
    const scripts = readdirSync(scriptsDir).filter(f => f.endsWith('.ts') || f.endsWith('.py'));
    for (const script of scripts) {
      const content = readFileSync(join(scriptsDir, script), 'utf-8');
      const imports = content.match(/^import .+$/gm) || [];
      deps.push(...imports.map(i => i.replace('import ', '').split(' ')[0]));
    }
  }
  
  // Hooks
  let hasHooks = false;
  if (existsSync(join(skillDir, "hooks", "hooks.json"))) {
    hasHooks = true;
  }
  
  const analysis = {
    skill: skillName,
    analyzed_at: new Date().toISOString(),
    structure: {
      files: fileCount,
      directories: dirCount,
      scripts: scriptCount
    },
    content: {
      markdown_lines: markdownLines,
      code_lines: codeLines,
      total_lines: totalLines
    },
    complexity: {
      rating: complexityRating
    },
    dependencies: [...new Set(deps)],
    has_hooks: hasHooks
  };
  
  // Write analysis
  const outputDir = join(ANALYZED_DIR, skillName);
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "analysis.json"), JSON.stringify(analysis, null, 2));
  
  log("ANALYZED", `${skillName} (${complexityRating}, ${fileCount} files)`);
  console.log(`✓ Analyzed: ${skillName}`);
  console.log(`  Files: ${fileCount}, Scripts: ${scriptCount}, Lines: ${totalLines}`);
}

// Extract patterns from a skill
async function extractPatterns(skillName: string, patternType?: string) {
  const analysisFile = join(ANALYZED_DIR, skillName, "analysis.json");
  if (!existsSync(analysisFile)) {
    console.error(`✗ Skill not analyzed: ${skillName}`);
    console.log("Run /digest --analyze first");
    return;
  }
  
  const skillDir = join(HOME, '.qwen', 'skills', skillName);
  console.log(`Extracting patterns from ${skillName}...`);
  
  // Extract structure pattern
  if (!patternType || patternType === 'structure') {
    try {
      const files = await $`find ${skillDir} -type f`.text();
      const structure = files.trim().split('\n')
        .map(f => f.replace(`${skillDir}/`, ''))
        .sort();
      
      const patternFile = join(PATTERNS_DIR, "structure", `${skillName}.json`);
      mkdirSync(dirname(patternFile), { recursive: true });
      writeFileSync(patternFile, JSON.stringify({
        pattern_type: "structure",
        source: skillName,
        extracted_at: new Date().toISOString(),
        template: structure
      }, null, 2));
      
      log("EXTRACTED", `${skillName}:structure`);
    } catch (e) {}
  }
  
  // Extract workflow pattern
  if (!patternType || patternType === 'workflow') {
    try {
      const skillMd = join(skillDir, "SKILL.md");
      const content = readFileSync(skillMd, 'utf-8');
      const steps = content.match(/^## Step [0-9]+:.*$/gm) || [];
      const stepTexts = steps.map(s => s.replace('## Step ', '').replace(/:.*$/, ''));
      
      const patternFile = join(PATTERNS_DIR, "workflow", `${skillName}.json`);
      mkdirSync(dirname(patternFile), { recursive: true });
      writeFileSync(patternFile, JSON.stringify({
        pattern_type: "workflow",
        source: skillName,
        extracted_at: new Date().toISOString(),
        steps: stepTexts
      }, null, 2));
      
      log("EXTRACTED", `${skillName}:workflow`);
    } catch (e) {}
  }
  
  // Extract code patterns
  if (!patternType || patternType === 'code') {
    try {
      const scriptsDir = join(skillDir, "scripts");
      const imports: string[] = [];
      const functions: string[] = [];
      
      if (existsSync(scriptsDir)) {
        const scripts = readdirSync(scriptsDir).filter(f => f.endsWith('.ts'));
        for (const script of scripts) {
          const content = readFileSync(join(scriptsDir, script), 'utf-8');
          const imp = content.match(/^import .+$/gm) || [];
          const func = content.match(/^(export )?(async )?function \w+/gm) || [];
          imports.push(...imp);
          functions.push(...func);
        }
      }
      
      const patternFile = join(PATTERNS_DIR, "code", `${skillName}.json`);
      mkdirSync(dirname(patternFile), { recursive: true });
      writeFileSync(patternFile, JSON.stringify({
        pattern_type: "code",
        source: skillName,
        extracted_at: new Date().toISOString(),
        imports: [...new Set(imports)],
        functions: [...new Set(functions)]
      }, null, 2));
      
      log("EXTRACTED", `${skillName}:code`);
    } catch (e) {}
  }
  
  console.log(`✓ Extracted patterns from ${skillName}`);
}

// Build pattern catalog
async function buildCatalog() {
  console.log("Building pattern catalog...");
  
  const catalogIndex: Record<string, any> = {};
  
  for (const type of ['structure', 'workflow', 'code']) {
    const typeDir = join(PATTERNS_DIR, type);
    if (!existsSync(typeDir)) continue;
    
    const patterns = readdirSync(typeDir)
      .filter(f => f.endsWith('.json'))
      .map(f => f.replace('.json', ''));
    
    catalogIndex[type] = {
      count: patterns.length,
      patterns
    };
    
    writeFileSync(join(CATALOG_DIR, `${type}_index.json`), JSON.stringify({
      pattern_type: type,
      updated_at: new Date().toISOString(),
      count: patterns.length,
      patterns
    }, null, 2));
  }
  
  writeFileSync(join(CATALOG_DIR, "master.json"), JSON.stringify({
    generated_at: new Date().toISOString(),
    types: Object.keys(catalogIndex),
    index: catalogIndex,
    description: "Reusable patterns extracted from oh-my-qwen skills"
  }, null, 2));
  
  log("CATALOG_BUILT", `${Object.keys(catalogIndex).length} types`);
  console.log("✓ Catalog built");
}

// Show status
async function showStatus() {
  const countFiles = (dir: string) => {
    if (!existsSync(dir)) return 0;
    return readdirSync(dir).filter(f => !f.startsWith('.') && f.endsWith('.json')).length;
  };
  
  console.log(`
🧪 Digestion State
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Skills Analyzed:    ${countFiles(ANALYZED_DIR)}
Patterns Extracted: ${countFiles(PATTERNS_DIR)}
Catalog Entries:    ${countFiles(CATALOG_DIR)}
Nutrients:          ${countFiles(NUTRIENTS_DIR)}

Pattern Types: structure, workflow, code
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

// Main
async function main() {
  ensureDirs();
  
  switch (command) {
    case '--analyze':
      if (!argValue) {
        console.log("Usage: /digest --analyze <skill-name>");
        process.exit(1);
      }
      await analyzeSkill(argValue);
      break;
      
    case '--extract':
      if (!argValue) {
        console.log("Usage: /digest --extract <pattern-type> [skill-name]");
        console.log("Types: structure, workflow, code");
        process.exit(1);
      }
      // If second arg is provided, extract from specific skill
      if (args[2]) {
        await extractPatterns(args[2], argValue);
      } else {
        // Extract from all analyzed skills
        const analyzed = existsSync(ANALYZED_DIR) ? readdirSync(ANALYZED_DIR) : [];
        for (const skill of analyzed) {
          await extractPatterns(skill, argValue);
        }
      }
      break;
      
    case '--patterns':
      await showStatus();
      break;
      
    case '--catalog':
      await buildCatalog();
      break;
      
    case undefined:
      await showStatus();
      break;
      
    default:
      console.log(`Unknown command: ${command}`);
      console.log("\nUsage: /digest [--analyze <skill>|--extract <type>|--patterns|--catalog]");
      process.exit(1);
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
