import type { Rule } from 'eslint'
import {
  type AnyNode,
  classMapKey,
  type Context,
  contextOf,
  attributeName,
  isSkipped,
  landing,
  type TemplateServices,
} from '../class-context'
import { isLabelLanding, type Problem, problemsWhere } from '../raw-values'

const isLabel = (context: Context) => isLabelLanding(landing(context))

function problemsIn(text: string, context: Context, keyOfClassMap = false): Set<Problem> {
  return problemsWhere(text, landing(context), keyOfClassMap)
}

const rule: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: { description: 'Disallow raw colors, lengths, palette and arbitrary classes, and dark:' },
    schema: [],
    messages: {
      rawColor: 'Raw color: use a color token utility (docs/tokens.md).',
      paletteClass: 'Tailwind palette class: use a semantic color utility such as bg-primary.',
      arbitraryValue: 'Arbitrary-value class: use a token utility instead.',
      rawToken: '--h-raw-* is internal to the theme: use a semantic token.',
      darkVariant: 'dark: variant: tokens switch for dark mode, so style once.',
      rawLength: 'Pixel or rem literal: use a token or spacing utility.',
    },
  },
  create(context) {
    function report(node: unknown, problems: Iterable<Problem>) {
      for (const messageId of problems) context.report({ node: node as Rule.Node, messageId })
    }

    const scriptVisitor: Rule.RuleListener = {
      Literal(node) {
        const n = node as unknown as AnyNode
        if (typeof node.value !== 'string') return
        const keyContext = classMapKey(n)
        if (keyContext) report(node, problemsIn(node.value, keyContext, true))
        else if (!isSkipped(n)) report(node, problemsIn(node.value, contextOf(n)))
      },
      TemplateLiteral(node) {
        const n = node as unknown as AnyNode
        if (isSkipped(n)) return
        const quasis = node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw)
        const context = contextOf(n)
        if (isLabel(context)) return
        // `x` stands in for each expression: it can't complete a hex color or a number.
        const problems = problemsIn(quasis.join('x'), context)
        if (
          !problems.has('arbitraryValue') &&
          quasis.slice(1).some((quasi) => /^(?:px|rem)(?![\w-])/i.test(quasi))
        ) {
          problems.add('rawLength')
        }
        report(node, problems)
      },
      BinaryExpression(node) {
        const right = node.right
        const unit =
          right.type === 'Literal' && typeof right.value === 'string'
            ? right.value
            : right.type === 'TemplateLiteral' && right.expressions.length === 0
              ? right.quasis[0]?.value.cooked
              : undefined
        if (
          node.operator === '+' &&
          unit != null &&
          /^(?:px|rem)(?![\w-])/i.test(unit) &&
          !isLabel(contextOf(node as unknown as AnyNode))
        ) {
          report(node, ['rawLength'])
        }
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
          report(value, problemsIn(value.value as string, { attribute, properties: [] }))
        },
      },
      scriptVisitor,
    )
  },
}

export default rule
