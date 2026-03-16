# Welcome to the Admin Dashboard / AI ITSM Project! 👋

Hey there! If you're looking to get this project up and running on your local machine, you're in the right place. This guide will walk you through everything step-by-step so you can start coding without any headaches.

---

## 🛠 What's under the hood?

Before we jump in, here's a quick look at the tech stack we're using:
- **Frontend & API**: Next.js (React) using TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma (makes talking to the database super easy)
- **Styling**: Tailwind CSS
- **Auth**: Custom JWT-based authentication with bcrypt
- **Storage**: AWS S3 (we use this for handling video and file storage)

---

## 📦 1. What you need installed first

Make sure you have these tools installed before you begin:
- **Node.js**: Grab version 18 or 20.
- **npm** (comes with Node) or **yarn**.
- **PostgreSQL**: You either need a local Postgres instance running, or you can just use **Docker Desktop** (which is honestly the easiest way).

---

## 🚀 2. Let's get things installed

First things first, open up your terminal, navigate to the project folder (`d:\ITSM`), and install the dependencies.

Run this:
```bash
npm install
```
*(Feel free to use `yarn install` if that's your jam.)*

---

## 🔑 3. Setting up Environment Variables

The app needs a few secret keys to work properly—like database credentials, token secrets, and AWS keys. 

Create a file named `.env` right in the root of the project, and paste this in:

```env
# --- Database Connection ---
# If you use the Docker method below, this matches out of the box!
DATABASE_URL="postgresql://itsm_user:ItsmPass123@localhost:5432/ai_itsm?schema=public"

# --- Security ---
# This can be anything locally, it just signs your login tokens.
JWT_SECRET="super-secret-local-key"

# --- AI Integration ---
# Your API key for the Grok / xAI services
XAI_API_KEY="your-xai-api-key"

# --- URL Config ---
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# --- AWS S3 (Only needed if you're testing video uploads/streaming) ---
AWS_ACCESS_KEY_ID="your-aws-access-key-id"
AWS_SECRET_ACCESS_KEY="your-aws-secret-access-key"
AWS_REGION="ap-south-1"
S3_BUCKET_NAME="sifocom-itsm-files"
S3_FOLDER_PREFIX="Linux Videos/"
SIGNED_URL_EXPIRY="900"
```
*Note: Never commit your real `.env` file to source control!*

---

## 🗄️ 4. Spinning up the Database

We use PostgreSQL. You have two ways to get it running locally.

### The Easy Way (Docker)
If you have Docker installed, just run:
```bash
docker-compose up -d db
```
Boom. You now have a Postgres database running in the background with the exact credentials mentioned in the `.env` file.

### The Manual Way
If you prefer running your own local Postgres server:
1. Create a database called `ai_itsm`.
2. Create a user `itsm_user` with the password `ItsmPass123`.
3. (Alternatively, just update the `DATABASE_URL` in your `.env` to match your local setup).

---

## 🏗️ 5. Prepping the Database (Prisma)

Now that the database is running, we need to add our tables to it. 

Run these commands one by one:

1. **Build the Prisma Client:**
   ```bash
   npx prisma generate
   ```
2. **Push the tables to the database:**
   ```bash
   npx prisma db push
   ```
3. **Seed the database (Important!)**
   ```bash
   npx tsx prisma/seed.ts
   ```
   *This creates your first Admin account so you can actually log in later.*

*(If you ever want to peek at the database tables directly in your browser, you can run `npx prisma studio`!)*

---

## 💻 6. Run the App!

You're all set. Let's start the development server:

```bash
npm run dev
```

Now, crack open your browser and go to [http://localhost:3000](http://localhost:3000).

---

## 🔐 7. Testing the Login

Since you just ran the seed script, you have a fresh admin account ready to go. You can log in at `http://localhost:3000/login` with:

- **Email**: `admin@ai-itsm.com`
- **Password**: `admin123`

You can also just go to the registration page and create a normal user account to test the onboarding flow.

---

## 🛑 Running into issues?

Here are a few common hiccups and how to fix them:

- **Prisma is throwing a Connection Refused error?** 
  Double-check that your database is actually running (`docker ps` if you used Docker) and that the `DATABASE_URL` in the `.env` file is exactly right.
- **The app crashes right on startup?** 
  You might be missing a variable in your `.env` file. Make sure all the variables from Step 3 are there.
- **AWS Video streams aren't loading?** 
  Make sure your AWS keys in `.env` are real and have the `s3:GetObject` permission for the `sifocom-itsm-files` bucket.

Happy coding! 🎉
