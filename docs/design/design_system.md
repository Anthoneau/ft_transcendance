# Design System - Transcendence

**Project**: Transcendence - The Pong Game
**Module**: Frontend Toolkit (Tailwind CSS + TypeScript)
**Style**: Brutalist Monochrome

---

## ◼ Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| **Pure Black** | `#000000` | Borders, titles on black background, footer, grid separators |
| **Dark Gray** | `#333333` | Shadows, secondary elements |
| **Medium Gray** | `#666666` | Text shadows, tertiary elements |
| **Light Gray** | `#CCCCCC` | Disabled states, secondary backgrounds |
| **Off-White** | `#F5F5F5` | Main page background |
| **Pure White** | `#FFFFFF` | Card backgrounds, primary content |

---

## ◼ Typography

### 1. Black Background Titles
- **Font**: Arial Black, Arial Bold
- **Sizes**: 56px (large), 36px (medium), 24px (small)
- **Style**: Bold (900), uppercase, white text on black background
- **Usage**: Feature titles, main headings

### 2. Sans-Serif Subtitles
- **Font**: Arial, Helvetica
- **Sizes**: 18px, 14px
- **Style**: Semi-bold (600/500), uppercase
- **Usage**: Section headers, menu items

### 3. Monospace Text
- **Font**: Monaco, Lucida Console
- **Size**: 14px
- **Style**: Regular (400), uppercase
- **Usage**: Technical details, code-like text

### 4. Monospace Numbers
- **Font**: Monaco, Lucida Console
- **Sizes**: 48-72px+
- **Style**: Bold (700-900)
- **Usage**: Large numbers, statistics

### 5. Vertical Text
- **Font**: Monaco, Lucida Console
- **Size**: 14px
- **Style**: Rotated 180° or vertical writing mode
- **Usage**: Side labels, decorative text

---

## ◼ Components

### Navigation Menu
- 2-row fixed header with clickable menu items
- White background, black borders
- Hover: black background with white text

### Feature Cards
- White background with black borders (2px grid gap)
- Black background title with white text
- Monospace technical details below (14px)
- Padding: 20px

### Images
- Grayscale filter applied
- Full coverage with object-fit
- Filter: `grayscale(100%) contrast(1.2) brightness(0.9)`

### Corner Numbers
- Monospace font, 18-24px
- Positioned at top-right
- Accompanied by team member name (10px)

---

## ◼ Grid System

- **Columns**: 8 equal columns
- **Rows**: 16 rows (minmax 100px, auto)
- **Gap**: 2px (acts as borders)
- **Background**: Black (#000000)
- **Padding**: 2px (outer border)

---

## ◼ Visual Hierarchy

### Level 1 - Feature Titles
- Black background with white text
- Size: 24-36px
- Font: Arial Black
- Usage: Main module names (PONG GAME, TOURNAMENT, etc.)

### Level 2 - Technical Details
- Monospace 14px text
- Color: Black on white
- Usage: Details under each feature

### Level 3 - Labels & Annotations
- Monospace or small subtitle
- Size: 10-14px
- Usage: Names, numbers, contextual labels

---

## ◼ Spacing

- **Title to details**: 12px margin
- **Between details**: 4px margin
- **Cell padding**: 20px
- **Grid gap**: 2px

---

## ◼ Images

### Illustration Images
- `assets/images/ping_pong_irl.jpg` - Real ping pong scene
- `assets/images/two_kids_pong.jpg` - Retro gaming scene
- `assets/images/screen_pong.jpg` - Screen gameplay
- `assets/images/arcade.jpg` - Arcade machine
- `assets/images/huge_computer.jpg` - Retro computer

### Inspiration References (unused in mockup)
- `assets/inspiration/alt_1.png`
- `assets/inspiration/alt_2.png`
