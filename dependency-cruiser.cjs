/**
 * Enforces dependency boundaries for the Nex UI source tree.
 *
 * @type {import('dependency-cruiser').IConfiguration}
 */
module.exports = {
  forbidden: [
    {
      name: "no-circular-dependencies",
      severity: "error",
      from: {},
      to: {
        circular: true,
      },
    },
    {
      name: "no-unresolved-dependencies",
      severity: "error",
      from: {},
      to: {
        couldNotResolve: true,
      },
    },
    {
      name: "no-nexsignvault-dependencies",
      severity: "error",
      from: {
        path: "^src/",
      },
      to: {
        path: "(?:@nexsignvault/|NexSignVault)",
      },
    },
    {
      name: "lucide-only-in-icon-adapter",
      severity: "error",
      from: {
        pathNot: "^src/adapters/icon-adapter[.]tsx$",
      },
      to: {
        path: "node_modules/lucide-react/",
      },
    },
    {
      name: "floating-ui-only-in-floating-ui-adapter",
      severity: "error",
      from: {
        pathNot: "^src/adapters/floating-ui-adapter[.]tsx$",
      },
      to: {
        path: "node_modules/@floating-ui/",
      },
    },
    {
      name: "no-library-to-showcase",
      severity: "error",
      comment:
        "Published library source must not depend on the documentation application.",
      from: {
        path: "^src/",
      },
      to: {
        path: "^showcase/",
      },
    },
    {
      name: "showcase-public-api-only",
      severity: "error",
      comment:
        "Showcase code consumes Nex UI through public entry points and stylesheet only.",
      from: {
        path: "^showcase/",
      },
      to: {
        path: "^src/",
        pathNot: "^src/(?:index[.]ts|styles[.]css)$",
      },
    },
    {
      name: "sugar-high-only-in-showcase-highlighter",
      severity: "error",
      from: {
        pathNot: "^showcase/src/adapters/code-highlighter-adapter[.]ts$",
      },
      to: {
        path: "node_modules/sugar-high/",
      },
    },
  ],
  options: {
    doNotFollow: {
      path: "node_modules",
    },
    exclude: {
      path: "(^|/)(?:dist|coverage)/",
    },
    tsConfig: {
      fileName: "tsconfig.json",
    },
    enhancedResolveOptions: {
      conditionNames: ["import", "require", "node", "default", "types"],
      extensions: [".ts", ".tsx", ".mjs", ".js", ".d.ts", ".json", ".css"],
      exportsFields: ["exports"],
    },
  },
};
