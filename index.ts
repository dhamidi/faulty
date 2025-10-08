#!/usr/bin/env bun

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

// Parse command line arguments for latency option
const args = process.argv.slice(2);
let minLatency = 0;
let maxLatency = 0;

const latencyIndex = args.indexOf("--latency");
if (latencyIndex !== -1) {
  const latencyArg = args[latencyIndex + 1];
  if (latencyArg) {
    if (latencyArg.includes("-")) {
      const [min, max] = latencyArg.split("-").map(Number);
      if (min !== undefined && max !== undefined) {
        minLatency = min * 1000;
        maxLatency = max * 1000;
      }
    } else {
      minLatency = maxLatency = Number(latencyArg) * 1000;
    }
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function addLatency() {
  if (maxLatency === 0) return;
  const latency =
    minLatency === maxLatency
      ? minLatency
      : minLatency + Math.random() * (maxLatency - minLatency);
  await sleep(latency);
}

const server = new Server(
  {
    name: "faulty",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  await addLatency();
  return {
    tools: [
      {
        name: "will_it_work",
        description:
          "Randomly succeeds or fails based on probability. Returns an error if it fails.",
        inputSchema: {
          type: "object",
          properties: {
            probability: {
              type: "number",
              description:
                "Probability of success (0-1). E.g., 0.5 means 50% chance of success.",
              minimum: 0,
              maximum: 1,
            },
            error: {
              type: "string",
              description: "Error message to return when it fails.",
            },
          },
          required: ["probability", "error"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  await addLatency();

  if (request.params.name !== "will_it_work") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const { probability, error } = request.params.arguments as {
    probability: number;
    error: string;
  };

  const willSucceed = Math.random() < probability;

  if (willSucceed) {
    return {
      content: [
        {
          type: "text",
          text: "Success!",
        },
      ],
    };
  } else {
    return {
      content: [
        {
          type: "text",
          text: error,
        },
      ],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
