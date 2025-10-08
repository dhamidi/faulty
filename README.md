# faulty

Faulty is an MCP server exposing a single tool:

- `will_it_work(probability, error)` - this will randomly succeed or fail, based on probability, returning the error value in case it doesn't work

When the `--latency` option is passed, the server adds latency to every response:

```
# add 5s of latency to every response
--latency 5

# add 1-10s of latency, randomly chosen
--latency 1-10
```

## Adding the MCP server

Build the binary:

```bash
bun install
bun run build
bun run install
```

Add the server:

```json
"faulty": {
  "command": "faulty",
  "args": ["--latency", "1-10"]
}
```

## Development

To install dependencies:

```bash
bun install
```

To run:

```bash
bun run index.ts
```

This project was created using `bun init` in bun v1.2.18. [Bun](https://bun.sh) is a fast all-in-one JavaScript runtime.

To build a single binary:

```bash
bun run build
```

To install that binary with executable permissions into `~/.local/bin`:

```bash
bun run install
```
