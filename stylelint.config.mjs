export default {
  extends: ["stylelint-config-standard"],
  rules: {
    "color-named": "never",
    "declaration-no-important": true,
    "selector-class-pattern": "^[a-z][a-zA-Z0-9]*$",
  },
};
