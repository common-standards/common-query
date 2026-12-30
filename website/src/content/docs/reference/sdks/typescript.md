---
title: TypeScript SDK
description: Public functions and interfaces exported by @common-query/runtime.
---

## Evaluation

```typescript
function evaluateQuery(query: unknown, input: unknown, transforms?: Transforms): EvaluationResult;
function evaluateAt(expression: unknown, input: unknown, scope: unknown, index?: number, transforms?: Transforms): EvaluationResult;

type EvaluationResult = { present: false } | { present: true; value: unknown };
type DataObject = Record<string, unknown>;
type Transform = (value: unknown, params: DataObject) => unknown;
type Transforms = Readonly<Record<string, Transform>>;
```

| Export | Behavior |
| --- | --- |
| `evaluateQuery` | Validates the decoded query document, including its declared version and requirements, then evaluates it against `input`. |
| `evaluateAt` | Evaluates a single expression for preview. The supplied values set `$$INPUT`, `$$CURRENT`, and optionally `$$INDEX`. |
| `EvaluationResult` | Check `present` to narrow the type before accessing `value`. A present result can be JSON `null`. |
| `DataObject` | String-keyed object used for transform parameters. |
| `Transform` | Pure callback receiving a decoded value and a decoded parameter object after contract validation during document evaluation. |
| `Transforms` | Maps the names declared in `requires.transforms` to callbacks. |

Evaluation throws on invalid queries or input to an expression. See [paths and scopes](/paths/) for scope rules.

## Formats

```typescript
function parseData(source: string): unknown;
function parseData<S>(source: S, format: Pick<Format<S>, "parse">): unknown;
function serializeData(value: unknown): string;
function serializeData<S>(value: unknown, format: Pick<Format<S>, "serialize">): S;

interface Format<S> {
  parse(source: S): unknown;
  serialize(value: unknown): S;
}

interface StreamFormat<S, Input, Output> extends Format<S> {
  read(source: Input): Promise<unknown>;
  write(value: unknown, target: Output): Promise<void>;
}

const jsonFormat: Format<string>;
```

`parseData` and `serializeData` default to `jsonFormat`. A custom parser or serializer can be passed independently. `StreamFormat` adds asynchronous I/O while the caller supplies the streams and manages their lifetime.

[Run a query](/guides/run-a-query/) · [TypeScript catalog entry](/catalog/runtimes/typescript/)
