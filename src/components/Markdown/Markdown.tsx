import { createContext, useContext, type ComponentProps, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Image } from "../Image/Image";
import { Link } from "../Link/Link";

export interface MarkdownImageProps { src?: string; alt?: string; title?: string; }
type ImageRenderer = (props: MarkdownImageProps) => ReactNode;
const MarkdownImageContext = createContext<ImageRenderer | undefined>(undefined);
/** Supply authenticated or application-specific image rendering, including editor previews. */
export function MarkdownImageProvider({ renderImage, children }: { renderImage: ImageRenderer; children: ReactNode }) {
  return <MarkdownImageContext.Provider value={renderImage}>{children}</MarkdownImageContext.Provider>;
}

function MarkdownLink({node: _node, children, ...props}: ComponentProps<'a'> & {node?: unknown}) {
  return <Link {...props} color={undefined} underline="always">{children}</Link>;
}
function MarkdownImage({node: _node, ...props}: ComponentProps<'img'> & {node?: unknown}) {
  const renderImage = useContext(MarkdownImageContext);
  return renderImage ? renderImage(props) : <Image {...props} alt={props.alt ?? ''} loading="lazy"/>;
}
// Stable component types preserve image state and blob URLs during parent renders.
const markdownComponents: Components = {a: MarkdownLink, img: MarkdownImage};

export interface MarkdownProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children: string;
  preserveLineBreaks?: boolean;
  sx?: CSSProperties;
  class?: string;
}

export function Markdown({ children, preserveLineBreaks = false, sx, class: classProp, className, style, ...props }: MarkdownProps) {
  return (
    <div {...props} className={["mx-markdown", className, classProp].filter(Boolean).join(" ")} style={{ ...sx, ...style }}>
      <ReactMarkdown
        remarkPlugins={preserveLineBreaks ? [remarkGfm, softBreaks] : [remarkGfm]}
        skipHtml
        components={markdownComponents}
      >{children}</ReactMarkdown>
    </div>
  );
}

interface MarkdownNode { type: string; value?: string; children?: MarkdownNode[] }
function softBreaks() {
  return (tree: MarkdownNode) => {
    const visit = (node: MarkdownNode) => {
      if (!node.children) return;
      node.children = node.children.flatMap(child => {
        if (child.type === 'text' && child.value?.includes('\n')) return child.value.split('\n').flatMap((value,index) => [...(index ? [{type:'break'}] : []), {type:'text',value}]);
        visit(child); return [child];
      });
    };
    visit(tree);
  };
}
