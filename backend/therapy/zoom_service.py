import requests
from django.conf import settings
import base64
from datetime import datetime, timedelta
import pytz
import logging

logger = logging.getLogger(__name__)


class ZoomService:
    def __init__(self):
        # Use getattr so missing settings don't raise at import time
        self.account_id = getattr(settings, 'ZOOM_ACCOUNT_ID', None)
        self.client_id = getattr(settings, 'ZOOM_CLIENT_ID', None)
        self.client_secret = getattr(settings, 'ZOOM_CLIENT_SECRET', None)
        self.base_url = "https://api.zoom.us/v2"

    def _get_access_token(self):
        """Gets a fresh OAuth access token using Server-to-Server OAuth.
        Returns None if credentials are missing or the request fails.
        """
        if not (self.client_id and self.client_secret and self.account_id):
            logger.warning('Zoom credentials not configured; skipping Zoom API call.')
            return None

        try:
            auth_string = f"{self.client_id}:{self.client_secret}"
            b64_auth = base64.b64encode(auth_string.encode('ascii')).decode('ascii')

            response = requests.post(
                "https://zoom.us/oauth/token",
                headers={
                    "Authorization": f"Basic {b64_auth}",
                    "Content-Type": "application/x-www-form-urlencoded",
                },
                data={
                    "grant_type": "account_credentials",
                    "account_id": self.account_id,
                },
                timeout=15,
            )
            response.raise_for_status()
            return response.json().get("access_token")
        except requests.RequestException as exc:
            logger.exception('Failed to obtain Zoom access token: %s', exc)
            return None

    def create_meeting(self, topic, start_time, duration_minutes=60, agenda="", client_email=None):
        """
        Creates a scheduled Zoom meeting.

        If Zoom is not configured or the API call fails, returns None.
        """
        access_token = self._get_access_token()
        if not access_token:
            logger.info('Zoom create_meeting skipped: missing access token.')
            return None

        # Zoom expects UTC ISO 8601
        if start_time.tzinfo is None:
            nairobi = pytz.timezone('Africa/Nairobi')
            start_time = nairobi.localize(start_time)
        start_utc = start_time.astimezone(pytz.utc)

        meeting_data = {
            "topic": topic,
            "type": 2,  # Scheduled meeting
            "start_time": start_utc.strftime('%Y-%m-%dT%H:%M:%SZ'),
            "duration": duration_minutes,
            "timezone": "Africa/Nairobi",
            "agenda": agenda,
            "settings": {
                "host_video": True,
                "participant_video": True,
                "join_before_host": False,
                "mute_upon_entry": True,
                "waiting_room": True,
                "approval_type": 0,
                "audio": "voip",
                "auto_recording": "none",
            },
        }

        # Optionally pre-register the client
        if client_email:
            meeting_data["settings"]["registrants_email_notification"] = True

        try:
            response = requests.post(
                f"{self.base_url}/users/me/meetings",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Content-Type": "application/json",
                },
                json=meeting_data,
                timeout=20,
            )
            response.raise_for_status()
            return response.json()
        except requests.RequestException as exc:
            logger.exception('Zoom create_meeting failed: %s', exc)
            return None

    def get_meeting(self, meeting_id):
        """Retrieves meeting details (to check status, get join url, etc).
        Returns None when Zoom is not configured or request fails.
        """
        access_token = self._get_access_token()
        if not access_token:
            logger.info('Zoom get_meeting skipped: missing access token.')
            return None
        try:
            response = requests.get(
                f"{self.base_url}/meetings/{meeting_id}",
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=15,
            )
            response.raise_for_status()
            return response.json()
        except requests.RequestException as exc:
            logger.exception('Zoom get_meeting failed: %s', exc)
            return None

    def delete_meeting(self, meeting_id):
        """Deletes a Zoom meeting. Returns True if deleted or not found; False on error."""
        access_token = self._get_access_token()
        if not access_token:
            logger.info('Zoom delete_meeting skipped: missing access token.')
            return False
        try:
            response = requests.delete(
                f"{self.base_url}/meetings/{meeting_id}",
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=15,
            )
            # 204 = success, 404 = already deleted
            return response.status_code in (204, 404)
        except requests.RequestException as exc:
            logger.exception('Zoom delete_meeting failed: %s', exc)
            return False
