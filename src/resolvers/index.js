import Resolver from '@forge/resolver';
import { api, route } from '@forge/api';

const resolver = new Resolver();

resolver.define('getIssueDetails', async ({ payload, context }) => {
  const { issueKey } = payload;

  console.log(JSON.stringify({
    level: 'info',
    message: 'Đang lấy dữ liệu cho issue',
    issueKey,
    accountId: context.accountId
  }));

  const response = await api.asApp().requestJira(
    route`/rest/api/3/issue/${issueKey}?fields=summary,status,priority,assignee,created`,
    {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.log(JSON.stringify({
      level: 'error',
      message: 'Lỗi gọi Jira API',
      status: response.status,
      issueKey,
      errorText: errorText.substring(0, 200)
    }));
    throw new Error(`Lỗi: ${response.status} - Không thể truy cập issue ${issueKey}`);
  }

  const issue = await response.json();

  return {
    key:      issueKey,
    summary:  issue.fields.summary,
    status:   issue.fields.status.name,
    priority: issue.fields.priority?.name ?? 'N/A',
    assignee: issue.fields.assignee?.displayName ?? 'Chưa giao',
    created:  issue.fields.created,
  };
});

export const handler = resolver.getDefinitions();