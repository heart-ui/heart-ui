import type { Rule } from 'eslint'
import {
  classHelpers,
  inClassLanding,
  isClassName,
  kebab,
  type Landing,
  passThrough,
} from './raw-values'

// Where a string lands in a Vue file or a script: the walker both rules read class lists with.

export type AnyNode = { type: string; parent?: AnyNode } & Record<string, unknown>

export type TemplateServices = {
  defineTemplateBodyVisitor?: (
    templateVisitor: Record<string, (node: never) => void>,
    scriptVisitor: Rule.RuleListener,
  ) => Rule.RuleListener
}

// Where a string ends up: the template attribute it is bound to, and the property names on the way
// there, nearest first (`:to="{ hash: '#add' }"` → attribute `to`, properties `hash`), and
// whether it is an argument of a class helper such as `cn()`.
export type Context = { attribute?: string; properties: string[]; classHelper?: boolean }

// The rule's reading of where a string lands, in the shape the shared helpers take.
export function landing(context: Context): Landing {
  return {
    attribute: context.attribute,
    property: context.properties.find((name) => name !== 'default'),
    classProperty: context.properties.some((name) => isClassName(kebab(name))),
    classHelper: context.classHelper,
  }
}

export const inClassContext = (context: Context) => inClassLanding(landing(context))

function nameOf(node: unknown): string | undefined {
  const n = node as AnyNode | null | undefined
  if (n?.type === 'Identifier') return n.name as string
  // vue-eslint-parser lowercases directive arguments in `name`; `rawName` keeps `activeClass`.
  if (n?.type === 'VIdentifier') return (n.rawName ?? n.name) as string
  if (n?.type === 'Literal' && typeof n.value === 'string') return n.value
  return undefined
}

export function attributeName(attribute: AnyNode) {
  const key = attribute.key as AnyNode
  if (attribute.directive) return nameOf(key.argument)
  return (key.rawName ?? key.name) as string
}

export function contextOf(node: AnyNode): Context {
  const properties: string[] = []
  let child = node
  let parent = node.parent
  while (parent) {
    if (parent.type === 'ConditionalExpression' && parent.test === child) break
    if (parent.type === 'Property') {
      if (parent.key === child) break
      const name = nameOf(parent.key)
      if (name) properties.push(name)
    } else if (parent.type === 'VExpressionContainer') {
      const attribute = parent.parent
      return {
        attribute: attribute?.type === 'VAttribute' ? attributeName(attribute) : undefined,
        properties,
      }
    } else if (parent.type === 'VariableDeclarator' || parent.type === 'AssignmentPattern') {
      const name = nameOf(parent.type === 'VariableDeclarator' ? parent.id : parent.left)
      if (name) properties.push(name)
      break
    } else if (parent.type === 'AssignmentExpression') {
      const target = parent.left as AnyNode
      const object = target.object as AnyNode | undefined
      if (parent.right === child && object?.type === 'MemberExpression') {
        if (nameOf(object.property) === 'style') properties.push(nameOf(target.property) ?? '')
      }
      break
    } else if (parent.type === 'CallExpression') {
      const callee = parent.callee as AnyNode
      const args = parent.arguments as AnyNode[]
      if (callee.type === 'Identifier' && classHelpers.has(callee.name as string)) {
        return { properties, classHelper: true }
      }
      const method = callee.type === 'MemberExpression' ? nameOf(callee.property) : undefined
      const name = args[1] === child ? nameOf(args[0]) : undefined
      if (name && method === 'setAttribute') return { attribute: name, properties }
      if (name && method === 'setProperty') properties.push(name)
      break
    } else if (parent.type === 'BinaryExpression') {
      // `n + 'px' + ' wide'`: a concatenation lands where the whole expression does.
      if (parent.operator !== '+') break
    } else if (parent.type === 'ArrowFunctionExpression') {
      // `const sizeLabel = (n) => \`${n}px wide\``: the returned value lands where the function does.
      if (parent.body !== child) break
    } else if (!passThrough.has(parent.type)) {
      break
    }
    child = parent
    parent = parent.parent
  }
  return { properties }
}

// An object key names a class only in a class context: `:class="{ 'bg-x': on }"` or `cn({ … })`.
export function classMapKey(node: AnyNode): Context | undefined {
  const property = node.parent
  if (property?.type !== 'Property' || property.key !== node || property.computed) return undefined
  const context = contextOf(property)
  return inClassContext(context) ? context : undefined
}

export function isSkipped(node: AnyNode) {
  const parent = node.parent
  if (parent?.type === 'Property' && parent.key === node) return true
  const callee = parent?.callee as AnyNode | undefined
  if (
    parent?.type === 'CallExpression' &&
    callee?.type === 'Identifier' &&
    callee.name === 'require'
  ) {
    return true
  }
  return /^(?:Import|Export(?:Named|All))Declaration$|^ImportExpression$|^TSExternalModuleReference$|^TSLiteralType$|^TSImportType$|^TSModuleDeclaration$/.test(
    parent?.type ?? '',
  )
}
