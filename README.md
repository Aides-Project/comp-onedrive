# OneDrive for Aides

Browse a selected OneDrive folder, search the current level, check versions and organize items in Aides. Version 1.1.0 requires Aides 0.8.1 with service, file and sync v1 and an approved OneDrive OAuth provider. Aides 0.8.0 can keep version 1.0.0. This repository contains no provider credentials.

## Choose the scope

In Settings → Accounts choose a verified personal, school or work Microsoft identity, or add another account. Authorize OneDrive separately from Outlook. Sign-in can start on a paired device. The workspace host keeps the credentials. Aides verifies the tenant and Graph user ID, even if two accounts have the same display name or email. Never enter a password or access token in a page or Chat.

For each binding, select one connection and one case-sensitive resource in the intended Area. Enter the drive ID and selected folder item ID as `driveID/folderItemID`. Choose a folder below the drive root. Keep separate bindings for other folders and accounts, even if their names match. Grant only the required operations. The host checks membership, version and authorization on each request. No shortcut traversal, drive-wide search, cross-drive moves, deletion, sharing or overwrite.

- Grant drive.read to browse metadata, see details and list file versions. Chat also requires drive.agent. Names and paths sent to Chat are data. Share only selected fields with an approved model.
- Grant drive.write for folder creation, renaming or moving within the same resource. Each change needs separate approval. Check the account, folder, old and new values and versions. Only verified confirms a remote write.
- Use folder ID chains relative to the selected folder. Leave the field blank for the selected folder. To move an item, check the destination first, then review the move. Refresh after a conflict. If the outcome is unknown, compare the receipt, source and destination before any new action. A partial listing cannot establish absence.

Both OneDrive files and Transfers search inside the open folder. Clear the search and reload to see all entries. Use the folder menu for navigation. Expand Folder options and version to check the folder version or enter an exact relative ID chain. Use the displayed account and root to distinguish two folders named Projects. A selected OneDrive location in Files uses this connection. A Mac folder synced by OneDrive is an independent selection.

Example in Chat — “Find the project brief here, show its version and ask before renaming it to Brief.docx.” Select the same binding in Files to perform the equivalent operation.

## Retention and rollback

Pause the OneDrive connection to stop its operations without pausing Outlook. Pausing the entire account blocks its other services too. Check Accounts to resume or reauthorize the same Microsoft identity. If permissions changed, review the available folders and operations again. A new identity requires a separate connection. Do not replay pending changes after recovery.

Removing a binding or disabling an Area blocks further access there. Disconnect the connection to revoke local credentials and review provider consent separately. This package owns no dataset. Removing the component leaves cloud items and independently saved copies intact.

No dataset migration is required. Version 1.1.0 retains connector, resource, operation, page and widget IDs. Review grants on upgrade. If the new host or package fails verification, keep the last compatible verified version or disable the binding. Existing 1.0.0 installations report partial results when a list is truncated. After a rollback, recheck the account and folder and make new approvals.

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

## Copy between locations

In Files, choose one authorized file, use “Save a copy to…” and select an authorized destination folder. Review both locations, the file name and size before approving. The host checks each binding, version, transfer direction and permission. It verifies the new file by reading it back. A copy leaves the source unchanged. Stop on conflicts or uncertain results. Do not infer success from an upload response alone.

This manual route uses the Transfers page’s download grant for a OneDrive source and upload grant for a OneDrive destination. It requires neither a local folder grant nor a shared account. Each file is limited to 192 KiB, and OneDrive accepts only nonempty uploads. It does not turn on background transfer or enable file content in Chat.

## Recent changes and interrupted uploads

Recent changes lists up to ten recently modified items within the selection. To enable an independent read-only refresh rule, grant drive.sync and explicitly approve a schedule and network budget. This uses a bounded snapshot of the selected folder. No drive-wide delta cursor or automatic upload is requested. A browse request examines at most four provider pages and returns up to 100 matches. For the same binding, folder and query, continue using the returned top-level `next` as `offset`. Restart from zero after scope, query or version changes. A missing continuation on a partial response does not imply a complete listing. Local files in Transfers use independent pages of 50. Nested item ID chains are limited to five levels. Treat partial results as incomplete, and wait the specified interval on a rate limit.

Only the host can reconcile an interrupted upload session, check which ranges are missing and verify the final file. This package cannot reissue a lost write. Check the remote version, byte count and digest after a disconnect. Never supply a session URL in a form. Re-select a file after a stale handle, and start a new upload only when the original outcome is established.

A synthetic input for offline preview is included in test/fixtures/preview.json. Set AIDES_DESKTOP to an isolated debug build. Run the following for en and zh-Hans and repeat for empty, denied and error.

~~~sh
for entry in views/files.json views/transfer.json widgets/recent.json
do
  node "$AIDES_COMPONENT_CLI" preview component "$entry" normal test/fixtures/preview.json zh-Hans
done
~~~

The preview uses no credentials and dispatches no operations. In a disposable workspace, verify both folder navigation and the current folder shown above the list. Check that changing the remote query never advances the local file list. Verify the fixed status, origin and item-type labels in both languages. The native storage renderer resolves `ui.status.*`, `ui.kind.*` and `ui.type.*` at display time. The locale checker may list these dynamic keys as unused. Keep the raw values intact for host requests. Disconnecting locally does not guarantee provider-side revocation.
