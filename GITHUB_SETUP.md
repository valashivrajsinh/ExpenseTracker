# GitHub Repository Setup Instructions

Follow these steps to push your Secure Expense Tracker project to GitHub:

## 1. Create a GitHub Repository

1. Go to [GitHub](https://github.com/)
2. Log in to your account
3. Click the "+" icon in the top-right corner and select "New repository"
4. Fill in the repository details:
   - Name: `secure-expense-tracker`
   - Description: "A secure expense tracking application with fraud detection capabilities"
   - Visibility: Choose Public or Private
   - DO NOT initialize with README, .gitignore, or license (we already have these)
5. Click "Create repository"

## 2. Add the Remote Repository

Once your repository is created, GitHub will display the commands you need to run. 
From your project directory, run the following commands (replace `yourusername` with your GitHub username):

```bash
git remote add origin https://github.com/yourusername/secure-expense-tracker.git
git push -u origin main
```

## 3. Authentication Options

### Using Personal Access Token (Recommended)

For security reasons, GitHub requires a personal access token for HTTPS authentication:

1. Go to GitHub → Settings → Developer Settings → Personal Access Tokens → Tokens (classic)
2. Click "Generate new token" → "Generate new token (classic)"
3. Give the token a name like "Secure Expense Tracker"
4. Select scopes: at minimum, check "repo"
5. Click "Generate token"
6. Copy the token (you'll only see it once!)
7. Use this token as your password when pushing to GitHub

### Using SSH (Alternative)

If you prefer SSH authentication:

1. Generate an SSH key if you don't have one:
   ```bash
   ssh-keygen -t ed25519 -C "your-email@example.com"
   ```
2. Add the key to your GitHub account:
   - View your public key: `cat ~/.ssh/id_ed25519.pub`
   - Go to GitHub → Settings → SSH and GPG keys → New SSH key
   - Add your public key
3. Use the SSH URL for your repository:
   ```bash
   git remote add origin git@github.com:yourusername/secure-expense-tracker.git
   git push -u origin main
   ```

## 4. Verify Your Push

After pushing, verify that your code is on GitHub by visiting:
https://github.com/yourusername/secure-expense-tracker

Your project is now available on GitHub!
