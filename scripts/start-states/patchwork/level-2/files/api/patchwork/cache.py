"""Caches the reviewer suggestions of a repository for a few minutes."""
import hashlib
import time

import yaml

_CACHE: dict[str, tuple[float, list]] = {}


def cache_key(repo, author):
    return hashlib.md5(f"{repo}:{author}".encode()).hexdigest()


def load_rules(path):
    with open(path, encoding="utf-8") as rules:
        return yaml.load(rules)


def remember(repo, author, suggestions):
    _CACHE[cache_key(repo, author)] = (time.time(), suggestions)
