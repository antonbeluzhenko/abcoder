import { ArrowFunction, FunctionExpression, Node } from 'ts-morph';

/**
 * Resolve the function an initializer ultimately holds, looking through the wrappers TypeScript
 * permits around it: `as` casts, `satisfies`, angle-bracket assertions, non-null assertions and
 * redundant parentheses.
 *
 * Testing the initializer node directly with `Node.isArrowFunction` only matches a bare arrow, so a
 * member written as `t = ((key: string) => key) as SomeSignature` parses to an `AsExpression` and is
 * silently dropped. Returns `undefined` when the initializer is not a function.
 */
export function unwrapFunctionInitializer(
  node: Node | undefined
): ArrowFunction | FunctionExpression | undefined {
  let current = node;

  while (current) {
    if (Node.isArrowFunction(current) || Node.isFunctionExpression(current)) {
      return current;
    }

    if (
      Node.isAsExpression(current) ||
      Node.isSatisfiesExpression(current) ||
      Node.isTypeAssertion(current) ||
      Node.isNonNullExpression(current) ||
      Node.isParenthesizedExpression(current)
    ) {
      current = current.getExpression();
      continue;
    }

    return undefined;
  }

  return undefined;
}
