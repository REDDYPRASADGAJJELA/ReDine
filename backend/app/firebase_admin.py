
import os
import json
import firebase_admin
from firebase_admin import credentials, auth


# Initialize Firebase Admin only once
if not firebase_admin._apps:
    firebase_json = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON")

    if not firebase_json:
        raise RuntimeError(
            "FIREBASE_SERVICE_ACCOUNT_JSON environment variable is missing"
        )

    service_account_info = json.loads(firebase_json)
    cred = credentials.Certificate(service_account_info)
    firebase_admin.initialize_app(cred)


def verify_firebase_token(id_token: str):
    """
    Verify Firebase ID token and return decoded user information.
    """
    return auth.verify_id_token(id_token)
