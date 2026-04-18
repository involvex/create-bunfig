---
goal: Enhance create-bunfig CLI with environment setups and test template
version: 2.0
date_created: 2026-04-18
last_updated: 2026-04-18
owner: create-bunfig maintainer
status: Planned
tags: feature, enhancement, cli, environment, test-template
---

# Introduction

![Status: Planned](https://img.shields.io/badge/status-Planned-blue)

This plan enhances the create-bunfig CLI tool with additional interactive setup options for environment variables, better test configuration, and an optional feature to scaffold a bun test template file in the workspace.

## 1. Requirements & Constraints

- **REQ-001**: Add interactive prompts for environment variable setup (NODE_ENV, custom env vars)
- **REQ-002**: Add more test configuration options (parallel, pre/post scripts)
- **REQ-003**: Add optional bun test template scaffolding (create a test file when running CLI)
- **REQ-004**: Add bunfig.toml pre-configuration forbun test with proper configuration
- **REQ-005**: Support --yes flag with all options as CLI flags
- **PAT-001**: Follow existing Ink/React component patterns
- **PAT-002**: Maintain backwards compatibility with existing --yes behavior
- **CON-001**: Must not break existing user workflows
- **CON-002**: Test template should only be created if explicitly requested

## 2. Implementation Steps

### Implementation Phase 1: Extend Config Types and State

- GOAL-001: Add new configuration options for environments and test template

| Task     | Description                                                 | Completed | Date |
| -------- | ----------------------------------------------------------- | --------- | ---- |
| TASK-001 | Extend Config type with envVars, testParallel, testTemplate |           |      |
| TASK-002 | Add new Step types for env setup and template prompt        |           |      |
| TASK-003 | Update defaultConfig with new optional fields               |           |      |

### Implementation Phase 2: Add Interactive Prompts

- GOAL-002: Add new interactive steps for environment variable and test configuration

| Task     | Description                                                | Completed | Date |
| -------- | ---------------------------------------------------------- | --------- | ---- |
| TASK-004 | Add envVar step - prompt for NODE_ENV selection            |           |      |
| TASK-005 | Add customEnv step - prompt for additional env vars        |           |      |
| TASK-006 | Add testParallel step - prompt for parallel test execution |           |      |
| TASK-007 | Add testTemplate step - prompt to scaffold test file       |           |      |

### Implementation Phase 3: Update bunfig.toml Generation

- GOAL-003: Include new options in generated bunfig.toml

| Task     | Description                                         | Completed | Date |
| -------- | --------------------------------------------------- | --------- | ---- |
| TASK-008 | Add [run].env section with NODE_ENV and custom vars |           |      |
| TASK-009 | Add [test].parallel to config                       |           |      |
| TASK-010 | Update writeConfig to handle all new fields         |           |      |

### Implementation Phase 4: Test Template Scaffolding

- GOAL-004: Implement optional test file creation

| Task     | Description                                | Completed | Date |
| -------- | ------------------------------------------ | --------- | ---- |
| TASK-011 | Add createTestTemplate function in app.tsx |           |      |
| TASK-012 | Create basic test example template         |           |      |
| TASK-013 | Add testTemplate path selection step       |           |      |

### Implementation Phase 5: CLI Flag Updates

- GOAL-005: Expose new options as CLI flags

| Task     | Description                                     | Completed | Date |
| -------- | ----------------------------------------------- | --------- | ---- |
| TASK-014 | Add --env flag for environment variable presets |           |      |
| TASK-015 | Add --test-template flag                        |           |      |
| TASK-016 | Add --parallel flag for test parallelism        |           |      |
| TASK-017 | Update meow config with new flags               |           |      |

## 3. Alternatives

- **ALT-001**: Use a separate subcommand for test template creation - rejected in favor of inline prompt
- **ALT-002**: Ask for unlimited custom env vars - limited to 3 for simplicity
- **ALT-001**: Use environment preset dropdown - still allow custom via text input

## 4. Dependencies

- **DEP-001**: No new npm dependencies required
- **DEP-002**: Uses existing fs/path for file writing
- **DEP-003**: ink-select-input and ink-text-input already in use

## 5. Files

- **FILE-001**: source/app.tsx - Main app with new steps and config
- **FILE-002**: source/cli.tsx - CLI with new flags
- **FILE-003**: dist/source/app.js - Built output (auto-generated)
- **FILE-004**: dist/source/cli.js - Built output (auto-generated)

## 6. Testing

- **TEST-001**: Run bun run dev and verify interactive prompts work
- **TEST-002**: Run create-bunfig --yes and verify default config created
- **TEST-003**: Test new --env, --test-template, --parallel flags
- **TEST-004**: Verify generated bunfig.toml includes new sections

## 7. Risks & Assumptions

- **RISK-001**: Users may not want test template - mitigated by explicit prompt
- **RISK-002**: Complex env var parsing - kept simple with key=value format
- **ASSUMPTION-001**: Users will use default bun test configuration
- **ASSUMPTION-002**: Node.js >=16 requirement stays same

## 8. Related Specifications / Further Reading

- [Bunfig Documentation](https://bun.sh/docs/runtime/bunfig)
- [Bun Test Documentation](https://bun.sh/docs/test)
- Existing create-bunfig CLI behavior
