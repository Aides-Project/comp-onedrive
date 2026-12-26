# Changelog

## 1.2.0

### Added

- View recent changes and file version history in read-only Chat cards. Open OneDrive files using the same binding when available. Transfers stay in their own page.

### Improved

- Explain independent Microsoft sign-in, folder selection and permission limits in English and Simplified Chinese. Ask for the intended root in Chat when several could match. Keep single-root reads and existing grants compatible.
- Page and search the selected OneDrive folder in both native views. Review and act on the returned items in place. Page the host file list independently.
- Show folder details on demand. Add English and Simplified Chinese labels for file types, origins and service status, with guidance for paused or expired connections.
- Use the existing manual transfer permissions for copies between approved locations in Files. Keep OneDrive authorization independent of Outlook.

### Upgrade

- Requires Aides 0.8.3 with chat summaries. Retain all entry IDs and permission boundaries. No data migration is required.

## 1.0.0

### Added

- Bind one delegated OneDrive account and selected folder. Read scoped metadata and review versioned changes.
- Add user-initiated previews and new-copy transfers with version, name and digest checks.
- Restrict recent items and read-only refresh to the selected folder. Keep upload recovery in the host.
- Add Files, Transfers and Recent changes with native presentation 4 and English and Simplified Chinese messages.
