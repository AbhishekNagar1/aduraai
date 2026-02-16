# Welcome to Adura AI

## Project Info

This is the Adura AI project.

## How can I edit this code?

There are several ways of editing your application.

**Local Development**

To make changes to this project, edit the source code directly in this repository.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS
- Supabase (Backend & Authentication)

## 🔐 Security & Environment Variables

This project uses environment variables for sensitive configuration:

- `VITE_SUPABASE_URL` - Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `VITE_API_BASE_URL` - Your backend API URL

**Security Best Practices:**
1. Never commit `.env` files to version control
2. Use `.env.example` as a template
3. Run security checks before committing: `npm run security-check`
4. All sensitive data is properly excluded via `.gitignore`

To set up your environment:
1. Copy `.env.example` to `.env`
2. Fill in your actual values
3. Keep `.env` file secure and never share it

## How can I deploy this project?

## How can I deploy this project?

Deployment instructions will depend on your chosen hosting platform.

## Can I connect a custom domain?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Refer to your hosting provider's documentation for setting up a custom domain.
