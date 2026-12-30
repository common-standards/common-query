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

## Query schema

Use `@common-query/core/query.schema.json` to validate a query file
before you hand it to a runtime. The Draft 2020-12 schema checks the
grammar version, query expression, and any metadata or requirements.

If you're working on the package, `pnpm build` compiles the emitter and
generates `dist/schema/Query.json` from `lib/vocabulary/index.tsp`. The fixture
tests validate the emitted queries against that schema.
