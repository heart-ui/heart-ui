# Label props

Every word Heart UI writes on its own comes from a prop named `*Label`, with an English
default. Pass your own text to translate an item or change its words; nothing else in an
item is fixed text. This list is generated from the API snapshots by `pnpm registry:api`.

| Item | Component | Prop | Default | What it names |
| --- | --- | --- | --- | --- |
| [`breadcrumb`](../registry/ui/breadcrumb/breadcrumb.md) | `Breadcrumb` | `navLabel` | `'Breadcrumb'` | The landmark's accessible name. |
| [`calendar`](../registry/ui/calendar/calendar.md) | `Calendar` | `calendarLabel` | `'Calendar'` | The calendar's accessible name, read before the month shown. |
| [`calendar`](../registry/ui/calendar/calendar.md) | `Calendar` | `previousLabel` | `'Previous month'` |  |
| [`calendar`](../registry/ui/calendar/calendar.md) | `Calendar` | `nextLabel` | `'Next month'` |  |
| [`combobox`](../registry/ui/combobox/combobox.md) | `ComboboxInput` | `toggleLabel` | `'Show options'` | Accessible name of the button that opens the list. |
| [`command`](../registry/ui/command/command.md) | `CommandDialog` | `titleLabel` | `'Command palette'` | The dialog's accessible name, heard by screen readers only. |
| [`command`](../registry/ui/command/command.md) | `CommandInput` | `searchLabel` | `'Search'` | The field's accessible name. |
| [`command`](../registry/ui/command/command.md) | `CommandList` | `listLabel` | `'Commands'` | The list's accessible name. |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTable` | `selectAllLabel` | `'Select all rows on this page'` | The header checkbox's accessible name. |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTable` | `selectRowLabel` | `'Select row'` | Each row checkbox's accessible name, followed by the row's header cell. |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTablePagination` | `navLabel` | `'Pagination'` | The landmark's accessible name. |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTablePagination` | `previousLabel` | `'Previous page'` |  |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTablePagination` | `nextLabel` | `'Next page'` |  |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTablePagination` | `pageLabel` | `'Page {page}'` | Each page button's accessible name; every `{page}` becomes its number. |
| [`data-table`](../registry/ui/data-table/data-table.md) | `DataTableViewOptions` | `triggerLabel` | `'Columns'` | The menu button's visible text. |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `triggerLabel` | `'Open calendar'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `calendarLabel` | `'Calendar'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `previousLabel` | `'Previous month'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `nextLabel` | `'Next month'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `dayLabel` | `'Day'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `monthLabel` | `'Month'` |  |
| [`date-picker`](../registry/ui/date-picker/date-picker.md) | `DatePicker` | `yearLabel` | `'Year'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `startLabel` | `'Start date'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `endLabel` | `'End date'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `dayLabel` | `'Day'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `monthLabel` | `'Month'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `yearLabel` | `'Year'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `triggerLabel` | `'Open calendar'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `calendarLabel` | `'Calendar'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `previousLabel` | `'Previous month'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `nextLabel` | `'Next month'` |  |
| [`date-range-picker`](../registry/ui/date-range-picker/date-range-picker.md) | `DateRangePicker` | `presetsLabel` | `'Presets'` |  |
| [`dialog`](../registry/ui/dialog/dialog.md) | `DialogContent` | `closeLabel` | `'Close'` |  |
| [`drawer`](../registry/ui/drawer/drawer.md) | `DrawerContent` | `closeLabel` | `'Close'` |  |
| [`file-upload`](../registry/ui/file-upload/file-upload.md) | `FileUpload` | `chooseLabel` | `'Choose files'` |  |
| [`file-upload`](../registry/ui/file-upload/file-upload.md) | `FileUpload` | `dropLabel` | `'Drop files here, or'` | The line before the button. |
| [`form`](../registry/ui/form/form.md) | `FormLabel` | `requiredLabel` | `'required'` | Read by screen readers in place of the required marker. |
| [`label`](../registry/ui/label/label.md) | `Label` | `requiredLabel` | `'required'` | Read by screen readers in place of the required marker. |
| [`number-input`](../registry/ui/number-input/number-input.md) | `NumberInput` | `decreaseLabel` | `'Decrease'` |  |
| [`number-input`](../registry/ui/number-input/number-input.md) | `NumberInput` | `increaseLabel` | `'Increase'` |  |
| [`pagination`](../registry/ui/pagination/pagination.md) | `Pagination` | `navLabel` | `'Pagination'` | The landmark's accessible name. |
| [`pagination`](../registry/ui/pagination/pagination.md) | `Pagination` | `previousLabel` | `'Previous page'` |  |
| [`pagination`](../registry/ui/pagination/pagination.md) | `Pagination` | `nextLabel` | `'Next page'` |  |
| [`pagination`](../registry/ui/pagination/pagination.md) | `Pagination` | `pageLabel` | `'Page {page}'` | Each page button's accessible name; every `{page}` becomes its number. |
| [`sidebar`](../registry/ui/sidebar/sidebar.md) | `Sidebar` | `navLabel` | `'Navigation'` | Accessible name of the `nav` and of the drawer below 768 px. |
| [`sidebar`](../registry/ui/sidebar/sidebar.md) | `Sidebar` | `closeLabel` | `'Close'` |  |
| [`sidebar`](../registry/ui/sidebar/sidebar.md) | `SidebarTrigger` | `toggleLabel` | `'Toggle sidebar'` |  |
| [`slider`](../registry/ui/slider/slider.md) | `Slider` | `startLabel` | `'Minimum'` | Names a range's first thumb. |
| [`slider`](../registry/ui/slider/slider.md) | `Slider` | `endLabel` | `'Maximum'` | Names a range's second thumb. |
| [`stepper`](../registry/ui/stepper/stepper.md) | `Stepper` | `stepLabel` | `'Step {step} of {total}'` | Said when the active step changes; `{step}` and `{total}` are replaced. |
| [`stepper`](../registry/ui/stepper/stepper.md) | `Stepper` | `completedLabel` | `'Completed'` | Read after a completed step's title. |
| [`tags-input`](../registry/ui/tags-input/tags-input.md) | `TagsInput` | `removeLabel` | `'Remove'` | Accessible name of each tag's remove button, followed by the tag's text. |
| [`toast`](../registry/ui/toast/toast.md) | `Toaster` | `closeLabel` | `'Close'` |  |
| [`toast`](../registry/ui/toast/toast.md) | `Toaster` | `regionLabel` | `'Notifications ({hotkey})'` |  |
| [`toast`](../registry/ui/toast/toast.md) | `Toaster` | `announceLabel` | `'Notification'` |  |
| [`activity-feed`](../registry/blocks/activity-feed/activity-feed.md) | `ActivityFeed` | `headingLabel` | `'Activity'` | Names the card and its region. |
| [`activity-feed`](../registry/blocks/activity-feed/activity-feed.md) | `ActivityFeed` | `emptyLabel` | `'No activity yet'` |  |
| [`activity-feed`](../registry/blocks/activity-feed/activity-feed.md) | `ActivityFeed` | `loadingLabel` | `'Loading activity'` | Read by screen readers while loading. |
| [`activity-feed`](../registry/blocks/activity-feed/activity-feed.md) | `ActivityFeed` | `errorLabel` | `'Activity couldn't load'` |  |
| [`activity-feed`](../registry/blocks/activity-feed/activity-feed.md) | `ActivityFeed` | `retryLabel` | `'Try again'` |  |
| [`breadcrumb-bar`](../registry/blocks/breadcrumb-bar/breadcrumb-bar.md) | `BreadcrumbBar` | `navLabel` | `'Breadcrumb'` | The landmark's accessible name. |
| [`breadcrumb-bar`](../registry/blocks/breadcrumb-bar/breadcrumb-bar.md) | `BreadcrumbBar` | `moreLabel` | `'More pages'` | The name of the menu that holds the folded pages. |
| [`chart-card`](../registry/blocks/chart-card/chart-card.md) | `ChartCard` | `emptyLabel` | `'No data yet'` |  |
| [`chart-card`](../registry/blocks/chart-card/chart-card.md) | `ChartCard` | `loadingLabel` | `'Loading chart'` | Read by screen readers while loading. |
| [`chart-card`](../registry/blocks/chart-card/chart-card.md) | `ChartCard` | `errorLabel` | `'Chart couldn't load'` |  |
| [`chart-card`](../registry/blocks/chart-card/chart-card.md) | `ChartCard` | `retryLabel` | `'Try again'` |  |
| [`confirm-dialog`](../registry/blocks/confirm-dialog/confirm-dialog.md) | `ConfirmDialog` | `confirmLabel` | `'Confirm'` |  |
| [`confirm-dialog`](../registry/blocks/confirm-dialog/confirm-dialog.md) | `ConfirmDialog` | `cancelLabel` | `'Cancel'` |  |
| [`confirm-dialog`](../registry/blocks/confirm-dialog/confirm-dialog.md) | `ConfirmDialog` | `confirmErrorLabel` | `'Couldn't finish. Try again.'` | Shown in the dialog when `@confirm` rejects, such as on a network failure. |
| [`error-state`](../registry/blocks/error-state/error-state.md) | `ErrorState` | `retryLabel` | `'Try again'` | The button's text. |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `chooseLabel` | `'Choose files'` |  |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `dropLabel` | `'Drop files here, or'` | The line before Choose files, where files can be dropped. |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `emptyLabel` | `'No files yet'` |  |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `removeLabel` | `'Remove'` | Read before a file's name on its remove button. |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `retryLabel` | `'Try again'` | Read before a file's name on its retry button. |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `uploadingLabel` | `'Uploading'` |  |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `uploadedLabel` | `'Uploaded'` |  |
| [`file-upload-panel`](../registry/blocks/file-upload-panel/file-upload-panel.md) | `FileUploadPanel` | `failedLabel` | `'Upload failed'` |  |
| [`filter-bar`](../registry/blocks/filter-bar/filter-bar.md) | `FilterBar` | `searchLabel` | `'Search'` | Names the search field, and is its placeholder. |
| [`filter-bar`](../registry/blocks/filter-bar/filter-bar.md) | `FilterBar` | `filtersLabel` | `'Filters'` | The popover button's text past four filters. |
| [`filter-bar`](../registry/blocks/filter-bar/filter-bar.md) | `FilterBar` | `anyLabel` | `'Any'` | The option that unsets a filter. |
| [`filter-bar`](../registry/blocks/filter-bar/filter-bar.md) | `FilterBar` | `clearLabel` | `'Clear filters'` |  |
| [`filter-bar`](../registry/blocks/filter-bar/filter-bar.md) | `FilterBar` | `setLabel` | `'set'` | Read after the Filters button's count: "Filters 2 set". |
| [`inline-edit-row`](../registry/blocks/inline-edit-row/inline-edit-row.md) | `InlineEditRow` | `editLabel` | `'Edit'` |  |
| [`inline-edit-row`](../registry/blocks/inline-edit-row/inline-edit-row.md) | `InlineEditRow` | `saveLabel` | `'Save'` |  |
| [`inline-edit-row`](../registry/blocks/inline-edit-row/inline-edit-row.md) | `InlineEditRow` | `cancelLabel` | `'Cancel'` |  |
| [`inline-edit-row`](../registry/blocks/inline-edit-row/inline-edit-row.md) | `InlineEditRow` | `emptyLabel` | `'Not set'` | Shown in place of an empty value. |
| [`inline-edit-row`](../registry/blocks/inline-edit-row/inline-edit-row.md) | `InlineEditRow` | `saveErrorLabel` | `'Couldn't save. Try again.'` | Shown under the field when `@save` rejects, such as on a network failure. |
| [`no-results-state`](../registry/blocks/no-results-state/no-results-state.md) | `NoResultsState` | `clearLabel` | `'Clear search and filters'` | The button's text. |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `headingLabel` | `'Notifications'` |  |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `markAllReadLabel` | `'Mark all as read'` |  |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `unreadLabel` | `'Unread'` | Read by screen readers before an unread notification. |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `emptyLabel` | `'No notifications'` |  |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `loadingLabel` | `'Loading notifications'` | Read by screen readers while loading. |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `errorLabel` | `'Notifications couldn't load'` |  |
| [`notification-list`](../registry/blocks/notification-list/notification-list.md) | `NotificationList` | `retryLabel` | `'Try again'` |  |
| [`page-header`](../registry/blocks/page-header/page-header.md) | `PageHeader` | `moreLabel` | `'More actions'` | The name of the menu that holds the other actions below 768 px. |
| [`profile-summary`](../registry/blocks/profile-summary/profile-summary.md) | `ProfileSummary` | `emptyLabel` | `'No details yet.'` | Shown under the name when there are no fields. |
| [`profile-summary`](../registry/blocks/profile-summary/profile-summary.md) | `ProfileSummary` | `loadingLabel` | `'Loading profile'` | Read by screen readers while loading. |
| [`profile-summary`](../registry/blocks/profile-summary/profile-summary.md) | `ProfileSummary` | `errorLabel` | `'Profile couldn't load'` |  |
| [`profile-summary`](../registry/blocks/profile-summary/profile-summary.md) | `ProfileSummary` | `retryLabel` | `'Try again'` |  |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `headingLabel` | `'Sign in'` | The title, which also names the form. |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `emailLabel` | `'Email'` |  |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `passwordLabel` | `'Password'` |  |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `submitLabel` | `'Sign in'` |  |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `emailInvalidLabel` | `'Enter a full email address, like name@example.com.'` | Shown when the email isn't a full address. |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `passwordRequiredLabel` | `'Enter your password.'` | Shown when the password is empty. |
| [`sign-in-card`](../registry/blocks/sign-in-card/sign-in-card.md) | `SignInCard` | `submitErrorLabel` | `'Couldn't sign in. Try again.'` | Shown when the handler rejects or throws, in place of its error. |
| [`skeleton-page`](../registry/blocks/skeleton-page/skeleton-page.md) | `SkeletonPage` | `loadingLabel` | `'Loading'` | What screen readers hear while the page loads. |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `groupLabel` | `'Key figures'` | Names the row's group. |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `positiveLabel` | `'Improved'` | Read by screen readers before a positive change. |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `negativeLabel` | `'Worsened'` | Read by screen readers before a negative change. |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `loadingLabel` | `'Loading stats'` | Read by screen readers while loading. |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `errorLabel` | `'Stats couldn't load'` |  |
| [`stats-row`](../registry/blocks/stats-row/stats-row.md) | `StatsRow` | `retryLabel` | `'Try again'` |  |
| [`table-toolbar`](../registry/blocks/table-toolbar/table-toolbar.md) | `TableToolbar` | `selectedLabel` | `'{count} selected'` | Shown and announced while rows are selected; `{count}` becomes their number. |
| [`table-toolbar`](../registry/blocks/table-toolbar/table-toolbar.md) | `TableToolbar` | `clearLabel` | `'Clear selection'` |  |
| [`table-toolbar`](../registry/blocks/table-toolbar/table-toolbar.md) | `TableToolbar` | `toolbarLabel` | `'Table actions'` | Names the toolbar's group. |
| [`user-menu`](../registry/blocks/user-menu/user-menu.md) | `UserMenu` | `signOutLabel` | `'Sign out'` | The last item's text. |
| [`wizard-footer`](../registry/blocks/wizard-footer/wizard-footer.md) | `WizardFooter` | `backLabel` | `'Back'` | Back's text. |
| [`wizard-footer`](../registry/blocks/wizard-footer/wizard-footer.md) | `WizardFooter` | `nextLabel` | `'Next'` | The primary button's text before the last step. |
| [`wizard-footer`](../registry/blocks/wizard-footer/wizard-footer.md) | `WizardFooter` | `finishLabel` | `'Finish'` | The primary button's text on the last step, such as "Create customer". |
| [`app-shell`](../registry/layouts/app-shell/app-shell.md) | `AppShell` | `navLabel` | `'Navigation'` | Accessible name of the navigation. |
| [`app-shell`](../registry/layouts/app-shell/app-shell.md) | `AppShell` | `menuLabel` | `'Menu'` | Text of the menu button that opens the navigation below 768 px. |
| [`app-shell`](../registry/layouts/app-shell/app-shell.md) | `AppShell` | `closeLabel` | `'Close'` | Accessible name of the navigation drawer's close button. |
| [`form-page`](../registry/layouts/form-page/form-page.md) | `FormPage` | `stepsLabel` | `'Steps'` | Names the list of steps for screen readers. |
| [`list-detail`](../registry/layouts/list-detail/list-detail.md) | `ListDetail` | `backLabel` | `'Back to list'` | Text of the button that goes back to the list below 768 px. |
| [`settings`](../registry/layouts/settings/settings.md) | `Settings` | `navLabel` | `'Settings'` | Names the topics' navigation for screen readers. |
