export default {
  ignoreFiles: ["src/tokens/**"],
  extends: ["stylelint-config-standard"],
  rules: {
    "color-named": "never",
    "declaration-no-important": true,
    "declaration-property-value-disallowed-list": {
      "/^(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z-]+)?$/": [
        "/\\d+(?:\\.\\d+)?(?:px|rem|em|ch|ex|cm|mm|in|pt|pc)\\b/",
      ],
      "/^border(?:-(?:top|right|bottom|left))?(?:-(?:start|end))?-radius$/": [
        "/\\d+(?:\\.\\d+)?(?:px|rem|em|%)/",
      ],
      "/^(?:font-size|font-weight|line-height|letter-spacing)$/": [
        "/^(?!(?:var\\(--nex-|clamp\\(|normal$|inherit$|initial$|unset$|revert$)).*\\d|bold$/",
      ],
      "/^text-transform$/": ["/^uppercase$/"],
    },
    "selector-class-pattern": "^[a-z][a-zA-Z0-9]*$",
  },
};
