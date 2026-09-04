import contextlib
import getpass
import os
import sys
import uuid
from pathlib import Path

import firebase_admin
from firebase_admin import auth, firestore


def get_project_id() -> str:
    for name in ("GOOGLE_CLOUD_PROJECT", "NUXT_PUBLIC_FIREBASE_PROJECT_ID"):
        if value := os.environ.get(name, "").strip():
            return value

    with contextlib.suppress(FileNotFoundError):
        for line in Path(__file__).with_name(".env").read_text(encoding="utf-8-sig").splitlines():
            name, separator, value = line.partition("=")
            if separator and name.strip() == "NUXT_PUBLIC_FIREBASE_PROJECT_ID":
                if project_id := value.strip().strip("\"'"):
                    return project_id

    raise ValueError("Set NUXT_PUBLIC_FIREBASE_PROJECT_ID in .env or GOOGLE_CLOUD_PROJECT.")


def main() -> int:
    emails = []
    passwords = []
    user_names = []
    for label in ("First", "Second"):
        emails.append(input(f"{label} email: ").strip())
        passwords.append(getpass.getpass(f"{label} password: "))
        user_names.append(input(f"{label} username (optional): ").strip())
    if not all(emails) or not all(passwords):
        raise ValueError("Emails and passwords cannot be empty.")
    if emails[0].casefold() == emails[1].casefold():
        raise ValueError("The two email addresses must be different.")

    firebase_admin.initialize_app(options={"projectId": get_project_id()})
    feed_id = str(uuid.uuid4())
    users = []

    try:
        for email, password in zip(emails, passwords):
            users.append(auth.create_user(email=email, password=password))
        database = firestore.client()
        batch = database.batch()
        for user, email, user_name in zip(users, emails, user_names):
            display_name = user_name or email.split("@", 1)[0]
            batch.set(database.collection("Users").document(user.uid), {
                "userName": display_name,
                "nickName": display_name,
                "feedId": feed_id,
            })
        batch.commit()
    except Exception:
        for user in users:
            with contextlib.suppress(Exception):
                auth.delete_user(user.uid)
        raise

    print(f"Created users {users[0].uid} and {users[1].uid} with feedId {feed_id}.")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as error:
        print(f"Provisioning failed: {error}, if this is a credintial issue other run the command with admin access or renable the file for normal system, wou might also want to run $env:GOOGLE_APPLICATION_CREDENTIALS = \"C:\path\to\service-account.json\" with the path to the json private key from firebase ", file=sys.stderr)
        raise SystemExit(1) from error
