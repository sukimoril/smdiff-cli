# smdiff-cli

Sitemap differ for release checks. Point it at two sitemap files and it prints URLs that appeared or vanished between crawls.

## Behavior

- reads every `<loc>` value from the two XML files
- decodes common XML entities before comparing
- normalizes URLs with the WHATWG URL parser and drops fragments
- sorts added and removed URLs so output is stable in scripts
- prints a text report by default; `--json` emits machine-readable data
- exits 0 when both files parse, 2 on usage or read errors

## Edge cases

- duplicate URLs are collapsed before diffing
- relative `<loc>` values are compared as written unless they can be resolved
- whitespace around `<loc>` text is trimmed
- an empty sitemap is valid and produces no added or removed entries

## Usage

```sh
node --experimental-strip-types src/cli.ts old.xml new.xml
```

Sample output:

```text
added (1)
+ https://demo.test/new-page
removed (1)
- https://demo.test/old-page
unchanged 42
```

JSON mode:

```sh
node --experimental-strip-types src/cli.ts old.xml new.xml --json
```

## Caveats

- XML parsing is regex-based and expects one `<loc>` per entry
- no gzip support yet; decompress `.xml.gz` files first
- large sitemaps are held in memory during the diff

## Tests

```sh
npm test
```
