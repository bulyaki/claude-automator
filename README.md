# Claude Automator

Automatically toggles the confirmation prompt for "Claude Code" actions.

## Features

- **Toggle Auto-Approve**: Switches between manual approval (default) and automatic approval for Claude Code edits.
- **Status Bar Indicator**: Shows the current mode in the status bar.

## Usage

Once installed, you can toggle auto-approval in two ways:

1. **Command Palette**:
   - Press `Cmd+Shift+P`
   - Run `Claude Automator: Toggle Auto-Approve`

2. **Status Bar**:
   - Look for "Claude Auto: OFF" or "Claude Auto: ON" in the bottom right status bar.
   - Click it to toggle the mode.

> [!WARNING]
> Enabling auto-approval sets `claudeCode.initialPermissionMode` to `bypassPermissions` and `claudeCode.allowDangerouslySkipPermissions` to `true`.
> This allows Claude to execute **any** command (including bash) without prompting. Use with caution!

## Requirements

- "Claude Code" extension installed.

## License

This project is licensed under the GNU General Public License v3.0 (GPLv3) - see the [LICENSE](LICENSE) file for details.
