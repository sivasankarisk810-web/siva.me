# Sivasankari S.K. Portfolio

A complete React and Vite portfolio with dynamic environments and a local admin dashboard.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL shown by Vite. The admin page is at `/#/admin`.

## Admin access

This project uses browser-only local storage and is not a secure public authentication system. The `/admin` route is available for local editing. For public hosting, add secure server-side authentication and database storage.

Uploaded profile photos, resumes, project images, certificates, and event media are stored in IndexedDB. Structured content and settings are stored in localStorage.
