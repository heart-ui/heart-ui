---
'heart-ui': minor
---

`heart-ui audit` adds A9: headings go down one level at a time. It fails a heading more than one level below the heading before it, counting native `h1`–`h6`, `PageHeader` (an `h1`), `CardTitle`, `AccordionTrigger`, `role="heading"` with an `aria-level`, and the blocks with a `heading-level` prop at their levels; a bound level, and headings in content not rendered at load (such as a modal, drawer, popover, menu, tab panel or collapsed accordion), are left out.
