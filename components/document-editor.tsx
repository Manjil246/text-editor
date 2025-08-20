"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Typography from "@tiptap/extension-typography";
import { Card } from "@/components/ui/card";
import { EditorToolbar } from "./editor-toolbar";
import { CommentsSidebar } from "./comments-sidebar";
import { useState, useEffect, useRef } from "react";

export interface Comment {
  id: string;
  content: string;
  author: string;
  timestamp: Date;
  selection: {
    from: number;
    to: number;
    text: string;
  };
  replies: Reply[];
  resolved: boolean;
}

export interface Reply {
  id: string;
  content: string;
  author: string;
  timestamp: Date;
}

export function DocumentEditor() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [selectedCommentId, setSelectedCommentId] = useState<string | null>(
    null
  );
  const [hoveredCommentId, setHoveredCommentId] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Highlight.configure({
        multicolor: true,
      }),
      Typography,
    ],
    content: `
      <h1>Welcome to the Document Editor</h1>
      <p>This is a collaborative document editor with threaded comments, similar to Google Docs or Microsoft Word.</p>
      <p>Select any text to add a comment, or click on existing comment highlights to view and reply to comments.</p>
      <h2>Features</h2>
      <ul>
        <li>Rich text editing with TipTap</li>
        <li>Text selection for comments</li>
        <li>Threaded comment system</li>
        <li>Comment resolution</li>
      </ul>
      <p>Try selecting this text and adding a comment to see how it works!</p>
    `,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none min-h-[500px] p-6",
      },
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    if (!editor || !editorRef.current) return;

    const editorElement = editorRef.current.querySelector(".ProseMirror");
    if (!editorElement) return;

    const handleMouseMove = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
        hoverTimeoutRef.current = null;
      }

      if (
        target.tagName === "MARK" ||
        target.classList.contains("highlight") ||
        target.style.backgroundColor
      ) {
        const pos = editor.view.posAtCoords({
          left: e.clientX,
          top: e.clientY,
        });

        if (pos) {
          const hoveredComment = comments.find(
            (comment) =>
              !comment.resolved &&
              pos.pos >= comment.selection.from &&
              pos.pos <= comment.selection.to
          );

          if (hoveredComment) {
            setHoveredCommentId(hoveredComment.id);
          }
        }
      } else {
        hoverTimeoutRef.current = setTimeout(() => {
          setHoveredCommentId(null);
        }, 200);
      }
    };

    const handleMouseLeave = () => {
      hoverTimeoutRef.current = setTimeout(() => {
        setHoveredCommentId(null);
      }, 200);
    };

    editorElement.addEventListener("mousemove", handleMouseMove);
    editorElement.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      editorElement.removeEventListener("mousemove", handleMouseMove);
      editorElement.removeEventListener("mouseleave", handleMouseLeave);
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, [editor, comments]);

  useEffect(() => {
    if (!editor || !selectedCommentId) {
      if (editor) {
        editor.chain().focus().unsetHighlight().run();
        comments.forEach((comment) => {
          if (!comment.resolved) {
            editor
              .chain()
              .focus()
              .setTextSelection({
                from: comment.selection.from,
                to: comment.selection.to,
              })
              .setHighlight({ color: "#fef3c7" })
              .run();
          }
        });
      }
      return;
    }

    const selectedComment = comments.find(
      (comment) => comment.id === selectedCommentId
    );
    if (selectedComment && editor) {
      editor.chain().focus().unsetHighlight().run();
      comments.forEach((comment) => {
        if (!comment.resolved && comment.id !== selectedCommentId) {
          editor
            .chain()
            .focus()
            .setTextSelection({
              from: comment.selection.from,
              to: comment.selection.to,
            })
            .setHighlight({ color: "#fef3c7" })
            .run();
        }
      });
      editor
        .chain()
        .focus()
        .setTextSelection({
          from: selectedComment.selection.from,
          to: selectedComment.selection.to,
        })
        .setHighlight({ color: "#dbeafe" })
        .run();
    }
  }, [selectedCommentId, comments, editor]);

  const addComment = (content: string) => {
    if (!editor) return;

    const { from, to } = editor.state.selection;
    const selectedText = editor.state.doc.textBetween(from, to);

    if (selectedText.trim() === "") return;

    const newComment: Comment = {
      id: Date.now().toString(),
      content,
      author: "Manjil",
      timestamp: new Date(),
      selection: {
        from,
        to,
        text: selectedText,
      },
      replies: [],
      resolved: false,
    };

    setComments((prev) => [...prev, newComment]);

    editor.chain().focus().setHighlight({ color: "#fef3c7" }).run();
  };

  const addReply = (commentId: string, content: string) => {
    const newReply: Reply = {
      id: Date.now().toString(),
      content,
      author: "Manjil",
      timestamp: new Date(),
    };

    setComments((prev) =>
      prev.map((comment) =>
        comment.id === commentId
          ? { ...comment, replies: [...comment.replies, newReply] }
          : comment
      )
    );
  };

  const resolveComment = (commentId: string) => {
    setComments((prev) =>
      prev.map((comment) =>
        comment.id === commentId ? { ...comment, resolved: true } : comment
      )
    );
  };

  const deleteComment = (commentId: string) => {
    setComments((prev) => prev.filter((comment) => comment.id !== commentId));
  };

  return (
    <div className="flex gap-6 max-w-7xl mx-auto">
      <div className="flex-1">
        <Card className="p-0 overflow-hidden">
          <EditorToolbar editor={editor} onAddComment={addComment} />
          <div className="border-t relative" ref={editorRef}>
            <EditorContent editor={editor} />
          </div>
        </Card>
      </div>

      <div className="w-80">
        <CommentsSidebar
          comments={comments}
          selectedCommentId={selectedCommentId}
          hoveredCommentId={hoveredCommentId}
          onSelectComment={setSelectedCommentId}
          onAddReply={addReply}
          onResolveComment={resolveComment}
          onDeleteComment={deleteComment}
        />
      </div>
    </div>
  );
}
