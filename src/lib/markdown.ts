import { markdownToHtml } from "satteri";

const markdownOptions = {
  features: {
    gfm: true,
    rawHtml: false,
    smartPunctuation: false,
  },
  mdastPlugins: [
    {
      name: "escape-raw-html",
      html(node: { value: string }, context: { replaceNode: (node: unknown, replacement: unknown) => void }) {
        context.replaceNode(node, { type: "text", value: node.value });
      },
    },
  ],
};

export async function renderMarkdown(markdown: string) {
  const result = await markdownToHtml(markdown, markdownOptions);
  return result.html;
}
