import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

// Rendu Markdown sécurisé (le HTML brut n'est pas interprété).
export function Markdown({ children }: { children: string }) {
  return (
    <div className="prose-oresade">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{children}</ReactMarkdown>
    </div>
  )
}
