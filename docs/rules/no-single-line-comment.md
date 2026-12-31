# no-single-line-comment

Disallow `//` comments and require block comments instead.

## Targeted pattern scope

This rule targets all line comments (`// ...`) in source files.

## What this rule reports

This rule reports ordinary line comments. The `allowDirectiveComments` option
controls whether the rule also reports lint directives and TypeScript error
suppressions.

The following TypeScript directives work only as line comments, so this rule
never reports or fixes them, even when `allowDirectiveComments` is `false`:

- `/// <reference ... />`
- `/// <amd-module ... />`
- `/// <amd-dependency ... />`
- `// @ts-check`
- `// @ts-nocheck`

TypeScript treats these pragma names as case-insensitive. For example,
`// @TS-CHECK` and `/// <Reference path="./globals.d.ts" />` are preserved.
Ordinary comments such as `// @ts-check-in` are still reported.

## Why this rule exists

Single-line comments are easy to accumulate as stale notes and are harder to
format consistently in long explanations. This rule reports line comments and
encourages block comments.

## ❌ Incorrect

```ts
// update this later
const value = 1;
```

## ✅ Correct

```ts
/* update this later */
const value = 1;
```

## Behavior and migration notes

This rule provides an autofix (and a matching suggestion) that converts a line
comment to a block comment. Directive comments and comments containing `*/` are
never autofixed.

### Options

```ts
type Options = [
 {
  allowDirectiveComments?: boolean;
 }?,
];
```

### Default configuration

Default:

```ts
[{ allowDirectiveComments: true }];
```

When `allowDirectiveComments` is `true`, comments such as
`// eslint-disable-next-line ...`, `// @ts-expect-error`, and `// @ts-ignore`
are allowed. When it is `false`, the rule reports them without offering a fix
or suggestion. TypeScript matches the two suppression directives
case-sensitively.

## Additional examples

```ts
// eslint-disable-next-line no-console
console.log("x");
// ✅ allowed by default (`allowDirectiveComments: true`)

// TODO: refactor this
const value = 1;
// ❌ reported

/* TODO: refactor this */
const nextValue = 2;
// ✅ valid
```

## ESLint flat config example

```ts
import etcMisc from "eslint-plugin-etc-misc";

export default [
 {
  plugins: { "etc-misc": etcMisc },
  rules: {
   "etc-misc/no-single-line-comment": "error",
  },
 },
];
```

## When not to use it

Disable this rule if your team standardizes on `//` comments for short inline
notes.

## Package documentation

- [eslint-plugin-etc-misc README](https://github.com/Nick2bad4u/eslint-plugin-etc-misc#readme)

> **Rule catalog ID:** R058

## Further reading

- [ESLint comment directives](https://eslint.org/docs/latest/use/configure/rules#using-configuration-comments)
- [TypeScript: `@ts-expect-error`](https://www.typescriptlang.org/tsconfig#suppressExcessPropertyErrors)

## Adoption resources

- Start at warning level in CI, then move to error after cleanup.
- Use focused codemods/autofix batches per package or directory.
