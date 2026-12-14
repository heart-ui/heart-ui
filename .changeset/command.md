---
'heart-ui': minor
---

Add the `command` component: a search field over a list of actions, in the page (`Command`) or in a modal (`CommandDialog`, `v-model:open`, closes after a choice unless the item's `select` handler prevents it), with `CommandInput` (`v-model`, `searchLabel`), `CommandList` (`listLabel`), `CommandItem` (`value`, `disabled`, `select` event), `CommandGroup` (`heading`) and `CommandEmpty` parts; filtering ignores case and accents and can be turned off (`filter`) for results the caller loads; built on Reka `Listbox` (P3-13).
