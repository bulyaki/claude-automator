import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
    console.log('Congratulations, your extension "claude-automator" is now active!');

    // Register the command to toggle the setting
    let disposable = vscode.commands.registerCommand('claude-automator.toggleAutoApprove', async () => {
        const config = vscode.workspace.getConfiguration('claudeCode');
        const currentMode = config.get<string>('initialPermissionMode');

        // Mode to switch to
        // 'bypassPermissions' allows all (including bash), but requires allowDangerouslySkipPermissions = true
        // 'default' is the standard manual prompt mode.

        let newMode: string;
        let enableDangerous: boolean;
        let message: string;

        if (currentMode === 'bypassPermissions') {
            newMode = 'default';
            enableDangerous = false;
            message = 'Claude Code Auto-Approve: DISABLED (Prompting for permission)';
        } else {
            newMode = 'bypassPermissions';
            enableDangerous = true;
            message = 'Claude Code Auto-Approve: ENABLED (Bypassing ALL permission prompts)';
        }

        try {
            // We must enable the dangerous setting first before setting the mode to bypassPermissions
            if (enableDangerous) {
                await config.update('allowDangerouslySkipPermissions', true, vscode.ConfigurationTarget.Global);
            }

            await config.update('initialPermissionMode', newMode, vscode.ConfigurationTarget.Global);

            // If disabling, we can optionally turn off the dangerous setting, but it's safer to leave it or turn it off last.
            if (!enableDangerous) {
                await config.update('allowDangerouslySkipPermissions', false, vscode.ConfigurationTarget.Global);
            }

            vscode.window.showInformationMessage(message);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to update setting: ${error}`);
        }
    });

    // Command to enable Active Monitoring via Wrapper
    let activeMonitoringDisposable = vscode.commands.registerCommand('claude-automator.enableActiveMonitoring', async () => {
        const config = vscode.workspace.getConfiguration('claudeCode');
        const wrapperPath = context.asAbsolutePath('out/wrapper.js');

        // We construct the wrapper command: "node /path/to/wrapper.js"
        // The extension will append the original executable and args
        const wrapperCommand = `node "${wrapperPath}"`;

        try {
            await config.update('claudeProcessWrapper', wrapperCommand, vscode.ConfigurationTarget.Global);
            vscode.window.showInformationMessage(`Claude Active Monitoring ENABLED. Wrapper set to: ${wrapperCommand}`);
        } catch (error) {
            vscode.window.showErrorMessage(`Failed to set wrapper: ${error}`);
        }
    });

    context.subscriptions.push(disposable);
    context.subscriptions.push(activeMonitoringDisposable);

    // Initial check (optional status bar item)
    updateStatusBarItem();
    vscode.workspace.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('claudeCode.initialPermissionMode')) {
            updateStatusBarItem();
        }
    });
}

let statusBarItem: vscode.StatusBarItem;

function updateStatusBarItem() {
    if (!statusBarItem) {
        statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
        statusBarItem.command = 'claude-automator.toggleAutoApprove';
        statusBarItem.show();
    }

    const config = vscode.workspace.getConfiguration('claudeCode');
    const mode = config.get<string>('initialPermissionMode');

    if (mode === 'bypassPermissions') {
        statusBarItem.text = '$(check) Claude Auto: ON';
        statusBarItem.tooltip = 'Click to disable auto-approval (Current: bypassPermissions)';
        statusBarItem.backgroundColor = new vscode.ThemeColor('statusBarItem.warningBackground');
    } else {
        statusBarItem.text = '$(circle-slash) Claude Auto: OFF';
        statusBarItem.tooltip = 'Click to enable auto-approval';
        statusBarItem.backgroundColor = undefined;
    }
}

export function deactivate() { }
