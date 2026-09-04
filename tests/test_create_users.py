import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch

import create_users


class CreateUsersTest(unittest.TestCase):
    @patch.dict("create_users.os.environ", {"GOOGLE_CLOUD_PROJECT": "environment-project"}, clear=True)
    def test_reads_project_id_from_environment(self):
        self.assertEqual(create_users.get_project_id(), "environment-project")

    @patch.dict("create_users.os.environ", {}, clear=True)
    @patch.object(Path, "read_text", return_value="NUXT_PUBLIC_FIREBASE_PROJECT_ID=dotenv-project\n")
    def test_reads_project_id_from_dotenv(self, _read_text):
        self.assertEqual(create_users.get_project_id(), "dotenv-project")

    @patch("create_users.get_project_id", return_value="firebase-project")
    @patch("create_users.firebase_admin.initialize_app")
    @patch("create_users.firestore.client")
    @patch("create_users.auth.create_user")
    @patch("create_users.getpass.getpass", side_effect=["first-password", "second-password"])
    @patch("builtins.input", side_effect=["first@example.com", "Fatma", "second@example.com", ""])
    @patch("create_users.uuid.uuid4", return_value="new-feed-id")
    def test_creates_profiles_with_one_new_feed(
        self, _uuid, _input, _getpass, create_user, firestore_client, initialize, _project_id
    ):
        create_user.side_effect = [SimpleNamespace(uid="first-uid"), SimpleNamespace(uid="second-uid")]
        database = firestore_client.return_value

        self.assertEqual(create_users.main(), 0)

        initialize.assert_called_once_with(options={"projectId": "firebase-project"})
        self.assertEqual(create_user.call_count, 2)
        profiles = [call.args[1] for call in database.batch.return_value.set.call_args_list]
        self.assertEqual(profiles, [
            {"userName": "Fatma", "nickName": "Fatma", "feedId": "new-feed-id"},
            {"userName": "second", "nickName": "second", "feedId": "new-feed-id"},
        ])
        database.batch.return_value.commit.assert_called_once_with()

    @patch("create_users.get_project_id", return_value="firebase-project")
    @patch("create_users.firebase_admin.initialize_app")
    @patch("create_users.auth.delete_user")
    @patch("create_users.auth.create_user")
    @patch("create_users.getpass.getpass", side_effect=["first-password", "second-password"])
    @patch("builtins.input", side_effect=["first@example.com", "First", "second@example.com", "Second"])
    def test_removes_first_user_when_second_creation_fails(
        self, _input, _getpass, create_user, delete_user, _initialize, _project_id
    ):
        create_user.side_effect = [SimpleNamespace(uid="first-uid"), RuntimeError("failed")]

        with self.assertRaisesRegex(RuntimeError, "failed"):
            create_users.main()

        delete_user.assert_called_once_with("first-uid")


if __name__ == "__main__":
    unittest.main()
