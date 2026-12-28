import noNonDocumentationComments from "./rules/documentation/no-non-documentation-comments.js";
import meaningfulDocumentation from "./rules/documentation/meaningful-documentation.js";
import requireExportDocumentation from "./rules/documentation/require-export-documentation.js";
import noBrowserNativeValidation from "./rules/controls/no-browser-native-validation.js";
import noNativeTitleTooltips from "./rules/controls/no-native-title-tooltips.js";
import noUnauthorizedNativeControls from "./rules/controls/no-unauthorized-native-controls.js";

/** The directly executable, project-local ESLint plugin. */
export default {
  meta: {
    name: "@nex-ui/eslint-plugin",
    version: "0.1.0",
  },
  rules: {
    "meaningful-documentation": meaningfulDocumentation,
    "no-browser-native-validation": noBrowserNativeValidation,
    "no-native-title-tooltips": noNativeTitleTooltips,
    "no-non-documentation-comments": noNonDocumentationComments,
    "no-unauthorized-native-controls": noUnauthorizedNativeControls,
    "require-export-documentation": requireExportDocumentation,
  },
};
