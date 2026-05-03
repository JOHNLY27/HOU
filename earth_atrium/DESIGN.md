```markdown
# Design System Strategy: The Quiet Curator

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Quiet Curator."** 

In high-end furniture e-commerce, the interface must never compete with the product. We are building a digital gallery, not a shop. To move beyond the "template" look, we employ **Intentional Asymmetry** and **Tonal Depth**. This system breaks the rigid, boxy grid of standard e-commerce by using overlapping elements (e.g., a high-resolution chair cutout overlapping a `surface-container` block) and extreme variations in typography scale. The goal is a layout that feels "breathed" onto the page rather than snapped to a grid, evoking the feeling of a premium physical lookbook.

---

## 2. Colors: Tonal Atmosphere
Our palette is a study in earth-toned sophistication. We move away from clinical whites toward the warmth of `#fafaf5` (Background).

*   **The "No-Line" Rule:** Under no circumstances are 1px solid borders to be used for sectioning content. Boundaries must be defined through background shifts. For instance, a product gallery sitting on `surface` may transition into a technical specifications area using `surface-container-low`.
*   **Surface Hierarchy & Nesting:** Treat the UI as a series of stacked fine papers. 
    *   **Level 0:** `surface` (Base layer)
    *   **Level 1:** `surface-container-low` (Secondary sections)
    *   **Level 2:** `surface-container-lowest` (Interactive cards/modals)
    *   Nesting `surface-container-highest` inside a `surface` background creates a dramatic, recessed "carved" look for high-interest content.
*   **The Glass & Gradient Rule:** For navigation bars or floating product "quick-views," use Glassmorphism. Apply `surface` at 80% opacity with a 20px backdrop-blur. 
*   **Signature Textures:** Main Call-to-Actions (CTAs) should utilize a subtle linear gradient from `primary` (#77574d) to `primary-dim` (#6a4b42). This provides a "weighted" feel that flat hex codes cannot replicate.

---

## 3. Typography: The Editorial Voice
We utilize a high-contrast pairing to establish authority and warmth.

*   **Display & Headlines (Noto Serif):** These are our "Editorial Moments." Use `display-lg` for hero statements with tight tracking (-0.02em) to evoke a fashion magazine feel. The serif communicates heritage and craftsmanship.
*   **Body & Labels (Manrope):** A clean, modern sans-serif that ensures readability. Use `body-md` for product descriptions to maintain a spacious, airy feel.
*   **Hierarchy Note:** Always maintain a minimum of 2x scale difference between a `headline-lg` and the supporting `body-lg` to create clear visual dominance.

---

## 4. Elevation & Depth: Tonal Layering
Traditional dropshadows are too heavy for this aesthetic. We define depth through light and pigment.

*   **The Layering Principle:** Instead of shadows, use "stacking." A card using `surface-container-lowest` placed on a `surface-container` background creates an organic lift.
*   **Ambient Shadows:** When a product must "float" (e.g., a cart drawer), use a shadow with a 40px blur, 0px spread, and 6% opacity. The shadow color must be derived from `on-surface` (#2e342d), giving it a warm, natural hue rather than a synthetic grey.
*   **The Ghost Border Fallback:** If a boundary is required for accessibility, use `outline-variant` (#aeb4aa) at **15% opacity**. It should be felt, not seen.
*   **Glassmorphism:** Use `surface-variant` at 40% opacity with a `backdrop-filter: blur(12px)` for floating navigation elements to allow product imagery to bleed through softly.

---

## 5. Components: Softness & Space

*   **Buttons:**
    *   *Primary:* `primary` background, `on-primary` text. Radius: `full`. Padding: 12px 32px.
    *   *Tertiary (Ghost):* No background or border. Use `label-md` in `primary` with an underline that only appears on hover.
*   **Cards:** Forbid the use of dividers. Use `xl` (1.5rem) rounded corners. Separate the product image from the text using 24px of vertical white space.
*   **Input Fields:** Use `surface-container-low` as the background. No border. Upon focus, transition the background to `surface-container-high`.
*   **Chips (Material/Style Selectors):** Use `secondary-container` with `on-secondary-container` text. Use `md` (0.75rem) roundedness to differentiate from the "pill-shaped" buttons.
*   **The Gallery Grid:** Instead of a standard 3-column grid, use an asymmetric layout where every second image is offset by 40px vertically, creating a "staircase" flow that feels curated.

---

## 6. Do’s and Don'ts

### Do:
*   **Embrace Negative Space:** If a section feels "empty," leave it. The "House of Us" aesthetic relies on the luxury of unused space.
*   **Use Large Imagery:** Products should be shown in high-context environments. Use `lg` or `xl` corner radii for all lifestyle photography.
*   **Soft Transitions:** All hover states should have a minimum 300ms ease-in-out duration.

### Don’t:
*   **Don’t use dividers:** Never use a horizontal line to separate sections. Use a change in surface color (`surface` to `surface-container-low`).
*   **Don’t use pure black:** Use `on-surface` (#2e342d) for all text to keep the interface feeling warm and organic.
*   **Don’t use "Standard" Shadows:** Avoid the default CSS `box-shadow: 0 2px 4px`. It looks cheap and digital. Stick to the Ambient Shadow rules in Section 4.
*   **Don't over-round small elements:** While hero images use `xl` corners, small UI elements like checkboxes should use `sm` (0.25rem) to maintain a sense of structural integrity. 

---

**Director's Final Note:**
Design for the *silence* between the objects. In this system, the "white space" is as much a design element as the furniture itself. Every pixel of padding is an intentional choice to provide the user with a sense of calm and luxury.```