# Project Detail Data Implementation

## Updates Overview
The project detail page has been fully upgraded to use real data from the database, removing all placeholder/mock data.

### 1. Backend Updates (`/api/projects/[id]`)
- **Attachments:** The API now includes `attachments` in the response, allowing file management.
- **Team Data:** The API returns `assignee` information nested within `tasks`, which allows us to derive the active team members dynamically.
- **Creator Info:** The project creator is fully fetched.

### 2. Frontend Updates (`/projects/[id]`)
- **Team Tab:** Now dynamically calculates team members by combining the **Project Creator** and unique **Task Assignees**. It displays their avatars, names, and roles.
- **Files Tab:** Renders the `project.attachments` list. Shows file icon, name, size, and type. Includes a fallback state ("Dosya Bulunamadı") if no files exist.
- **List & Timeline Tabs:** Populated directly from the `tasks` array fetched from the database.
- **Settings Tab:** Fully functional.
  - **Update:** Changing name/description and clicking "Save" calls `PATCH /api/projects/[id]`.
  - **Delete:** Clicking "Delete Project" calls `DELETE /api/projects/[id]` and redirects to the projects list.

### 3. Database Seed Update
- The `prisma/seed.ts` script has been massively improved to generate realistic "AAA Quality" data:
  - **Admin User:** Creates `admin@skylab.com` / `123456`.
  - **Rich Projects:** 10 diverse projects (AI, Web, Mobile).
  - **Real Tasks:** Varied titles and due dates (past/future) for better Timeline visualization.
  - **Attachments:** Randomly assigns PDF, Figma, Zip files to projects so the "Files" tab is populated.

## How to Seed Data
Since the seed script environment might vary, run the following command in your terminal to populate the DB with this new rich data:

```bash
npx prisma db seed
# OR if that fails due to config:
npx tsx prisma/seed.ts
```
