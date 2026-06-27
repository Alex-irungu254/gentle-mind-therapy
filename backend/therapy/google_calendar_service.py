import os.path
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from django.conf import settings

SCOPES = ['https://www.googleapis.com/auth/calendar']

class GoogleCalendarService:
    def __init__(self):
        # Path to your credentials.json file
        self.creds_path = settings.GOOGLE_CREDENTIALS_FILE
        self.token_path = os.path.join(settings.BASE_DIR, 'token.json')
        self.creds = None

    def authenticate(self):
        """Authenticates with Google Calendar and saves token."""
        if os.path.exists(self.token_path):
            self.creds = Credentials.from_authorized_user_file(self.token_path, SCOPES)

        if not self.creds or not self.creds.valid:
            if self.creds and self.creds.expired and self.creds.refresh_token:
                self.creds.refresh(Request())
            else:
                flow = InstalledAppFlow.from_client_secrets_file(self.creds_path, SCOPES)
                self.creds = flow.run_local_server(port=0)
            # Save the credentials for the next run
            with open(self.token_path, 'w') as token:
                token.write(self.creds.to_json())

    def create_event(self, summary, description, start_time, end_time, attendees=None, location=None):
        """Creates a Google Calendar event."""
        self.authenticate()
        service = build('calendar', 'v3', credentials=self.creds)

        event = {
            'summary': summary,
            'description': description,
            'start': {
                'dateTime': start_time.isoformat(),
                'timeZone': 'Africa/Nairobi',  # Use your timezone
            },
            'end': {
                'dateTime': end_time.isoformat(),
                'timeZone': 'Africa/Nairobi',
            },
        }
        if location:
            event['location'] = location
        if attendees:
            event['attendees'] = [{'email': email} for email in attendees]  # Requires additional scopes for attendees

        # Insert event into the primary calendar of the authenticated user (the admin)
        created_event = service.events().insert(calendarId='primary', body=event).execute()
        return created_event