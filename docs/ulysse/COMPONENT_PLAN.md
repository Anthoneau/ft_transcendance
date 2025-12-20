# Component Plan - Design System Module

---

## Convert to Web Components (from existing CSS)

| Component | Attributes | Description |
|-----------|------------|-------------|
| `<app-button>` | `variant`, `disabled`, `loading`, `size` | Extract from `.btn-brutalist` class |
| `<app-input>` | `type`, `label`, `placeholder`, `error`, `required` | Extract from Tailwind class string |
| `<app-checkbox>` | `label`, `checked`, `disabled` | Extract from CSS + label pattern |
| `<app-deco-vertical>` | `text`, `size` | Box with vertical rotated text |
| `<app-deco-player>` | `number`, `label`, `size` | Box with number top-right, label bottom-left |
| `<app-deco-image>` | `src`, `alt`, `size` | Box with brutalist-filtered image |
| `<app-deco-number>` | `value`, `size` | Box with centered large number |
| `<app-table>` | slots: `header`, `row` | Extract from `.table-brutalist` class |

---

## Web Components to Build

| Component | Attributes | Description |
|-----------|------------|-------------|
| `<app-modal>` | `size`, slots: `title`, `content` | Overlay + centered box, used for 2FA, game-end, confirmations |
| `<app-alert>` | `variant`, `dismissible` | Message box (success/error/warning) |
| `<app-avatar>` | `src`, `initials`, `size` | Square image with fallback to initials |
| `<app-progress>` | `value`, `max` | Horizontal progress bar for scores/loading |
