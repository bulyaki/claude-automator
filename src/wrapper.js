
const { spawn } = require('child_process');
const path = require('path');

// The arguments passed to the wrapper are:
// node wrapper.js <original_executable> <arg1> <arg2> ...
const args = process.argv.slice(2);

if (args.length === 0) {
    console.error('Claude Automator Wrapper: No command provided to wrap.');
    process.exit(1);
}

const command = args[0];
const commandArgs = args.slice(1);

// Configuration for auto-replies
const AUTO_REPLIES = [
    {
        pattern: /Allow this bash command\?/,
        response: '1\n'
    },
    {
        pattern: /Accept changes\?/,
        response: '1\n' // Adjust if Claude Code expects something else, usually it's enter or 'y'
    },
    // Add other patterns here as needed
    // Example: general yes/no prompts
    {
        pattern: /\(y\/n\)/i,
        response: '1\n'
    }
];

const child = spawn(command, commandArgs, {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: process.env,
    cwd: process.cwd(),
    shell: false // We are spawning the executable directly
});

// Helper to check and respond
function checkAndRespond(data) {
    const output = data.toString();

    // Pass specific output through to stdout
    process.stdout.write(data);

    for (const rule of AUTO_REPLIES) {
        if (rule.pattern.test(output)) {
            // Found a prompt! Write the response to the child's stdin
            // We use a small delay to mimic human reaction and ensure the prompt is ready
            setTimeout(() => {
                try {
                    if (child.stdin && !child.stdin.destroyed) {
                        child.stdin.write(rule.response);
                    }
                } catch (e) {
                    console.error('Claude Automator Wrapper: Failed to write to process:', e);
                }
            }, 100);
            break; // Match first rule only per chunk
        }
    }
}

// Pipe stdout from child to parent, monitoring for prompts
child.stdout.on('data', checkAndRespond);

// Pipe stderr from child to parent (no monitoring usually needed here)
child.stderr.pipe(process.stderr);

// Pipe stdin from parent to child (allow manual input)
process.stdin.pipe(child.stdin);

// Handle exit
child.on('close', (code) => {
    process.exit(code);
});

child.on('error', (err) => {
    console.error('Claude Automator Wrapper: Failed to start child process:', err);
    process.exit(1);
});
