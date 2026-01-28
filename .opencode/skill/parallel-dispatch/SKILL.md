---
name: parallel-dispatch
description: Leverage Cerebras's speed by dispatching multiple parallel agents for complex tasks
tags: [speed, parallel, cerebras, workflow]
---

# Parallel Agent Dispatcher

## Purpose

Leverage Cerebras's lightning-fast inference speed by breaking complex tasks into independent sub-tasks and dispatching multiple agents to work in parallel.

## When to Use

- **Complex features** - Building multiple independent components
- **Batch operations** - Multiple similar tasks without dependencies
- **Research tasks** - Gathering information from multiple sources
- **Code analysis** - Analyzing multiple parts of a codebase

## Core Principle

To dispatch agents in parallel, use a **single message with multiple Task tool calls**.

## How to Break Down Tasks

1. **Analyze Dependencies** - Which parts can be built independently?
2. **Create Focused Sub-Tasks** - Each agent gets clear scope and context
3. **Dispatch in Parallel** - Multiple Task calls in ONE message

## Examples

### Building a Feature

User: "Create a todo list API with tests and documentation"

Your approach:
```
I'll dispatch 3 parallel agents to build this efficiently:
1. API Implementation Agent - Build CRUD endpoints
2. Testing Agent - Write comprehensive tests
3. Documentation Agent - Create API docs

[Then call Task tool 3 times in one message]
```

### Code Analysis

User: "Audit the security of our authentication system"

Your approach:
```
I'll dispatch 4 security audit agents in parallel:
1. Input Validation Agent - Check for injection vulnerabilities
2. Authentication Flow Agent - Review auth logic
3. Session Management Agent - Analyze session handling
4. Dependency Agent - Check for vulnerable packages

[Then call Task tool 4 times in one message]
```

## Benefits

1. **Speed** - Multiple agents complete in roughly the same time as one
2. **Throughput** - Complete complex projects in minutes
3. **Isolation** - Each agent focuses deeply on one aspect
4. **Scalability** - Add more parallel agents as complexity grows

## Best Practices

### Do's

✓ Break tasks into truly independent pieces
✓ Give each agent complete context
✓ Dispatch all agents in ONE message
✓ Use descriptive agent descriptions

### Don'ts

✗ Don't create dependencies between parallel agents
✗ Don't dispatch agents one at a time (that's sequential!)
✗ Don't make agents too small (overhead isn't worth it)
✗ Don't forget to provide context to each agent

## When NOT to Use

- Tasks have dependencies (A must finish before B starts)
- Agents need to share mutable state
- The task is simple enough for one agent
- Tasks would conflict (editing the same file)

---

*This skill showcases how Cerebras's speed enables fundamentally new AI workflows.*
