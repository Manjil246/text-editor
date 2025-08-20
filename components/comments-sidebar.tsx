"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { MessageSquare, Check, Trash2, Reply } from "lucide-react"
import type { Comment } from "./document-editor"
import { useState } from "react"

interface CommentsSidebarProps {
  comments: Comment[]
  selectedCommentId: string | null
  hoveredCommentId?: string | null
  onSelectComment: (id: string | null) => void
  onAddReply: (commentId: string, content: string) => void
  onResolveComment: (commentId: string) => void
  onDeleteComment: (commentId: string) => void
}

export function CommentsSidebar({
  comments,
  selectedCommentId,
  hoveredCommentId = null,
  onSelectComment,
  onAddReply,
  onResolveComment,
  onDeleteComment,
}: CommentsSidebarProps) {
  const [replyText, setReplyText] = useState("")
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null)

  const handleReply = (commentId: string) => {
    if (replyText.trim()) {
      onAddReply(commentId, replyText)
      setReplyText("")
      setActiveReplyId(null)
    }
  }

  const formatTime = (date: Date) => {
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const activeComments = comments.filter((comment) => !comment.resolved)
  const resolvedComments = comments.filter((comment) => comment.resolved)

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Comments ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activeComments.length === 0 && resolvedComments.length === 0 ? (
          <p className="text-muted-foreground text-sm text-center py-8">
            No comments yet. Select text in the document to add a comment.
          </p>
        ) : (
          <>
            {activeComments.length > 0 && (
              <div>
                <h4 className="font-medium mb-3">Active Comments</h4>
                <div className="space-y-3">
                  {activeComments.map((comment) => (
                    <div
                      key={comment.id}
                      className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                        selectedCommentId === comment.id
                          ? "bg-muted"
                          : hoveredCommentId === comment.id
                            ? "bg-blue-50 border-blue-200"
                            : "hover:bg-muted/50"
                      }`}
                      onClick={() => onSelectComment(comment.id)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <p className="font-medium text-sm">{comment.author}</p>
                          <p className="text-xs text-muted-foreground">{formatTime(comment.timestamp)}</p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              onResolveComment(comment.id)
                            }}
                          >
                            <Check className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={(e) => {
                              e.stopPropagation()
                              onDeleteComment(comment.id)
                            }}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>

                      <Badge variant="outline" className="text-xs mb-2">
                        "{comment.selection.text.substring(0, 30)}..."
                      </Badge>

                      <p className="text-sm mb-3">{comment.content}</p>

                      {comment.replies.length > 0 && (
                        <div className="space-y-2 ml-4 border-l-2 border-muted pl-3">
                          {comment.replies.map((reply) => (
                            <div key={reply.id} className="text-sm">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium">{reply.author}</span>
                                <span className="text-xs text-muted-foreground">{formatTime(reply.timestamp)}</span>
                              </div>
                              <p>{reply.content}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeReplyId === comment.id ? (
                        <div className="mt-3 space-y-2">
                          <Input
                            placeholder="Write a reply..."
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                handleReply(comment.id)
                              } else if (e.key === "Escape") {
                                setActiveReplyId(null)
                                setReplyText("")
                              }
                            }}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleReply(comment.id)}>
                              Reply
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setActiveReplyId(null)
                                setReplyText("")
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation()
                            setActiveReplyId(comment.id)
                          }}
                          className="mt-2"
                        >
                          <Reply className="h-3 w-3 mr-1" />
                          Reply
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {resolvedComments.length > 0 && (
              <>
                {activeComments.length > 0 && <Separator />}
                <div>
                  <h4 className="font-medium mb-3 text-muted-foreground">
                    Resolved Comments ({resolvedComments.length})
                  </h4>
                  <div className="space-y-2">
                    {resolvedComments.map((comment) => (
                      <div key={comment.id} className="border rounded-lg p-3 opacity-60">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <p className="font-medium text-sm">{comment.author}</p>
                            <p className="text-xs text-muted-foreground">{formatTime(comment.timestamp)}</p>
                          </div>
                          <Badge variant="secondary" className="text-xs">
                            Resolved
                          </Badge>
                        </div>
                        <p className="text-sm">{comment.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}
