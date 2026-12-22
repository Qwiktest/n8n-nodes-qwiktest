// n8n's own lint rules for community nodes: @n8n/eslint-plugin-community-nodes (what n8n's verification scan uses)
// plus the older eslint-plugin-n8n-nodes-base rules for node / credential descriptions.
import jsoncParser from "jsonc-eslint-parser";
import tseslint from "typescript-eslint";
import { n8nCommunityNodesPlugin } from "@n8n/eslint-plugin-community-nodes";
import n8n from "eslint-plugin-n8n-nodes-base";

export default [
  { ignores: ["dist/**", "node_modules/**", "test/**", "scripts/**", "eslint.config.mjs", "nodes/shared/spec.ts"] },
  { files: ["package.json"], languageOptions: { parser: jsoncParser } },
  { files: ["**/*.ts"], languageOptions: { parser: tseslint.parser } },
  n8nCommunityNodesPlugin.configs.recommended,
  { files: ["package.json"], plugins: { "n8n-nodes-base": n8n }, rules: n8n.configs.community.rules },
  {
    files: ["credentials/**/*.ts"],
    plugins: { "n8n-nodes-base": n8n },
    rules: { ...n8n.configs.credentials.rules, "n8n-nodes-base/cred-class-field-documentation-url-miscased": "off" },
  },
  {
    files: ["nodes/**/*.ts"],
    plugins: { "n8n-nodes-base": n8n },
    rules: {
      ...n8n.configs.nodes.rules,
      // n8n-workflow 2 types inputs / outputs as NodeConnectionTypes.Main; these older rules only know ['main'].
      "n8n-nodes-base/node-class-description-inputs-wrong-regular-node": "off",
      "n8n-nodes-base/node-class-description-outputs-wrong": "off",
      // Operation defaults are computed per resource (description.ts); every one is set.
      "n8n-nodes-base/node-param-default-missing": "off",
    },
  },
];
