# OneDrive for Aides

Browse a selected OneDrive folder, search the current level, check versions and organize items in Aides. Version 1.1.0 requires Aides 0.8.1 with service, driveView, file and sync v1 and an approved OneDrive OAuth provider. Aides 0.8.0 can keep version 1.0.0. This repository contains no provider credentials.

## Choose the scope

In Settings → Accounts choose a verified personal, school or work Microsoft identity, or add another account. Authorize OneDrive separately from Outlook. Sign-in can start on a paired device. The workspace host keeps the credentials. Aides verifies the tenant and Graph user ID, even if two accounts have the same display name or email. Never enter a password or access token in a page or Chat.

If the host has no reviewed OneDrive client, sign-in stays unavailable. A component installation alone cannot enable it. If your organization blocks consent, ask its administrator. Keep Outlook and OneDrive approvals separate even when you use the same Microsoft account.

The host uses a dedicated Microsoft desktop app with authorization code and PKCE. It requests `openid`, `offline_access` and `User.Read` for sign-in, renewal and identity verification. It requests delegated `Files.Read` for reading or `Files.ReadWrite` in its place for writing. [Microsoft’s file permissions](https://learn.microsoft.com/en-us/graph/permissions-reference#filesread) can cover more than the chosen folder, including shared files on personal accounts. The write permission can include deletion. Aides limits this component to approved operations in the bound scope and provides no delete action.

For each binding, select one connection and one case-sensitive resource in the intended Area. Enter the drive ID and selected folder item ID as `driveID/folderItemID`. Choose a folder below the drive root. Keep separate bindings for other folders and accounts, even if their names match. Grant only the required operations. The host checks membership, version and authorization on each request. No shortcut traversal, drive-wide search, cross-drive moves, deletion, sharing or overwrite.

- Grant drive.read to browse metadata, see details and list file versions. Chat also requires drive.agent. Names and paths sent to Chat are data. Share only selected fields with an approved model.
- Grant drive.write for folder creation, renaming or moving within the same resource. Each change needs separate approval. Check the account, folder, old and new values and versions. Only verified confirms a remote write.
- Use folder ID chains relative to the selected folder. Leave the field blank for the selected folder. To move an item, check the destination first, then review the move. Refresh after a conflict. If the outcome is unknown, compare the receipt, source and destination before any new action. A partial listing cannot establish absence.

A single-root binding can load its first page and Recent changes without an explicit `resource`. If a host binding offers several roots, specify the exact approved `resource` for every call. Ask before choosing among matching accounts or folders. In the desktop editor, create one binding per folder. A change of binding or root requires a fresh listing and new approvals, even if two folders overlap.

Both OneDrive files and Transfers search inside the open folder. Clear the search and reload to see all entries. Use the folder menu for navigation. Expand Folder options and version to check the folder version or enter an exact relative ID chain. Use the binding label and root to distinguish two folders named Projects. A selected OneDrive location in Files uses this connection. A Mac folder synced by OneDrive is an independent selection.

Example in Chat — “Find the project brief here, show its version and ask before renaming it to Brief.docx.” Select the same binding in Files to perform the equivalent operation.

## 授权与文件夹选择

1. 在“设置 → 账户”中单独登录 OneDrive。已登录 Outlook 也需要单独授权。Aides 按租户与 Graph 用户 ID 核对身份。主机未配置受审客户端时无法登录。如果组织阻止同意，请联系管理员。不要向组件或聊天提供密码、令牌。
2. 浏览时授予 `drive.read`，对应微软委托权限 `Files.Read`。新建文件夹、重命名或移动需要 `drive.write`，微软授权改用 `Files.ReadWrite`。微软授权范围可能超出单个文件夹，写权限还可能包括删除。Aides 仅允许在已绑定范围执行获准操作，组件没有删除功能。
3. 在领域中核对账户，按 `driveID/folderItemID` 填入区分大小写的 ID，每个绑定选择一个非根文件夹。遇到多个同名目录请先核实目标。切换绑定或根目录后重新加载，并重新确认变更。
4. 预览与下载另需 `drive.download`。上传还需要 `drive.write` 和 `drive.upload`。主机上的来源文件和输出目录要分别选择。聊天须另授 `drive.agent`，后台只读刷新须另授 `drive.sync` 并批准规则。
5. 权限收窄后请复核各领域的绑定。断开 OneDrive 连接只清除本地授权，仍需在微软端核对和撤销同意。不要暂停整个账户，除非还想停用该账户的其他服务。结果不明时先核对回执和两端文件，避免重复操作。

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
