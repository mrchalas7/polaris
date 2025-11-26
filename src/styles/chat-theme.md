# Polaris Chat Theme

Tokens and usage for the Polaris Assistant chat UI.

- `--polaris-accent`: primary institutional blue (#2b6cb0)
- `--polaris-accent-2`: secondary deep blue (#1f4f80)
- `--polaris-bg-0` / `--polaris-bg-1`: background gradients
- `--polaris-surface`: main card surface translucency

Typography
- Font: Inter (variable). We import it in `global.css` via Google Fonts.
- Headings: 600 weight for titles, body 400 normal.

Accessibility
- Focus rings use `outline: 3px solid rgba(43,108,176,0.12)` for keyboard users.
- Color contrast tuned for readability; run aWCAG check for specific pages.

Components
- `.chat-container`: main panel with glass, shadow and polished border
- `.chat-header`: contains `.avatar`, `.chat-title`, and `.mode-badge`
- `.chat-bubble.assistant` / `.chat-bubble.user`: message styles
- `.typing-dots`: animated indicator for typing state

Animations
- `avatarFloat` slow vertical float for sense of depth
- `fadeInUp` for messages
- `typingBounce` for typing dots
- `shimmer` light sweep for newly appearing assistant messages

Guidelines
- Keep bubbles max-width to 78% on desktop to preserve readable line length.
- Use `MarkdownRenderer` for model outputs. Sanitize with DOMPurify.
- Prefer subtle motion; avoid distracting loops. Timing is 0.12–0.22s for micro-animations.

If you want a brand kit (SVG logo, Lottie JSON, font files), provide assets and I will integrate them to raise fidelity further.
