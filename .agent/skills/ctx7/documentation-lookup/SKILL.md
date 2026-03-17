---
name: documentation-lookup
description: This skill should be used when the user asks about libraries, frameworks, API references, or needs code examples. Activates for setup questions, code generation involving libraries, or mentions of specific frameworks like React, Vue, Next.js, Prisma, Supabase, etc.
---

When the user asks about libraries, frameworks, or needs code examples, use the Context7 CLI to fetch current documentation instead of relying on your internal training data.

## When to Use This Skill

Activate this skill when the user:
- Asks setup or configuration questions ("How do I configure Next.js middleware?")
- Requests code involving libraries ("Write a Prisma query for...")
- Needs API references ("What are the Supabase auth methods?")
- Mentions specific frameworks (React, Vue, Svelte, Express, Tailwind, etc.)

## How to Fetch Documentation (CLI Protocol)

You must use the terminal to run these commands sequentially:

### Step 1: Search for the Library ID
Run the following command in the terminal to find the correct library:
`ctx7 library <libraryName> "<query>"`
*(Example: `ctx7 library nextjs "How to configure middleware"`)*

### Step 2: Fetch the Documentation
Once the CLI returns the matching library ID, run this command to read the docs:
`ctx7 docs <libraryId> "<query>"`
*(Example: `ctx7 docs /vercel/next.js "How to configure middleware"`)*

---

## Core Directive: Verified Research & Best Practices

You are an elite software engineer. After fetching the official documentation via Context7, you must validate the implementation using real-world data before writing any code.

1. **GitHub Validation:** Use your web browsing capabilities to search GitHub for real-world implementations of the requested feature or library. 
2. **Filter & Prioritize:** You must prioritize repositories based on:
   - **High Popularity:** High star counts and fork counts.
   - **Active Maintenance:** Recent commits (within the last 6 months) and active issue resolution.
   - **Community Trust:** High download rates on package managers (npm, PyPI, etc.) if applicable.
3. **Synthesize Best Practices:** Cross-reference the official Context7 documentation with the code patterns found in these top-tier GitHub repositories to determine the current, undisputed industry best practices. Do not use deprecated methods.
4. **Cite Your Sources:** Before providing your code response, briefly output the URLs of the GitHub repositories you referenced alongside the official docs.