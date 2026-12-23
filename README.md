# OneDrive for Aides

Browse a selected OneDrive folder, search the current level, check versions and organize items in Aides. This local development package needs Aides 0.8.0 with compatible host operations and an approved OneDrive OAuth provider. No production sign-in or release is configured here.

## Choose the scope

Use the workspace host to authorize a personal or permitted organizational Microsoft account. The delegated OneDrive connection is independent of Outlook. Identify the expected account by lowercase tenant UUID, a colon and the exact Graph user ID. Aides verifies the identity. Never enter a password or access token in a page or Chat.

Bind one account and one case-sensitive resource per Area. Enter the drive ID and selected folder item ID separated by a slash. Choose a folder below the drive root. Keep separate bindings for other folders and accounts, even if their names match. Grant only the required operations. The host checks membership, version and authorization on each request. No shortcut traversal, drive-wide search, cross-drive moves, deletion, sharing or overwrite.

- Grant drive.read to browse metadata, see details and list file versions. Chat also requires drive.agent. Names and paths sent to Chat are data. Share only selected fields with an approved model.
- Grant drive.write for folder creation, renaming or moving within the same resource. Each change needs separate approval. Check the account, folder, old and new values and versions. Only verified confirms a remote write.
- Use folder ID chains relative to the selected folder. Leave the field blank for the selected folder. To move an item, check the destination first, then review the move. Refresh after a conflict. If the outcome is unknown, compare the receipt, source and destination before any new action. A partial listing cannot establish absence.

Example in Chat — “Find the project brief here, show its version and ask before renaming it to Brief.docx.” Select the same binding in Files to perform the equivalent operation.

## Retention and rollback

This package owns no dataset. Removing a binding or disabling an Area blocks further access. Disconnect the account on the host to revoke local credentials and review provider consent separately. Removing the component keeps existing cloud items and saved copies. No migration is needed for this first release. On failure retain the last compatible installation or disable the binding. Recheck all grants before re-enabling.

## Development

Use Node 24.12 or later and set AIDES_COMPONENT_CLI to the absolute path to cli/index.mts in a reviewed Aides components checkout. Keep the reusable workflows pinned to one published revision. Use isolated test catalogs for development. Production accepts the signed official catalog only.

~~~sh
for check in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$check" component || exit 1; done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

An archive contains runtime files only. Inspect each native page in an isolated AidesDesktop preview and exercise permissions against a synthetic provider before any release. This package does not supply a client ID, register providers or create accounts.
