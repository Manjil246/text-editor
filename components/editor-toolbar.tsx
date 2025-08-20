"use client"

import type { Editor } from "@tiptap/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Bold, Italic, Underline, List, ListOrdered, Quote, MessageSquare, Undo, Redo } from "lucide-react"
import { useState } from "react"

interface EditorToolbarProps {
  editor: Editor | null
  onAddComment: (content: string) => void
}

export function EditorToolbar({ editor, onAddComment }: EditorToolbarProps) {
  const [commentText, setCommentText] = useState("")
  const [showCommentInput, setShowCommentInput] = useState(false)

  if (!editor) {
    return null
  }

  const handleAddComment = () => {
    const { from, to } = editor.state.selection
    if (from === to) {
      alert("Please select some text to comment on")
      return
    }
    setShowCommentInput(true)
  }

  const submitComment = () => {
    if (commentText.trim()) {
      onAddComment(commentText)
      setCommentText("")
      setShowCommentInput(false)
    }
  }

  const cancelComment = () => {
    setCommentText("")
    setShowCommentInput(false)
  }

  return (
    <div className="border-b bg-muted/30 p-3">
      <div className="flex items-center gap-2 flex-wrap">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "bg-muted" : ""}
        >
          <Bold className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "bg-muted" : ""}
        >
          <Italic className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={editor.isActive("strike") ? "bg-muted" : ""}
        >
          <Underline className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "bg-muted" : ""}
        >
          <List className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "bg-muted" : ""}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive("blockquote") ? "bg-muted" : ""}
        >
          <Quote className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo className="h-4 w-4" />
        </Button>

        <Separator orientation="vertical" className="h-6" />

        <Button variant="ghost" size="sm" onClick={handleAddComment}>
          <MessageSquare className="h-4 w-4 mr-2" />
          Comment
        </Button>
      </div>

      {showCommentInput && (
        <div className="mt-3 p-3 bg-background border rounded-lg">
          <Input
            placeholder="Add a comment..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                submitComment()
              } else if (e.key === "Escape") {
                cancelComment()
              }
            }}
            autoFocus
          />
          <div className="flex gap-2 mt-2">
            <Button size="sm" onClick={submitComment}>
              Comment
            </Button>
            <Button size="sm" variant="outline" onClick={cancelComment}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
