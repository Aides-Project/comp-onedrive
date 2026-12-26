# Developing OneDrive

Read README, CHANGELOG, the manifest, connector, pages, Skill and tests before editing. Match the current host v1 contracts and Aides 0.8.3 minimum for chat summaries. Keep shared workflows pinned together. Inspect the pinned specifications/v1, schemas/v1 and sdk/typescript, and verify any new contract locally before requesting a pin change.

Keep the runtime declarative. The reviewed host owns delegated sign-in, drive and item checks, file selection, approval, transfer and verification. Never add a script, password, raw file, bearer header, signed URL, arbitrary destination or account fallback. Keep account bindings separate from Outlook and from other Areas. Use only synthetic fixtures, disposable workspaces and mock endpoints for tests. No production actions.

Use English source messages, stable keys and complete Simplified Chinese translations. Keep control and operation IDs language-independent. Review both languages and empty, denied, error and normal states in an isolated AidesDesktop preview. Check narrow and keyboard layouts. Test changed versions, revoked selection, offline access and unresolved writes. Verify the clean archive, removal and data retention in an isolated host. Never widen grants on upgrade. Document rollback and recovery with each migration.

Use the README checks and include new regression cases, version notes and a verified ZIP digest with each proposed change. Packaging, public repository creation, pushing, release tagging, signing, publication and provider registration are separate decisions. Production installations use the signed official catalog only.
