#!/usr/bin/env node
// Notification / Stop: desktop notification when the agent needs input or finishes (opt-in via SAARTHI_NOTIFY=1).
const { spawnSync } = require('node:child_process');
const { readInput } = require('./_lib.cjs');
const input = readInput();
if (process.env.SAARTHI_NOTIFY !== '1') process.exit(0);
const msg = (input.message || 'Agent finished').replace(/["'`$]/g, '').slice(0, 120);
const title = 'Saarthi';
if (process.platform === 'darwin') spawnSync('osascript', ['-e', `display notification "${msg}" with title "${title}"`]);
else if (process.platform === 'linux') spawnSync('notify-send', [title, msg]);
else if (process.platform === 'win32')
  spawnSync('powershell', [
    '-NoProfile',
    '-Command',
    `[reflection.assembly]::loadwithpartialname('System.Windows.Forms') | Out-Null; $n = New-Object System.Windows.Forms.NotifyIcon; $n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; $n.ShowBalloonTip(5000, '${title}', '${msg}', 'Info')`,
  ]);
process.exit(0);
