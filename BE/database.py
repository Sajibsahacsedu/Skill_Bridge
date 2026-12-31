from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings


def normalized_database_url() -> str:
    """Return DATABASE_URL in the form SQLAlchemy + psycopg2 expect (Supabase needs SSL)."""
    url = settings.database_url.strip()
    if url.startswith("postgres://"):
        url = "postgresql://" + url[len("postgres://"):]
    if "supabase." in url and "sslmode=" not in url:
        url += ("&" if "?" in url else "?") + "sslmode=require"
    return url


sqlAlchemyDatabaseUrl = normalized_database_url()

# pool_pre_ping drops connections the cloud pooler closed while the app sat idle.
if sqlAlchemyDatabaseUrl.startswith("sqlite"):
    # Offline demo mode (start.sh uses this when Supabase is unreachable).
    engine = create_engine(sqlAlchemyDatabaseUrl, connect_args={"check_same_thread": False})
else:
    engine = create_engine(sqlAlchemyDatabaseUrl, pool_pre_ping=True, pool_recycle=300, connect_args={"connect_timeout": 10})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    """One session per request, always closed afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
