# CommonQuery for TypeSpec

Start with the type you want back. Put `@query` on it, use `@input` to show
what goes in, and use `@value` to show how to fill the result. Pick the
grammar version from `CommonQuery.Versions` and find expression templates
in `CommonQuery.Expr`.

[Decorator guide](../../website/src/content/docs/typespec.md) · [TypeSpec, JSON, and sample results](../../website/src/content/docs/typespec-examples.md)

## Fixture programs

Every positive evaluation fixture has a `query.tsp` next to its input,
serialized query, and expected output. The programs use `Input` and `Output`
namespaces so references show which side of the mapping they belong to.

Run `pnpm --filter @common-query/core test` from the repository root to
compile each program and compare its emitted query with the adjacent fixture.

## Register transforms

If a query needs a function your app provides, give the function a name
and describe what it expects in an enum. Use `@transforms` to attach the
enum to the query or its namespace.

```typespec
enum TextTransforms {
  @transform(string, { pattern: string })
  regexMatch: "regex-match",
}

alias MatchesSku<Value> = Transform<
  TextTransforms.regexMatch,
  Value,
  #{ pattern: "^SKU-[A-Z][0-9]{3}$" }
>;

@transforms(TextTransforms)
@query(Versions.v0_1_0)
@input(Row)
@value(MatchesSku<Row.sku>)
scalar IsSku extends boolean;
```

The query lists `regex-match` in `requires.transforms`. Register your
function under that name when you run the query. For more input and
parameter types, see the [shared transform registry](../../fixtures/evaluation/transforms.tsp).

## Query schema

Use `@common-query/core/query.schema.json` to validate a query file
before you hand it to a runtime. The Draft 2020-12 schema checks the
grammar version, query expression, and any metadata or requirements.
A transform requirement can describe its input under `value` and its
named parameters under `params`.

If you're working on the package, `pnpm build` compiles the emitter and
generates `dist/schema/Query.json` from `lib/vocabulary/index.tsp`. The fixture
tests validate the emitted queries against that schema.
