import { useState } from 'react'

interface TodoFormProps {
  onSubmit: (title: string) => Promise<void>;
  initialTitle?: string;
  submitLabel?: string;
}

function TodoForm({ onSubmit, initialTitle='', submitLabel='追加' }: TodoFormProps) {
  const [title, setTitle] = useState(initialTitle)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await onSubmit(title)
      setTitle('')
    } catch (err) {
      alert(err instanceof Error ? err.message : '処理に失敗しました。')
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        ToDo
        <input
          type="text"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />
      </label>
      <button type="submit">{submitLabel}</button>
    </form>
  )
}

export default TodoForm
