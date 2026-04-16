---
name: go
description: 'Switch skill profiles. Profiles: standard (16), full (all), lab (experimental). Use when user says "go", "go standard", "go full", "go lab", "switch profile", "enable skills", "disable skills".'
argument-hint: "<standard|full|lab> | enable|disable <skill...>"
---

# /go

> Switch gear. Single source of truth.

## Usage

```
/go                     # show installed skills
/go standard            # switch to standard profile (16 skills)
/go full                # enable everything
/go lab                 # full + experimental skills
/go enable trace dig    # enable specific skills
/go disable watch       # disable specific skills
```

---

## Execution

Parse the user's `/go` arguments and run the matching `oh-my-qwen` CLI command.

### `/go` (no args) — show current state

```bash
oh-my-qwen list -g
```

### `/go <profile>` — switch profile

```bash
oh-my-qwen install -g --profile <name> -y
```

Profiles: `standard`, `full`, `lab`

- `/go standard` → `oh-my-qwen install -g --profile standard -y`
- `/go full` → `oh-my-qwen install -g --profile full -y`
- `/go lab` → `oh-my-qwen install -g --profile lab -y`

### `/go enable <skill...>` — enable specific skills

```bash
oh-my-qwen install -g -s <skill...> -y
```

- `/go enable trace dig` → `oh-my-qwen install -g -s trace dig -y`

### `/go disable <skill...>` — disable specific skills

```bash
oh-my-qwen uninstall -g -s <skill...> -y
```

- `/go disable watch` → `oh-my-qwen uninstall -g -s watch -y`

---

## Available Profiles

| Profile | Count | Description |
|---------|-------|-------------|
| **standard** | 16 | Daily driver — essential Oracle skills (default) |
| **full** | all | Everything |
| **lab** | all+ | Full + experimental / bleeding edge |

---

## Rules

1. **Always `-g`** — global (user-level) skills
2. **Always `-y`** — skip confirmation
3. **Restart required** — agent loads skills at session start
4. **`go` is always preserved** — it's in every profile
5. **Show result** — after running the command, tell the user what changed and remind them to restart

---

ARGUMENTS: $ARGUMENTS
