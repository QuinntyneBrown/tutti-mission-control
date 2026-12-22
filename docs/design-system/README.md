# Mission Control design system

Tutti Mission Control uses the Tutti design system. The CSS and JSON in
[tokens](tokens/) come from Tutti’s `docs/design-system/tokens` directory.
The CSS adds aliases at each theme boundary so the embedded board can switch
themes independently. Keep the CSS identical in `public`, the [HTML mocks](../mocks/index.html)
and the catalog. The [Magic Patterns design](../designs.md) uses the same tokens
followed by `public/ui.css`. The Private board screen imports that stylesheet.

Review the [catalog](index.html) and the contrast pairs for both themes. Run npm run test:design to check 360px and 1280px layouts.

- [Color](foundations/color.html)
- [Typography](foundations/typography.html)
- [Spacing](foundations/spacing.html)
- [Layout](foundations/layout.html)
- [Elevation](foundations/elevation.html)
- [Shape](foundations/shape.html)
- [Motion](foundations/motion.html)
- [Iconography](foundations/iconography.html)
- [Theming](foundations/theming.html)
- [Responsive](foundations/responsive.html)
- [Accessibility](foundations/accessibility.html)
- [Content](foundations/content.html)
- [Button](components/button.html)
- [Ticket](components/ticket.html)
- [Badge](components/badge.html)
- [Field](components/field.html)
- [Dialog](components/dialog.html)
- [Authorization](patterns/authorization.html)
