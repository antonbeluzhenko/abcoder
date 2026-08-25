import { describe, it, expect } from '@jest/globals';
import { Project } from 'ts-morph';
import { unwrapFunctionInitializer } from '../node-utils';

describe('unwrapFunctionInitializer', () => {
  const initializerOf = (code: string) => {
    const project = new Project({ useInMemoryFileSystem: true });
    const sourceFile = project.createSourceFile('subject.ts', `class C { ${code} }`);
    return sourceFile.getClassOrThrow('C').getPropertyOrThrow('member').getInitializer();
  };

  it('resolves a bare arrow function', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = (k: string) => k'))).toBeDefined();
  });

  it('resolves a bare function expression', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = function (k: string) { return k; }'))).toBeDefined();
  });

  it('resolves through an `as` cast', () => {
    const initializer = initializerOf('member = ((k: string) => k) as (k: string) => string');
    expect(unwrapFunctionInitializer(initializer)).toBeDefined();
  });

  it('resolves through `satisfies`', () => {
    const initializer = initializerOf('member = ((k: string) => k) satisfies (k: string) => string');
    expect(unwrapFunctionInitializer(initializer)).toBeDefined();
  });

  it('resolves through redundant parentheses', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = ((k: string) => k)'))).toBeDefined();
  });

  it('resolves through nested wrappers', () => {
    const initializer = initializerOf('member = (((k: string) => k) as (k: string) => string)');
    expect(unwrapFunctionInitializer(initializer)).toBeDefined();
  });

  it('resolves through a non-null assertion', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = ((k: string) => k)!'))).toBeDefined();
  });

  it('returns undefined for a non-function initializer', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = 42'))).toBeUndefined();
  });

  it('returns undefined for a cast non-function initializer', () => {
    expect(unwrapFunctionInitializer(initializerOf('member = (42 as number)'))).toBeUndefined();
  });

  it('returns undefined for a missing initializer', () => {
    expect(unwrapFunctionInitializer(undefined)).toBeUndefined();
  });
});
