import type { Rule } from 'eslint'
import {
  type AnyNode,
  attributeName,
  classMapKey,
  contextOf,
  inClassContext,
  isSkipped,
  type TemplateServices,
} from '../class-context'
import { isClassName, kebab, splitVariants } from '../raw-values'

// Each physical utility and its logical form. Tailwind v4 has none for `origin-*`, `bg-left` or
// `translate-x-*`, so those pass.
const physical: [RegExp, (match: RegExpExecArray) => string][] = [
  [/^(-?)(p|m|scroll-p|scroll-m)([lr])-/, (m) => `${m[1]}${m[2]}${m[3] === 'l' ? 's' : 'e'}-`],
  [/^(-?)(left|right)-/, (m) => `${m[1]}${m[2] === 'left' ? 'start' : 'end'}-`],
  [/^border-([lr])(?:-|$)/, (m) => `border-${m[1] === 'l' ? 's' : 'e'}`],
  [/^rounded-([lr])(?:-|$)/, (m) => `rounded-${m[1] === 'l' ? 's' : 'e'}`],
  [
    /^rounded-([tb])([lr])(?:-|$)/,
    (m) => `rounded-${m[1] === 't' ? 's' : 'e'}${m[2] === 'l' ? 's' : 'e'}`,
  ],
  [/^(text|float|clear)-(left|right)$/, (m) => `${m[1]}-${m[2] === 'left' ? 'start' : 'end'}`],
]

/** The logical utility for a physical one in a class list, or `undefined` when it isn't one. */
export function logicalFor(token: string): string | undefined {
  const parts = splitVariants(token)
  const utility = parts.pop()!.replace(/^!|!$/g, '')
  // A class under `rtl:` or `ltr:` names its direction already, so it isn't this rule's to report;
  // those variants have traps of their own (knowledge/gotchas/registry-items.md).
  if (parts.some((variant) => variant === 'rtl' || variant === 'ltr')) return undefined
  for (const [pattern, logical] of physical) {
    const match = pattern.exec(utility)
    if (match) return logical(match)
  }
  return undefined
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow physical direction utilities in class lists; use logical ones' },
    schema: [],
    messages: {
      physicalDirection:
        '{{physical}} is physical, so it stays put in right-to-left: use the logical {{logical}}.',
    },
  },
  create(context) {
    function check(node: unknown, text: string) {
      for (const token of text.split(/\s+/)) {
        const logical = token ? logicalFor(token) : undefined
        if (logical)
          context.report({
            node: node as Rule.Node,
            messageId: 'physicalDirection',
            data: { physical: token, logical },
          })
      }
    }

    const scriptVisitor: Rule.RuleListener = {
      Literal(node) {
        const n = node as unknown as AnyNode
        if (typeof node.value !== 'string') return
        if (classMapKey(n)) check(node, node.value)
        else if (!isSkipped(n) && inClassContext(contextOf(n))) check(node, node.value)
      },
      TemplateLiteral(node) {
        const n = node as unknown as AnyNode
        if (isSkipped(n) || !inClassContext(contextOf(n))) return
        // An expression splits the class list, so each quasi's tokens are whole.
        check(node, node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join(' '))
      },
    }

    const services = context.sourceCode.parserServices as TemplateServices | undefined
    if (!services?.defineTemplateBodyVisitor) return scriptVisitor

    return services.defineTemplateBodyVisitor(
      {
        ...(scriptVisitor as Record<string, (node: never) => void>),
        VAttribute(node: AnyNode) {
          const value = node.value as AnyNode | null
          if (node.directive || value?.type !== 'VLiteral') return
          const attribute = attributeName(node)
          if (attribute && isClassName(kebab(attribute))) check(value, value.value as string)
        },
      },
      scriptVisitor,
    )
  },
}

export default rule
