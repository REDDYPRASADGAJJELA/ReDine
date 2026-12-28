
import os
import smtplib
import logging

from email.message import EmailMessage
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("redine.email")


SMTP_SERVER = os.getenv("SMTP_SERVER", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_EMAIL = os.getenv("SMTP_EMAIL")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD")


def send_email(
    recipient_email: str,
    subject: str,
    body: str
) -> bool:
    """
    Send an email using Gmail SMTP.

    Returns True when the email is sent successfully.
    Returns False when configuration or delivery fails.
    """

    if not SMTP_EMAIL or not SMTP_PASSWORD:
        logger.error("Email configuration is missing.")
        return False

    if not recipient_email:
        logger.warning("Recipient email address is missing.")
        return False

    message = EmailMessage()

    message["From"] = f"ReDine Notifications <{SMTP_EMAIL}>"
    message["To"] = recipient_email
    message["Subject"] = subject

    message.set_content(body)

    try:
        with smtplib.SMTP(
            SMTP_SERVER,
            SMTP_PORT,
            timeout=20
        ) as server:

            server.ehlo()
            server.starttls()
            server.ehlo()

            server.login(
                SMTP_EMAIL,
                SMTP_PASSWORD.replace(" ", "")
            )

            server.send_message(message)

        logger.info(
            "Email sent successfully to %s",
            recipient_email
        )

        return True

    except Exception:
        logger.exception(
            "Failed to send email to %s",
            recipient_email
        )

        return False
