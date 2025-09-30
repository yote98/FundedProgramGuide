import os
from typing import Optional

try:
    from supabase import Client, create_client
except Exception:  # noqa: BLE001
    Client = None  # type: ignore
    create_client = None  # type: ignore


def get_supabase_client(optional: bool = False) -> Optional["Client"]:
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or os.getenv("SUPABASE_ANON_KEY")

    if not url or not key:
        if optional:
            return None
        raise RuntimeError("Supabase env vars SUPABASE_URL and key are not set")

    if create_client is None:
        if optional:
            return None
        raise RuntimeError("supabase-py is not installed")

    client: "Client" = create_client(url, key)
    return client

