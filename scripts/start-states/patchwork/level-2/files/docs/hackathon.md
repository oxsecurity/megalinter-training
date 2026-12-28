# The Patchwork hackathon

Patchwork was built in 48 hours by five people. This page keeps what we decided that weekend.

## Decisions

*   We store pull requests in SQLite, because it needed no server.
*   The reviewer score counts the past reviews of each person on the repository.
*   Kwame keeps the command-line client in its own repository, where his office works.

## Known shortcuts

What we skipped to finish on time:

`HACKATHON-TODO`: the reviewer score does not know who is on holiday.

`HACKATHON-TODO`: the page stays empty, without a message, when it can not load the pull requests.

The vendored sparkline library and the built bundle in `web/dist` were committed for the demo.
