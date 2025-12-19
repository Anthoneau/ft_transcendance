# Brutalist Pong Graphic Design System

**Style**: Brutalist Monochrome in grid layout. Black and white with gray shades only. Bold fonts, sharp edges, minimal decoration.
Brutalist editorial collage with asymmetric grid cells, modular composition with varying cell sizes, grainy black-and-white architectural photography as texture, dense small-text blocks contrasted with generous white space, and encircled/framed elements.

---

## ◼ Typography

### Headings
- **h1, h2**: Arial Black, ~40px responsive, bold 900, uppercase, white on black
- **h3**: Arial Black, ~24px responsive, bold 900, uppercase, white on black
- **CSS**: `.title-black-bg`, `.title-black-bg-small`

### Body Text
- **Default**: Arial, 16px, regular weight
- **Monospace**: Monaco/Lucida Console, 14px, regular 400
- **CSS**: `.mono-text`

### Decorative Elements
- **Vertical Text**: Monaco, 16px, rotated 180°, uppercase
- **CSS**: `.vertical-text-left`
- **Large Numbers**: Monaco, 48-72px+, bold 700-900 (for collage style)
- **Dense Paragraphs**: Arial, 10-12px (for editorial blocks)

---

## ◼ Grid System

**16-column grid** with black 2px gaps acting as borders.

### Technical Specs

- **Columns**: 16 equal columns
- **Gap**: 2px (black borders)
- **Rows**: Auto-adjust with `minmax(3rem, auto)`
- **Outer Border**: 2px black padding
- **CSS**: `grid grid-cols-16 gap-[2px] bg-black p-[2px]`

**Layout**:
- First 2 rows: Navbar
- Last row: Footer
- Content: Between navbar and footer

### Grid Philosophy: "One Grid to Rule Them All"

**IMPORTANT:** All pages use a **single 16-column grid** as the primary layout structure. Elements are placed directly as grid cells, NOT wrapped in sub-containers or card components.

#### Core Principles

1. **One Grid to Rule Them All**
   - Every page has ONE main grid container: `grid grid-cols-16`
   - All content cells are direct children of this grid
   - Gap between cells is achieved with `gap-[2px] bg-black` (creates black borders)

2. **Reference Implementation**
   - See `services/frontend/src/templates/design.html` for the canonical example
   - All sections are direct grid cells with `col-span-X`
   - Black borders come from grid gaps, not component borders

3. **Avoid Black Rectangles**
   - Never use `row-span` on side border columns
   - Let grid auto-adjust with `auto-rows-[minmax(3rem,auto)]`
   - This prevents unwanted black rectangular blocks

**When refactoring pages:** Replace any `border-2 border-black` containers with proper grid cells in the main 16-column structure.

---

## ◼ Color Palette

Monochrome palette using CSS variables:

- `--color-black: #000000` - Borders, backgrounds, text
- `--color-gray: #dddddd` - Avatar backgrounds, secondary elements
- `--color-gray-light: #F3F4F6` - Hover states, subtle backgrounds
- `--color-white: #ffffff` - Main backgrounds, inverted text

**Always use CSS variables** (`var(--color-gray)`) instead of hardcoded hex values.

---

## ◼ Images

### Illustration Images
- `assets/images/`

### Inspiration References (unused in mockup)
- `assets/inspiration/alt_1.png`
- `assets/inspiration/alt_2.png`
