# OneDrive for Aides

## Overview

Use OneDrive in Aides to find a file in a project folder, check its version and organize it without leaving the Area. You choose which Microsoft account and folder each Area can use.

## Features

- **OneDrive files** searches names in the open folder, shows item details and lists past file versions. You can create a folder, rename an item or move it within the selected folder tree after review.
- **Organize OneDrive** lets you ask for metadata and propose changes in Chat.
- **Transfers** previews files and saves new copies between OneDrive and the workspace host. Editing Office documents is a separate task.
- **Recent changes** shows up to ten recently modified items in the selected folder.

The component cannot follow shortcuts, search the entire drive, move items between drives, delete files, change sharing or overwrite an existing file.

## Getting started

1. In Aides, install OneDrive from the signed official catalog and add it to the Area where you want to use it.
2. Authorize OneDrive with a personal, school or work Microsoft account on the workspace host. OneDrive and Outlook need separate approval even when you use the same account.
3. In the Area, bind the connection to a folder below the drive root. Enter the case-sensitive drive and folder item IDs as `driveID/folderItemID`. Create separate bindings for other accounts or folders, even if their names match.
4. Grant `drive.read`, open **OneDrive files** and check the account and selected folder. Leave the relative folder field blank to start there. Search by part of a file name and choose **List file versions**.

A browse request checks at most four provider pages and returns up to 100 matches. A partial result can omit a file even when there is no next page. For subfolders, use the relative chain of item IDs, up to five levels deep. If Microsoft limits requests, wait for the indicated interval.

## Examples

In Chat, select **Organize OneDrive** and ask “Find the project brief here, show its version and ask before renaming it to Brief.docx.” Verify the folder, current version and both names before approving. You can also select the same binding in **OneDrive files** and choose **Rename an item**.

To move a file, enter the destination folder’s relative ID chain in **OneDrive files** and choose **Check destination**. Review the source and destination versions before approving the move. If either changed, reload and review again. Only a `verified` result confirms a remote change.

To save a local copy of a report, open **Transfers**, select a host output folder and choose **Save a new local copy**. Check the receipt and item status. The copy keeps its original name. If the name is taken, choose another folder.

## Requirements

OneDrive 1.0.0 requires Aides 0.8.0 or later, compatible service, file and sync operations, and an approved OneDrive OAuth client on the workspace host. Installation alone cannot enable sign-in. If your organization blocks consent, ask its administrator. Chat also needs a configured model.

## Permissions

The workspace host keeps the credentials and checks folder membership, versions and authorization for each request. Never enter a password, access token or signed transfer URL in a component page or Chat.

The host uses a dedicated Microsoft desktop app with authorization code and PKCE. It requests `openid`, `offline_access` and `User.Read` for sign-in, renewal and identity verification. It requests delegated `Files.Read` for reading or `Files.ReadWrite` in its place for writing. [Microsoft’s file permissions](https://learn.microsoft.com/en-us/graph/permissions-reference#filesread) can cover more than the chosen folder, including shared files on personal accounts. The write permission can include deletion. Aides limits this component to approved operations in the bound scope and provides no delete action.

- `drive.read` allows browsing and reading metadata and version history. Chat additionally needs `drive.agent`. Share only selected fields with an approved model. File names and paths can reveal sensitive information.
- `drive.write` allows creating folders, renaming items and moving them within the selected tree. Review each change separately.
- `drive.download` allows previews and downloads. Choose a host output folder with create access for downloads.
- `drive.upload` and `drive.write` allow uploads. Select a host source with list and read access separately. Only a View can transfer files.
- `drive.sync` allows a read-only snapshot of the selected folder after you approve a schedule and network budget. It does not track changes across the drive or upload files automatically.

### Transfer limits and recovery

The Transfers page supports files up to 32 MiB. Uploads must be nonempty. Select a saved copy and verify its name, byte count and SHA-256 before confirming the account and destination. Check the returned digest, item and version. If the outcome is uncertain, compare the receipt and both locations before taking any further action.

Only the host can reconcile an interrupted upload session, check which ranges are missing and verify the final file. This package cannot reissue a lost write. Check the remote version, byte count and digest after a disconnect. Never supply a session URL in a form. Re-select a file after a stale handle, and start a new upload only when the original outcome is established.

Removing a binding or disabling an Area blocks further access there. Disconnect OneDrive to revoke local credentials and review provider consent separately. This package owns no dataset. Removing the component leaves cloud items and independently saved copies intact.

## Development

### Testing the 1.2.0 changes

Version 1.2.0 is in development. Test with Aides 0.8.3 or later and version 1 of `chatSummary`, `service`, `driveView`, `file` and `sync`. Aides 0.8.0 can keep OneDrive 1.0.0.

Ask “What changed recently in this OneDrive folder?” or “Which versions of the selected report are available?” Recent items show the name, type and modification time. Version history shows the version number, modification time and size in bytes. A partial list can omit results. Both cards use an approved Chat read on the selected connection. They are temporary and read-only. With an active View on the same binding, open **OneDrive files** to review the folder. Use **Transfers** for previews or copies. If access expires, check the original connection before requesting fresh results.

在聊天中询问“这个 OneDrive 文件夹最近有哪些修改？”或“所选报告有哪些历史版本？”。最近项显示名称、类型和修改时间，版本记录显示版本号、修改时间和字节数。部分结果可能有遗漏。两张卡片都只临时展示已授权的读取结果。若同一绑定的「OneDrive 文件」页面可用，可打开页面核对目录。预览和复制请前往「文件传输」。授权过期时先检查原连接，不能换用同名账户。

In Settings → Accounts choose a verified personal, school or work Microsoft identity, or add another account. Authorize OneDrive separately from Outlook. Sign-in can start on a paired device. The workspace host keeps the credentials. Aides verifies the tenant and Graph user ID, even if two accounts have the same display name or email. Never enter a password or access token in a page or Chat.

A single-root binding can load its first page and Recent changes without an explicit `resource`. If a host binding offers several roots, specify the exact approved `resource` for every call. Ask before choosing among matching accounts or folders. In the desktop editor, create one binding per folder. A change of binding or root requires a fresh listing and new approvals, even if two folders overlap.

Both OneDrive files and Transfers search inside the open folder. Clear the search and reload to remove the name filter. Use the folder menu for navigation. Expand Folder options and version to check the folder version or enter an exact relative ID chain. Use the binding label and root to distinguish two folders named Projects. A selected OneDrive location in Files uses this connection. A Mac folder synced by OneDrive is an independent selection.

For the same binding, resource, folder and query, pass the returned top-level `next` as `offset`. Stop on a missing or non-increasing value. Restart from zero after scope, query or version changes. The local file list in Transfers has independent pages of 50.

### 授权与文件夹选择

1. 在“设置 → 账户”中单独登录 OneDrive。已登录 Outlook 也需要单独授权。Aides 按租户与 Graph 用户 ID 核对身份。主机未配置受审客户端时无法登录。如果组织阻止同意，请联系管理员。不要向组件或聊天提供密码、令牌。
2. 浏览时授予 `drive.read`，对应微软委托权限 `Files.Read`。新建文件夹、重命名或移动需要 `drive.write`，微软授权改用 `Files.ReadWrite`。微软授权范围可能超出单个文件夹，写权限还可能包括删除。Aides 仅允许在已绑定范围执行获准操作，组件没有删除功能。
3. 在领域中核对账户，按 `driveID/folderItemID` 填入区分大小写的 ID，每个绑定选择一个非根文件夹。遇到多个同名目录请先核实目标。切换绑定或根目录后重新加载，并重新确认变更。
4. 预览与下载另需 `drive.download`。上传还需要 `drive.write` 和 `drive.upload`。主机上的来源文件和输出目录要分别选择。聊天须另授 `drive.agent`，后台只读刷新须另授 `drive.sync` 并批准规则。
5. 权限收窄后请复核各领域的绑定。断开 OneDrive 连接只清除本地授权，仍需在微软端核对和撤销同意。不要暂停整个账户，除非还想停用该账户的其他服务。结果不明时先核对回执和两端文件，避免重复操作。

### Copy between locations

In Files, choose one authorized file, use “Save a copy to…” and select an authorized destination folder. Review both locations, the file name and size before approving. The host checks each binding, version, transfer direction and permission. It verifies the new file by reading it back. A copy leaves the source unchanged. Stop on conflicts or uncertain results. Do not infer success from an upload response alone.

This manual route uses the Transfers page’s download grant for a OneDrive source and upload grant for a OneDrive destination. It requires neither a local folder grant nor a shared account. Each file is limited to 192 KiB, and OneDrive accepts only nonempty uploads. It does not turn on background transfer or enable file content in Chat.

### Retention and rollback

Pause the OneDrive connection to stop its operations without pausing Outlook. Pausing the entire account blocks its other services too. Check Accounts to resume or reauthorize the same Microsoft identity. If permissions changed, review the available folders and operations again. A new identity requires a separate connection. Do not replay pending changes after recovery.

No dataset migration is required. Version 1.2.0 retains connector, resource, operation, page and widget IDs. Review grants on upgrade. If the new host or package fails verification, keep the last compatible verified version or disable the binding. Existing 1.0.0 installations report partial results when a list is truncated. After a rollback, recheck the account and folder and make new approvals.

### Offline checks

Use Node 24.12 or later and set `AIDES_COMPONENT_CLI` to the absolute path to `cli/index.mts` in a reviewed Aides components checkout. Keep the reusable workflows pinned to one published revision. Use isolated test catalogs for development. GitHub Releases for the official component are for release notes and subscriptions only. Independent forks handle their own distribution.

~~~sh
for check in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$check" component || exit 1; done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts-chat.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

An archive contains runtime files only. Inspect each native page in an isolated AidesDesktop preview and exercise permissions against a synthetic provider before any release. This package does not supply a client ID, register providers or create accounts.

A synthetic input for offline preview is included in test/fixtures/preview.json. Set AIDES_DESKTOP to an isolated debug build. Run the following for en and zh-Hans and repeat for empty, denied and error.

~~~sh
for entry in views/files.json views/transfer.json widgets/recent.json
do
  node "$AIDES_COMPONENT_CLI" preview component "$entry" normal test/fixtures/preview.json zh-Hans
done
~~~

The preview uses no credentials and dispatches no operations. In a disposable workspace, verify both folder navigation and the current folder shown above the list. Check that changing the remote query never advances the local file list. Verify the fixed status, origin and item-type labels in both languages. The native storage renderer resolves `ui.status.*`, `ui.kind.*` and `ui.type.*` at display time. The locale checker may list these dynamic keys as unused. Keep the raw values intact for host requests. Disconnecting locally does not guarantee provider-side revocation.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md). Include synthetic regression cases, compatibility and permission changes, the verified ZIP digest and an entry in the [changelog](CHANGELOG.md). Keep generated archives out of Git.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
