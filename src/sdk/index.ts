/**
 * OMQ SDK — Public API for oh-my-qwen workflow
 * 
 * Programmatic interface for managing todos, state, and subagents.
 * 
 * @example
 * ```typescript
 * import { OMQ } from './sdk';
 * 
 * const omq = new OMQ({ projectDir: '/path/to/project' });
 * await omq.todos.add('Implement auth flow');
 * const todos = await omq.todos.list();
 * await omq.state.set('current-phase', 'development');
 * ```
 */

import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join, resolve, dirname } from 'node:path';
import { homedir } from 'node:os';

export interface TodoItem {
  id: string;
  title: string;
  problem: string;
  solution?: string;
  files?: string[];
  area: string;
  status: 'pending' | 'completed';
  createdAt: string;
}

export interface OMQState {
  currentPhase?: string;
  activeProject?: string;
  lastSession?: string;
  agentProfile?: string;
  [key: string]: unknown;
}

export interface SubagentDef {
  name: string;
  description: string;
  tools?: string[];
  model?: string;
  systemPrompt: string;
}

export class OMQ {
  private readonly projectDir: string;
  private readonly omqDir: string;
  private readonly todosDir: string;
  private readonly stateFile: string;

  constructor(options: { projectDir?: string } = {}) {
    this.projectDir = resolve(options.projectDir ?? process.cwd());
    this.omqDir = join(homedir(), '.omq');
    this.todosDir = join(this.omqDir, 'todos');
    this.stateFile = join(this.omqDir, 'STATE.json');
  }

  // ─── State Management ──────────────────────────────────────────────────────

  async state: {
    get(key?: string): Promise<OMQState | unknown>;
    set(key: string | OMQState, value?: unknown): Promise<void>;
    clear(): Promise<void>;
  } = {
    get: async (key?: string): Promise<OMQState | unknown> => {
      try {
        const content = await readFile(this.stateFile, 'utf-8');
        const state = JSON.parse(content) as OMQState;
        if (key) {
          return state[key] ?? null;
        }
        return state;
      } catch {
        return key ? null : {};
      }
    },

    set: async (key: string | OMQState, value?: unknown): Promise<void> => {
      let state: OMQState = {};
      try {
        const content = await readFile(this.stateFile, 'utf-8');
        state = JSON.parse(content);
      } catch {
        // File doesn't exist yet
      }

      if (typeof key === 'string') {
        state[key] = value;
      } else {
        Object.assign(state, key);
      }

      await mkdir(dirname(this.stateFile), { recursive: true });
      await writeFile(this.stateFile, JSON.stringify(state, null, 2));
    },

    clear: async (): Promise<void> => {
      await writeFile(this.stateFile, '{}');
    },
  };

  // ─── Todo Management ───────────────────────────────────────────────────────

  todos = {
    add: async (title: string, options?: Partial<Omit<TodoItem, 'id' | 'createdAt' | 'status'>>): Promise<string> => {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const todo: TodoItem = {
        id,
        title,
        problem: options?.problem ?? 'TBD',
        solution: options?.solution,
        files: options?.files,
        area: options?.area ?? this._inferArea(options?.files),
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      const todoFile = join(this.todosDir, 'pending', `${id}.md`);
      await mkdir(dirname(todoFile), { recursive: true });
      
      const content = this._formatTodoMarkdown(todo);
      await writeFile(todoFile, content);

      return id;
    },

    list: async (status?: 'pending' | 'completed'): Promise<TodoItem[]> => {
      const dirs = status ? [status] : ['pending', 'completed'];
      const todos: TodoItem[] = [];

      for (const dir of dirs) {
        const dirPath = join(this.todosDir, dir);
        try {
          const files = await readdir(dirPath);
          for (const file of files.filter(f => f.endsWith('.md'))) {
            const content = await readFile(join(dirPath, file), 'utf-8');
            const todo = this._parseTodoMarkdown(content, dir as 'pending' | 'completed');
            if (todo) todos.push(todo);
          }
        } catch {
          // Directory doesn't exist yet
        }
      }

      return todos.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },

    complete: async (id: string): Promise<void> => {
      const pendingFile = join(this.todosDir, 'pending', `${id}.md`);
      const completedFile = join(this.todosDir, 'completed', `${id}.md`);
      
      try {
        const content = await readFile(pendingFile, 'utf-8');
        await mkdir(dirname(completedFile), { recursive: true });
        await writeFile(completedFile, content);
        await readFile(pendingFile, 'utf-8').then(() => {}); // Verify readable
      } catch (error) {
        throw new Error(`Todo ${id} not found`);
      }
    },

    remove: async (id: string): Promise<void> => {
      const pendingFile = join(this.todosDir, 'pending', `${id}.md`);
      const completedFile = join(this.todosDir, 'completed', `${id}.md`);
      
      try {
        await readFile(pendingFile, 'utf-8').then(async () => {
          await readFile(pendingFile, 'utf-8');
        });
      } catch {
        try {
          await readFile(completedFile, 'utf-8');
        } catch {
          throw new Error(`Todo ${id} not found`);
        }
      }
    },
  };

  // ─── Subagent Management ───────────────────────────────────────────────────

  subagents = {
    register: async (def: SubagentDef): Promise<void> => {
      const agentsDir = join(this.omqDir, 'agents');
      const agentFile = join(agentsDir, `${def.name}.md`);
      
      const content = `---
name: ${def.name}
description: ${def.description}${def.tools ? `\ntools: ${def.tools.join(', ')}` : ''}${def.model ? `\nmodel: ${def.model}` : ''}
---

${def.systemPrompt}
`;

      await mkdir(agentsDir, { recursive: true });
      await writeFile(agentFile, content);
    },

    list: async (): Promise<SubagentDef[]> => {
      const agentsDir = join(this.omqDir, 'agents');
      const agents: SubagentDef[] = [];

      try {
        const files = await readdir(agentsDir);
        for (const file of files.filter(f => f.endsWith('.md'))) {
          const content = await readFile(join(agentsDir, file), 'utf-8');
          const agent = this._parseAgentMarkdown(content);
          if (agent) agents.push(agent);
        }
      } catch {
        // Directory doesn't exist yet
      }

      return agents;
    },

    get: async (name: string): Promise<SubagentDef | null> => {
      const agentFile = join(this.omqDir, 'agents', `${name}.md`);
      try {
        const content = await readFile(agentFile, 'utf-8');
        return this._parseAgentMarkdown(content);
      } catch {
        return null;
      }
    },
  };

  // ─── Private Helpers ───────────────────────────────────────────────────────

  private _inferArea(files?: string[]): string {
    if (!files || files.length === 0) return 'general';
    
    const path = files[0].toLowerCase();
    if (path.includes('api')) return 'api';
    if (path.includes('component') || path.includes('ui')) return 'ui';
    if (path.includes('auth')) return 'auth';
    if (path.includes('db') || path.includes('database')) return 'database';
    if (path.includes('test')) return 'testing';
    if (path.includes('doc')) return 'docs';
    if (path.includes('script') || path.includes('bin')) return 'tooling';
    if (path.includes('plan') || path.includes('todo')) return 'planning';
    
    return 'general';
  }

  private _formatTodoMarkdown(todo: TodoItem): string {
    return `## ${todo.title} - ${new Date(todo.createdAt).toLocaleString()}

- **${todo.title}** - ${todo.problem}${todo.files ? ` **Files:** ${todo.files.join(', ')}` : ''}${todo.solution ? ` **Solution:** ${todo.solution}` : ''}
`;
  }

  private _parseTodoMarkdown(content: string, status: 'pending' | 'completed'): TodoItem | null {
    const match = content.match(/^## (.+?) - (.+)$/m);
    if (!match) return null;

    const [, title, dateStr] = match;
    const itemMatch = content.match(/^- \*\*(.+?)\*\* - (.+?)(?:\s+\*\*Files:\*\* (.+?))?(?:\s+\*\*Solution:\*\* (.+))?$/m);
    
    return {
      id: 'unknown',
      title,
      problem: itemMatch ? itemMatch[2] : 'TBD',
      files: itemMatch && itemMatch[3] ? itemMatch[3].split(', ').map(f => f.trim()) : undefined,
      solution: itemMatch && itemMatch[4] ? itemMatch[4] : undefined,
      area: this._inferArea(itemMatch && itemMatch[3] ? itemMatch[3].split(', ') : undefined),
      status,
      createdAt: new Date(dateStr).toISOString(),
    };
  }

  private _parseAgentMarkdown(content: string): SubagentDef | null {
    const frontmatterMatch = content.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!frontmatterMatch) return null;

    const [, frontmatter, body] = frontmatterMatch;
    const nameMatch = frontmatter.match(/^name:\s*(.+)$/m);
    const descMatch = frontmatter.match(/^description:\s*(.+)$/m);
    const toolsMatch = frontmatter.match(/^tools:\s*(.+)$/m);
    const modelMatch = frontmatter.match(/^model:\s*(.+)$/m);

    if (!nameMatch || !descMatch) return null;

    return {
      name: nameMatch[1].trim(),
      description: descMatch[1].trim(),
      tools: toolsMatch ? toolsMatch[1].split(',').map(t => t.trim()) : undefined,
      model: modelMatch ? modelMatch[1].trim() : undefined,
      systemPrompt: body.trim(),
    };
  }
}

export default OMQ;
