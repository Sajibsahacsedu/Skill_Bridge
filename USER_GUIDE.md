# Skill Bridge: user guide

Skill Bridge compares a job seeker's CV with posted jobs, shows which skills are missing, and helps build them
with quizzes, a learning plan, an AI mentor and a CV builder. An admin posts the jobs and manages roles.

**The full flow**

```
Admin posts a job
      ↓
User registers with a CV → sees match % and missing skills → takes a quiz
      → makes a learning plan → practises with the AI mentor → creates a CV as a PDF
```

## Start the website

```bash
cd ~/Documents/skill/Skill_Bridge
./start.sh
```

Open **http://localhost:5173** in Chrome. Press **Ctrl+C** in the terminal to stop.
First-time setup is in [SETUP.md](SETUP.md).

## Logins

| Role | Email | Password | What it is for |
|---|---|---|---|
| Admin | `dibbyoroy7@gmail.com` | `1234` | Posting jobs, managing roles and permissions |
| Job seeker | `playwright.test@example.com` | `PwTest-local-1` | Trying every job seeker page. It already has a CV. |
| Your own job seeker | Register at `/register` | You choose it | Showing the full flow from the start |

These logins are in the Supabase database. If the app starts with "USING A LOCAL DATABASE FILE", only the admin
login is sure to work there, so register a new job seeker.

> **Before putting the site online:** change the admin password and remove the test account. These passwords are
> for local use and demos only.

The screenshots use an example person, Nadia Rahman. That account isn't in your database. AI results
will differ from the pictures each time.

## The home page

The menu is on the left and **Login** is at the top right. You can see the home page without logging in, but
every other page asks you to log in first.

![Home page before login](assets/guide/01-home.png)

---

## Part 1: Job seeker

### 1. Create an account
1. Click **Login**, then the link to register (or open http://localhost:5173/register).
2. Enter your name, email and password. The fields marked "optional" can stay empty.
3. Under **Upload CV**, choose your CV as a **PDF**.
4. Click **Create account**, then log in.

![Register page with the form filled in](assets/guide/02-register.png)

![Login page](assets/guide/03-login.png)

> Upload your CV now. The website has no page for adding or changing it later, and Match Job needs it.
> Use a PDF with real text, not a photo or scan.

### 2. Check your profile
Click your name at the top right → **Profile**. You see your details and the skills, experience and education
read from your CV. This page is view-only.

![User menu with Profile and Logout](assets/guide/04-user-menu.png)

Some CV layouts are not read fully, so sections such as Experience can say that nothing was found. Match Job still
works as long as your skills were found.

![Profile page](assets/guide/05-profile.png)

### 3. Match Job
Open **Match Job** and wait a few seconds. You see:
- how many jobs match and your average match %
- your strongest skills and the **skills to develop**
- links for learning the missing skills
- every posted job, with matched skills in green and missing skills in red
- job ideas suggested by the AI

![Match Job: totals, strongest skills and skills to develop](assets/guide/06a-match-summary.png)

![Match Job: posted jobs with match percentages](assets/guide/06b-match-jobs.png)

![Match Job: AI job recommendations](assets/guide/06c-match-ai.png)

**Apply Now** opens a skill test for that job. It does **not** send an application to the company.
The AI job ideas may not be real openings, so check them on the job site.

### 4. Generate Assessment (quiz)
1. Pick up to 5 skills, type your own, or click **Surprise me**.
2. Choose 4 to 10 questions and a style: mixed, MCQ or short answer.
3. Click **Generate questions**, then **Take this assessment**.
4. Answer every question and click **Submit Exam**. The button works only when all are answered.
5. Read your score, the correct answers and the explanations.

![Choosing skills, question count and style](assets/guide/07-quiz-setup.png)

> The correct answers are shown under the generated questions. For a real test, click **Take this assessment**
> without scrolling down.

![Generated questions](assets/guide/08-quiz-generated.png)

![Answering a question](assets/guide/09-quiz-question.png)

![Quiz results](assets/guide/10-quiz-result.png)

### 5. Second Exam (coding)
1. On the quiz results page, click **Second Exam**.
2. Write a React component in the editor. The preview updates by itself, or click **Run**.
3. Click **Submit** to see a score, a grade and suggestions.

You have 60 minutes on the timer, but nothing is submitted by itself when it ends. The score comes from automatic checks of your code, not from the AI.

![Coding exam: editor and live preview](assets/guide/11-coding-exam.png)

![Coding exam: score and suggestions](assets/guide/12-coding-review.png)

### 6. Career Roadmap
1. Type a **target role**, such as "Backend Developer".
2. Choose 3 or 6 months and your weekly hours.
3. Select the skills to focus on, or add your own.
4. Click **Generate Roadmap**.

![Career Roadmap form](assets/guide/13-roadmap-form.png)

Plans are saved under **Saved Career Plans**, where you can **Copy** or **Download** them as a text file.

![A finished career plan](assets/guide/14-roadmap-result.png)

### 7. Mentor Assistant
1. Choose an interview type: General, Technical, Behavioral or Leadership.
2. Type a question and click **Send**. The reply is shown and read aloud. The speaker button stops the voice.
3. For practice, type "Start a mock interview". It asks one question at a time and gives feedback.

Try: "What is SQL?", "What should I learn next?", "How do I answer 'Tell me about yourself'?"
Chats are saved under **Saved Sessions**. Click **New chat** to start again.

![Mentor Assistant chat](assets/guide/15-mentor.png)

### 8. CV Generate
- **Auto CV:** made from your uploaded CV when the page opens. **Refresh Content** writes a new version.
- **Custom CV:** fill in the form and click **Generate custom CV**. The AI corrects grammar in the main fields
  when you leave them, so check the result.

To save it, click **Download PDF** and choose **Save as PDF** in Chrome's print window.
Auto CVs are kept under **Saved CVs**. Custom CVs are not, so download them.

![Auto CV](assets/guide/16-auto-cv.png)

![Custom CV form](assets/guide/17-custom-cv.png)

### 9. Log out
Click your name at the top right → **Logout**.

### On a phone
Tap the menu button at the top left to open the menu. The pages are the same.

![Menu on a phone](assets/guide/22-mobile-menu.png)

---

## Part 2: Admin

### 1. Log in
Log in with the admin account from [Logins](#logins). The menu changes to **Dashboard**, **Post Job** and
**Admin Dashboard**. Everyone who registers becomes a job seeker, so nobody can register as an admin or interviewer.

![Home page as admin](assets/guide/18-admin-home.png)

### 2. Post a job
1. Open **Post Job**.
2. Enter the title, description, company, location, salary and years of experience.
3. Select the required **skills**. Match % is based on these.
4. Click **Post Job**.

Job seekers see it the next time they open **Match Job**. The **Job Publishing** form on the Admin Dashboard does
the same thing, but there you type the skills separated by commas.

![Post Job form](assets/guide/19-post-job.png)

### 3. Manage roles
Open **Admin Dashboard** → **Roles & Creation**.

| To do this | Do this |
|---|---|
| Create a role | Type a name and click **Add** |
| Rename a role | Type in its **Rename** box and click the save icon |
| Delete a role | Click the red bin icon. There is no confirmation. |

ADMIN, INTERVIEWER and JOB_SEEKER are built in and can't be renamed or deleted.

![Admin Dashboard: job publishing and roles](assets/guide/20-admin-dashboard.png)

### 4. Manage permissions
1. In **Permission Matrix**, click a role.
2. Click permissions to turn them on (green) or off.
3. Click **Save Changes**.

ADMIN's permissions can't be removed.

![Permission Matrix](assets/guide/21-permissions.png)

---

## What the website can't do

| Not available | What to know |
|---|---|
| Send job applications | "Apply Now" opens a skill test |
| Edit a profile or replace a CV | Register again with another email |
| Reset a forgotten password | There is no reset page |
| Edit or delete a posted job | It must be done in the Supabase database |
| See or manage users as admin | It must be done in the Supabase database |
| Give a user a different role | New roles can be created but not assigned to anyone in the website |

## If something goes wrong

| Problem | Fix |
|---|---|
| Match Job shows no matches | The account has no CV, or the CV is a scan. Register with a text PDF. |
| AI results look simple or generic | The free Gemini limit was reached. Wait a minute and try again. |
| "Rate limit reached" in the mentor | Wait about 30 seconds and send it again. |
| The website doesn't open | Run `./start.sh` and read the messages. |
| "USING A LOCAL DATABASE FILE" at startup | Supabase can't be reached. Check the internet, then start again. |

## Demo in 8 minutes

1. **Admin:** log in and post a job with skills such as Python, SQL and Docker. Log out.
2. **User:** register with a PDF CV and log in.
3. **Match Job:** show the new job, the match % and the missing skills.
4. **Quiz:** generate 4 questions, submit and show the score.
5. **Career Roadmap:** create a 3-month Backend Developer plan.
6. **Mentor Assistant:** ask "What should I learn next?"
7. **CV Generate:** show the Auto CV and download the PDF.
8. **Admin Dashboard:** show roles and permissions.

Practise once beforehand. AI pages usually take 5 to 10 seconds, so don't refresh while they load.
