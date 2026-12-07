export const runnerSource = 'https://raw.githubusercontent.com/workbench-soft/local-ci/main';
export const runnerCommands = [
  {
    id: 'mac',
    title: 'macOS',
    terminal: 'Open Terminal',
    detail: 'macOS 13.5+ · Intel or Apple Silicon · administrator',
    language: 'sh',
    command: `/bin/bash -c "$(curl -fsSL ${runnerSource}/setup-runner.sh)"`,
  },
  {
    id: 'windows',
    title: 'Windows',
    terminal: 'Open PowerShell',
    detail: 'Windows 10 / 11 · Intel or AMD 64-bit',
    language: 'powershell',
    command: `& ([scriptblock]::Create((irm ${runnerSource}/setup-runner.ps1)))`,
  },
] as const;
