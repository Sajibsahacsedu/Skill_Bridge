"""Add sample jobs so job matching / skill-gap pages have data in a fresh database.

Safe to run many times: it only inserts jobs whose title+company are not there yet.
Run from BE/:  ./venv/bin/python seed_demo.py
"""

from database import SessionLocal
from models import Job

SAMPLE_JOBS = [
    ("Frontend Developer Intern", "Pixel Labs", "Dhaka (Hybrid)", "15000",
     ["React", "JavaScript", "HTML", "CSS"], 0,
     "Build responsive UI components in React with the product team."),
    ("Junior Backend Developer", "DataBridge Ltd", "Remote", "40000",
     ["Python", "SQL", "Docker", "AWS"], 1,
     "Develop REST APIs with FastAPI and PostgreSQL, deploy with Docker."),
    ("Full Stack Engineer", "Cloudnest", "Dhaka", "80000",
     ["React", "Node.js", "Express.js", "MongoDB", "TypeScript"], 2,
     "Own features end to end across a React frontend and Node.js services."),
    ("Data Analyst", "Insight BD", "Chattogram", "50000",
     ["Python", "SQL"], 1,
     "Analyse product data, build dashboards and present findings."),
    ("DevOps Engineer", "ScaleOps", "Remote", "120000",
     ["Docker", "Kubernetes", "AWS", "Python"], 3,
     "Run CI/CD pipelines and Kubernetes clusters on AWS."),
    ("UI Engineer", "Brightpath", "Sylhet (Remote)", "60000",
     ["React", "Redux", "TypeScript", "SASS", "CSS"], 2,
     "Craft accessible, polished interfaces with a design-system mindset."),
]


def main() -> None:
    db = SessionLocal()
    try:
        existing = {(j.title, j.company_name) for j in db.query(Job).all()}
        next_id = max([j.id for j in db.query(Job.id).all()] or [0]) + 1
        added = 0
        for title, company, location, salary, skills, exp, desc in SAMPLE_JOBS:
            if (title, company) in existing:
                continue
            db.add(Job(id=next_id, title=title, company_name=company, location=location,
                       salary=salary, skills=skills, experience=exp, description=desc))
            next_id += 1
            added += 1
        db.commit()
        print(f"Seed: added {added} sample job(s); {len(existing) + added} job(s) in total.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
