# Web deployment workflow

The source repository is `MidnixhtW/nepsis-shield`. The public site is https://www.nepsisshield.com. The repository includes `vercel.json` and a GitHub Actions web-quality workflow for pull requests and pushes to `main`.

1. Check the current `main` revision and existing work before editing. Create a focused branch from current `main`.
2. Run `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`, `pnpm lint:css`, and `pnpm build`. Run relevant Playwright tests. The web-quality workflow runs the broader checks.
3. Push the branch to GitHub and open a pull request. Review the diff and CI results. Merge when the user has authorized publishing the update and required checks pass.
4. Check the deployment status on the merge commit and verify the affected routes at the public site. If Vercel has no Git integration or no deployment status, report that and check the project’s Vercel dashboard before claiming deployment.
5. Record the pull request and deployment outcome in the project notes. Never commit secrets or local environment files.

Claude may be consulted for a second review. Its availability should not prevent independent testing and preparation of the branch. Use the GitHub connector when local Git authentication or network access is unavailable.
