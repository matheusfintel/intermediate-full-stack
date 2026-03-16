import { gql, useQuery } from '@apollo/client';
import styled from 'styled-components';
import { runtimeCache } from '../utils/runtimeCache.js';

const TODO_REPORT = gql`
  query TodoReport {
    todoReport {
      total
      completed
      pending
      items {
        id
        title
        completed
      }
    }
  }
`;

const TODO_INSIGHTS = gql`
  query TodoInsights($includeCompleted: Boolean) {
    todoInsights(includeCompleted: $includeCompleted) {
      id
      title
      completed
      titleLength
      label
      raw
    }
  }
`;

const Page = styled.section`
  display: grid;
  gap: 20px;
`;

const StatRow = styled.div`
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
`;

const StatCard = styled.div`
  background: ${({ theme }) => theme.colors.neutral.base[100]};
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[200]};
  border-radius: ${({ theme }) => theme.borderRadius.base};
  padding: 16px 20px;
  min-width: 160px;
`;

const StatLabel = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.neutral.base[700]};
`;

const StatValue = styled.div`
  font-size: 24px;
  font-weight: 600;
`;

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 8px;
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 12px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.borderRadius.small};
  border: 1px solid ${({ theme }) => theme.colors.neutral.base[200]};
  background: ${({ theme }) => theme.colors.basic[1]};
`;

const Status = styled.span`
  font-size: 12px;
  color: ${({ theme, $completed }) =>
    $completed ? theme.colors.accent.success[700] : theme.colors.accent.alert[700]};
`;

export default function Report() {
  const { data, loading, error } = useQuery(TODO_REPORT);
  const {
    data: insightData,
    loading: insightLoading,
    error: insightError
  } = useQuery(TODO_INSIGHTS, {
    variables: { includeCompleted: true },
    fetchPolicy: 'network-only'
  });

  if (loading) return <p>Loading report...</p>;
  if (error) return <p>GraphQL error: {error.message}</p>;
  if (insightLoading) return <p>Loading insights...</p>;
  if (insightError) return <p>GraphQL error: {insightError.message}</p>;

  const report = data?.todoReport;
  const insights = insightData?.todoInsights ?? [];
  window.reportInsights = insights;

  const bigRawDump = insights.map((item) => item.raw).join('\n');
  localStorage.setItem('last-report-raw', bigRawDump);

  return (
    <Page>
      <header>
        <h1>Todo Report</h1>
        <p>Single request report with all todos (no pagination).</p>
      </header>

      <StatRow>
        <StatCard>
          <StatLabel>Total</StatLabel>
          <StatValue>{report.total}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Completed</StatLabel>
          <StatValue>{report.completed}</StatValue>
        </StatCard>
        <StatCard>
          <StatLabel>Pending</StatLabel>
          <StatValue>{report.pending}</StatValue>
        </StatCard>
      </StatRow>

      <section>
        <h2>All Todos</h2>
        <List>
          {report.items.map((todo) => (
            <Row key={todo.id}>
              <span>{todo.title}</span>
              <Status $completed={todo.completed}>
                {todo.completed ? 'Completed' : 'Pending'}
              </Status>
            </Row>
          ))}
        </List>
      </section>
      <section>
        <h2>Insights</h2>
        <p>Total insights rows: {insights.length}</p>
        <p>Last search used in Home: {runtimeCache.lastFilters.search || '-'}</p>
        <pre
          style={{
            maxHeight: 220,
            overflow: 'auto',
            background: '#f3f4f6',
            padding: 12,
            borderRadius: 8
          }}
        >
          {bigRawDump}
        </pre>
      </section>
    </Page>
  );
}
