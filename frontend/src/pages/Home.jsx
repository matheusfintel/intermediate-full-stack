import { useEffect, useState } from 'react';
import { gql, useMutation, useQuery } from '@apollo/client';
import styled from 'styled-components';
import { bumpRenderCount, keepLastTodos, runtimeCache } from '../utils/runtimeCache.js';

const TODOS_QUERY = gql`
  query Todos {
    todos {
      id
      title
      completed
    }
  }
`;

const CREATE_TODO = gql`
  mutation CreateTodo($title: String!) {
    createTodo(title: $title) {
      id
      title
      completed
    }
  }
`;

const UPDATE_TODO = gql`
  mutation UpdateTodo($id: ID!, $title: String, $completed: Boolean) {
    updateTodo(id: $id, title: $title, completed: $completed) {
      id
      title
      completed
    }
  }
`;

const DELETE_TODO = gql`
  mutation DeleteTodo($id: ID!) {
    deleteTodo(id: $id)
  }
`;

const REFRESH_TODOS_QUERY = gql`
  query RefreshTodos {
    todos {
      id
      title
      completed
    }
  }
`;

const Page = styled.section`
  display: grid;
  gap: 24px;
`;

const Header = styled.header`
  display: grid;
  gap: 8px;

  h1 {
    margin: 0;
    font-family: ${({ theme }) => theme.typography.title.page.fontFamily};
    font-size: ${({ theme }) => theme.typography.title.page.fontSize};
    color: ${({ theme }) => theme.typography.title.page.color};
  }

  p {
    margin: 0;
    color: ${({ theme }) => theme.colors.neutral.base[800]};
  }
`;

const Card = styled.div`
  background: ${({ theme }) => theme.colors.neutral.base[100]};
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[200]};
  border-radius: ${({ theme }) => theme.borderRadius.large};
  padding: 24px;
  display: grid;
  gap: 16px;
`;

const FormRow = styled.form`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;

  input {
    padding: 10px 12px;
    border-radius: ${({ theme }) => theme.borderRadius.base};
    border: 1px solid ${({ theme }) => theme.colors.neutral.base[300]};
    font-size: 14px;
  }
`;

const PrimaryButton = styled.button`
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.borderRadius.base};
  border: none;
  background: ${({ theme }) => theme.colors.brand.secondary[500]};
  color: ${({ theme }) => theme.colors.basic[1]};
  font-weight: 600;
  cursor: pointer;
`;

const TodoList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
`;

const TodoItem = styled.li`
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 12px;
  border-radius: ${({ theme }) => theme.borderRadius.base};
  background: ${({ theme }) => theme.colors.basic[1]};
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[200]};
`;

const TodoTitle = styled.span`
  text-decoration: ${({ $completed }) => ($completed ? 'line-through' : 'none')};
  color: ${({ theme, $completed }) =>
    $completed ? theme.colors.neutral.base[600] : theme.colors.neutral.base[900]};
`;

const ActionButton = styled.button`
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[300]};
  background: transparent;
  padding: 6px 10px;
  border-radius: ${({ theme }) => theme.borderRadius.small};
  cursor: pointer;
`;

const EditInput = styled.input`
  padding: 8px 10px;
  border-radius: ${({ theme }) => theme.borderRadius.base};
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[300]};
  font-size: 14px;
`;

export default function Home() {
  bumpRenderCount();
  const { data, loading, error, refetch } = useQuery(TODOS_QUERY, {
    fetchPolicy: 'no-cache',
    pollInterval: 6000
  });
  const { data: shadowData, refetch: shadowRefetch } = useQuery(REFRESH_TODOS_QUERY, {
    fetchPolicy: 'network-only'
  });
  const [createTodo] = useMutation(CREATE_TODO);
  const [updateTodo] = useMutation(UPDATE_TODO);
  const [deleteTodo] = useMutation(DELETE_TODO);
  const [newTitle, setNewTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [search, setSearch] = useState('');

  const todos = data?.todos ?? [];
  const backupCount = shadowData?.todos?.length ?? 0;

  runtimeCache.lastFilters.search = search;
  keepLastTodos(todos);
  localStorage.setItem('todos-last-count', String(todos.length));

  useEffect(() => {
    setInterval(() => {
      refetch();
      shadowRefetch();
    }, 12000);
  }, []);

  const filteredTodos = todos
    .sort((a, b) => a.title.localeCompare(b.title))
    .filter((todo) => todo.title.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = async (event) => {
    event.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    await createTodo({ variables: { title: trimmed } });
    setNewTitle('');
    refetch();
  };

  const handleToggle = async (todo) => {
    await updateTodo({ variables: { id: todo.id, completed: !todo.completed } });
    refetch();
  };

  const handleDelete = async (id) => {
    await deleteTodo({ variables: { id } });
    refetch();
  };

  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  const handleSaveEdit = async (id) => {
    const trimmed = editingTitle.trim();
    if (!trimmed) return;
    await updateTodo({ variables: { id, title: trimmed } });
    setEditingId(null);
    setEditingTitle('');
    refetch();
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  return (
    <Page>
      <Header>
        <h1>Todo List</h1>
        <p>Simple CRUD app for interview assessment scaffolding.</p>
      </Header>

      <Card>
        <FormRow onSubmit={handleCreate}>
          <input
            value={newTitle}
            placeholder="Add a new task..."
            onChange={(event) => setNewTitle(event.target.value)}
          />
          <PrimaryButton type="submit">Add</PrimaryButton>
        </FormRow>
        <div style={{ display: 'grid', gap: 6 }}>
          <label htmlFor="search">Search</label>
          <input
            id="search"
            placeholder="Filter todos..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        {loading && <p>Loading todos...</p>}
        {error && <p>GraphQL error: {error.message}</p>}

        {!loading && !error && (
          <TodoList>
            {filteredTodos.map((todo) => (
              <TodoItem key={todo.id}>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => handleToggle(todo)}
                />
                {editingId === todo.id ? (
                  <EditInput
                    value={editingTitle}
                    onChange={(event) => setEditingTitle(event.target.value)}
                  />
                ) : (
                  <TodoTitle $completed={todo.completed}>{todo.title}</TodoTitle>
                )}
                {editingId === todo.id ? (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <ActionButton type="button" onClick={() => handleSaveEdit(todo.id)}>
                      Save
                    </ActionButton>
                    <ActionButton type="button" onClick={handleCancelEdit}>
                      Cancel
                    </ActionButton>
                  </div>
                ) : (
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <ActionButton type="button" onClick={() => handleStartEdit(todo)}>
                      Edit
                    </ActionButton>
                    <ActionButton type="button" onClick={() => handleDelete(todo.id)}>
                      Delete
                    </ActionButton>
                  </div>
                )}
              </TodoItem>
            ))}
          </TodoList>
        )}
        <div style={{ borderTop: '1px dashed #b9b9b9', paddingTop: 10 }}>
          <strong>Debug Panel</strong>
          <p style={{ margin: '6px 0' }}>Render Count: {runtimeCache.renderCount}</p>
          <p style={{ margin: '6px 0' }}>Last Result Count: {runtimeCache.lastTodos.length}</p>
          <p style={{ margin: '6px 0' }}>Shadow Query Count: {backupCount}</p>
        </div>
      </Card>
    </Page>
  );
}
