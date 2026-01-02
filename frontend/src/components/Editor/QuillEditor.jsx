import React, { useEffect, useRef, useState } from 'react'
import { useSocket } from '../../context/SocketContext'
import './QuillEditor.css'

let ReactQuill = null
try {
  ReactQuill = require('react-quill').default
  require('quill/dist/quill.snow.css')
} catch (e) {
  console.warn('ReactQuill not available:', e.message)
}

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['blockquote', 'code-block'],
    ['clean'],
  ],
}

const QUILL_FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'list',
  'bullet',
  'blockquote',
  'code-block',
]

export default function QuillEditor({ roomId, initialContent }) {
  const [value, setValue] = useState('')
  const { socket } = useSocket()
  const quillRef = useRef(null)
  const [useQuill, setUseQuill] = useState(!!ReactQuill)

  // Load initial content when it's provided
  useEffect(() => {
    if (initialContent) {
      console.log('Loading initial content:', initialContent)
      setValue(initialContent)
    }
  }, [initialContent])

  useEffect(() => {
    console.log('QuillEditor mounted for room:', roomId, 'Socket:', !!socket, 'Quill:', !!ReactQuill)
    
    if (!socket) {
      console.warn('No socket available yet')
      return
    }
    
    const onRemoteEdit = (payload) => {
      if (payload.roomId !== roomId) return
      console.log('Received remote edit:', payload)
      if (payload.html) {
        setValue(payload.html)
      }
      if (payload.delta && useQuill && quillRef.current?.getEditor) {
        try {
          const editor = quillRef.current.getEditor()
          editor?.updateContents(payload.delta)
        } catch (err) {
          console.error('Error updating quill:', err)
        }
      }
    }
    
    socket.on('edit', onRemoteEdit)
    return () => socket.off('edit', onRemoteEdit)
  }, [socket, roomId, useQuill])

  const onChange = (content) => {
    setValue(content)
    if (!socket) {
      console.warn('Socket not available for emitting edit')
      return
    }
    console.log('Emitting edit event for room:', roomId)
    socket.emit('edit', { roomId, html: content })
  }

  // Use Quill if available, otherwise use textarea
  if (useQuill && ReactQuill) {
    return (
      <div className="editor-container">
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={(content) => onChange(content)}
          modules={QUILL_MODULES}
          formats={QUILL_FORMATS}
          placeholder="Start typing... (changes sync in real-time)"
        />
      </div>
    )
  }

  // Fallback: Simple textarea
  return (
    <div className="editor-container">
      <div className="editor-fallback">
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Start typing... (changes sync in real-time)"
          className="fallback-textarea"
        />
      </div>
    </div>
  )
}
