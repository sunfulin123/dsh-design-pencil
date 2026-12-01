# Authoring a Cobalt Workspace business page

Use this guide when writing or revising business JSX inside the existing Workspace shell.

| Purpose in the page | Write it with |
| --- | --- |
| Layout (`div`, `main`, `section`, `header`) | `Box` for a container or `Flex` for a row or column. Preserve the element and its accessible name with e.g. `as="main"`, `as="section"` or `as="header"`. |
| Page or section title (`h1`–`h6`), paragraph (`p`) | Typography's `Heading` with the matching level, and `Text` for body copy. A page header can contain a heading, text and actions. Wrap text inside Box with typography. |
| Data table (`table`) | `Table` with its own row and cell components. For a full list page, reuse the BasicTable + marketplace Toolbar recipe. When a cell opens a detail dialog, give its button a stable key, accessible name and `aria-haspopup="dialog"`. |
| Action (`button`), navigation (`a`) | `Button` for the action, `Link` for navigation. |
| Choose one (`select`), choose several (`select multiple`) | `Dropdown` for one, `MultiDropdown` for several. |
| Text input, multiline text, checkbox, radio | `Input`, `Textarea`, `Checkbox`, `Radio`. Preserve labels and native form submission. |

Keep component defaults first. Use typography levels and supported appearance, size and state props before customizing color, borders or shadows. On Box and Flex spacing props, one step is 4px: `<Flex gap="1" padding={4}>` gives a 4px gap and 16px padding. Flex gap and Box/Flex padding accept steps 0–12, including numeric strings. For responsive insets, `padding={[3, 4, 6]}` gives 12/16/24px at small/medium/large app viewports. Width and height take CSS dimensions. React inline CSS `style={{ gap: 1 }}` gives 1px. Prefer these props over inline CSS.

When a component prop cannot express the design, check the pinned Talkdesk theme for the token, its meaning and its light/dark values. In React get the token from the existing Workspace provider with `import { useTheme } from '@talkdesk/cobalt-react-theme-provider'` and `const theme = useTheme()`. For example, the bundled input uses `<Text color={theme.gray10}>` for supporting text. Use the token in a prop or custom style and verify the rendered result in both themes.

For actionable content, use the [interaction and accessibility checks](interaction-review.md) when implementing or reviewing its behavior. For a read-only view preserve document structure and convey status with text or shape as well as color.

Look up each distinct UI purpose once with the bundled Cobalt lookup. See [the local reference guide](03-read-the-bundled-cobalt-reference.md) for lookup paths and [source template reuse](01-source-template-reuse-is-required.md) when copying an extension. Read only the matching official API or the chosen recipe and its required local sources. Extensions use copied source and relative imports; resolve the selected extension with `--id <component-ID> --read-source`. Keep the component choice in the business JSX. After acceptance reuse the reviewed page and screenshot; consult a component reference again only to resolve a specific detail.
