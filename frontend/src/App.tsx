import { useEffect, useState } from 'react'
import TodoForm from './components/TodoForm.tsx'
import { fetchTodos, addTodo, updateTodo, deleteTodo, SESSION_EXPIRED_MESSAGE } from './api/todo.ts'
import LoginForm from './components/LoginForm.tsx'
import RegisterForm from './components/RegisterForm.tsx'
import Header from './components/Header.tsx'
import { register, login, logout, fetchLoginStatus } from './api/auth.ts'
import { Circle, SquarePen, Trash2, CircleCheckBig } from 'lucide-react'

// ToDoの型をインターフェースとして定義する
interface Todo {
  id: number;
  title: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showRegister,setShowRegister] = useState(false);

  // ToDo一覧を取得し、状態変数を更新する関数
  async function syncTodos() {
    const todos = await fetchTodos();
    setTodos(todos);
  }

  // 認証トークンの有効期限切れ時にログイン状態をリセットする
  function handleExpired(err: unknown) {
    if (err instanceof Error && err.message === SESSION_EXPIRED_MESSAGE) {
      setIsLoggedIn(false);
      setTodos([]);
      setEditingId(null);
      return true;
    }
    return false;
  }

  function showError(err: unknown) {
    alert(err instanceof Error ? err.message : '処理に失敗しました。');
  }

  useEffect(() => {
    async function initApp() {
      try {
        const status = await fetchLoginStatus()
        setIsLoggedIn(status)
        if (status) {
          await syncTodos()
        }
      } catch (err) {
        handleExpired(err);
        console.error(err);
        showError(err);
      }
    }

    initApp();
  }, []);

  return (
    <>
    <Header isLoggedIn={isLoggedIn} onClickLogout={async () => {
      try {
        await logout();
        setIsLoggedIn(false);
        setTodos([]);
        setEditingId(null);
        alert('ログアウトしました。');
      }catch (err) {
        alert((err as Error).message);
      }
    }}
    onClickLogin={() => setShowRegister(false)}
    onClickRegister={() => setShowRegister(true)}
    />
    <main>
      {isLoggedIn ? (
        <>
      <section className="todo-add-form-wrapper">
      <TodoForm
        onSubmit={async (title) => {
          try{
          await addTodo(title);
          await syncTodos();
        }catch (err) {
          handleExpired(err);
          throw err;
      }}}
      />
      </section>

      <section className="todo-list-wrapper">
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {editingId === todo.id ? (
              <div className="todo-edit-form-wrapper">
                <TodoForm
                  onSubmit={async (title) => {
                    try{
                    await updateTodo(todo.id, title, todo.completed, todo.updatedAt);
                    await syncTodos();
                    setEditingId(null);
                  }
                  catch (err) {
                    handleExpired(err);
                    throw err;
                  }
                }}
                  initialTitle={todo.title}
                  submitLabel="更新"
                />
                <div className="cancel-button-wrapper">
                <button onClick={() => setEditingId(null)}>キャンセル</button>
              </div>
              </div>
            ) : (
              <>
              <div className="todo-text">
              <div key="display">
                <strong className="todo-title">{todo.title}</strong>
                <span className="todo-created-at">（作成日時: {new Date(todo.createdAt).toLocaleString('ja-JP')}）</span>
                <span className="todo-updated-at">（更新日時: {new Date(todo.updatedAt).toLocaleString('ja-JP')}）</span>
              </div>
              <div key="edit" style={{ display: 'none' }}>
              </div>
              <div className="todo-btns">
                <button
                onClick={async () => {
                  try{
                    await updateTodo(todo.id, todo.title, !todo.completed, todo.updatedAt);
                    await syncTodos();
                  }catch(err){
                    handleExpired(err);
                    showError(err);
                  }
                }}
                style={{ marginLeft: '0.5em' }}
                >
                {todo.completed ? <CircleCheckBig size={16} color="#10b981" /> : <Circle size={16} />}

                </button>
                <button onClick={() => setEditingId(todo.id)}
                  style={{ marginLeft: '0.5em' }}
                  >
                  編集
                  <SquarePen size={16} />
                  </button>
                  <button
                    onClick={async () => {
                      if (!confirm('本当に削除しますか？')) return;

                      try{
                        await deleteTodo(todo.id);
                        await syncTodos();
                      }catch(err){
                        handleExpired(err);
                        showError(err);
                      }
                    }}
                    >
                    <Trash2 size={16} />
                  </button>
              </div>
              </div>
              </>
            )}
          </li>
        ))}
      </ul>
      </section>

        </>
        ) : (
          <section className="auth-wrapper">
            <div className="auth-card">
            <h2>{showRegister ? '会員登録' : 'ログイン'}</h2>

            {showRegister ? (
              <>
                <RegisterForm
                  onSubmit={async (email, password) => {
                    try {
                      await register(email, password);
                      setShowRegister(false);
                      alert('会員登録が完了しました。');
                    } catch (err) {
                      alert((err as Error).message);
                    }
                  }}
                />
              </>
            ) : (
              <>
                <LoginForm
                  onSubmit={async (email, password) => {
                    try {
                      await login(email, password);
                      setIsLoggedIn(true);
                      alert('ログインしました。');
                      await syncTodos();
                    } catch (err) {
                      handleExpired(err);
                      showError(err);
                    }
                  }}
                />
              </>
            )}
            <div className="auth-toggle">
            {showRegister ? (
              <>
                <span>すでにアカウントをお持ちですか？</span>
                <button onClick={() => setShowRegister(false)}>ログイン</button>
              </>
            ) : (
              <>
                <span>アカウントをお持ちではありませんか？</span>
                <button onClick={() => setShowRegister(true)}>会員登録</button>
              </>
            )}
            </div>
            </div>
          </section>
        )}
      </main>
    </>
  )
}

export default App