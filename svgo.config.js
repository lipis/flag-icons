module.exports = {
  plugins: [
    {
      name: "preset-default",
    },
    {
      name: "prefixIds",
      params: {
        delim: "-",
        prefix: (_, info) => {
          if (info.path != null && info.path.length > 0) {
            return getFlagCode(info.path);
          }
          return "prefix";
        },
      },
    },
    "convertStyleToAttrs",
    "removeDimensions",
    "removeScripts",
    "removeStyleElement",
    {
      // Runs after cleanupIds (in preset-default) has dropped the unused root ID
      name: "addFlagId",
      fn: (_root, _params, info) => ({
        element: {
          enter: (node, parentNode) => {
            if (node.name !== "svg" || parentNode.type !== "root") return;
            if (info.path == null || info.path.length === 0) return;
            node.attributes.id = `flag-icons-${getFlagCode(info.path)}`;
          },
        },
      }),
    },
    "sortAttrs",
  ],
};

/**
 * extract the flag code (basename without extension) from path
 * @see https://github.com/svg/svgo/blob/main/plugins/prefixIds.js
 */
const getFlagCode = (path) => {
  const matched = path.match(/[/\\]?([^/\\]+)$/);
  if (matched) return matched[1].split(".")[0];
  return "";
};
