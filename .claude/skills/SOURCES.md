# Vendored agent skills

Copied by hand from pinned commits, read in full before saving. Not fetched or updated at run time.

| Skills | Repo | Commit | Licence |
|---|---|---|---|
| web-quality-audit, performance, core-web-vitals, accessibility, best-practices | github.com/addyosmani/web-quality-skills | afa8da942115f2961fdbfa80807ea0b232ff6c00 (2026-08-24) | MIT (LICENSE copied into each folder) |
| web-design-guidelines | github.com/vercel-labs/agent-skills | 5a37a6329fbad3666c3207392a6a7c0110e92efb (2026-11-20) | MIT (stated in the repo README; no LICENSE file upstream) |

Changes from upstream:

1. Left out: the seo skill (marketing and outside services) and performance/references/RUM.md (field telemetry; owner rule: no tracking).
2. Removed instructions that send this site's URLs to outside services (PageSpeed Insights, the CrUX API and CrUX Vis, SecurityHeaders.com, Observatory), error tracker calls in code samples, and `npx lighthouse` / global `@axe-core/cli` installs.
3. web-design-guidelines: removed the "Updating the Guidelines" steps that download with gh and curl.
4. Added a short "Nepsis Shield note" near the top of each SKILL.md and of performance/references/MEASUREMENT.md.

web-quality-audit/scripts/analyze.sh is upstream's read-only grep and jq checker; it was read, not run.
