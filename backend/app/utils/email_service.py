
import os
import json
import logging
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger("redine.email")

RESEND_API_KEY = os.getenv("RESEND_API_KEY")
EMAIL_FROM = os.getenv("EMAIL_FROM", "onboarding@resend.dev")

RESEND_API_URL = "https://api.resend.com/emails"


def send_email(
    recipient_email: str,
    subject: str,
    body: str
) -> bool:
    """
    Send transactional email using Resend HTTPS API.

    Returns True when Resend accepts the email.
    Returns False when configuration or delivery fails.
    """

    if not RESEND_API_KEY:
        logger.error("Resend API key is missing.")
        return False

    if not EMAIL_FROM:
        logger.error("Email sender address is missing.")
        return False

    if not recipient_email:
        logger.warning("Recipient email address is missing.")
        return False

    payload = {
        "from": f"ReDine Notifications <{EMAIL_FROM}>",
        "to": [recipient_email],
        "subject": subject,
        "text": body
    }

    request = Request(
        RESEND_API_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {RESEND_API_KEY}",
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:
        with urlopen(request, timeout=20) as response:
            result = json.loads(response.read().decode("utf-8"))

            logger.info(
                "Email accepted by Resend. Email ID: %s",
                result.get("id")
            )

            return True

    except HTTPError as error:
        error_body = error.read().decode("utf-8", errors="replace")

        logger.error(
            "Resend API returned HTTP %s: %s",
            error.code,
            error_body
        )

        return False

    except (URLError, TimeoutError, OSError):
        logger.exception(
            "Unable to connect to Resend while sending email to %s",
            recipient_email
        )

        return False

    except Exception:
        logger.exception("Unexpected email delivery error.")
        return False
