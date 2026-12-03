import { describe, expect, it } from 'vitest'
import { apiEvents, type ApiComponent } from '../scripts/api-snapshot.ts'

// The type checker returns a component's events in an order that depends on which other
// components it checked first, so the snapshot must not keep that order.
describe('apiEvents', () => {
  it('lists events by name, whatever order the checker returns them in', () => {
    const event = (name: string) => ({ name, type: '[]', description: '' })
    const component = (names: string[]) =>
      ({
        name: 'Sample',
        props: [],
        slots: [],
        events: names.map(event),
      }) as unknown as ApiComponent
    const one = apiEvents(component(['select', 'retry', 'markAllRead']))
    const two = apiEvents(component(['retry', 'markAllRead', 'select']))
    expect(one.map((entry) => entry.name)).toEqual(['markAllRead', 'retry', 'select'])
    expect(two).toEqual(one)
  })
})
