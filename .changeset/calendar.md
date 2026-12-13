---
'heart-ui': minor
---

Add the `calendar` component: a month grid on Reka `Calendar` for picking one date, as a `DateValue` from `@internationalized/date` (installed with the item). `min`, `max`, `isDateDisabled` and `disabled`; previous and next month buttons named by `previousLabel` and `nextLabel` that stay focusable at the ends; the calendar is named by `calendarLabel`. Month and day names follow the locale of Reka's `ConfigProvider`, and the calendar follows the page's reading direction (P3-10).
