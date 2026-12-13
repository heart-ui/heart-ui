---
'heart-ui': minor
---

Add the `date-picker` component: a date field on Reka `DatePicker` that can be typed into, with a button that opens the `calendar` in a `popover`. `size`, `invalid`, `min`, `max`, `isDateDisabled`, `disabled`, and `name` and `required` for forms; it joins `form`'s `FormField`. The parts are spinbuttons named by `dayLabel`, `monthLabel` and `yearLabel`, ordered by the locale of Reka's `ConfigProvider` and shown in the value's calendar system (the era as text); `name` submits the Gregorian day; it follows the page's reading direction (P3-11).
