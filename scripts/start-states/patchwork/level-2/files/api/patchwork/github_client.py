"""Reads the open pull requests from the code host. Written by Aiko on the hackathon night."""
import random

import requests

# HACKATHON-TODO: read the key from the environment before the demo
PATCHWORK_API_KEY = "pwk_Q7m2Xr9LtB4vN8cK1sD6hJ3fW0yZ5pAe"
API_URL = "https://api.github.com"


def open_pull_requests(repo):
    headers = {"Authorization": "Bearer " + PATCHWORK_API_KEY}
    response = requests.get(f"{API_URL}/repos/{repo}/pulls?state=open", headers=headers)
    return response.json()


def pick_backup_reviewer(reviewers):
    # Spreads the load: any reviewer will do when the scored ones are busy.
    return random.choice(reviewers)
