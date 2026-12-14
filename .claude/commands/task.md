---
description: Create a ClickUp task, implement it, push it live, then update the task
argument-hint: what to change, e.g. make the footer links bigger on mobile
---

Do the following end to end for this request: $ARGUMENTS

1. In ClickUp, create a task in the "Software Development" space, in the "Releases" list. Give it a short clear name and a description that says what will change and where.
2. Implement the change in this project with the smallest edit that does the job. Do not touch unrelated files.
3. Check it: run `npx tsc --noEmit` and `npm run build`. If either fails, fix it. If you cannot fix it, STOP: do not commit or push, set nothing to done, and add a ClickUp comment explaining what failed.
4. Ship it: stage ONLY the files you changed for this task (use `git add <file>` for each one, never `git add -A` or `git add .`, and never stage package.json, package-lock.json, .env files or anything unrelated). Commit with a message that starts with the ClickUp task name, ending with the line `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. Then `git push origin main`. Never force-push. If the push is rejected, run `git pull --rebase origin main`, re-run the build, and push again.
5. Update the ClickUp task: set its status to the completed/done status, and add a comment listing the files you changed, what you changed, and the commit hash. Mention that Render will deploy it automatically.
6. Never read or print .env files or other secrets. Finish with a short summary of the change and the commit hash.
