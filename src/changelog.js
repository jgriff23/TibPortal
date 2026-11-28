'use strict';

// Shown in the "What's new" popup after an update. Newest first.
module.exports = [
  {
    version: '0.4.5',
    notes: [
      'New 🔔 button in the toolbar. It shows how many notifications you haven\'t read yet.',
      'Click it for a list of your notifications with two tabs: Unread for new ones, and Read for everything from the last 72 hours.',
      'Click a notification to jump to that tab, or click ✓ to mark it read. "Mark all as read" and "Clear history" are at the top.',
    ],
  },
  {
    version: '0.4.4',
    notes: [
      'Desktop notification when a character dies on a hunt.',
      'Desktop notification when a hunt, training or tower run ends and the character goes idle.',
      'These alerts also show when TibPortal is open but you are looking at a different tab. Turn them off per tab with right-click → Desktop notifications.',
    ],
  },
  {
    version: '0.4.3',
    notes: [
      'Installing an update now shows a progress bar, then TibPortal reopens by itself. There are still no questions to click through.',
      'The taskbar button shows download progress while an update downloads.',
    ],
  },
  {
    version: '0.4.2',
    notes: [
      'New "Check for updates…" item in the ⋯ menu.',
      'TibPortal now looks for updates every 30 minutes while it\'s open (and when you come back to the window), so you no longer need to restart it to see a new version.',
      'Updating from 0.4.1 onward installs silently and reopens TibPortal by itself.',
    ],
  },
  {
    version: '0.4.1',
    notes: ['Updates install silently now. After you click Restart now, TibPortal installs the update and reopens by itself, with no installer wizard.'],
  },
  {
    version: '0.4.0',
    notes: [
      'More grid sizes: pick 2×1, 3×1, 2×2, 3×2, 4×2, 3×3 or 5×2 from the Layout menu, or leave it on Auto.',
      'Resize grid panes by dragging the lines between them. Double-click a line to even them out again.',
      'Pop a tab out into its own window (right-click the tab), for example to put it on a second monitor.',
      'Saved layouts remember the view, grid size, pane sizes, pop-outs and which account sits where.',
      'Zoom each tab separately: Ctrl+= and Ctrl+-, Ctrl+mouse wheel, or right-click the tab. Ctrl+Shift+0 resets.',
      'Export your profiles to a file and import them on another PC or share them with a friend. Logins are never included.',
      'This "What\'s new" window after each update.',
    ],
  },
  {
    version: '0.3.0',
    notes: ['The installed app now updates itself.'],
  },
  {
    version: '0.2.0',
    notes: ['TibIdle opens in English by default.'],
  },
  {
    version: '0.1.0',
    notes: ['First release: profiles with separate logins, tabs and grid view.'],
  },
];
