
import os
from sqlalchemy import create_engine
from sqlalchemy.engine import make_url
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv

load_dotenv()

# Prefer Railway DATABASE_URL; fall back to local MySQL settings.
database_url = os.getenv("DATABASE_URL")

if not database_url:
    database_url = (
        f"mysql+pymysql://{os.getenv('DB_USER')}:"
        f"{os.getenv('DB_PASSWORD')}@"
        f"{os.getenv('DB_HOST')}:"
        f"{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
    )

# Ensure SQLAlchemy uses the PyMySQL driver.
url = make_url(database_url)
if url.drivername == "mysql":
    url = url.set(drivername="mysql+pymysql")

engine = create_engine(
    url,
    pool_pre_ping=True
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
