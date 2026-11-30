# Deploying the frontend to Render

## Create the Static Site

Create a Render Static Site from the `VRP-github/AlightTechnologies_Website` repository and select the branch containing the frontend changes.

- Root Directory: `frontend`
- Build Command: `npm install && npm run build`
- Publish Directory: `dist`

In the Static Site's **Redirects/Rewrites** settings, add a rewrite rule for React Router:

- Source: `/*`
- Destination: `/index.html`
- Action: Rewrite

## Connect the Django API

The frontend uses `VITE_API_BASE_URL` for its Django API requests. For production, it defaults to `https://alighttechnologies-backend.onrender.com`; set the variable in the Static Site's Environment settings if the backend URL differs:

- `VITE_API_BASE_URL`: `https://alighttechnologies-backend.onrender.com`

Vite embeds this value at build time, so save the variable and redeploy/rebuild the Static Site after changing it. Local development leaves this variable unset and uses the Vite proxy to `http://localhost:8000`.

In the Django Web Service's Environment settings, set `CORS_ALLOWED_ORIGINS` to the frontend's exact Render origin, for example `https://your-site.onrender.com`, and redeploy the backend.

The Contact Us form uses a separate WordPress API, configured with `VITE_WP_API_BASE`; set it to the correct public endpoint if `/api` is not served by the frontend host.
