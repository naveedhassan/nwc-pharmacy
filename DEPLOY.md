# Deploying NWC Pharmacy to Vercel

This guide explains how to deploy the full-stack application (React + Express) to Vercel.

## 1. Preparation (Already Done)
We have already configured the project for Vercel deployment:
- **`vercel.json`**: Configured to route API requests to the backend.
- **`api/index.js`**: Created as the serverless entry point.
- **`server/index.js`**: Modified to export the app for Vercel.
- **`vite.config.js`**: Configured to proxy API requests locally.
- **Dependencies**: Backend dependencies (`express`, `pg`, etc.) have been installed in the root directory.

## 2. Push to GitHub
Ensure all your changes are committed and pushed to your GitHub repository.

```bash
git add .
git commit -m "Prepare for Vercel deployment"
git push origin main
```

## 3. Deploy on Vercel
1.  Log in to your [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your **nwc-pharmacy** repository from GitHub.
4.  **Configure Project**:
    *   **Framework Preset**: Vercel should auto-detect "Vite". If not, select it.
    *   **Root Directory**: Keep as `./`.
    *   **Build Command**: `vite build` (Default)
    *   **Output Directory**: `dist` (Default)
5.  **Environment Variables**:
    *   Expand the "Environment Variables" section.
    *   Add the following variable:
        *   **Name**: `DATABASE_URL`
        *   **Value**: `postgres://neondb_owner:npg_YTtgNXW4nZ7i@ep-nameless-mouse-a4517b6p-pooler.us-east-1.aws.neon.tech/neondb?sslmode=require` (Or your active connection string from `.env`)
6.  Click **"Deploy"**.

## 4. Verify Deployment
*   Once deployed, Vercel will provide a URL (e.g., `https://nwc-pharmacy.vercel.app`).
*   Open the URL and test the login and inventory features.
*   The API requests should automatically start working via the serverless functions.

## 5. Local Development
To continue working locally:
1.  Start the **Backend**:
    ```bash
    cd server
    npm run dev
    ```
2.  Start the **Frontend**:
    ```bash
    # In a new terminal (root directory)
    npm run dev
    ```
    *   *Note: Ensure you restart the frontend server so the new proxy settings take effect.*
