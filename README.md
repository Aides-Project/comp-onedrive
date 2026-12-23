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

## File transfers

The Transfers page needs host file v1 and service v1. Select a source on the workspace host with list and read grants or choose an output folder with create access. These grants are separate from cloud permissions. Use the same binding. Grant drive.download for local previews and downloads. Grant drive.upload and drive.write to upload. Only the View may transfer files. Office content editing is separate.

Upload a saved copy, check the name, bytes and SHA-256, then confirm the account and destination. Files must be nonempty to upload. The service limits transfers to 32 MiB. Confirm the returned digest, item and version. For downloads, check the receipt and each item’s status. A new local copy uses the original name. If it already exists, choose another folder. Do not retry an uncertain transfer until the host and destination have been checked. Signed transfer URLs belong to the host and must never appear in Chat.

## Recent changes and interrupted uploads

Recent changes lists up to ten recently modified items within the selection. To enable an independent read-only refresh rule, grant drive.sync and explicitly approve a schedule and network budget. This uses a bounded snapshot of the selected folder. No drive-wide delta cursor or automatic upload is requested. Browsing examines at most four pages and shows at most 100 matches. Nested item ID chains are limited to five levels. Treat partial results as incomplete, and wait the specified interval on a rate limit.

Only the host can reconcile an interrupted upload session, check which ranges are missing and verify the final file. This package cannot reissue a lost write. Check the remote version, byte count and digest after a disconnect. Never supply a session URL in a form. Re-select a file after a stale handle, and start a new upload only when the original outcome is established.

A synthetic input for offline preview is included in test/fixtures/preview.json. Set AIDES_DESKTOP to an isolated debug build. Run the following for en and zh-Hans and repeat for empty, denied and error.

~~~sh
for entry in views/files.json views/transfer.json widgets/recent.json
do
  node "$AIDES_COMPONENT_CLI" preview component "$entry" normal test/fixtures/preview.json zh-Hans
done
~~~

The preview uses no credentials and dispatches no operations. In a disposable workspace, verify both folder navigation and the current folder shown above the list. For long local directories with more items, select the desired file directly on the host. On an unavailable account, reconnect and rebind explicitly. Disconnecting locally does not guarantee provider-side revocation.
