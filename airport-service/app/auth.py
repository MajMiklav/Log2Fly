import os
import requests
from fastapi import Depends, HTTPException, Header

USER_SERVICE_URL = os.getenv("USER_SERVICE_URL", "http://user-service:5000")

def get_current_user(authorization: str = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Missing Authorization header")

    try:
        r = requests.get(
            f"{USER_SERVICE_URL}/me",
            headers={"Authorization": authorization},
            timeout=5
        )
    except requests.RequestException:
        raise HTTPException(status_code=503, detail="User service unavailable")

    if r.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid token")

    return r.json()  # npr. { "id": 1, "email": "...", "is_admin": false }
