# 🚀 How to Push to GitHub

This guide will walk you through creating a GitHub repository and uploading the SQLite Dashboard code.

## Step 1: Create a GitHub Account (if needed)
- Go to [github.com](https://github.com)
- Sign up for a free account
- Verify your email

## Step 2: Create a New Repository

1. Go to **github.com** and click the **+** icon in the top right
2. Select **New repository**
3. Name it: `sqlite-second-brain-dashboard`
4. Choose visibility:
   - **Public** — Anyone can see it
   - **Private** — Only you can see it
5. **DO NOT** initialize with README, .gitignore, or license (you already have these)
6. Click **Create repository**

## Step 3: Copy the Repository URL

On the next page, you'll see:
```
https://github.com/yourusername/sqlite-second-brain-dashboard.git
```

Copy this URL — you'll need it in the next step.

## Step 4: Add Remote & Push

In the folder with your code files, run these commands:

```bash
# Add the GitHub repository as "origin"
git remote add origin https://github.com/yourusername/sqlite-second-brain-dashboard.git

# Rename the branch to main (GitHub's default)
git branch -m master main

# Push all files to GitHub
git push -u origin main
```

Replace `yourusername` with your actual GitHub username.

## Step 5: Verify

1. Refresh the GitHub repository page in your browser
2. You should see all your files uploaded!
3. Share the URL with anyone who needs access

## Done! 🎉

Your code is now on GitHub. Anyone can:
- **View** the code in the browser
- **Clone** it to their computer: `git clone https://github.com/yourusername/sqlite-second-brain-dashboard.git`
- **Use** it right away

## Next Steps

### Update Your Code Later
If you make changes to your files:

```bash
git add .
git commit -m "Describe what you changed"
git push
```

### Clone the Code on Another Computer
```bash
git clone https://github.com/yourusername/sqlite-second-brain-dashboard.git
cd sqlite-second-brain-dashboard
npm install
node sqlite-dashboard-app.js /path/to/database.db
```

## Troubleshooting

### "fatal: not a git repository"
Make sure you're in the folder with the code files when running git commands.

### "fatal: origin already exists"
You already added the remote. Run:
```bash
git remote set-url origin https://github.com/yourusername/sqlite-second-brain-dashboard.git
```

### Permission denied when pushing
Make sure you:
1. Have a GitHub account
2. Generated an SSH key OR used a personal access token
3. Have permission on the repository

See [GitHub SSH setup](https://docs.github.com/en/authentication/connecting-to-github-with-ssh) for more details.

---

Once it's on GitHub, you can share the link with anyone!
